# Cafetero — Android App

Two ways to produce the installable APK (**`Cafetero-App.apk`**):

## 1. No-SDK build (recommended, used for the shipped APK)
Uses the system Android build tools (`aapt`, `dx`, `zipalign`, `apksigner`)
via the Debian `android-sdk-build-tools` packages — no full Android SDK download
needed. Runs in this repo and on any Ubuntu/GitHub Actions runner.

```bash
sudo apt-get install -y android-sdk-build-tools android-sdk-platform-tools aapt
bash build-apk.sh
# -> dist/Cafetero-App.apk  (installable on Android 5.0+ / API 21+)
```

The app is a full-screen WebView launcher that opens the deployed Cafetero PWA.
Set the launch URL in `build-apk/res/values/strings.xml` (`app_url` → `https://YOUR-HOST/client`).

## 2. Android Studio / Gradle (TWA)
The `android/` folder is a standard **Trusted Web Activity** Gradle project
(requires the full Android SDK + `./gradlew`):

```bash
cd android
./gradlew assembleRelease   # -> android/app/build/outputs/apk/release/Cafetero-App.apk
```

Replace `HOST` in `android/app/src/main/res/values/strings.xml` and
`android/app/src/main/AndroidManifest.xml` with your deployed domain, and host
`/.well-known/assetlinks.json` for the trusted (chrome-less) experience.

## Releasing
The GitHub Actions workflow `.github/workflows/android.yml`:
1. installs the Debian Android build tools,
2. runs `build-apk.sh`,
3. uploads **`Cafetero-App.apk`** as a release artifact + GitHub Release.
