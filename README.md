# Meowcha: Cat Cafe Rush 3.2

<img src="android/res/drawable-nodpi/icon.png" width="112" alt="Meowcha cat barista">

Serve the first cat in line by dragging its order onto it, or tap the food and then the cat. Play nine shifts across three cafés, unlock upgrades and outfits, or try Survival with three hearts.

## Play offline

Build the game with the commands below, then open Meowcha-Cat-Cafe-Rush.html in a modern WebGL 2 browser. Everything is embedded. Avoid chat preview panes that block JavaScript. On a local web server use the same origin each time to keep browser progress. A downloaded file may have separate storage depending on its browser and path.

## Rebuild
Use Node.js 22 or newer with npm. Run npm ci and bash build.sh.
The HTML template is `index`. The Blender mesh data is in data.json. The other embedded assets are in icons.json and media.json. See [asset credits](CREDITS.md).
Optional smoke tests use Chromium at /usr/bin/chromium and Python Playwright. Run bash test.sh. They use a controlled frame clock with rendering disabled to test input and game rules. Check visual appearance separately on real hardware.

## Android offline test package
This build uses the Android System WebView with DOM storage and no internet permission. It targets SDK 35, minimum API 26, and needs current WebView with WebGL 2 and DecompressionStream. Game data is stored in the app sandbox separately from browser data. Do not uninstall the app to update it if you want to keep progress. Updates require the same signing key. The preview key is not included in source. Choose your own private key before distribution.

Rebuild on Linux with Java 21 and zip. Build the web game first. In android/ place ECJ 3.39.0 as ecj.jar, set TOOLS to the absolute Android SDK build-tools 35.0.0 directory and ANDROID_JAR to platforms/android-35/android.jar. Place your signing keystore at demo.jks and export its password via KEYPASS. Run bash make.sh ../Meowcha-Cat-Cafe-Rush.html. This creates Meowcha.apk for sideload tests. No store publishing configuration is included.
https://developer.android.com/tools/releases/build-tools
https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.39.0/
https://developer.android.com/develop/ui/views/layout/webapps/webview

## Test on physical devices
Try a cold start in airplane mode, drag and tap orders, background/resume, rotate, finish a shift, claim the stamp and reopen. In Pause, FPS shows a recent average after at least 22 game frames. Lite reduces pixel resolution when the frame rate stays low. Check on both a budget Android and a current device, including 10 minutes of continuous play. Local daily gifts use device calendar dates. Tests in this package do not establish physical device performance.
