# Bellygram Android app shell

This Android app opens the existing Bellygram HTTPS site in an Android WebView. It does not create a second account system or database: sign-in, profiles, posts, and messages continue to use the existing server at https://bellygram.style.dev.

## Build an APK

The GitHub Actions workflow `.github/workflows/android-apk.yml` builds a debug APK when run manually or when Android files are pushed to main.

1. Open the repository's **Actions** tab.
2. Select **Build Bellygram Android APK**.
3. Choose **Run workflow**.
4. When it completes, open the run and download the **bellygram-debug-apk** artifact.
5. Extract the ZIP and install `app-debug.apk` on an Android test device.

This is an initial app shell, not a finished native calling implementation. Camera and microphone WebView permissions are enabled for the Bellygram HTTPS origin, ready for a later WebRTC calling feature. Actual call screens, signaling, TURN relay configuration, push notifications, and incoming-call handling still need to be implemented and tested before calls are available.

The APK uses the existing web app remotely; it requires an internet connection. It does not change the Freestyle database or server deployment.
