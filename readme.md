# WishSite (wishsite.in)

> *"A new way to celebrate with your important ones."*

Interactive, multi-chapter celebration website builder — developed and operated by **[Rupraj](https://rupraj.co.in)** (`ruprajtech@gmail.com`).

Users pick an occasion, customize a **4-to-10-chapter interactive story** with photos, voice notes, theme-matched royalty-free music, and Hindi/English copy, preview for free, pay once (₹49–₹199 via Razorpay), and share a permanent link with designer QR cards, A5 printable gift cards, a 10-second 9:16 share reel video, and offline `.zip` keepsake backups.

## Highlights (v12)

- **37 live interactive chapter templates** across **32 curated multi-chapter stories** and **20 occasions** (New Year 2027, Birthday, Anniversary, Proposal, Valentine's Week 7-Day Box, Sorry Rain, Makar Sankranti, Diwali, Karwa Chauth, Dussehra, Holi, Rakhi, Royal Shaadi with 6 regional skins, The Family Chronicle, Darkroom Pact, Coupon Deck, LoveFlix, 3D Museum After Dark, Mic-Blow Cake, and more).
- **16 original, royalty-free stereo AAC soundtracks** (`public/assets/audio/*.m4a`) with smooth crossfading, per-template auto-matching (`✨ Auto-Match Per Chapter`), plus custom MP3/M4A upload and 30-second voice notes.
- **Full bilingual UI**: English (`en`) & Hindi (`hi`), with Hinglish + English writer's-block message chips.
- **Share & Keepsake toolkit**: 4 Designer QR themes (Gold Foil, Velvet Rose, Minimal Print, Confetti), high-res A5 printable gift-card PNG (`1480×2100`), zero-cost client-side 10s 9:16 Share Video Reel (`MP4`/`WebM`/PNG fallback), and standalone offline `.zip` keepsake backup.
- **Owner Manage dashboard (`/manage/:token`)**: View counts, first/last opened timestamps, per-chapter dwell-time insights, recipient reactions/replies, guestbook moderation, post-publish editing, and one-click delete.
- **Privacy & security**: Unlisted random slugs with `noindex` on user wishes, server-hashed passcodes, constant-time Razorpay HMAC-SHA256 verification, strict upload MIME allowlists, HTTP `206` Range streaming, rate limiting, and hardened CSP headers.

## Tech Stack (Zero Build Step)

- **Frontend:** Static HTML/CSS/JS (Vanilla ES Modules, no framework, no npm build step) on **Cloudflare Pages**
- **Backend:** **Cloudflare Pages Functions** (`/functions/`)
- **Database:** **Cloudflare D1** (SQLite, binding `DB`)
- **Object Storage:** **Cloudflare R2** (binding `wishsite_photos`)
- **Payments:** **Razorpay** Standard Web Checkout (`POST /api/pay/order`, `POST /api/pay/verify`)

## Local Development

1. Install Wrangler globally or use `npx`:
   ```bash
   npx wrangler --version
   ```
2. Create a local secrets file **`.dev.vars`** (gitignored — never commit):
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
   ```
3. Start the local server (D1 & R2 simulated locally):
   ```bash
   npx wrangler pages dev public --port 8788 --local
   ```
4. Open `http://localhost:8788`.

## Production Deployment (Cloudflare Pages)

- **Auto-deploy:** Pushing to `main` deploys automatically via Cloudflare Pages Git integration.
- **Secrets (Production):** Configure in **Cloudflare Dashboard → Workers & Pages → `wishsite` → Settings → Variables and Secrets** (or via `npx wrangler pages secret put <KEY> --project-name=wishsite`):
  - `RAZORPAY_KEY_ID` (swap `rzp_test_...` → `rzp_live_...` once KYC is approved)
  - `RAZORPAY_KEY_SECRET` (encrypted **Secret**)
- **D1 Migrations** (in `migrations/`):
  - `002_add_manage_token.sql`
  - `003_guestbook_and_payments.sql`
  - `004_v2_features.sql`
  - `005_chapter_dwell.sql`

## SEO & Indexing

- Dynamic XML sitemap at `/sitemap.xml` ([`functions/sitemap.xml.js`](functions/sitemap.xml.js)) supporting both `GET` and `HEAD`.
- Crawl rules at [`public/robots.txt`](public/robots.txt) (blocks `/api/`, `/preview/`, `/manage/`, `/thanks`, `/shells/`).
- Canonical URLs, Open Graph / Twitter cards, and Schema.org JSON-LD (`Organization`, `WebSite`, `Service`, `FAQPage`) on public pages.

## Audio & Copyright Notice

All 16 built-in `.m4a` background tracks under `public/assets/audio/` are original, non-copyrighted, royalty-free instrumental ambient loops with no commercial copyrighted recordings or third-party stems. Custom audio files uploaded by users remain the sole responsibility of the uploader.

## Support

- **Developer / Operator:** [Rupraj](https://rupraj.co.in)
- **Email:** `ruprajtech@gmail.com`

## License

Released under the [MIT License](LICENSE).
