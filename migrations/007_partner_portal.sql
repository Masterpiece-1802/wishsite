-- =========================================================
-- WishSite v15 — migrations/007_partner_portal.sql
-- Adds Partner Login PIN hash, UPI ID, paid-out ledger,
-- and payout request tracking for the Live Balance Tracker.
-- =========================================================

ALTER TABLE partners ADD COLUMN access_pin_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE partners ADD COLUMN upi_id TEXT NOT NULL DEFAULT '';
ALTER TABLE partners ADD COLUMN paid_out_paise INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS partner_payout_requests (
  id           TEXT PRIMARY KEY,
  partner_code TEXT NOT NULL,
  amount_paise INTEGER NOT NULL,
  upi_id       TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending',
  created_at   TEXT NOT NULL,
  paid_at      TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_payout_code ON partner_payout_requests(partner_code);
