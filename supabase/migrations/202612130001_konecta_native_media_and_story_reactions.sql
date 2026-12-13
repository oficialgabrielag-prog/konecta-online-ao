-- KONECTA native media controls and story reactions.
-- Safe to run more than once; existing posts, stories and reactions are preserved.

ALTER TABLE public.stories
  ADD COLUMN IF NOT EXISTS storage_provider text,
  ADD COLUMN IF NOT EXISTS storage_key text,
  ADD COLUMN IF NOT EXISTS music_track_id uuid,
  ADD COLUMN IF NOT EXISTS music_start_ms integer,
  ADD COLUMN IF NOT EXISTS music_end_ms integer,
  ADD COLUMN IF NOT EXISTS music_volume numeric(4,3);

ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS video_start_ms integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS video_end_ms integer,
  ADD COLUMN IF NOT EXISTS original_audio_volume numeric(4,3) NOT NULL DEFAULT 0.800,
  ADD COLUMN IF NOT EXISTS music_start_ms integer,
  ADD COLUMN IF NOT EXISTS music_end_ms integer,
  ADD COLUMN IF NOT EXISTS music_volume numeric(4,3);

CREATE TABLE IF NOT EXISTS public.story_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reaction_type text NOT NULL DEFAULT 'adoro',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_story_reaction UNIQUE (story_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_story_reactions_story_id
  ON public.story_reactions (story_id);

ALTER TABLE public.story_reactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "story_reactions_all_auth" ON public.story_reactions;
DROP POLICY IF EXISTS "story_reactions_select_public" ON public.story_reactions;
DROP POLICY IF EXISTS "story_reactions_select" ON public.story_reactions;
DROP POLICY IF EXISTS "story_reactions_insert_own" ON public.story_reactions;
DROP POLICY IF EXISTS "story_reactions_delete_own" ON public.story_reactions;

CREATE POLICY "story_reactions_select"
  ON public.story_reactions FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "story_reactions_insert_own"
  ON public.story_reactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "story_reactions_delete_own"
  ON public.story_reactions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

GRANT SELECT ON public.story_reactions TO anon, authenticated, service_role;
GRANT INSERT, DELETE ON public.story_reactions TO authenticated, service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'story_reactions'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.story_reactions;
  END IF;
END $$;
