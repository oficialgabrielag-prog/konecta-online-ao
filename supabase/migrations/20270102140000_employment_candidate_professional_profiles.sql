create table if not exists public.employment_candidate_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  headline text not null default '' check (char_length(headline) <= 140),
  skills text[] not null default '{}'::text[],
  desired_roles text[] not null default '{}'::text[],
  experience_years numeric(4,1) not null default 0 check (experience_years between 0 and 60),
  education_level text not null default '',
  languages text[] not null default '{}'::text[],
  portfolio_url text,
  availability text not null default 'immediate' check (availability in ('immediate','15_days','30_days','not_available')),
  updated_at timestamptz not null default now()
);
alter table public.employment_candidate_profiles enable row level security;
grant select, insert, update on public.employment_candidate_profiles to authenticated;
drop policy if exists employment_candidate_profiles_read on public.employment_candidate_profiles;
create policy employment_candidate_profiles_read on public.employment_candidate_profiles
for select to authenticated using (
  user_id=(select auth.uid())
  or exists (
    select 1 from public.employment_applications a
    join public.employment_jobs j on j.id=a.job_id
    where a.candidate_id=employment_candidate_profiles.user_id
      and private.employment_can_manage_org(j.organization_id)
  )
);
drop policy if exists employment_candidate_profiles_insert on public.employment_candidate_profiles;
create policy employment_candidate_profiles_insert on public.employment_candidate_profiles
for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists employment_candidate_profiles_update on public.employment_candidate_profiles;
create policy employment_candidate_profiles_update on public.employment_candidate_profiles
for update to authenticated using (user_id=(select auth.uid()))
with check (user_id=(select auth.uid()));
