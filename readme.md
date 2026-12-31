# WishSite (wishsite.in)

> *"A new way to celebrate with your important ones."*

Interactive, multi-chapter celebration website builder — developed and operated by **[Rupraj](https://rupraj.co.in)** (`ruprajtech@gmail.com`).

Users pick an occasion, customize a **4-to-10-chapter interactive story** with photos, voice notes, theme-matched royalty-free music, and bilingual/regional copy, preview for free, pay once (₹49–₹199 via Razorpay), and share a permanent link with Designer QR cards, A5 printable gift cards, a 10-second 9:16 Share Video Reel, and offline `.zip` keepsake backups.

## Highlights (v13 — 2027 Edition)

- **37 live interactive chapter templates** across **32 curated multi-chapter stories** and **20 occasions** (auto-rolling 2027 Seasonal Spotlight: Makar Sankranti, Valentine's Week 7-Day Box, Holi, Diwali, Birthday, Anniversary, Proposal, Sorry Rain, Royal Shaadi with 6 regional skins, The Family Chronicle, Darkroom Pact, Coupon Deck, LoveFlix, 3D Museum After Dark, Mic-Blow Cake, and more — New Year stays in the regular catalog).
- **16 original, royalty-free stereo AAC soundtracks** (`public/assets/audio/*.m4a`) with smooth crossfading, per-template auto-matching (`✨ Auto-Match Per Chapter`), plus custom MP3/M4A upload and 30-second voice notes.
- **Full EN + HI + Regional Quick-Packs**: Full English (`en`) & Hindi (`hi`), plus Marathi (`mr`), Gujarati (`gu`), Bengali (`bn`), Punjabi (`pa`), Tamil (`ta`), and Urdu (`ur`, RTL) switcher.
- **Discovery & Growth Suite**:
  - **`Cmd+K` / `/` Instant Search Palette** with English, Hindi & Hinglish synonyms
  - **5 Free Browser Tools (`/tools`)**: Wish & Shayari Writer, Days-Together Calculator, 9:16 Countdown Story PNG, Designer QR & A5 Card Maker, Monogram Crest Maker
  - **12 SEO Wishes Guides (`/guides`)** with 1-tap copy & direct story links
  - **Partner & Affiliate Program (`/partners`)** with `/?ref=CODE` D1 commission tracking
  - **Favorites Shortlist (`♡` + shareable `?favs=` link)**, mobile 2-column cards, draggable fast-scroll thumb & Back-to-Top button
- **Performance, PWA & AI Discovery**:
  - `480w` responsive WebP card thumbnails (**-63.9% bytes**)
  - Self-hosted WOFF2 core fonts (`public/fonts/`) + critical CSS shell
  - Offline-ready read-only guest PWA Service Worker (`public/sw.js`)
  - Long-lived immutable `_headers`, `og-default.jpg` (`65 KB`), `/llms.txt`, `/.well-known/ard.json`, AI-crawler-aware `robots.txt`, and `GET`/`HEAD` XML sitemap
- **Enterprise-Grade Safety & CI**:
  - Global atomic D1 rate limiter (`rate_limits`), Razorpay webhook `event_id` idempotency (`webhook_events`), optional Cloudflare Turnstile verification, atomic D1 `daily_analytics` & real footer `site_counters` visitor pill (`500+` auto-reveal)
  - GitHub Actions CI (`.github/workflows/ci.yml`), Dependabot, `SECURITY.md`, and zero-dependency `node:test` suite (`npm test`)

## Tech Stack (Zero Build Step)

- **Frontend:** Static HTML/CSS/JS (Vanilla ES Modules, no framework, no npm build step) on **Cloudflare Pages**
- **Backend:** **Cloudflare Pages Functions** (`/functions/`)
- **Database:** **Cloudflare D1** (SQLite, binding `DB`)
- **Object Storage:** **Cloudflare R2** (binding `wishsite_photos`)
- **Payments:** **Razorpay** Standard Web Checkout + hardened Webhook

## Local Development & Verification

```bash
# Run automated unit & SEO integrity tests
npm test

# Start local Cloudflare Pages dev server (reads .dev.vars)
npx wrangler pages dev public --port 8788 --local
```

Create a gitignored `.dev.vars` locally:
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

## D1 Migrations

Run pending migrations once on remote D1 (`wishsite-db`):
```bash
npx wrangler d1 execute wishsite-db --remote --file=./migrations/006_v13_tables.sql
```

Existing migrations: `002_add_manage_token.sql`, `003_guestbook_and_payments.sql`, `004_v2_features.sql`, `005_chapter_dwell.sql`, **`006_v13_tables.sql`**.

## Optional Cloudflare Production Secrets

- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` (swap `rzp_test_...` → `rzp_live_...` once KYC clears)
- `RAZORPAY_WEBHOOK_SECRET` (for `https://wishsite.in/api/webhook/razorpay`)
- `TURNSTILE_SECRET_KEY` (optional anti-spam for Guestbook, Replies & Partner applications)
- `RESEND_API_KEY` (optional email alerts)
- `ADMIN_API_KEY` (protects `/api/analytics/summary` and `/api/cleanup`)

## Audio & Copyright Notice

All 16 built-in `.m4a` background tracks under `public/assets/audio/` are original, non-copyrighted, royalty-free instrumental ambient loops with no commercial copyrighted recordings or third-party stems. Custom audio files uploaded by users remain the sole responsibility of the uploader.

## Security & License

Security reports: see [SECURITY.md](SECURITY.md) (`ruprajtech@gmail.com`).  
Proprietary software — **All Rights Reserved**; see [LICENSE](LICENSE).
