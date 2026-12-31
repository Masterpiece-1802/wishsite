-- =========================================================
-- Step 24 — schema.sql
-- Complete D1 schema for fresh WishSite (Rupraj) databases.
-- For existing databases, run migrations/002 through 006.
-- =========================================================
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS drafts (
  id         TEXT PRIMARY KEY,
  occasion   TEXT NOT NULL DEFAULT '',
  template   TEXT NOT NULL DEFAULT '',
  payload    TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_drafts_updated_at ON drafts(updated_at);

CREATE TABLE IF NOT EXISTS sites (
  id              TEXT PRIMARY KEY,
  slug            TEXT UNIQUE NOT NULL,
  occasion        TEXT NOT NULL,
  template        TEXT NOT NULL,
  payload         TEXT NOT NULL DEFAULT '{}',
  manage_token    TEXT,
  views           INTEGER NOT NULL DEFAULT 0,
  first_opened_at TEXT,
  last_opened_at  TEXT,
  created_at      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sites_slug ON sites(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_manage_token ON sites(manage_token);

CREATE TABLE IF NOT EXISTS guestbook_entries (
  id         TEXT PRIMARY KEY,
  slug       TEXT NOT NULL,
  name       TEXT NOT NULL,
  message    TEXT NOT NULL,
  emoji      TEXT NOT NULL DEFAULT '💝',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_guestbook_slug_created
  ON guestbook_entries(slug, created_at DESC);

CREATE TABLE IF NOT EXISTS site_replies (
  id         TEXT PRIMARY KEY,
  slug       TEXT NOT NULL,
  name       TEXT NOT NULL DEFAULT '',
  reaction   TEXT NOT NULL DEFAULT '❤️',
  message    TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_site_replies_slug
  ON site_replies(slug, created_at DESC);

CREATE TABLE IF NOT EXISTS payments (
  order_id    TEXT PRIMARY KEY,
  draft_id    TEXT NOT NULL,
  amount      INTEGER NOT NULL,
  currency    TEXT NOT NULL DEFAULT 'INR',
  status      TEXT NOT NULL DEFAULT 'created',
  payment_id  TEXT,
  site_slug   TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payments_draft_id ON payments(draft_id);
CREATE INDEX IF NOT EXISTS idx_payments_site_slug ON payments(site_slug);

CREATE TABLE IF NOT EXISTS chapter_dwell (
  slug       TEXT NOT NULL,
  chapter_id TEXT NOT NULL,
  seconds    INTEGER NOT NULL DEFAULT 0,
  views      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (slug, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_chapter_dwell_slug ON chapter_dwell(slug);

CREATE TABLE IF NOT EXISTS webhook_events (
  event_id     TEXT PRIMARY KEY,
  event_type   TEXT NOT NULL,
  summary      TEXT NOT NULL DEFAULT '{}',
  processed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  rl_key   TEXT PRIMARY KEY,
  count    INTEGER NOT NULL DEFAULT 0,
  reset_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits(reset_at);

CREATE TABLE IF NOT EXISTS daily_analytics (
  day        TEXT NOT NULL,
  metric     TEXT NOT NULL,
  count      INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (day, metric)
);

CREATE TABLE IF NOT EXISTS site_counters (
  key        TEXT PRIMARY KEY,
  value      INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS partners (
  code               TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  business_type      TEXT NOT NULL DEFAULT 'creator',
  email              TEXT NOT NULL,
  phone              TEXT NOT NULL DEFAULT '',
  commission_pct     INTEGER NOT NULL DEFAULT 20,
  total_orders       INTEGER NOT NULL DEFAULT 0,
  total_earned_paise INTEGER NOT NULL DEFAULT 0,
  active             INTEGER NOT NULL DEFAULT 0,
  created_at         TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS partner_referrals (
  id               TEXT PRIMARY KEY,
  partner_code     TEXT NOT NULL,
  order_id         TEXT UNIQUE NOT NULL,
  site_slug        TEXT NOT NULL DEFAULT '',
  amount_paise     INTEGER NOT NULL DEFAULT 0,
  commission_paise INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_partner_ref_code ON partner_referrals(partner_code);
