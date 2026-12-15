-- KONECTA: optional external product link for marketplace-style posts.
-- Safe additive change: preserves existing rows and values.
alter table public.posts
  add column if not exists product_url text;

comment on column public.posts.product_url is
  'Optional external URL supplied by the author for a product post.';
