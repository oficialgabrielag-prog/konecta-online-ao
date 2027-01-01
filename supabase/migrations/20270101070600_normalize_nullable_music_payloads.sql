create or replace function app_private.normalize_music_timing_defaults()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.music_start_ms := coalesce(new.music_start_ms, 0);
  if tg_table_name = 'posts' then
    new.music_volume := coalesce(new.music_volume, 1.0);
  else
    new.music_volume := coalesce(new.music_volume, 0.5);
  end if;
  return new;
end;
$function$;

drop trigger if exists posts_normalize_music_timing_defaults on public.posts;
create trigger posts_normalize_music_timing_defaults
before insert or update on public.posts
for each row execute function app_private.normalize_music_timing_defaults();

drop trigger if exists videos_normalize_music_timing_defaults on public.videos;
create trigger videos_normalize_music_timing_defaults
before insert or update on public.videos
for each row execute function app_private.normalize_music_timing_defaults();