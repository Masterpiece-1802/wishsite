-- =========================================================
-- WishSite — D1 Database Schema
-- Run with: npm run db:init   (local)  or  db:init:remote (prod)
-- =========================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------
-- sites: every wish site (draft → preview → live)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS sites (
  id                TEXT PRIMARY KEY,
  slug              TEXT UNIQUE NOT NULL,
  template          TEXT NOT NULL,
  occasion          TEXT NOT NULL,
  relationship      TEXT,
  data_json         TEXT NOT NULL DEFAULT '{}',
  photos_json       TEXT NOT NULL DEFAULT '[]',
  status            TEXT NOT NULL DEFAULT 'draft'
                      CHECK(status IN ('draft','preview','live','expired')),
  tier              TEXT NOT NULL DEFAULT 'standard'
                      CHECK(tier IN ('basic','standard','premium')),
  price             INTEGER NOT NULL DEFAULT 0,       -- paise (₹49 = 4900)
  expires_at        INTEGER,                            -- NULL = permanent
  reveal_at         INTEGER,                            -- NULL = show now
  manage_token      TEXT UNIQUE,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  views             INTEGER NOT NULL DEFAULT 0,
  created_at        INTEGER NOT NULL,
  updated_at        INTEGER NOT NULL,
  published_at      INTEGER
);

CREATE INDEX IF NOT EXISTS idx_sites_slug          ON sites(slug);
CREATE INDEX IF NOT EXISTS idx_sites_status        ON sites(status);
CREATE INDEX IF NOT EXISTS idx_sites_manage_token  ON sites(manage_token);
CREATE INDEX IF NOT EXISTS idx_sites_created_at    ON sites(created_at DESC);

-- ---------------------------------------------------------
-- drafts: pre-payment, lightweight, auto-saved
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS drafts (
  id         TEXT PRIMARY KEY,
  data_json  TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_drafts_updated_at ON drafts(updated_at);

-- ---------------------------------------------------------
-- orders: payment records (Razorpay)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id                  TEXT PRIMARY KEY,
  site_id             TEXT REFERENCES sites(id) ON DELETE SET NULL,
  razorpay_order_id   TEXT UNIQUE,
  razorpay_payment_id TEXT,
  amount              INTEGER NOT NULL,               -- paise
  currency            TEXT NOT NULL DEFAULT 'INR',
  status              TEXT NOT NULL DEFAULT 'created'
                        CHECK(status IN ('created','paid','failed','refunded')),
  created_at          INTEGER NOT NULL,
  paid_at             INTEGER
);

CREATE INDEX IF NOT EXISTS idx_orders_site_id ON orders(site_id);
CREATE INDEX IF NOT EXISTS idx_orders_status  ON orders(status);

-- ---------------------------------------------------------
-- guestbook: wishes left by friends/family on a site
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS guestbook (
  id         TEXT PRIMARY KEY,
  site_id    TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  message    TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_guestbook_site_id
  ON guestbook(site_id, created_at DESC);

-- ---------------------------------------------------------
-- codes: reseller / referral / seasonal / discount codes
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS codes (
  code         TEXT PRIMARY KEY,
  type         TEXT NOT NULL
                 CHECK(type IN ('reseller','referral','seasonal','discount')),
  credits      INTEGER NOT NULL DEFAULT 1,
  used         INTEGER NOT NULL DEFAULT 0,
  discount_pct INTEGER,
  expires_at   INTEGER,
  created_at   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_codes_type ON codes(type);