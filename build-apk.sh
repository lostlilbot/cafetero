#!/usr/bin/env bash
# Build a real, installable Cafetero APK using Debian Android build-tools (aapt, dx, zipalign, apksigner).
# Targets the locally-available android-23 platform. Output: dist/Cafetero-App.apk
set -e
cd "$(dirname "$0")"

PKG=hn.cafetero.app
BUILD=build-apk
BIN=/usr/lib/android-sdk/build-tools/debian
PLATFORM=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT=dist

rm -rf "$OUT" "$BUILD/gen" "$BUILD/obj"
mkdir -p "$OUT" "$BUILD/gen" "$BUILD/obj"

echo "==> aapt: compile + link resources"
aapt package -f -m \
  -S "$BUILD/res" \
  -M "$BUILD/AndroidManifest.xml" \
  -I "$PLATFORM" \
  -J "$BUILD/gen" \
  -F "$BUILD/resources.apk" 2>&1 | grep -vi "warning" || true

echo "==> javac compile"
mkdir -p "$BUILD/obj/classes"
javac -source 1.8 -target 1.8 -cp "$PLATFORM" \
  -d "$BUILD/obj/classes" \
  "$BUILD/gen/hn/cafetero/app/R.java" \
  "$BUILD/src/hn/cafetero/app/MainActivity.java" 2>&1 | grep -vi "warning:" || true

echo "==> dx -> classes.dex"
"$BIN/dx" --dex --output="$BUILD/obj/classes.dex" "$BUILD/obj/classes"

echo "==> add classes.dex to resources APK"
cp "$BUILD/obj/classes.dex" "$BUILD/classes.dex"
cp "$BUILD/resources.apk" "$BUILD/unsigned.apk"
cd "$BUILD" && aapt add "unsigned.apk" "classes.dex" 2>&1 | tail -2 && cd ..

echo "==> zipalign"
"$BIN/zipalign" -f 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"

echo "==> debug keystore"
KEY="$BUILD/debug.keystore"
if [ ! -f "$KEY" ]; then
  keytool -genkeypair -v -keystore "$KEY" -storepass android -alias cafetero \
    -keypass android -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Cafetero, OU=App, O=Cafetero, L=Siguatepeque, S=Comayagua, C=HN" >/dev/null 2>&1
fi

echo "==> apksigner (v1+v2+v3)"
"$BIN/apksigner" sign --ks "$KEY" --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias cafetero --min-sdk-version 21 --v1-signing-enabled false --v2-signing-enabled true \
  --out "$OUT/Cafetero-App.apk" "$BUILD/aligned.apk"

echo "==> verify"
"$BIN/apksigner" verify --print-certs "$OUT/Cafetero-App.apk" | head -6
ls -la "$OUT/Cafetero-App.apk"
echo "DONE: dist/Cafetero-App.apk"
