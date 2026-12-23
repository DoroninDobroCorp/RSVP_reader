# HummingRead: Speed Reader

**Website:** [HummingRead](https://hummingread.145.239.82.124.sslip.io/) · [Web reader](https://145.239.82.124.sslip.io/rsvp/) · [October release report](docs/RELEASE_2026-10-24.md)

**Optional Lite web preview:** [Русский](https://145.239.82.124.sslip.io/rsvp/lite.html?lang=ru) · [English](https://145.239.82.124.sslip.io/rsvp/lite.html?lang=en) · [Español](https://145.239.82.124.sslip.io/rsvp/lite.html?lang=es). A smaller bookshelf and reading UI; the full web reader stays available and shares the browser library. The minimal interface is also installed on the owner’s iPhone as 1.0 (3); [native installation and QA limits](docs/IOS_MINIMAL_BUILD3_2026-10-24.md). [Design and verification report](docs/LITE_PREVIEW_2026-10-24.md).

> **Free, open source, yours to modify.** HummingRead uses the [MIT license](LICENSE). See [contributing and personal builds](CONTRIBUTING.md), [current iOS launch gates](docs/IOS_LAUNCH_2026-10-24.md) and [App Store copy](docs/APP_STORE_COPY.md). Support: vladimir_doronin@icloud.com. The iOS app is being prepared for publication; no App Store availability is claimed.


HummingRead is a calm, local-first RSVP (Rapid Serial Visual Presentation) speed reader for EPUB, FB2/ZIP, DOCX, TXT, HTML, Markdown, RTF, pasted text, and optional public web articles. Pico—the hummingbird focus pilot—anchors a calm, graphic interface built around a still gaze and moving words.

This release features complete **Android R1 platform support** alongside **trilingual localization** across English (`en`), Russian (`ru`), and neutral international Spanish (`es`).

Tester preview: <https://145.239.82.124.sslip.io/rsvp/>. The website includes the deterministic unpacked Chrome tester ZIP. See `docs/TESTER_GUIDE.md` for the three-surface test scope and the honest iOS/Android distribution boundaries.

The release brand is **provisional pending owner/legal confirmation**. The current public URLs are tester-preview values. Existing native app identifiers stay unchanged until the owner approves and registers final identifiers.

## Surfaces and Languages

HummingRead is available across four primary surfaces with consistent trilingual localization in English (`en`), Russian (`ru`), and neutral international Spanish (`es`):

- **Web / PWA Reader**: Fully offline-capable progressive web application with static pre-rendered HTML body copy, locale route authority (`/`, `/ru/`, `/es/`), localized PWA manifests (`manifest.webmanifest`), local library storage, dark/light themes, and responsive RSVP player.
- **Native Android App**: Local-only native app shell powered by Capacitor 8.5, compiled with Java 21 and Gradle, targeting Android 16 (SDK 36). Operates with zero dangerous permissions, system document picker, and zero network telemetry.
- **Native iOS App**: Local-only native app shell powered by Capacitor iOS with zero network telemetry or cloud reliance.
- **Chrome Extension (Manifest V3)**: Extension popup and standalone reader for reading selection, extracted page text, or pasted text with localized manifests (`_locales/`).

## Browser reader

On the web, reading uses the same reader as the iPhone app (`lite.html`, the minimal design). The site (`/`, `/ru/`, `/es/`) keeps its home, composer and library. Opening a book for reading (Open reader, the continue card, a library row, a bookmark, a file or article import, the demo, the Chrome extension) saves its state and opens `lite.html?book=<id>&lang=<xx>`. The reader's back arrow returns to the site and keeps the place. Both pages use the same IndexedDB, and the reader opens offline once the site has been opened online.

To use the classic full reader in the browser, open the site with `?reader=classic` or set localStorage `hummingread_reader` to `classic`. Native apps and `lite.html` opened directly are not affected. Browser-reader tests live in `tests/test-web-reader.spec.js`; the classic specs opt out through `storageState` in `playwright.config.js`.

## What works

- **Android R1 Platform**: Capacitor 8.5 integration targeting SDK 36 (Java 21, Gradle, APK/AAB build targets). Features native system document picker import, back button & gesture navigation handling, native-safe backup export (Capacitor Share), offline sandboxed local storage, `allowBackup="false"` cloud backup exclusion, and cleartext traffic blocking with zero dangerous runtime permissions.
- **Trilingual UI & Localization**: Pre-rendered HTML body copy and route authority (`/`, `/ru/`, `/es/`), single-language legal policy pages (`privacy.html`, `support.html`, `acknowledgements.html`), localized Chrome Extension manifests (`_locales/`), localized PWA manifests, and key/placeholder parity across English (`en`), Russian (`ru`), and neutral international Spanish (`es`).
- **RSVP Engine**: One- or two-word RSVP with ORP (Optimal Recognition Point) focus, punctuation timing, explicit WPM control, 10-word rewind, exact scrubber, and anchored context on pause.
- **Local Library & Storage**: Local library, bookmarks, exact reading position, search, table of contents, backup/restore, light/dark themes, and offline PWA reopening.
- **Guided Demo**: Interactive 45-second demo available in all three supported languages teaching play, pause, rewind, scrub, and book import.
- **Native Mobile Shells (iOS & Android)**: Local-only reader shells with local books, native language matching, system file pickers, and offline performance without analytics or cloud tracking.
- **Chrome Extension**: Manifest V3 extension reading selected text, page text, or explicit paste in its own localized reader interface.
- **Optional Web Article Importer**: Strict HTTP(S) article URL importer with DNS pinning, redirect restrictions, content-type checks, size limits, and global-unicast SSRF protections (web surface only).

HummingRead controls presentation pace; it does not promise a particular improvement in comprehension or reading speed.

## Privacy boundaries and offline local-only guarantees

HummingRead operates under strict offline local-only privacy guarantees:

| Surface | Behavior |
| --- | --- |
| Web/PWA books and pasted text | Stored entirely locally in browser storage (IndexedDB/localStorage); no account required, no tracking, and no cloud sync. Core reading functions 100% offline. |
| Web article import | Sends the entered public URL to the first-party extraction service. The service fetches transiently, stores no article/library record, disables article access logging in the prepared nginx policy, and expires raw-IP abuse buckets after the hard limit. |
| Native Android | 100% local-only; article URL importer is absent, core reading operates fully offline in internal sandbox storage (`/data/data/team.ibet.paceflow`) with zero dangerous runtime permissions, `allowBackup="false"`, cleartext disabled, and no analytics or background data collection. |
| Native iOS | 100% local-only; article URL importer is absent, core reading operates fully offline with no analytics or background data collection. |
| Chrome standalone reader | Selection/page/paste text and reading progress remain strictly in local extension storage; zero background content transmission. |
| Chrome Quick Send | Sends the chosen payload only after the user presses the labelled secondary action; pending session data expires within ten minutes. |

See `privacy.html`, `docs/PRIVACY_POLICY.md`, `docs/GOOGLE_PLAY_COPY.md`, and `docs/DEPLOYMENT_RUNBOOK.md` for the exact policy and deployment match.

## Project Setup & Development

Prerequisites: Node.js 22+, JDK 21, and Android SDK (API 36 build-tools & platform-tools) for Android builds.

```sh
npm ci
npm start
```

The server defaults to `127.0.0.1:8081`. Override `HOST` and `PORT` only in a controlled environment; production remains loopback behind nginx.

## Build commands

- `npm run build:all`: Build web, extension, and native assets (iOS & Android).
- `npm run build:web`: Build the Web/PWA distribution in `dist/`.
- `npm run build:native`: Build web assets and sync Capacitor iOS and Android projects.
- `npm run build:extension`: Build the Manifest V3 Chrome extension package.

```sh
npm run build:all
npm run build:web
npm run build:native
npm run build:extension
```

### Android R3 Gradle Build & Release Packaging Commands

```sh
# Build Debug APK (API Level 36)
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export ANDROID_HOME=/opt/android-sdk
cd android && ./gradlew assembleDebug

# Build Unsigned Review Release AAB (Google Play bundle)
cd android && ./gradlew bundleRelease

# Assemble Durably Stored Server Release Artifacts & Evidence Summary
node scripts/package-release-r3.mjs

# Verify Artifact SHA-256 Checksums
sha256sum -c artifacts/android-r3/checksums.sha256
```

The server release package outputs durably stored binaries and evidence summaries under `artifacts/android-r3/` (and historical `artifacts/android-r2/HummingRead-R2-debug.apk` built via `package-release-r2.mjs`):
- `artifacts/android-r3/HummingRead-R3-debug.apk` (Debug Tester APK)
- `artifacts/android-r3/HummingRead-R3-review-UNSIGNED-NOT-FOR-UPLOAD.aab` (Unsigned Review AAB)
- `artifacts/android-r3/checksums.sha256` (SHA-256 Checksum Manifest)
- `artifacts/android-r3/evidence-summary.json` (Machine-readable evidence package with Git HEAD SHA)
- `artifacts/android-r3/validation-state.json` (100% assertions passed validation state)

## Testing and verification commands

- `npm run test:unit`: Run hermetic unit test suite (no network/SDK dependencies).
- `npm run test:web-built`: Test compiled web output under root `/` and subpath `/rsvp/`.
- `npm run android:test:emulator`: Run real API 36 phone & tablet emulator QA suite.
- `npm run test:extension`: Run end-to-end Chrome extension tests across EN, RU, and ES profiles.
- `npm run verify:android`: Verify Android package configuration, target SDK 36, Java 21, and zero dangerous permissions.
- `npm run verify:all`: Execute fail-closed master verification suite across all gates.

```sh
npm run test:unit
npm run test:web-built
npm run android:test:emulator
npm run test:extension
npm run test:production
npm run verify:android
npm run verify:all
```

`npm run build:web` creates `dist/` and the deterministic tester archive at `dist/downloads/hummingread-tester.zip`. The ZIP injects exactly the centrally configured preview origin; the tracked extension source has no host permission. Until Chrome Web Store review, it is a tester build to install unpacked—not a consumer-store download.

Production configuration is centralized in `product.config.json`. Preview builds intentionally allow the documented `sslip.io` and `example.invalid` owner gates. This command must fail until final domain/store URLs and owner approval are recorded:

```sh
HUMMINGREAD_RELEASE_MODE=production npm run verify:brand
```

## Emulator QA Instructions

To test the Android R1 native app build in an Android API 36 emulator:

1. **Ensure Prerequisites**: Android SDK Platform 36, Build-Tools 36.0.0, Java 21 (OpenJDK 21), and an x86_64 API 36 AVD image are installed.
2. **Start Emulator**:
   ```sh
   emulator -avd <avd_name> -no-window -no-audio &
   adb wait-for-device
   ```
3. **Build & Install Debug APK**:
   ```sh
   npm run build:native
   cd android && ./gradlew assembleDebug
   adb install -r app/build/outputs/apk/debug/app-debug.apk
   ```
4. **Launch Application**:
   ```sh
   adb shell am start -n team.ibet.paceflow/team.ibet.paceflow.MainActivity
   ```
5. **QA Verification Checklist**:
   - **Launch & UI**: Verify clean cold boot and warm resume in English, Russian, and Spanish.
   - **Navigation**: Test gesture and hardware back button behavior (closing modals/search before minimizing app at root).
   - **Document Import**: Trigger document picker; import synthetic EPUB, FB2, DOCX, TXT, HTML, Markdown, and RTF files without storage permission prompts.
   - **RSVP Playback**: Test ORP display, WPM adjustment, pause/resume context, 10-word rewind, and scrubber.
   - **Backup & Export**: Trigger native safe export via Capacitor Share and verify complete re-importability.
   - **Offline Air-Gap**: Ensure zero network calls occur and local library state persists across app recreations and restarts.

## Source-control and deployment safety

Work on a review branch, keep the production `main` checkout untouched, and never serve the repository root. The prepared unit runs direct Node as locked user `paceflow` on loopback; nginx exposes only `dist/`, keeps `/api/sync` at 404, makes `/api/article` POST-only/rate-limited/unlogged/no-store, and denies repository, data, native, test, dependency, and book paths.

Deployment is not automatic. The current tester preview was activated through `docs/DEPLOYMENT_RUNBOOK.md`; subsequent releases use the same versioned backup, activation, smoke-test, and rollback path without `git reset --hard`.

## Key artifacts

- Brand decision and visual rules: `docs/BRAND_DECISION.md`, `docs/BRAND_SYSTEM.md`
- Editable artwork and provenance: `assets/brand/`, `docs/ASSET_PROVENANCE.md`
- Chrome source and store notes: `chrome-extension/`, `docs/CHROME_EXTENSION.md`
- Android R3 Architecture: `docs/ANDROID_ARCHITECTURE.md`
- Android R3 Tester Guide: `docs/ANDROID_TESTER_GUIDE.md`
- iOS store copy and owner gates: `docs/APP_STORE_COPY.md`, `docs/APP_STORE_CHECKLIST.md`
- Google Play Store copy & Data Safety draft: `docs/GOOGLE_PLAY_COPY.md`
- Android package & privacy verifiers: `scripts/verify-android-package.mjs`, `scripts/verify-android-privacy.mjs`, `scripts/package-release-r3.mjs`
- Website, unpacked Chrome, iOS, and Android tester workflow: `docs/TESTER_GUIDE.md`
- Licenses: `docs/THIRD_PARTY_NOTICES.md`, `acknowledgements.html`
- Release evidence, checksums, and verification summary: `docs/RELEASE_EVIDENCE.md`
- Baseline and reconciliation: `docs/MISSION_BASELINE.md`, `docs/INTEGRATION_LEDGER.md`
