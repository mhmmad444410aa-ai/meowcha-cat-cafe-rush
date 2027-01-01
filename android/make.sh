set -eu
T=${TOOLS:-./android-15}
J=${ANDROID_JAR:-./android-35/android.jar}
mkdir -p classes assets
cp "$1" assets/index.html
java -jar ecj.jar -proc:none -source 1.8 -target 1.8 -bootclasspath "$J" -d classes Game.java
"$T/d8" --lib "$J" --min-api 26 --output . classes/game/meowcha/rush/*.class
"$T/aapt2" compile --dir res -o drawable.zip
"$T/aapt2" link -I "$J" --manifest AndroidManifest.xml -A assets -o raw.apk drawable.zip
zip -q raw.apk classes.dex
"$T/zipalign" -f 4 raw.apk aligned.apk
"$T/apksigner" sign --ks demo.jks --ks-pass env:KEYPASS --out Meowcha.apk aligned.apk
"$T/apksigner" verify --verbose Meowcha.apk
"$T/aapt" dump badging Meowcha.apk|head -8
