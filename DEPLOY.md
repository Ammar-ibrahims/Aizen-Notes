# Going live on Cloudflare (free, no badge) — step by step

The whole site (website + API) runs as ONE free Cloudflare Worker.
Database stays on Neon, product photos stay on Cloudinary.

## 1. Upload the code to GitHub
In `D:\Aizen-Notes` run:

    git push

## 2. Create a free Cloudflare account
Go to https://dash.cloudflare.com/sign-up and sign up (Free plan).

## 3. Connect the GitHub repo
1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository**.
2. Connect GitHub and pick **Aizen-Notes**.
3. Settings:
   - Project name: `aizen-notes`
   - Production branch: `netlify-redesign`
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Root directory: leave empty (`/`)
4. Click **Create and deploy**. The first deploy builds the site.

## 4. Add the secret settings
Worker → **Settings → Variables and Secrets** → **Add** (type: **Secret**):

| Name | Value |
|---|---|
| `DATABASE_URL` | Your Neon link (the line with neon.tech in `.env`) |
| `JWT_SECRET` | The long random text in `.env` |
| `SMTP_USER` | `aizennotes.pk@gmail.com` |
| `SMTP_PASS` | The Gmail app password from `.env` |
| `CALLMEBOT_PHONE` / `CALLMEBOT_API_KEY` | Optional — only if you use WhatsApp alerts |

Optional WhatsApp chat button: **Settings → Build → Variables and secrets** → add
`VITE_WHATSAPP_NUMBER` (digits only, e.g. `923001234567`), then redeploy.

Then **Deployments → Retry/Redeploy** so the settings take effect.

## 5. Test on the free link
Open `https://aizen-notes.<your-name>.workers.dev`:
- `/api/health` → `"database":"connected"`
- Products show, place a small test order, the email arrives
- `/admin` login works

## 6. Change the admin password (do this before going live)
In `D:\Aizen-Notes` run:

    node scripts/set-admin-password.js admin "YourNewStrongPassword"

## 7. Move aizennotes.com to Cloudflare
1. Cloudflare dashboard → **Add a domain** → `aizennotes.com` → **Free** plan.
   Cloudflare copies your existing DNS records.
2. Cloudflare shows **2 nameservers**. In GoDaddy → your domain → **DNS → Nameservers → Change** →
   "I'll use my own nameservers" → paste both → Save.
3. Wait until Cloudflare says the domain is **Active** (minutes to a few hours).
4. In Cloudflare → `aizennotes.com` → **DNS → Records**: delete the old `A @ 75.2.60.5` and
   `CNAME www → aizen-notes.netlify.app` records (keep the TXT records).
5. Worker `aizen-notes` → **Settings → Domains & Routes → Add → Custom domain** → `aizennotes.com`,
   then again for `www.aizennotes.com`. HTTPS is automatic.

## 8. Clean up
When aizennotes.com shows the site on Cloudflare and a test order works, delete the Netlify project.

## Free plan limits (plenty for this store)
- Website pages and images: free and unlimited
- API (products, orders, admin): 100,000 requests per day
