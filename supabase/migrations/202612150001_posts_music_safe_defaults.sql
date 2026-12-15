-- KONECTA: safe defaults for posts published without background music.
-- Keep the music controls optional while storing valid neutral values.
begin;

update public.posts
set music_start_ms = 0
where music_start_ms is null;

update public.posts
set music_volume = 1.000
where music_volume is null;

alter table public.posts
  alter column music_start_ms set default 0,
  alter column music_start_ms set not null,
  alter column music_volume set default 1.000,
  alter column music_volume set not null;

commit;
