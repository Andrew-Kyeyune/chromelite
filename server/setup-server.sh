#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu 24.04 VPS (Contabo) for the Chromelite website.
#
# Run as root on the server:
#   bash /root/setup-server.sh
#
# Before running, upload these three files to /root/ on the server:
#   setup-server.sh, nginx-chromelite.conf, deploy_key.pub (the GitHub Actions public key)
#
# Safe to run more than once.
set -euo pipefail

SITE_ROOT=/var/www/chromelite
DEPLOY_USER=deploy

[ "$(id -u)" -eq 0 ] || { echo "Please run as root."; exit 1; }
[ -f /root/deploy_key.pub ] || { echo "Missing /root/deploy_key.pub (upload it first)."; exit 1; }
[ -f /root/nginx-chromelite.conf ] || { echo "Missing /root/nginx-chromelite.conf (upload it first)."; exit 1; }

echo "==> 1/6 Updating the system and installing packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get -y -q upgrade
apt-get -y -q install curl nginx certbot python3-certbot-nginx ufw fail2ban unattended-upgrades rsync

echo "==> 2/6 Turning on automatic security updates"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> 3/6 Creating the '$DEPLOY_USER' user used by GitHub Actions"
if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "GitHub Actions deploy" "$DEPLOY_USER"
fi
install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" /home/$DEPLOY_USER/.ssh
install -m 600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" /root/deploy_key.pub /home/$DEPLOY_USER/.ssh/authorized_keys

echo "==> 4/6 Preparing $SITE_ROOT"
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$SITE_ROOT" "$SITE_ROOT/releases" "$SITE_ROOT/releases/initial"
if [ ! -e "$SITE_ROOT/current" ]; then
  cat > "$SITE_ROOT/releases/initial/index.html" <<'HTML'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chromelite Technologies</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Arial,sans-serif;background:#111;color:#fff;text-align:center}h1{color:#F2B6B9}</style></head>
<body><div><h1>Chromelite Technologies</h1><p>Our new website is on its way.</p></div></body></html>
HTML
  cp "$SITE_ROOT/releases/initial/index.html" "$SITE_ROOT/releases/initial/404.html"
  chown -R "$DEPLOY_USER:$DEPLOY_USER" "$SITE_ROOT/releases/initial"
  ln -sfn "$SITE_ROOT/releases/initial" "$SITE_ROOT/current"
  chown -h "$DEPLOY_USER:$DEPLOY_USER" "$SITE_ROOT/current"
fi

echo "==> 5/6 Configuring Nginx"
# Keep any HTTPS lines certbot already added on a previous run
if [ ! -f /etc/nginx/sites-available/chromelite ] || ! grep -q "managed by Certbot" /etc/nginx/sites-available/chromelite; then
  cp /root/nginx-chromelite.conf /etc/nginx/sites-available/chromelite
fi
ln -sfn /etc/nginx/sites-available/chromelite /etc/nginx/sites-enabled/chromelite
rm -f /etc/nginx/sites-enabled/default
sed -i 's/^\s*#\?\s*server_tokens.*/\tserver_tokens off;/' /etc/nginx/nginx.conf
nginx -t
systemctl enable --now nginx
systemctl reload nginx

echo "==> 6/6 Firewall (SSH, HTTP, HTTPS only) and brute-force protection"
ufw allow OpenSSH
ufw allow "Nginx Full"
ufw --force enable
systemctl enable --now fail2ban

IP=$(curl -4 -s https://ifconfig.me || hostname -I | awk '{print $1}')
cat <<MSG

Done. Visit http://$IP to see the placeholder page.

NEXT, once your DNS points chromelite.co.ug and www.chromelite.co.ug to $IP, run:

  certbot --nginx -d chromelite.co.ug -d www.chromelite.co.ug --redirect --agree-tos -m YOUR-EMAIL --no-eff-email

Certificates renew automatically.
MSG
