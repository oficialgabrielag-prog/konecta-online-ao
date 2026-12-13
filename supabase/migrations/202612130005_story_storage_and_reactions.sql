-- Complete native story storage metadata and reaction support without replacing existing data.
ALTER TABLE public.stories
  ADD COLUMN IF NOT EXISTS storage_key text,
  ADD COLUMN IF NOT EXISTS music_url text,
  ADD COLUMN IF NOT EXISTS music_title text;

CREATE TABLE IF NOT EXISTS public.story_reactions (
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reaction_type text NOT NULL DEFAULT 'adoro',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT story_reactions_pkey PRIMARY KEY (story_id, user_id)
);

ALTER TABLE public.story_reactions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.story_reactions TO authenticated;

DROP POLICY IF EXISTS story_reactions_read_authenticated ON public.story_reactions;
CREATE POLICY story_reactions_read_authenticated
  ON public.story_reactions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS story_reactions_insert_own ON public.story_reactions;
CREATE POLICY story_reactions_insert_own
  ON public.story_reactions FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS story_reactions_update_own ON public.story_reactions;
CREATE POLICY story_reactions_update_own
  ON public.story_reactions FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS story_reactions_delete_own ON public.story_reactions;
CREATE POLICY story_reactions_delete_own
  ON public.story_reactions FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

NOTIFY pgrst, 'reload schema';
