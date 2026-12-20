# Running KlimateX on our own server

| Part | Where |
|---|---|
| Website (`web/`) | Vercel |
| API, payout worker, Telegram bot, Postgres, daily backups | Our server, `deploy/docker-compose.yml` |
| Bank and carbon registry | The built-in simulation (`MODE=mock`) |

The hackathon platform supplied the bank sandbox, so without it payments, payouts, loans and registry
calls are simulated by the app itself. The website labels them as simulated. Setting `MODE=live` with a
real bank API's address and keys switches that back.

## First deployment

1. Point a name at the server, for example `api.example.com` (an A record). With no domain,
   `https://<ip-with-dashes>.sslip.io` works and can get a certificate.
2. Copy `.env.example` to `.env` and fill it in. `APP_ENV=production` is set by the compose file: it hides
   error details, refuses unsigned webhooks and requires a real `JWT_SECRET`.
3. Start the database and restore the data before the app first runs:

   ```bash
   docker compose up -d --wait db
   ```

   ```bash
   docker compose exec -T db pg_restore -U klimatex -d klimatex --no-owner --no-acl --exit-on-error --single-transaction < klimatex.dump
   ```

4. Start everything else:

   ```bash
   docker compose up -d --build --wait app worker backup
   ```

5. HTTPS. If nothing uses ports 80 and 443, `docker compose --profile https up -d` runs Caddy, which gets
   its own certificate. If the server already runs nginx, use `nginx.example.conf`.
6. Check `https://<api>/healthz` and `https://<api>/api/ledger/verify`.
7. Telegram allows one poller per bot. Stop the one on the laptop (`docker stop kx-tgapp`), then:

   ```bash
   docker compose --profile bot up -d bot
   ```

## The server we use now

`209.74.72.132` is a cPanel server with other sites on it. KlimateX lives in `/opt/klimatex` and uses
`docker-compose.host.yml`, because that server's firewall blocks Docker's private networks. Apache
forwards `https://209-74-72-132.sslip.io` to it from `conf.d/includes/post_virtualhost_global.conf`.

## Website on Vercel

Live at `https://klimatex-ng.vercel.app` (main) and `https://klimatex.vercel.app`. Some mobile networks can't
reach the Vercel addresses the second name uses, so share the first. Vercel builds the
`telegram-bot-and-money-flow` branch on every push; change that in the project's Git settings after merging.

Project root `web`, framework Next.js. Set `NEXT_PUBLIC_API_BASE` to the API address (it is built into the
pages, so redeploy after changing it). `NEXT_PUBLIC_ANDROID_APK` is the address of the Android download;
the page hides the button while it is empty. The website's own address must be `PUBLIC_BASE_URL` in `.env`.

## Updating

```bash
git pull && docker compose up -d --build --wait app worker
```

Migrations run when the app starts.

## Backups

A dump is written to `deploy/backups` when the stack starts and every 24 hours after that. Nothing removes
old ones. They are on the same machine as the database, so copy them somewhere else too:

```bash
scp <user>@<server>:klimatex/deploy/backups/*.dump ~/klimatex-backups/
```
