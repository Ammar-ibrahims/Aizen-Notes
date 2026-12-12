# Aizen Notes — Perfume Store

Luxury perfume store: React (Vite) frontend + Express API running as a Netlify Function.

- **Hosting:** Netlify (free) — frontend and `/api/*` on the same domain
- **Database:** Neon Postgres (free)
- **Product photos:** Cloudinary (free)

## Run locally
1. `npm install` and `npm --prefix frontend install`
2. Make sure `.env` has `DATABASE_URL` and `JWT_SECRET`
3. Terminal 1: `npm start` (API on http://localhost:3000)
4. Terminal 2: `npm --prefix frontend run dev` (site on http://localhost:5000)

## Deploy
Push to GitHub -> Netlify builds automatically using `netlify.toml`.
Environment variables to set in Netlify are listed in `.env.production`.

## Change the admin password
`node scripts/set-admin-password.js admin "NewStrongPassword"`
