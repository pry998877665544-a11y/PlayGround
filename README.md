# PlayGround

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

## Monster Island prototype

Run locally with `npm install` followed by `npm run dev`. Create a production web build with `npm run build` (Vite writes it to `dist/`).

### Export an Android APK

The game is a browser-based Three.js prototype. To package it as an Android app with Capacitor:

1. Install Capacitor: `npm install @capacitor/core @capacitor/android` and `npm install -D @capacitor/cli`.
2. Initialize the project using your own reverse-domain app ID: `npx cap init "Monster Island" "com.example.monsterisland" --web-dir=dist`.
3. Build and create/sync the Android project: `npm run build`, `npx cap add android`, then `npx cap sync android`.
4. Open it in Android Studio with `npx cap open android`. Use **Build > Build Bundle(s) / APK(s) > Build APK(s)** to produce a debug APK; configure signing in Android Studio for a release APK.

After web changes, run `npm run build` and `npx cap sync android` again before rebuilding the APK.
