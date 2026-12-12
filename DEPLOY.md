# Going live on Netlify (free) — step by step

The new code is on the git branch **netlify-redesign**. Your old Hostinger setup is still on **main**, untouched.

## 1. Upload the code to GitHub
Open a terminal in `D:\Aizen-Notes` and run:

    git push -u origin netlify-redesign

## 2. Create the Netlify site
1. Go to https://app.netlify.com and sign in with GitHub.
2. **Add new site -> Import an existing project -> GitHub** -> choose **Aizen-Notes**.
3. Branch to deploy: **netlify-redesign**.
4. Leave the build settings as they are (they come from `netlify.toml`) and click **Deploy**.
   The first deploy will show the site, but products won't load until step 3 is done.

## 3. Add the environment variables (secret settings)
Netlify -> your site -> **Site configuration -> Environment variables -> Add a variable**.
Copy the real values from Hostinger's Node.js "Environment Variables" page (or your local `.env`):

| Key | What it is |
|---|---|
| `DATABASE_URL` | Your Neon database link (same one Hostinger used) |
| `JWT_SECRET` | Copy it from your local `.env` file (a long random text) |
| `SMTP_USER` | Gmail address that sends order emails |
| `SMTP_PASS` | Gmail **app password** |
| `EMAIL_FROM` | e.g. `Aizen Notes <yourgmail@gmail.com>` |
| `CALLMEBOT_PHONE` | Owner's WhatsApp number for new-order alerts |
| `CALLMEBOT_API_KEY` | CallMeBot key |
| `VITE_WHATSAPP_NUMBER` | Optional — shows a WhatsApp chat button, numbers only e.g. `923001234567` |

Then: **Deploys -> Trigger deploy -> Deploy site**.

Tip: in Neon, use the **pooled** connection string (the host contains `-pooler`) — it works best with Netlify.

## 4. Test on the free Netlify link (e.g. aizen-notes.netlify.app)
- Open `/api/health` -> should say `"database":"connected"`.
- Browse the shop, open a product, place a small test order -> check the email + WhatsApp alert arrive.
- Go to `/admin`, log in, edit a product, change the test order's status.

## 5. Change the admin password (if it is still admin123)
In `D:\Aizen-Notes` run:

    node scripts/set-admin-password.js admin "YourNewStrongPassword"

## 6. Connect aizennotes.com
1. Netlify -> **Domain management -> Add a domain** -> type `aizennotes.com`.
2. Netlify shows the DNS records to add. Add them where the domain is registered
   (Hostinger -> Domains -> DNS / Nameservers), or switch the nameservers to Netlify's.
3. Wait for DNS (minutes to a few hours). Netlify adds free HTTPS automatically.

## 7. Stop paying Hostinger
Once aizennotes.com opens the new site and a test order works, cancel the Hostinger **hosting** plan.
If the domain itself was bought at Hostinger, keep the **domain** renewal active — only cancel hosting.
