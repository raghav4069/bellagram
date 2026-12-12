#!/usr/bin/env bash
# Run on the NEW Ubuntu VPS:  bash migrate-vps.sh your.domain.name
# Optional backups in $HOME: belly.sql  uploads.tgz  belly.env  (from the old server)
set -euo pipefail
DOMAIN="${1:?usage: bash migrate-vps.sh your.domain.name}"
cd "$(dirname "$0")"
command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER" || true
D="sudo docker"
# secrets: reuse the old ones so logins keep working
if [ -f ~/belly.env ]; then cp ~/belly.env .env
elif [ ! -f .env ]; then printf 'DB_PASSWORD=%s\nJWT_SECRET=%s\nYOUTUBE_API_KEY=\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 32)" > .env; fi
chmod 600 .env
$D compose up --no-start
if [ -f ~/belly.sql ]; then
  $D compose up -d db; sleep 15
  $D compose exec -T db psql -U belly belly < ~/belly.sql
fi
if [ -f ~/uploads.tgz ]; then
  $D run --rm -v bellygram_uploads:/data -v "$HOME":/in alpine tar xzf /in/uploads.tgz -C /data
fi
$D compose up -d --build
# HTTPS reverse proxy (automatic certificate)
sudo mkdir -p /etc/caddy
printf '%s {\n    reverse_proxy 127.0.0.1:3000\n}\n' "$DOMAIN" | sudo tee /etc/caddy/Caddyfile >/dev/null
$D rm -f caddy >/dev/null 2>&1 || true
$D run -d --name caddy --restart unless-stopped --network host -v /etc/caddy/Caddyfile:/etc/caddy/Caddyfile -v caddy_data:/data caddy:2
sleep 10
$D compose ps; $D compose logs --tail=20 api
curl -s http://127.0.0.1:3000/health; echo
echo "Now open https://$DOMAIN/health"
