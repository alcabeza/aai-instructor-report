# Changelog

All notable changes to this project are documented here. Versions follow [semantic versioning](https://semver.org/).

## [1.5.0] - 2026-12-25

### Added
- French interface: report, portal button, extension name and description. The language selector on the report now offers five languages.
- Insights: suggestions for the coming months, worked out locally from the data already read (certification renewals, CSAT, response rate, courses to review or deliver, next AI badge).
- Golden Jacket: a tag when every active AWS certification required is held (12 until 31 December 2026, 11 afterwards; beta exams excluded), otherwise the certifications still missing.
- Chrome Web Store links in the README and the installation guide.

### Fixed
- Spanish report: the CSAT threshold in the chart caption uses the same decimal separator as the figures (4.75).

## [1.4.0] - 2026-12-11

### Added
- Latin American Spanish and Italian interface: report, portal button, extension name and description. The language selector on the report now offers English, Português (Brasil), Español (Latinoamérica) and Italiano.

## [1.3.0] - 2026-12-10

### Added
- Brazilian Portuguese interface: report, portal button, extension name and description. The language follows the browser, and a language selector on the report switches between English and Português (Brasil); the choice is remembered and also applies to the portal button.
- Numbers and dates formatted for the chosen language (for example 4,88 and 27 de novembro de 2026 in Portuguese).

## [1.2.0] - 2026-12-06

### Added
- Firefox package (`aai-instructor-report-firefox-vX.Y.Z.zip`), built from the same code with a Firefox manifest, ready to be signed on addons.mozilla.org.
- Windows installer: detects Chrome, Edge, Brave, Opera and Vivaldi and opens the chosen browser's extensions page.
- Installation guide for every supported browser.

## [1.1.0] - 2026-11-27

### Changed
- Interface in English (report, portal button, extension name, Windows installer).
- CSAT colour scale: green at or above 4.75, then orange to red down to 4.0. Applied to the indicator, summary, session dots and course bars.

### Added
- 4.75 threshold line ("Minimum to remain instructor") and shaded zone on the CSAT-per-session chart.
- Threshold reminder under the CSAT indicator.
- Windows installer (`installer/windows`).
- Preview harness with fictional data (`tests/preview`) and build script (`scripts/build.sh`).

## [1.0.0] - 2026-11-27

### Added
- First version (French interface): button on the portal's Technical Instructor page, collection of Delivery CSAT, Progress, Approved Courses, Ramping Courses, Certifications and Providers, report with indicators, charts, certifications, AI badges and catalogue, Print / PDF and JSON export.
