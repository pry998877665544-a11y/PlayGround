# Monster Island — Survival Kingdom

A playable browser-based Three.js survival prototype. It includes a procedural island, third-person movement, jump physics, gathering, crafting/building, creature bonding and following, combat, survival meters, day/night progression, inventory, local saves, map/settings/pause panels, and mobile controls.

## Run locally

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`. Use WASD to move, Space to jump, E to gather or bond, F to strike, and 1–3 for quick actions/building. Drag the world to rotate the camera.

## Android export

The project uses only browser APIs and can be wrapped with Android WebView or Capacitor:

1. Install Node.js and Android Studio.
2. From this folder, run `npm create capacitor@latest` or initialize a Capacitor app.
3. Set the web directory to this folder and add Android:

```bash
npx cap init "Monster Island" "com.wildheart.monsterisland"
npx cap add android
npx cap sync android
npx cap open android
```

Build the APK in Android Studio with **Build → Build APK(s)**. For a production release, create and use a signing key. Keep the app online or bundle the Three.js module locally if internet access is not guaranteed.

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Created using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/pry998877665544-a11y/PlayGround)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/pry998877665544-a11y/PlayGround)

- 🎮 [Open the project](https://go.ondev.store/pry998877665544-a11y/PlayGround).
- ✨ [Remix this project](https://go.ondev.store/pry998877665544-a11y/PlayGround?remix=1).
- 💻 [Explore the source](https://github.com/pry998877665544-a11y/PlayGround).
- 🛠️ [Check build runs](https://github.com/pry998877665544-a11y/PlayGround/actions).
- 🐛 [Report an issue](https://github.com/pry998877665544-a11y/PlayGround/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/pry998877665544-a11y).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
<!-- omgithub:readme:end -->
