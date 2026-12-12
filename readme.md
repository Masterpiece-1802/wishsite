# WishSite

A mobile-first, multi-page interactive celebration website builder.

- **Frontend:** HTML, CSS, JS (Cloudflare Pages)
- **Backend:** Cloudflare Pages Functions
- **DB:** Cloudflare D1 (SQLite)
- **Storage:** Cloudflare R2
- **Payments:** Razorpay

## Dev setup

1. `npm install`
2. `npx wrangler login`
3. Create D1 DB: `npx wrangler d1 create wishsite-db`
4. Create R2 bucket: `npx wrangler r2 bucket create wishsite-photos`
5. Paste the DB id into `wrangler.toml`
6. Run schema: `npm run db:init`
7. Start: `npm run dev`
