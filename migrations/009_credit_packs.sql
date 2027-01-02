-- =========================================================
-- WishSite v20 — migrations/009_credit_packs.sql
-- Adds prepaid credit packs (for cake shops, planners, HR & repeat buyers)
-- and collaborative group tribute contributor submissions.
-- =========================================================

CREATE TABLE IF NOT EXISTS credit_packs (
  code              TEXT PRIMARY KEY,
  owner_name        TEXT NOT NULL,
  owner_email       TEXT NOT NULL DEFAULT '',
  total_credits     INTEGER NOT NULL,
  remaining_credits INTEGER NOT NULL,
  max_tier          TEXT NOT NULL DEFAULT 'grand',
  active            INTEGER NOT NULL DEFAULT 1,
  note              TEXT NOT NULL DEFAULT '',
  created_at        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tribute_contributions (
  id         TEXT PRIMARY KEY,
  site_slug  TEXT NOT NULL,
  name       TEXT NOT NULL,
  message    TEXT NOT NULL,
  photo_url  TEXT NOT NULL DEFAULT '',
  emoji      TEXT NOT NULL DEFAULT '💖',
  approved   INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tribute_slug ON tribute_contributions(site_slug);
