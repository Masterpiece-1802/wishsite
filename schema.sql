-- =========================================================
-- Step 23 — schema.sql
-- Complete D1 database schema for fresh WishSite databases.
-- For existing databases, run migrations/002 and migrations/003.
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
  id           TEXT PRIMARY KEY,
  slug         TEXT UNIQUE NOT NULL,
  occasion     TEXT NOT NULL,
  template     TEXT NOT NULL,
  payload      TEXT NOT NULL DEFAULT '{}',
  manage_token TEXT,
  views        INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sites_slug         ON sites(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_manage_token
  ON sites(manage_token);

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
