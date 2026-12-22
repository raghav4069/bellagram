# Bellygram Admin for Android

A separate Android 10+ admin client and isolated Node.js API. It does not edit the main Bellygram web app files.

## Components

- `app/`: Android WebView shell and glass-style admin interface.
- `backend/`: separate API on port 4000, sharing the existing PostgreSQL connection.
- The API creates its own `bellygram_admin_accounts` table; it does not alter Bellygram's existing tables.
- First-admin setup is atomic: only one row with ID 1 can ever be created. Further setup requests are rejected.

## Start the API in Termux

From `~/bellagram/bellygram`:

```sh
cd admin-android/backend
npm install
set -a
. ../../.env
set +a
export ADMIN_PORT=4000
node server.js
```

The environment must provide `DATABASE_URL`, `ADMIN_SETUP_SECRET` (at least 24 characters), and either `ADMIN_JWT_SECRET` or an existing `JWT_SECRET` of at least 32 characters. Keep all secrets in the local `.env` only. The one-time setup key is required in the app during first-account creation; it prevents an unknown visitor to the public tunnel from claiming the admin account first. After the first account is created, setup remains closed even if the key is reused.

The API expects the existing Cloudflare Tunnel for `abellygram.toxic.qzz.io` to forward HTTPS traffic to local port 4000. Check that tunnel configuration before using the app.

## Build

The repository workflow `.github/workflows/build-admin-android.yml` builds the APK on GitHub Actions. Download the generated `bellygram-admin-debug-apk` artifact from the workflow run.

Minimum Android version: Android 6.0 (API 23), including the Galaxy J8 on Android 10.
