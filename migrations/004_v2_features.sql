-- =========================================================
-- Step 24 — migrations/004_v2_features.sql
-- Safe ADDITIVE migration for replies, reactions, open tracking & coupons.
-- Does not touch or delete any existing drafts, sites, or payments.
-- =========================================================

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

ALTER TABLE sites ADD COLUMN first_opened_at TEXT;
ALTER TABLE sites ADD COLUMN last_opened_at  TEXT;
