-- Kids Learn & Play — Row Level Security Policies
-- Run AFTER 001_schema.sql in the Supabase SQL Editor.

-- ── profiles ─────────────────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ── questions ─────────────────────────────────────────────────────────────────
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read questions"
  ON questions FOR SELECT TO authenticated
  USING (true);

-- ── quiz_attempts ─────────────────────────────────────────────────────────────
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own quiz attempts"
  ON quiz_attempts FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own quiz attempts"
  ON quiz_attempts FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ── game_plays ────────────────────────────────────────────────────────────────
ALTER TABLE game_plays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own game plays"
  ON game_plays FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own game plays"
  ON game_plays FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own game plays"
  ON game_plays FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- ── user_drawings ─────────────────────────────────────────────────────────────
ALTER TABLE user_drawings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own drawings"
  ON user_drawings FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own drawings"
  ON user_drawings FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own drawings"
  ON user_drawings FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own drawings"
  ON user_drawings FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ── Storage: drawings bucket ─────────────────────────────────────────────────
-- Run these after creating the "drawings" bucket in Supabase Dashboard → Storage.
-- Make the bucket PUBLIC (so saved drawing images can be shown without auth).
-- Storage policies protect WRITE operations (upload/delete).

INSERT INTO storage.buckets (id, name, public)
VALUES ('drawings', 'drawings', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload own drawings"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'drawings' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Authenticated users can update own drawings"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'drawings' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Authenticated users can delete own drawings"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'drawings' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Public read access for drawings"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'drawings');
