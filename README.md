# Wildhaven — The Shard Isles

A lightweight, mobile-friendly Three.js survival prototype. It includes procedural island terrain, gathering, creature befriending, combat, crafting, inventory, save/load, touch controls, menus, and settings.

## Run in a browser

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Controls

- **Desktop:** WASD move, Shift sprint, Space jump, E interact, mouse-drag camera, Escape pause.
- **Mobile:** left joystick moves, drag the scene to look, and use the right-side action buttons.

## Android APK (Cordova)

From the project directory:

```bash
npm install -g cordova
cordova create wildhaven-app com.example.wildhaven "Wildhaven"
cd wildhaven-app
cordova platform add android
```

Copy this project's `index.html`, `styles.css`, `game.js`, and assets into `wildhaven-app/www/` (replace the generated folder contents). Ensure Android cleartext and internet access are allowed if the app loads Three.js from CDN; for reliable builds, package `three.module.js` locally and update the import map.

Then build:

```bash
cordova build android
# Debug APK:
cordova build android --debug
```

The APK is generated under:

```text
wildhaven-app/platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

For a release APK, configure an Android keystore and use Android Studio or Cordova release signing. Keep this project at a 1280×720 or 16:9 minimum target for touch controls, and test WebGL support on the target device.

## Saving

Progress is stored in browser `localStorage` under `wildhaven-save`. Use the save button or a safe-exit event to persist the current expedition.
