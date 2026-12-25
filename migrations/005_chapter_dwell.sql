-- =========================================================
-- WishSite v10 — migrations/005_chapter_dwell.sql
-- Adds per-chapter dwell-time analytics table for /manage/:token.
-- =========================================================
CREATE TABLE IF NOT EXISTS chapter_dwell (
  slug       TEXT NOT NULL,
  chapter_id TEXT NOT NULL,
  seconds    INTEGER NOT NULL DEFAULT 0,
  views      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (slug, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_chapter_dwell_slug ON chapter_dwell(slug);
