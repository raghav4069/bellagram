# Bellygram

Bellygram is an Instagram-style social app with a Node.js/Express API, PostgreSQL database, browser frontend, and Docker deployment.

## Included in this update

- Refreshed post/reel comment presentation.
- Profile photo upload and display, with a neutral placeholder when no photo is set.
- Story row showing only the user's story action and available stories; no topic/category chips.
- Create menu with exactly **Post**, **Reel**, **Story**, and **Cancel**.
- Icons beside settings entries.
- Accessibility theme picker: Instagram-style default, Rose, Ocean, Forest, Sunset, Lavender, Midnight, and iPhone-inspired Glass; includes Reset theme.
- Account deletion requires the account password on the server.
- Clickable follower/following counts with list dialogs.
- Admin controls to grant or remove a manual blue tick.
- Pending private-account follow requests appear in the Messages sidebar with Confirm and Ignore actions.
- Updated Bellygram logo.
- Notes editor with text, emoji selection, and background colour controls.

## Important music limitation

Spotify search uses the official Web API when `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` are configured on the server. Songs and eligible music videos play through Spotify's official embed; playback availability depends on Spotify's rules and the listener's account. Spotify content is not provided as synchronized background audio for uploaded videos or stories.

## Run locally

1. Install Node.js and Docker Desktop.
2. Copy `.env.example` to `.env` and set `DB_PASSWORD` and a long `JWT_SECRET`.
3. Run:

```bash
docker compose up -d --build
```

4. Open `http://localhost:3000`.

## Deployment

See [DEPLOY.md](DEPLOY.md) for GitHub and Freestyle deployment steps. The app listens on port **3000**.

## Validation status

JavaScript syntax checks passed for `public/app.js`, `growth.js`, `server.js`, `account.js`, and `social.js`. This environment did not have Docker, PostgreSQL, or installed npm dependencies, so live database, browser end-to-end, and Freestyle deployment tests could not be run.


### Spotify and reels

The Create (+) menu includes Instagram Reel links and Spotify music/video links. Spotify catalog search is enabled by setting `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in the server `.env`; without those keys, Spotify links can still be pasted and embedded. Playback is provided by Spotify's official player and may depend on the listener's account and region. Spotify content is not synchronized as background audio with uploaded videos or stories. YouTube Shorts refresh every three hours, and the reels feed is varied per account.
