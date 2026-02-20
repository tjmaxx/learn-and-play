-- Kids Learn & Play — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- This replaces the old PostgreSQL schema. The `users` table is replaced by
-- Supabase Auth (auth.users) + a `profiles` table.

-- ── profiles (extends auth.users) ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username      TEXT UNIQUE NOT NULL,
  display_name  TEXT,
  grade         INT NOT NULL CHECK (grade BETWEEN 1 AND 5),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger: auto-create profile stub when a new user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, username, grade)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'grade')::int, 1)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── questions ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS questions (
  id             BIGSERIAL PRIMARY KEY,
  subject        TEXT NOT NULL CHECK (subject IN ('math', 'reading')),
  grade          INT  NOT NULL CHECK (grade BETWEEN 1 AND 5),
  question_text  TEXT NOT NULL,
  options        JSONB NOT NULL,        -- ["A","B","C","D"]
  correct_answer TEXT NOT NULL,
  explanation    TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_questions_subject_grade ON questions(subject, grade);

-- ── quiz_attempts ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject    TEXT NOT NULL,
  grade      INT  NOT NULL,
  score      INT  NOT NULL CHECK (score BETWEEN 0 AND 10),
  passed     BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts(user_id, subject, grade);

-- ── game_plays ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS game_plays (
  id               BIGSERIAL PRIMARY KEY,
  user_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quiz_attempt_id  BIGINT REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  game_type        TEXT NOT NULL,
  time_seconds     INT  NOT NULL DEFAULT 0,
  score            INT  NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_game_plays_attempt ON game_plays(quiz_attempt_id);
CREATE INDEX IF NOT EXISTS idx_game_plays_user ON game_plays(user_id);

-- ── user_drawings ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_drawings (
  id           BIGSERIAL PRIMARY KEY,
  user_id      UUID  NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category     TEXT  NOT NULL,
  sketch_name  TEXT  NOT NULL,
  saved_path   TEXT  NOT NULL,   -- Supabase Storage path for the merged PNG
  drawing_path TEXT,             -- Supabase Storage path for the editable layer
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_drawings_user ON user_drawings(user_id);
