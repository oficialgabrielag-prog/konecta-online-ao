alter table public.notification_preferences
  add column if not exists friend_suggestions boolean not null default true;

create index if not exists notifications_user_type_created_idx
  on public.notifications (user_id, notification_type, created_at desc);

comment on column public.notification_preferences.friend_suggestions is
  'Controls KONECTA daily personalized friend-suggestion notifications.';
