-- Recruiter notes are stored separately so candidates cannot read private evaluations.
create table if not exists public.employment_recruiter_notes (
  application_id uuid primary key references public.employment_applications(id) on delete cascade,
  note text not null default '' check (char_length(note) <= 5000),
  updated_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.employment_recruiter_notes enable row level security;
grant select, insert, update on public.employment_recruiter_notes to authenticated;
drop policy if exists employment_recruiter_notes_read on public.employment_recruiter_notes;
create policy employment_recruiter_notes_read on public.employment_recruiter_notes for select to authenticated
using (exists (select 1 from public.employment_applications a join public.employment_jobs j on j.id=a.job_id where a.id=employment_recruiter_notes.application_id and private.employment_can_manage_org(j.organization_id)));
drop policy if exists employment_recruiter_notes_insert on public.employment_recruiter_notes;
create policy employment_recruiter_notes_insert on public.employment_recruiter_notes for insert to authenticated
with check (updated_by=(select auth.uid()) and exists (select 1 from public.employment_applications a join public.employment_jobs j on j.id=a.job_id where a.id=employment_recruiter_notes.application_id and private.employment_can_manage_org(j.organization_id)));
drop policy if exists employment_recruiter_notes_update on public.employment_recruiter_notes;
create policy employment_recruiter_notes_update on public.employment_recruiter_notes for update to authenticated
using (exists (select 1 from public.employment_applications a join public.employment_jobs j on j.id=a.job_id where a.id=employment_recruiter_notes.application_id and private.employment_can_manage_org(j.organization_id)))
with check (updated_by=(select auth.uid()) and exists (select 1 from public.employment_applications a join public.employment_jobs j on j.id=a.job_id where a.id=employment_recruiter_notes.application_id and private.employment_can_manage_org(j.organization_id)));
