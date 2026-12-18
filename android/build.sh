#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
BT=${BT:-$ANDROID_HOME/build-tools/35.0.0}
JAR=${JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
out="$PWD/../SEALOOK-ON.apk"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp"/{classes,dex,app}
cp -r index.html manifest.json css js assets media *LICENSE.txt README.md "$tmp/app/"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -classpath "$JAR" -d "$tmp/classes" android/MainActivity.java
"$BT/d8" --lib "$JAR" --min-api 26 --output "$tmp/dex" "$tmp"/classes/com/episode/sealookon/*.class
"$BT/aapt2" compile --dir android/res -o "$tmp/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest android/AndroidManifest.xml -A "$tmp/app" -o "$tmp/base.apk" -0 mp4 -0 webm "$tmp/res.zip"
(cd "$tmp/dex" && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f -p 4 "$tmp/base.apk" "$tmp/aligned.apk"
export PASS=$(openssl rand -hex 24)
keytool -genkeypair -keystore "$tmp/test.p12" -keyalg RSA -alias test -keysize 2048 -validity 10000 -dname 'CN=SEALOOK ON Test' -storepass:env PASS
"$BT/apksigner" sign --ks "$tmp/test.p12" --ks-pass env:PASS --out "$out" "$tmp/aligned.apk"
"$BT/apksigner" verify --verbose "$out"
"$BT/aapt" dump badging "$out"|head -10
