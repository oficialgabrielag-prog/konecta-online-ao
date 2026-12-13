-- KONECTA native video/story media metadata compatibility.
-- Additive only: preserve existing rows and existing column definitions.
ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS video_start_ms bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS video_end_ms bigint,
  ADD COLUMN IF NOT EXISTS music_url text,
  ADD COLUMN IF NOT EXISTS music_title text,
  ADD COLUMN IF NOT EXISTS video_volume numeric NOT NULL DEFAULT 0.8;

ALTER TABLE public.stories
  ADD COLUMN IF NOT EXISTS storage_provider text NOT NULL DEFAULT 'supabase',
  ADD COLUMN IF NOT EXISTS music_url text,
  ADD COLUMN IF NOT EXISTS music_title text;

NOTIFY pgrst, 'reload schema';
