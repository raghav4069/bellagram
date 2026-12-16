# Android APK build

The APK is built by the repository's GitHub Actions workflow:

- Workflow: `.github/workflows/android-apk.yml`
- Build task: `gradle assembleDebug`
- Output: `android/app/build/outputs/apk/debug/app-debug.apk`
- Artifact name: `bellygram-debug-apk`

This file documents the existing build process. It does not change the app's configured backend host.
