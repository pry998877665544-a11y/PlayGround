# MONSTER ISLAND – SURVIVAL KINGDOM

A playable, original browser-based 3D survival prototype built with Three.js. It runs directly from a static web server and is designed around touch-friendly mobile controls. No framework build step is required.

## Play locally

```sh
python3 -m http.server 3002
```

Open <http://localhost:3002>. Three.js is loaded from jsDelivr, so an internet connection is needed on first load. The prototype creates an explorable island with forest, river, beach, desert, highland and volcanic areas; gathering resources; three original befriendable creature types plus a boss; survival stats; crafting/building; day/night and weather; inventory, map, settings and local save/continue.

### Controls

- **WASD / arrow keys:** move; **Shift:** sprint; **Space:** jump
- **E:** gather or befriend a nearby creature; **F:** attack
- **I:** inventory and crafting; **C:** companions; **M:** map; **B:** build menu; **F5:** save
- **Right mouse drag:** camera look
- On touch screens use the left joystick, right-side jump/attack/interact/build buttons, and bottom quick bar.
- Gather five wood and three stone to make a shelter. Berries can be gathered and offered twice to a nearby creature; eat them from the pack to restore hunger. Drink from the river/shore through the pack menu.

## Android APK export

This repository is currently a static web game, not a native Android/Gradle project. For an APK, wrap it with Capacitor:

1. Install Node.js and Android Studio with Android SDK/platform tools.
2. In a copy of this project, run `npm init -y` and `npm install @capacitor/core @capacitor/cli @capacitor/android`.
3. Set the Capacitor `webDir` to a folder containing `index.html` and copy the game file there (include any local assets you add).
4. Run `npx cap add android`, `npx cap sync android`, then `npx cap open android`.
5. In Android Studio select **Build → Build Bundle(s) / APK(s) → Build APK(s)**. For a release, configure signing and use **Generate Signed Bundle / APK**.

The current prototype's Three.js module is fetched from a CDN. For offline play, vendor the Three.js module into the app assets and update the import URL before building. Test performance and input on the target device; the scene is procedural and low-poly, with capped device pixel ratio and mobile-friendly resolution, but this prototype has not been profiled on Android hardware.
