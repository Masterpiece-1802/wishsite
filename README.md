# WishSite (`wishsite.in`)

> *"A new way to celebrate with your important ones."*

Interactive, multi-chapter celebration website builder — developed and operated by **[Rupraj](https://rupraj.co.in)** (`ruprajtech@gmail.com`).

Users pick an occasion, customize a **4-to-10-chapter interactive story** with photos, voice notes, theme-matched royalty-free music, and **8 languages (English, Hindi, Marathi, Gujarati, Bengali, Punjabi, Tamil & Urdu RTL)**, preview free, pay once (₹49–₹199 via **Razorpay Live Mode**, with an optional **₹199 Keep Forever** add-on), and share a link with Designer QR cards, A5 printable gift cards, a 10-second 9:16 Share Video Reel, and offline `.zip` keepsake backups.

## Highlights (v17 — Production Live)

- **37 live interactive chapter templates** across **32 curated multi-chapter stories** and **20 occasions** (auto-rolling 2027 Seasonal Spotlight: Makar Sankranti, Valentine's Week 7-Day Box, Holi, Diwali, Birthday, Anniversary, Proposal, Sorry Rain, Royal Shaadi with 6 regional skins, The Family Chronicle, Darkroom Pact, Coupon Deck, LoveFlix, 3D Museum After Dark, Mic-Blow Cake & more).
- **16 original, royalty-free stereo AAC soundtracks** (`public/assets/audio/*.m4a`) — including 8 remastered **44.1 kHz / ~112 kbps** stereo convolution-reverb acoustic-modeled tracks — plus per-chapter auto-matching crossfade, custom MP3/M4A upload & 30-second voice notes.
- **Native-Style Mobile & Multilingual UX**:
  - Floating **5-tab mobile bottom bar** (`Home · Occasions · Create · Wishes · More`) with scrollable bottom sheet (zero hamburger clutter)
  - Top-navbar **8-language Globe picker** (`en`, `hi`, `mr`, `gu`, `bn`, `pa`, `ta`, `ur` RTL) with clean restoration back to English & Hindi
  - **My Published Wishes (`/my-wishes`)**: zero-login browser vault to reopen live links, receipts, QR cards & Manage dashboards
- **Transparent Plan Hosting & Smart Partner Discounts**:
  - Mini (1–4 Ch, ₹49) = **30 days** · Signature (5–6 Ch, ₹99) = **6 months** · Deluxe (7–8 Ch, ₹149) = **1 year** · Grand (9–10 Ch, ₹199) = **2 years**
  - Optional **`Keep Forever` Add-On: +₹199 one-time** (fixed price — zero promo or partner discounts apply to the add-on)
  - Public promo codes & Spin Wheel capped at **10% OFF** (`WISH5`, `WISH10`, `LOVE27`, `SANKRANTI`); verified Partner QR links (`/?ref=CODE`, 30-day attribution) grant an exclusive **15% OFF** + **20% partner commission**
- **Live Partner Portal (`/partners` & `/partner-dashboard`)**:
  - Interactive earnings calculator, PIN login (`HttpOnly` signed session cookie), **Forgot/Reset PIN** (hashed 15-min 6-digit code), live balance tracker, referral link + counter QR PNG, and UPI payout requests (₹200 minimum)
- **Discovery, Performance & AI-Ready SEO**:
  - **`Cmd+K` / `/` Instant Search** (EN/HI/Hinglish), **5 Free Browser Tools (`/tools`)**, **12 SEO Guides (`/guides`)**, **Favorites Shortlist (`♡`)**
  - `480w` WebP thumbnails, self-hosted WOFF2 fonts, offline-ready guest PWA (`sw.js`), full multi-size favicon pack on every page, `og-default.jpg`, `X-Robots-Tag` private-route protection, `/llms.txt`, `/.well-known/ard.json`, AI-aware `robots.txt`, and `GET`/`HEAD` XML sitemap
- **Production Safety & CI**:
  - **Razorpay Live Mode** verified, constant-time HMAC-SHA256 verification, webhook `event_id` idempotency (`webhook_events`), global atomic D1 rate limiter (`rate_limits`), optional Turnstile, GitHub Actions CI, Dependabot, `SECURITY.md`, and zero-dependency `node:test` suite (`npm test`)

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

# Start local Cloudflare Pages dev server (reads gitignored .dev.vars with test keys)
npx wrangler pages dev public --port 8788 --local
```

## D1 Migrations (All Applied Remotely on `wishsite-db`)

1. `002_add_manage_token.sql`
2. `003_guestbook_and_payments.sql`
3. `004_v2_features.sql`
4. `005_chapter_dwell.sql`
5. `006_v13_tables.sql`
6. `007_partner_portal.sql`
7. `008_partner_reset.sql`

## Cloudflare Production Secrets

- **Configured:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (Live Mode encrypted)
- **Optional:** `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `ADMIN_API_KEY`, `TURNSTILE_SECRET_KEY`, `PARTNER_SESSION_SECRET`

## Audio & Copyright Notice

All 16 built-in `.m4a` background tracks under `public/assets/audio/` are original, non-copyrighted, royalty-free instrumental ambient loops with no commercial copyrighted recordings or third-party stems. Custom audio files uploaded by users remain the sole responsibility of the uploader.

## Links, Security & License

- **Live:** https://wishsite.in · **Operator:** [Rupraj](https://rupraj.co.in)
- **Social:** [Instagram (@rupraj_tech)](https://www.instagram.com/rupraj_tech) · [Facebook](https://www.facebook.com/share/1DuQi2ub5t/)
- **Security reports:** [SECURITY.md](SECURITY.md) (`ruprajtech@gmail.com`)
- **License:** Proprietary — All Rights Reserved; see [LICENSE](LICENSE)
