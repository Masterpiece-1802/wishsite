-- Step 23 — Safe ADDITIVE migration. Run ONCE. Does NOT touch data.
-- If you run it twice you'll get "duplicate column name" — ignore that error.

ALTER TABLE sites ADD COLUMN manage_token TEXT;
ALTER TABLE sites ADD COLUMN views INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_manage_token ON sites(manage_token);