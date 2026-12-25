-- =========================================================
-- Step 23 — migrations/003_guestbook_and_payments.sql
-- Safe ADDITIVE migration for guestbook entries & payments.
-- Run ONCE on existing D1 database. Does not modify existing rows.
-- =========================================================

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
