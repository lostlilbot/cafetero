# Cafetero — Android App (TWA)

This wraps the **Cafetero** PWA (Next.js) into a native Android APK using a
**Trusted Web Activity (TWA)** — zero external SDKs, no trackers, tiny bundle.

## Result
- App name on home screen: **Cafetero**
- Generated APK file name: **Cafetero-App.apk** (easy to find/share)

## Build locally
```bash
cd android
./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/Cafetero-App.apk
```

## Build via GitHub Actions (recommended)
Pushing to `main` triggers `.github/workflows/android.yml`, which compiles the
APK and publishes it to a GitHub Release as **Cafetero-App.apk**.

## Configure before release
1. Deploy the Next.js app and note its HTTPS domain.
2. In `android/app/src/main/res/values/strings.xml` replace `HOST` in `asset_statements`.
3. In `android/app/src/main/AndroidManifest.xml` replace `HOST` in `DEFAULT_URL`
   (it currently points to `https://HOST/client`).
4. Host the Digital Asset Links file at `/.well-known/assetlinks.json` on that domain
   to enable the trusted (chrome-less) experience:
   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": { "namespace": "android_app",
       "package_name": "hn.cafetero.app",
       "sha256_cert_fingerprints": ["REPLACE_WITH_YOUR_SIGNING_CERT_SHA256"] }
   }]
   ```

Without the assetlinks file the app still works as a full-screen web view,
just with a browser bar.
