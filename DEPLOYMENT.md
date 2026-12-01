# Chromelite website: going live on chromelite.co.ug (Contabo VPS)

**Your Mac → GitHub → Vercel (staging) → Contabo VPS (live at https://www.chromelite.co.ug)**

```
 Your Mac (VS Code)        GitHub                          Vercel (STAGING)             Contabo VPS (PRODUCTION)
 edit + npm run dev ─push─▶ develop ──auto build──────────▶ chromelite.vercel.app
                              │  happy? Pull Request develop → main
                              ▼
                            main ──GitHub Action──▶ your approval ──SSH upload──▶ /var/www/chromelite
                                                                                https://www.chromelite.co.ug
```

The server runs **Nginx**, which serves the exported website files. A free **Let's Encrypt** certificate provides HTTPS and renews itself. Each deploy goes into a new release folder, and the site switches to it in one step, so visitors never see a half-uploaded site. The last five releases are kept for instant rollback.

Later, the ERP will sit on the same server at `erp.chromelite.co.ug`.

---

## Step 1: Order the server

At **contabo.com**, order a **Cloud VPS 10** (4 vCPU, 8 GB RAM):

- **Region:** European Union (closest to Uganda among Contabo's locations)
- **Image:** Ubuntu 24.04
- **Login:** set a strong root password

Contabo emails you the server's **IP address**, usually within an hour. In the commands below, replace `SERVER_IP` with it.

## Step 2: Point the domain at the server

Log in where you manage **chromelite.co.ug** (your .co.ug registrar's DNS panel). Add or replace these records:

| Type | Name / Host | Value | TTL |
|---|---|---|---|
| A | `@` (or blank) | `SERVER_IP` | 3600 |
| A | `www` | `SERVER_IP` | 3600 |

Remove any other `A` or `CNAME` records for `@` and `www`, for example an old parking page. Don't touch `MX` records, because those handle email.

DNS can take from a few minutes to several hours to update. To check, run this in Terminal on your Mac; it should print your server IP:
```
dig +short www.chromelite.co.ug
```

## Step 3: Create the deploy key (on your Mac)

GitHub Actions uses this key to upload the site. Run this in Terminal (it asks no questions):
```
ssh-keygen -t ed25519 -f ~/.ssh/chromelite_deploy -C "github-actions-deploy" -N ""
```
This creates two files: `~/.ssh/chromelite_deploy` (private, for GitHub only) and `~/.ssh/chromelite_deploy.pub` (public, for the server).

## Step 4: Set up the server (about 5 minutes)

From your project folder on the Mac, upload the setup files and the public key:
```
scp server/setup-server.sh server/nginx-chromelite.conf root@SERVER_IP:/root/
scp ~/.ssh/chromelite_deploy.pub root@SERVER_IP:/root/deploy_key.pub
```
(The first connection asks *"Are you sure you want to continue connecting?"*: type `yes`, then enter the root password from Contabo.)

Then log in and run the setup:
```
ssh root@SERVER_IP
bash /root/setup-server.sh
```

The script:
- updates Ubuntu and turns on automatic security updates
- installs Nginx and Certbot
- creates a `deploy` user that can only upload the website
- sets up the firewall (SSH, HTTP and HTTPS only) and fail2ban, which blocks password-guessing attempts

When it finishes, open `http://SERVER_IP` in your browser. You should see a "Chromelite Technologies, our new website is on its way" page.

## Step 5: Turn on HTTPS

Once `dig +short www.chromelite.co.ug` shows your server IP (Step 2), run this on the server, still logged in as root:
```
certbot --nginx -d chromelite.co.ug -d www.chromelite.co.ug --redirect --agree-tos -m tech@chromelitedigital.co.ug --no-eff-email
```
Now `https://www.chromelite.co.ug` shows the placeholder with a padlock. `chromelite.co.ug` and all `http://` addresses redirect to it. Type `exit` to leave the server.

## Step 6: Give GitHub the keys

On GitHub, open **Andrew-Kyeyune/chromelite › Settings › Environments › production**. Create the environment if it doesn't exist, and tick **Required reviewers** with yourself as reviewer. Under **Environment secrets**, add:

| Secret | Value | How to get it (on your Mac) |
|---|---|---|
| `SSH_HOST` | your server IP | from Contabo's email |
| `SSH_USER` | `deploy` | type it as shown |
| `SSH_PRIVATE_KEY` | the whole private key, including the BEGIN and END lines | `cat ~/.ssh/chromelite_deploy`, then copy everything |
| `SSH_KNOWN_HOSTS` | the server's fingerprint | `ssh-keyscan -H SERVER_IP 2>/dev/null` and copy all lines |

If you created `FTP_SERVER`, `FTP_USERNAME` or `FTP_PASSWORD` earlier, delete them; they're no longer used.

## Step 7: Publish the website

1. Commit the updated files (this guide, `server/`, and the new `.github/workflows/deploy-production.yml`) to `develop` and push. Check that staging still looks right.
2. On GitHub, open a **Pull request: base `main` ← compare `develop`**, wait for the green Build check, then click **Merge pull request** (choose *Create a merge commit*).
3. Go to **Actions › Deploy to production**, click **Review deployments › Approve and deploy**.
4. After 2–3 minutes, visit **https://www.chromelite.co.ug**. 🎉

From now on, every merged pull request into `main` updates the live site, after your approval.

---

## After going live

- **Google:** add `https://www.chromelite.co.ug` in Google Search Console and submit `https://www.chromelite.co.ug/sitemap.xml`. Also update the website link on your Google Business Profile and social media pages.
- **Old domain:** if `chromelitedigital.co.ug` has ever shown a website, point it at the same server and redirect it to the new address so Google and old links follow. Ask me for the two extra Nginx lines.
- **Email is separate:** `tech@chromelitedigital.co.ug` keeps working as before. Changing the domain's `A` records doesn't affect email (`MX` records).

## Rolling back a bad release

On the server (`ssh root@SERVER_IP`):
```
ls /var/www/chromelite/releases                 # releases are named by date and time
ln -sfn /var/www/chromelite/releases/<OLDER-RELEASE> /var/www/chromelite/current
```
The change is instant; no restart is needed. Then fix the problem on `develop` and deploy again as usual.

## Useful server commands

```
systemctl status nginx          # is the web server running?
nginx -t && systemctl reload nginx   # test and apply Nginx config changes
certbot certificates            # see certificate expiry (renewal is automatic)
tail -f /var/log/nginx/error.log     # watch for errors
```
