# Installation

The extension works in every Chromium-based browser (Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi) and in Firefox.

| Browser | Package | How |
|---|---|---|
| Microsoft Edge (Windows, macOS, Linux) | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/aai-instructor-report/nknbnhheghkhicokfkgcehifdgoedagl) | **Get**, then **Add extension** (see [Microsoft Edge](#microsoft-edge)) |
| Chrome, Brave, Opera, Vivaldi (Windows) | `AAI-Report-Installer-vX.Y.Z.zip` | Windows installer, then *Load unpacked* |
| Chrome, Brave, Opera, Vivaldi (macOS, Linux) | `aai-instructor-report-extension-vX.Y.Z.zip` | *Load unpacked* (manual install) |
| Firefox (Windows, macOS, Linux) | the signed `.xpi` file attached to the [latest release](https://github.com/alcabeza/aai-instructor-report/releases/latest) | open it in Firefox, then **Add** (see [Firefox](#firefox)) |
| Safari (macOS) | not available yet | see [Safari](#safari) |

Except in Edge (store) and Firefox (signed file), the extension is installed as an *unpacked extension*, which requires **Developer mode**. The extensions page is `chrome://extensions`, `edge://extensions`, `brave://extensions`, `opera://extensions` or `vivaldi://extensions` depending on the browser; the steps below say `chrome://extensions`.

> Since Chrome 137, branded Chrome builds ignore the `--load-extension` command-line flag. A script therefore cannot install an unpacked extension silently: the **Load unpacked** click is always manual. The Windows installer automates everything else.

## Windows (installer)

1. Download and unzip `AAI-Report-Installer-vX.Y.Z.zip` (right-click > *Extract All*).
2. Double-click `Installer.bat`.
   If Windows shows *"Windows protected your PC"*, click **More info** then **Run anyway** (the script is not signed).
3. The installer:
   - copies the extension to `%LOCALAPPDATA%\AAIReport\aai-bilan` (a permanent location);
   - puts that path in the clipboard;
   - detects Chrome, Edge, Brave, Opera and Vivaldi, asks which one to use if several are installed, and opens its extensions page, plus File Explorer on the folder.
4. In the browser:
   1. Turn on **Developer mode** (top right; in Edge, at the bottom of the left panel).
   2. Click **Load unpacked**.
   3. Click the address bar of the folder dialog, paste (`Ctrl+V`), press `Enter`, then **Select Folder**.
5. Pin the extension: puzzle icon in the toolbar, then the pin next to **AAI Instructor Report**.

## Manual install (Windows, macOS, Linux)

1. Unzip `aai-instructor-report-extension-vX.Y.Z.zip` into a folder you will keep (not your Downloads folder if you clear it).
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `aai-bilan` folder (the one that contains `manifest.json`).
4. Pin the extension.

Chrome reads the folder every time it starts: do not delete or move it.

## First run

Reload your *Technical Instructor* page on the AAI portal if it was open before the installation (the content script is only injected into pages loaded after install). The **📊 My AAI report** button appears at the bottom right.

## Updating

- **With the installer:** run the new `Installer.bat`. It overwrites the files in place. Then click the circular **Reload** arrow on the extension card in `chrome://extensions`.
- **Manually:** replace the folder's contents with the new version, then click **Reload** on the extension card.

The extension ID stays the same as long as the folder path does not change, so the last stored report is kept.

## Uninstalling

1. `chrome://extensions` > **Remove** on the *AAI Instructor Report* card.
2. Delete the folder (`%LOCALAPPDATA%\AAIReport` if you used the installer).

## Known warnings

- At startup Chrome may show a banner about extensions in developer mode. This is expected for unpacked extensions; dismiss it.
- On managed (corporate) machines, IT may block Developer mode. See below.

## Microsoft Edge

The extension is published on Microsoft Edge Add-ons as a hidden listing: it does not appear in store searches and is reached by its link.

1. Open [AAI Instructor Report on Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/aai-instructor-report/nknbnhheghkhicokfkgcehifdgoedagl) **in Edge**.
2. Click **Get**, then **Add extension**.

No Developer mode is needed, and Edge installs updates automatically. If you installed an unpacked copy before, remove it from `edge://extensions` first, so that only one *My AAI report* button appears.

## Firefox

Firefox only installs extensions signed by Mozilla. The extension is signed by Mozilla as an *unlisted* add-on (self-distribution, free): it does not appear in searches on addons.mozilla.org, and is distributed as a signed `.xpi` file attached to each release (Firefox 140 or later).

1. Open the [latest release](https://github.com/alcabeza/aai-instructor-report/releases/latest) **in Firefox** and click the `.xpi` file.
2. Firefox asks whether to add *AAI Instructor Report*: click **Add**. If Firefox downloads the file instead, open the downloaded `.xpi` with Firefox (or drag it onto a Firefox window).
3. The add-on is permanent. To update it, install the `.xpi` of the new release the same way.

For maintainers: the `aai-instructor-report-firefox-vX.Y.Z.zip` package is the same code with a manifest adapted to Firefox. It is uploaded to addons.mozilla.org, which signs it automatically and returns the `.xpi` to attach to the release. To test without signing, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and select `manifest.json` in the unzipped folder; the add-on is removed when Firefox closes.

At first use, if Firefox shows a puzzle icon or asks for access to `portal.aai.aws.training`, allow it: the extension only reads that site.

## Safari

Safari uses the same web-extension code, but it must be wrapped in a macOS app built with Xcode (`xcrun safari-web-extension-converter`) on a Mac, then signed with an Apple Developer account (paid yearly membership) to be distributed. This is not provided yet. Safari users can use the extension in Chrome, Edge or Firefox on their Mac.

## Corporate deployment

For a one-click install without Developer mode, the extension must be published on the Chrome Web Store, publicly or as *unlisted*. Once published:

- instructors install it with **Add to Chrome** and receive updates automatically;
- IT can force-install it on managed Windows machines with the `ExtensionInstallForcelist` Chrome policy, using the Web Store extension ID.

Publishing requires a Chrome Web Store developer account (one-time registration fee) and a review by Google. The listing will need a description, screenshots (see `docs/images/`, generated from fictional data) and a privacy statement (see [privacy.md](privacy.md)).
