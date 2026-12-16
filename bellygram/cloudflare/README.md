# Bellygram Cloudflare migration

This directory is the first migration stage for the existing Bellygram app in `main`.

## Target architecture

- **Workers**: HTTP API and static web app.
- **D1**: SQLite database replacing the current PostgreSQL dependency after a data migration.
- **R2**: durable storage for avatars, post media, reels and stories (replacing local `UPLOAD_DIR`).
- **Durable Objects**: authenticated WebSocket sessions and call signaling.

The current Express server cannot be deployed unchanged to Workers: it depends on Node's HTTP server, Express middleware, `pg`, disk-backed Multer uploads and the `ws` server. The SQL schema also uses PostgreSQL-only types and syntax. This migration therefore needs a route-by-route port, not a change to the Android hostname alone.

## Current status

This PR deliberately establishes the D1 schema and deployment configuration without switching production traffic. The Worker currently exposes a health endpoint and serves the existing static frontend; API routes return an explicit `501` until their Cloudflare implementations are ported. **Do not deploy this as the production Bellygram backend yet.**

The Android app continues to use its existing host. No production Worker, D1 database, R2 bucket, domain, or secret was changed by this PR.

## Required environment bindings

Before a staging deployment, create a D1 database and an R2 bucket in the intended Cloudflare account, then replace the placeholder D1 database ID in `wrangler.jsonc`. Bindings are named `DB` and `MEDIA`.

Set `JWT_SECRET` as a Worker secret (minimum 32 characters). Do not commit secrets or paste them into source files. The legacy password hashes are bcrypt hashes; the authentication port must verify those hashes compatibly or use a controlled password-reset migration before switching users over.

## Data migration requirements

1. Export the live PostgreSQL database from the existing host or a verified backup.
2. Transform PostgreSQL-specific types and statements into the D1 schema in `schema.sql`.
3. Import and reconcile row counts, foreign keys, and representative user records in a staging D1 database.
4. Copy every referenced upload from the old upload volume or backup into R2, preserving a stable mapping from old `/uploads/...` paths to R2 object keys.
5. Port and test all API routes in `server.js`, `discover.js`, `social.js`, `account.js`, and `growth.js`, including privacy rules in `visible.js`.
6. Port authenticated chat and call signaling to Durable Objects and test reconnect, multi-device delivery, authorization, and call lifecycle.
7. Run end-to-end tests against staging before changing the Worker route or Android `app_host`.

The Freestyle host is currently unavailable, so this PR cannot export the live database or media. The GitHub repository contains application source and schema, not users' production data.

## Important compatibility checklist

- Preserve the existing 13+ account eligibility check and DOB validation.
- Preserve bcrypt password verification for existing accounts.
- Preserve all feed visibility, private-account, close-friends, block/mute, message-request and follow-approval rules.
- Preserve all post/reel/story/note/comment/save/report/admin endpoints.
- Enforce the existing 50 MB upload limit and accepted MIME types at the Worker/R2 boundary.
- Keep Spotify and YouTube credentials in encrypted Worker secrets/vars; never expose provider secrets to the browser.
- Keep the current backend running until the staging implementation passes acceptance tests and a rollback plan is ready.

## Local checks

From `bellygram/`:

```bash
npm test
npx wrangler dev --config wrangler.jsonc
```

The Worker health route is only a deployment smoke-test at this stage; it is not evidence that the complete Bellygram API has migrated.
