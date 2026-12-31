ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_reason TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_by_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS archived_by_name TEXT;

CREATE INDEX IF NOT EXISTS articles_archived_idx
  ON articles (archived_at DESC)
  WHERE archived_at IS NOT NULL;
