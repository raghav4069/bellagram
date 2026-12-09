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
- **Music:** notes currently store a track name or Spotify link as text. Full Spotify-catalog playback in the background is not included; that requires Spotify developer authorization and a compliant playback integration, plus user interaction. Browsers also restrict autoplay with sound.
- **Testing:** this package has had JavaScript syntax checks. It has not been run against a live PostgreSQL database or deployed to your Freestyle account from this environment. Run the commands above and inspect the API logs for deployment-specific errors.
