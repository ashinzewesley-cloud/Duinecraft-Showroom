# Duinecraft Showroom

A curated storefront for laptops, peripherals, displays and genuine software licences, with a
two-factor protected admin area for changing products, prices, imagery and the seasonal theme.

## Run it

```bash
bun install      # already done
bun run dev      # http://localhost:3000
```

For a production build:

```bash
bun run build
bun run start
```

## Admin

- URL: `/admin`
- Step one: the admin password
- Step two: a six-digit code sent to the owner's email or phone

Signing in needs both. The code expires after ten minutes, can be used once, and five wrong codes
cancel the attempt. Sessions last eight hours.

### Configuration

Copy `.env.example` to `.env` and set:

```bash
ADMIN_PASSWORD=your-strong-password
ADMIN_SECRET=random-long-string          # signs sessions and codes

ADMIN_OTP_EMAIL=ashinzew@gmail.com       # where codes go
ADMIN_OTP_PHONE=2348124708250            # 09124708250 in international form
ADMIN_OTP_CHANNEL=auto                   # auto | email | sms

RESEND_API_KEY=                          # email delivery
TERMII_API_KEY=                          # SMS delivery
```

Either provider is enough; `auto` prefers email.

### Turning on real email codes (Resend)

1. Create a free account at <https://resend.com/signup> **using ashinzew@gmail.com** — the test
   sender `onboarding@resend.dev` is allowed to deliver only to the address on the account.
2. In the dashboard open **API Keys → Create API Key**, permission *Sending access*, and copy the
   key (it is shown once).
3. Paste it into `.env` as `RESEND_API_KEY=re_...`, keeping `OTP_FROM_EMAIL` as it is.
4. Restart the dev server so the new variable is read, then run `bun run test:signin`.

The free plan sends 100 codes a day, which is far more than a shop needs. To send from your own
address instead (and to other recipients), verify a domain under **Domains**, publish the DNS
records it shows, and set `OTP_FROM_EMAIL=Duinecraft Showroom <codes@yourdomain.com>`.

Without a provider the site still runs locally: in development the code is shown on the sign-in
screen and printed to the server log. In production it refuses to sign anyone in until a provider
is configured.

### What the admin area covers

- **Products** — add, edit and delete listings; change prices inline, upload images, edit the web
  address, display order, stock, badge, featured status and visibility.
- **Themes** — apply a seasonal palette (Black Friday, Christmas, New Year, Valentine, Easter,
  Independence, Aurora, Studio Light) or fine-tune colours per theme.
- **Settings** — hero copy, announcement bar, currency symbol and contact details.

## Deploying (Render, with a persistent disk)

The site needs one long-running Node server with a writable disk: the catalogue is JSON on disk and
sign-in challenges are held in memory, so serverless hosts (Vercel, Netlify) would lose both.
The repo ships a `Dockerfile`, a `render.yaml` blueprint and `docker/entrypoint.sh` for exactly that.

1. Push this folder to a GitHub repository (or GitLab/Bitbucket).
2. In Render choose **New → Blueprint**, point it at the repository and apply `render.yaml`.
3. When prompted, fill the two secrets: `ADMIN_PASSWORD` and `RESEND_API_KEY`. `ADMIN_SECRET` is
   generated for you. The rest of the auth settings are already in `render.yaml`.
4. The first deploy gives you `https://<service-name>.onrender.com`. Every later push to the
   connected branch redeploys automatically.

The blueprint mounts a 1 GB disk at `/data` — Render requires a paid instance type (Starter) for a
disk, and disks only work with a single instance, which is why `numInstances: 1` is set. On the first
boot the entrypoint copies `data/*.json` from the image onto the disk; after that the disk is the
source of truth. Uploaded images go to `/data/uploads` (`DUINECRAFT_UPLOADS_DIR`) and are served by
the `/uploads/*` route, so they survive redeploys too.

On another Docker host (VPS, Fly.io, Railway) do the same by hand:

```bash
docker build -t duinecraft-showroom .
docker run -d --name showroom -p 80:3000 \
  -v /srv/showroom:/data \
  -e DUINECRAFT_DATA_DIR=/data \
  -e ADMIN_PASSWORD=... -e ADMIN_SECRET=... \
  -e ADMIN_OTP_EMAIL=ashinzew@gmail.com -e ADMIN_OTP_CHANNEL=email \
  -e RESEND_API_KEY=... -e OTP_FROM_EMAIL="Duinecraft Showroom <onboarding@resend.dev>" \
  duinecraft-showroom
```

Set `PORT` to change the listening port (defaults to 3000, or Render's `PORT`). Back up the disk:
the `data/*.json` files plus `uploads/` are the whole site.

## Security notes

- Signed, HTTP-only `SameSite=Strict` session cookie; `Secure` in production.
- The admin password is compared against an HMAC of both values, so timing and length reveal
  nothing about the real password.
- Password attempts, code requests and code checks are rate limited per client.
- Mutating API requests must be same-origin; admin and API responses are never cached and carry
  `noindex`.
- Security headers (CSP, frame denial, nosniff, referrer policy, HSTS) are set in `next.config.ts`.
- Uploads are restricted to image types under 8 MB and renamed on write.

## Where the content lives

Everything you edit is stored as JSON in `data/`:

- `data/products.json`
- `data/settings.json`
- `data/theme.json`

Each file keeps a `.bak` snapshot of the previous version, used automatically if a file is ever
damaged. Uploaded images are written to `public/uploads/` and served from there by the
`app/uploads/[name]` route; set `DUINECRAFT_UPLOADS_DIR` to move them somewhere else (the Docker
image points it at `/data/uploads`). Back up the `data/` folder and the uploads directory to keep
your catalogue safe.
