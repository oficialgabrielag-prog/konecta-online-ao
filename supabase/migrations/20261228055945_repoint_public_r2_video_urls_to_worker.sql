-- Repoint published public R2 videos to the R2 media Worker.
-- Legacy app versions read videos.video_url directly and do not request storage_key.
-- Private/review/removed media is deliberately left unchanged.
update public.videos v
set video_url = 'https://konecta-r2-media.oficialgabrielag.workers.dev/media/'
  || regexp_replace(v.storage_key, '^/+', '')
from public.posts p
where p.id = v.post_id
  and v.storage_provider = 'r2'
  and v.storage_key is not null
  and v.status = 'published'
  and p.status = 'published'
  and p.visibility = 'public'
  and v.video_url not like '%konecta-r2-media.oficialgabrielag.workers.dev/media/%';
