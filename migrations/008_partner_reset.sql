-- =========================================================
-- WishSite v16 — migrations/008_partner_reset.sql
-- Adds hashed 15-minute reset codes for Partner Forgot PIN.
-- =========================================================

ALTER TABLE partners ADD COLUMN reset_token_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE partners ADD COLUMN reset_expires_at INTEGER NOT NULL DEFAULT 0;
