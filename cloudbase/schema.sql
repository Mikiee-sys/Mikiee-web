-- =========================================================
-- Mikee / Serein 社区板块 CloudBase PostgreSQL 表结构
-- 执行位置：腾讯云 CloudBase 控制台 → PostgreSQL SQL 编辑器
-- =========================================================

-- 1. 社区帖子主表（内测期默认 status = 'pending'，审核通过后置为 'approved' 公开展示）
CREATE TABLE IF NOT EXISTS community_posts (
  id                TEXT PRIMARY KEY,
  author_id         TEXT NULL,
  author_name       TEXT NOT NULL,
  identity_mode     TEXT NOT NULL CHECK (identity_mode IN ('anonymous', 'nickname')),
  topic             TEXT NOT NULL CHECK (topic IN ('plateau', 'pitfall', 'medical', 'mindset', 'gentle_progress')),
  nature            TEXT NOT NULL CHECK (nature IN ('life_note', 'skincare_feel', 'medical_visit')),
  title             TEXT NOT NULL,
  body_paragraphs   JSONB NOT NULL DEFAULT '[]'::jsonb,
  context_tags      JSONB NOT NULL DEFAULT '[]'::jsonb,
  checkin_summary   TEXT NULL,
  media             JSONB NOT NULL DEFAULT '[]'::jsonb,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'hidden')),
  invite_code_hash  TEXT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_posts_status_created
  ON community_posts (status, created_at DESC);

-- 2. 社区回复表
CREATE TABLE IF NOT EXISTS community_replies (
  id          TEXT PRIMARY KEY,
  post_id     TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  body        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'hidden')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_replies_post_status_created
  ON community_replies (post_id, status, created_at ASC);

-- 3. 温和回应计数表
CREATE TABLE IF NOT EXISTS community_reactions (
  post_id       TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  reaction_key  TEXT NOT NULL CHECK (reaction_key IN ('empathy', 'authentic', 'pace')),
  count         INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (post_id, reaction_key)
);

-- 4. 内测邀请码表（存 SHA-256 哈希，不存明文）
CREATE TABLE IF NOT EXISTS community_invite_codes (
  code_hash   TEXT PRIMARY KEY,
  label       TEXT NOT NULL DEFAULT 'beta',
  max_uses    INTEGER NOT NULL DEFAULT 20 CHECK (max_uses > 0),
  used_count  INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. 可选：反馈存档表（若后续希望把 /api/feedback 同时留档到 CloudBase）
CREATE TABLE IF NOT EXISTS feedback_entries (
  id          TEXT PRIMARY KEY,
  category    TEXT NOT NULL CHECK (category IN ('suggestion', 'bug', 'experience', 'other')),
  message     TEXT NOT NULL,
  page_path   TEXT NULL,
  contact     TEXT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
