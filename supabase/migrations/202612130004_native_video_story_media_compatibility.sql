-- KONECTA native video/story media metadata compatibility.
-- Additive only: preserve all existing rows and media references.
ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS video_start_ms bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS video_end_ms bigint,
  ADD COLUMN IF NOT EXISTS music_start_ms bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS music_end_ms bigint,
  ADD COLUMN IF NOT EXISTS video_volume numeric NOT NULL DEFAULT 0.8,
  ADD COLUMN IF NOT EXISTS music_volume numeric NOT NULL DEFAULT 0.5,
  ADD COLUMN IF NOT EXISTS music_url text,
  ADD COLUMN IF NOT EXISTS music_title text;

ALTER TABLE public.stories
  ADD COLUMN IF NOT EXISTS storage_provider text NOT NULL DEFAULT 'supabase',
  ADD COLUMN IF NOT EXISTS music_url text,
  ADD COLUMN IF NOT EXISTS music_title text;

-- Keep the requested defaults for future records; existing row values remain unchanged.
ALTER TABLE public.videos ALTER COLUMN music_volume SET DEFAULT 0.5;
ALTER TABLE public.stories ALTER COLUMN music_volume SET DEFAULT 0.5;

NOTIFY pgrst, 'reload schema';
