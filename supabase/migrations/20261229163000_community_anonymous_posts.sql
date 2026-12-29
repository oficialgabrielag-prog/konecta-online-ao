alter table public.posts add column if not exists is_anonymous boolean not null default false;
