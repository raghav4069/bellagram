# Bellygram Cloudflare migration

This directory ports the Bellygram backend from the Express/PostgreSQL implementation in the repository into Cloudflare Workers, D1 and R2. The existing Node server remains intact as the rollback target.

## Target architecture

- **Workers**: HTTP API and static web app.
- **D1**: SQLite database, using the translated schema in `schema.sql`.
- **R2**: media objects (replacing the old disk-backed upload directory).
- **Durable Objects**: planned authenticated WebSocket sessions and call signaling. These are not implemented in this stage.

## Implemented in the API-core stage

The Worker now contains initial implementations for:

- `GET /health`
- `POST /api/register` and `POST /api/login`, including bcrypt-compatible password verification, the existing 13+ registration rule and HS256 JWTs.
- `GET /api/me`
- `GET /api/posts`, with private-account, approved-follow, close-friends, block and mute filtering.
- `POST /api/posts`, accepting text or multipart media uploads to R2 (50 MB limit; JPG, PNG, WebP, MP4 and WebM).
- `GET/POST /api/messages/:username`, including block and message-preference checks.
- `GET /api/search`
- `GET /uploads/*`, serving R2 objects.

This is deliberately a partial port. Every other API route continues to return an explicit 501 response; do not treat the Worker as a complete replacement backend.

## Not yet implemented

- Remaining endpoints in `server.js`, `discover.js`, `social.js`, `account.js` and `growth.js`: follows/requests, profiles, settings, lists, likes, comments, saves, reels, stories, notes, reports, admin functions and activity views.
- Avatar, story, reel, thumbnail and unified upload workflows.
- Authenticated WebSocket notifications, chat push and WebRTC call signaling using Durable Objects.
- Background YouTube refresh and Spotify search.
- Automated integration tests and end-to-end Android WebView validation.

## Deployment requirements

Before staging deployment, create a **new staging** D1 database and R2 bucket in the intended Cloudflare account, then replace the placeholder D1 database ID in `wrangler.jsonc`. Bindings are named `DB` and `MEDIA`.

Set `JWT_SECRET` as an encrypted Worker secret (minimum 32 characters). Keep all provider credentials encrypted; never commit secrets or paste them into source files.

Apply `schema.sql` only to the new staging D1 database. Do not point production traffic at an empty D1 database.

## Production data migration

The original app stores production accounts, messages and other records in PostgreSQL and media in the old server's upload volume. GitHub contains application source and schema, not those production records or media.

A verified PostgreSQL export and upload backup are required to:
1. Transform and import the real records into D1.
2. Copy every referenced upload into R2 while preserving stable URLs.
3. Reconcile row counts, foreign keys and representative account/feed/message records.

The old Freestyle host is currently unavailable, so this stage cannot migrate production data. Do not reset passwords, create a blank production database, or change the Android host as a workaround.

## Acceptance gates before cutover

1. Finish every API route and the Durable Object WebSocket/call implementation.
2. Provision staging D1/R2 and configure Worker secrets without exposing them in source.
3. Run API tests for authentication, feed visibility, private profiles, blocks, close friends, messages, uploads and account lifecycle.
4. Import a verified backup and reconcile all records and media.
5. Test chat, calls, media playback and the Android WebView on multiple devices/networks.
6. Prepare a rollback plan, then only change the production route and Android `app_host` after explicit validation.

The existing Express server and Android host are intentionally unchanged.

## Account-feature stage (in review)

The follow-up branch adds D1-backed implementations for settings validation and persistence, private-account toggling (including approving pending followers when made public), blocked/close/restricted/muted lists, post/reel save toggles, liked-content activity, post likes and notifications, account activity lists, and user reports. This remains a partial migration: comments, profile/follow flows, reels/stories/notes, remaining upload workflows, messaging requests, and WebSocket chat/call signaling still need implementation and testing. No staging resources or production traffic have been changed.
