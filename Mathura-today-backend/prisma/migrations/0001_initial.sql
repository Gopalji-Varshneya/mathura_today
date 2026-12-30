CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'editor', 'reporter')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
  city TEXT,
  state TEXT,
  profile_image TEXT,
  bio TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_otps (
  email TEXT PRIMARY KEY,
  otp_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS users_role_status_idx ON users (role, status);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  label JSONB NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO categories (id, slug, label, sort_order) VALUES
  ('uttar-pradesh', 'uttar-pradesh', '{"hi":"उत्तर प्रदेश","en":"Uttar Pradesh"}', 1),
  ('national', 'national', '{"hi":"देश","en":"National"}', 2),
  ('international', 'international', '{"hi":"विदेश","en":"International"}', 3),
  ('politics', 'politics', '{"hi":"राजनीति","en":"Politics"}', 4),
  ('sports', 'sports', '{"hi":"खेल","en":"Sports"}', 5),
  ('education', 'education', '{"hi":"शिक्षा","en":"Education"}', 6),
  ('business', 'business', '{"hi":"व्यापार","en":"Business"}', 7),
  ('technology', 'technology', '{"hi":"तकनीक","en":"Technology"}', 8),
  ('entertainment', 'entertainment', '{"hi":"मनोरंजन","en":"Entertainment"}', 9)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  short_description TEXT NOT NULL,
  content TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  featured_image TEXT NOT NULL DEFAULT '',
  additional_images TEXT[] NOT NULL DEFAULT '{}',
  video_url TEXT,
  source_links TEXT[] NOT NULL DEFAULT '{}',
  author_id UUID NOT NULL REFERENCES users(id),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('super_admin', 'editor', 'reporter')),
  assigned_editor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_editor_name TEXT,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (
    status IN (
      'Draft',
      'Submitted to Editor',
      'Under Editorial Review',
      'Changes Requested',
      'Editor Rejected',
      'Editor Approved',
      'Pending Super Admin Approval',
      'Published',
      'Super Admin Rejected'
    )
  ),
  editor_feedback TEXT,
  rejection_reason TEXT,
  views_count INTEGER NOT NULL DEFAULT 0,
  show_in_video_bulletins BOOLEAN NOT NULL DEFAULT TRUE,
  video_bulletin_order INTEGER,
  show_in_photo_gallery BOOLEAN NOT NULL DEFAULT TRUE,
  photo_gallery_order INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS articles_status_published_idx ON articles (status, published_at DESC);
CREATE INDEX IF NOT EXISTS articles_author_created_idx ON articles (author_id, created_at DESC);
CREATE INDEX IF NOT EXISTS articles_category_idx ON articles (category_id);

CREATE TABLE IF NOT EXISTS article_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS article_views_article_viewed_idx
  ON article_views (article_id, viewed_at DESC);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_role TEXT NOT NULL CHECK (target_role IN ('super_admin', 'editor', 'reporter')),
  target_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS notifications_target_created_idx
  ON notifications (target_role, created_at DESC);

CREATE TABLE IF NOT EXISTS notification_reads (
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (notification_id, user_id)
);
