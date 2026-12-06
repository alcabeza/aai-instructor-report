# Installer for the "AAI Instructor Report" extension (Windows: Chrome, Edge, Brave, Opera, Vivaldi)
# - copies the extension to %LOCALAPPDATA%\AAIReport\aai-bilan (permanent location)
# - copies that path to the clipboard
# - opens the chosen browser on its extensions page and File Explorer on the folder
# Chrome no longer allows fully automatic installation of an extension outside
# the Chrome Web Store: "Load unpacked" still has to be clicked by hand.

$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Install - AAI Instructor Report'

function Step($t) { Write-Host ''; Write-Host $t -ForegroundColor Cyan }

$source = Join-Path $PSScriptRoot 'aai-bilan'
$target = Join-Path $env:LOCALAPPDATA 'AAIReport\aai-bilan'

if (-not (Test-Path (Join-Path $source 'manifest.json'))) {
    Write-Host "The 'aai-bilan' folder was not found next to the installer." -ForegroundColor Red
    Write-Host 'Unzip the whole package before running Installer.bat.'
    Read-Host 'Press Enter to close'
    exit 1
}

$update = Test-Path (Join-Path $target 'manifest.json')

Step '1/3  Copying the extension'
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Path (Join-Path $source '*') -Destination $target -Recurse -Force
Write-Host "    Extension copied to: $target" -ForegroundColor Green

Step '2/3  Path copied to the clipboard'
Set-Clipboard -Value $target
Write-Host '    You can paste it with Ctrl+V.' -ForegroundColor Green

Step '3/3  Opening your browser'
$candidates = @(
    @{ Name = 'Google Chrome'; Url = 'chrome://extensions/'; Paths = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") },
    @{ Name = 'Microsoft Edge'; Url = 'edge://extensions/'; Paths = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") },
    @{ Name = 'Brave'; Url = 'brave://extensions/'; Paths = @("$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe", "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\Application\brave.exe") },
    @{ Name = 'Opera'; Url = 'opera://extensions/'; Paths = @("$env:LOCALAPPDATA\Programs\Opera\opera.exe", "$env:ProgramFiles\Opera\opera.exe") },
    @{ Name = 'Vivaldi'; Url = 'vivaldi://extensions/'; Paths = @("$env:LOCALAPPDATA\Vivaldi\Application\vivaldi.exe", "$env:ProgramFiles\Vivaldi\Application\vivaldi.exe") }
)
$found = @()
foreach ($c in $candidates) {
    $exe = $c.Paths | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
    if ($exe) { $found += @{ Name = $c.Name; Url = $c.Url; Exe = $exe } }
}
$browser = $null
if ($found.Count -eq 1) { $browser = $found[0] }
elseif ($found.Count -gt 1) {
    Write-Host '    Several browsers were found. Which one do you use for the AAI portal?'
    for ($i = 0; $i -lt $found.Count; $i++) { Write-Host ("      {0}. {1}" -f ($i + 1), $found[$i].Name) }
    $choice = Read-Host '    Number (Enter = 1)'
    $n = 1; [int]::TryParse($choice, [ref]$n) | Out-Null
    if ($n -lt 1 -or $n -gt $found.Count) { $n = 1 }
    $browser = $found[$n - 1]
}
if ($browser) {
    Start-Process -FilePath $browser.Exe -ArgumentList $browser.Url
    Write-Host ("    {0} is open on its extensions page ({1})." -f $browser.Name, $browser.Url) -ForegroundColor Green
    $bname = $browser.Name; $burl = $browser.Url
} else {
    Write-Host '    No supported browser found: open Chrome, Edge, Brave, Opera or Vivaldi and type <name>://extensions in the address bar.' -ForegroundColor Yellow
    $bname = 'your browser'; $burl = 'chrome://extensions (or edge://, brave://, opera://, vivaldi://)'
}
Start-Process explorer.exe -ArgumentList "`"$target`""

Write-Host ''
Write-Host '==============================================================' -ForegroundColor Cyan
if ($update) {
    Write-Host ' UPDATE: the files have been replaced.' -ForegroundColor White
    Write-Host ''
    Write-Host " In $burl, click the circular arrow (Reload)"
    Write-Host ' on the "AAI Instructor Report" card. That''s it.'
} else {
    Write-Host " 3 CLICKS LEFT IN $($bname.ToUpper()):" -ForegroundColor White
    Write-Host ''
    Write-Host '  1. Turn on "Developer mode" (top right; in Edge, bottom of the left panel).'
    Write-Host '  2. Click "Load unpacked".'
    Write-Host '  3. In the window that opens, click the address bar, paste (Ctrl+V),'
    Write-Host '     press Enter, then "Select Folder".'
    Write-Host ''
    Write-Host ' Then reload your Technical Instructor page on the AAI portal'
    Write-Host ' and click "My AAI report" at the bottom right.'
}
Write-Host ''
Write-Host ' Do not delete this folder:' -ForegroundColor Yellow
Write-Host "   $target" -ForegroundColor Yellow
Write-Host ' The browser reads it every time it starts.' -ForegroundColor Yellow
Write-Host '==============================================================' -ForegroundColor Cyan
Write-Host ''
Read-Host 'Press Enter to close this window'
