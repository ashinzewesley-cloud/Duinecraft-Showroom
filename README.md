# Duinecraft Showroom

A curated storefront for laptops, peripherals, displays and genuine software licences, plus a
separate, unlinked studio for changing products, prices, imagery and the seasonal theme.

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

## Studio (the admin)

The studio is kept apart from the storefront: nothing on the public site links to it, it is not in
`robots.txt`, it sends `noindex`, and the old `/admin` and `/login` URLs return 404.

- URL: `/studio` — bookmark it, since there is no button anywhere on the shop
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

## Deploying (Freebuff Sites)

The catalogue is kept in D1 and uploaded images in R2, so the site needs no writable disk and runs
as a deployable Worker bundle on Freebuff Sites — the cheap, always-on host this small shop uses.
The repo ships a local build script (`scripts/prepare-sites.mjs`) that turns the Next.js/OpenNext
output into the deploy manifest Sites expects.

1. Install the Freebuff CLI and sign in (`freebuff login`).
2. Run the build and package the bundle:

   ```bash
   bun run build
   node scripts/prepare-sites.mjs
   ```

   The manifest is written to `freebuff-sites-build/manifest.json`.
3. Create the site and deploy the preview environment:

   ```bash
   freebuff sites create duinecraft-showroom       # first time
   freebuff sites deploy duinecraft-showroom preview freebuff-sites-build/manifest.json
   ```
4. Publish the preview and then the production environment:

   ```bash
   freebuff sites set duinecraft-showroom preview published true
   freebuff sites set duinecraft-showroom production published true
   ```

   The live showroom is `https://duinecraft-showroom.<your-freebuff-site>`,
   `https://duinecraft-showroom-geekk8-preview.freebuff.site` being the preview deployed with this
   repository. Every push to the connected branch redeploys the preview automatically, so this README
   records where the deployed copy lives rather than how to reach Render's paid tiers.

### Secrets

The worker reads three values from the environment (set in the Sites dashboard, or in
`.secrets/<name>.txt` locally — they are gitignored):

```bash
ADMIN_PASSWORD=your-strong-password
ADMIN_SECRET=random-long-string          # signs sessions and codes
RESEND_API_KEY=re_...                    # email delivery
```

`ADMIN_OTP_EMAIL`, `ADMIN_OTP_PHONE`, `ADMIN_OTP_CHANNEL` and `OTP_FROM_EMAIL` are set on the
server and need no secrets file.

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

Everything you edit is stored in D1 on the running Worker:

- `store` — products (`products.json`), settings (`settings.json`) and theme (`theme.json`), each
  with a `.bak` snapshot written alongside.
- R2 (`FILES`) — any image the admin uploads through the product editor.

Back up the D1 database and the R2 bucket to keep the catalogue and imagery safe.
