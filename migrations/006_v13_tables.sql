-- =========================================================
-- WishSite v13 — migrations/006_v13_tables.sql
-- Adds webhook idempotency, global D1 rate limiting, atomic
-- daily analytics, real visitor counter, and partner referrals.
-- =========================================================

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
