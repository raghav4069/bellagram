# Bellygram — GitHub and Freestyle deployment

The web app and API listen on **port 3000**. Docker Compose starts the API and PostgreSQL database together. The first startup applies `schema.sql` automatically.

## 1. Upload the project to GitHub

1. Sign in to GitHub and create a new repository named `bellygram` (private is recommended).
2. Extract this ZIP on your computer.
3. Open a terminal in the extracted `bellygram` folder and run:

```bash
git init
git add .
git commit -m "Prepare Bellygram deployment"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/bellygram.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your GitHub username. If you upload through the GitHub website instead, use **Add file → Upload files** and upload the extracted project contents.

Do not upload `.env`, database data, or user uploads. `.gitignore` already excludes the local environment and data folders.

## 2. Create the Freestyle app/VM

1. Create a VM in your Freestyle account.
2. Install Docker Engine and the Docker Compose plugin on the VM if they are not already installed.
3. Clone your GitHub repository on the VM:

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/bellygram.git
cd bellygram
```

4. Create a `.env` file in the project folder:

```env
DB_PASSWORD=REPLACE_WITH_A_LONG_RANDOM_PASSWORD
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
YOUTUBE_API_KEY=
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
```

Use unique secret values; do not reuse or post them in chats or GitHub. Keep `.env` on the server only.

5. Start the app:

```bash
docker compose up -d --build
docker compose ps
docker compose logs --tail 50 api
```

6. Confirm the app responds inside the VM:

```bash
curl http://127.0.0.1:3000/health
```

It should return `{"ok":true}`.

## 3. Connect a Freestyle domain

In Freestyle, route your chosen domain to the VM's **HTTP port 3000**. If you use the Freestyle CLI and its TLS command is enabled for your account, the existing project setup notes use this pattern:

```bash
freestyle tls create --domain YOUR_DOMAIN --from public --to vm=YOUR_VM_ID,port=3000
```

Replace `YOUR_DOMAIN` and `YOUR_VM_ID` with the values shown in your Freestyle dashboard. The precise VM creation and domain-routing screens/commands can vary by Freestyle account and product version, so confirm the current command syntax in the Freestyle dashboard/docs before running it. Do not expose port 5432 publicly; PostgreSQL is only for the internal Docker network.

Open `https://YOUR_DOMAIN/health` after TLS/domain routing is ready.

## 4. Update the app later

After pushing code changes to GitHub, update the VM:

```bash
cd bellygram
git pull
docker compose up -d --build
docker compose logs --tail 50 api
```

## 5. Important notes

- **Port:** 3000 (HTTP inside the VM/container).
- **Persistent data:** Docker volumes `pg` (PostgreSQL) and `uploads` (profile photos, posts, reels, stories). Back up both before upgrades or VM changes.
- **Admin:** the default admin username is `raghavgaur`. Create that account during first setup. Do not share its password.
- **Music:** Spotify search requires `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` on the server. Playback is through Spotify's official interactive embed; it is not an unrestricted background soundtrack. Browser autoplay with sound may require a tap.
- **Testing:** this package has had JavaScript syntax checks. It has not been run against a live PostgreSQL database or deployed to your Freestyle account from this environment. Run the commands above and inspect the API logs for deployment-specific errors.

## Updating an existing Freestyle deployment

From the GitHub Codespaces repository root, update the project files, then run:

```bash
cd /workspaces/bellagram
git add bellygram
git commit -m "Improve reels, comments and mobile messaging"
git push origin main
```

On the Freestyle VM, run:

```bash
# Keep the existing server-side .env file; add Spotify values there if enabling search.
GIT_SSH_COMMAND="ssh -i ~/.ssh/bellygram_deploy -o IdentitiesOnly=yes" git -C /home/ubuntu/bellagram pull origin main
cd /home/ubuntu/bellagram/bellygram
docker compose up -d --build
docker compose ps
docker compose logs --tail=60 api
curl -i http://localhost:3000/health
```

The existing domain-to-VM TLS route should remain in place; no new VM or domain route is needed for an application code update.

### YouTube Shorts feed

The YouTube source is populated by the background sync in `discover.js`. Set `YOUTUBE_API_KEY` in the VM's `.env` to a Google Cloud API key with YouTube Data API v3 enabled, then restart the API:

```bash
nano .env
# set YOUTUBE_API_KEY=your_key_without_quotes
# save, then:
docker compose up -d --force-recreate api
docker compose logs --tail=80 api
```

The sync runs at startup and periodically. An empty key means the YouTube feed cannot be populated.

## Spotify search and player update (2026-12-10)

This update adds a Spotify platform in Reels and a Spotify search picker in the Create menu and Notes editor. Spotify search uses the official Web API with server-side Client Credentials; keep the Client Secret only in the server `.env` file. Create a Spotify developer app (subject to Spotify's current developer-account eligibility) and set these two additional values in the existing VM `.env`; keep the existing `DB_PASSWORD` and `JWT_SECRET` lines unchanged:

```dotenv
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
```

The compose file passes these values to the API container. After updating `.env`, rebuild the service:

```bash
docker compose up -d --build
```

If no Spotify credentials are configured, search will show a setup message, but users can still paste an ordinary `https://open.spotify.com/...` link and share it as a Spotify embed. Spotify decides which playback experience is available to each listener. Some tracks may have a music video in the official embed. This is not a way to stream Spotify audio as an unrestricted background soundtrack: Spotify playback remains in its official interactive player, and Spotify content must not be synchronized with user-uploaded video or story media. The Spotify Web Playback SDK has additional eligibility requirements, including Premium, and is not enabled here.

YouTube Shorts are refreshed from the configured YouTube Data API every three hours. The feed order is shuffled using the viewer's account ID and current hour, so accounts do not all receive the same first reel. The home feed now includes a mixed selection of public posts and reels. Reel players use a larger vertical layout; Instagram is shown in its official embed frame. Audible autoplay is controlled by browser policies, so a viewer may need to tap Play or unmute once.
