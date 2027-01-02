-- KONECTA Empregos: interview scheduling, candidate responses and notifications.
create table if not exists public.employment_interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.employment_applications(id) on delete cascade,
  scheduled_by uuid not null default auth.uid() references auth.users(id),
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 30 check (duration_minutes between 15 and 240),
  interview_type text not null default 'video' check (interview_type in ('video','in_person','phone')),
  meeting_url text,
  location text,
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'scheduled' check (status in ('scheduled','confirmed','reschedule_requested','completed','cancelled')),
  candidate_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists employment_interviews_application_time_idx on public.employment_interviews(application_id, scheduled_at desc);
alter table public.employment_interviews enable row level security;
grant select, insert, update on public.employment_interviews to authenticated;

drop policy if exists employment_interviews_read on public.employment_interviews;
create policy employment_interviews_read on public.employment_interviews for select to authenticated
using (exists (
  select 1 from public.employment_applications a
  join public.employment_jobs j on j.id=a.job_id
  where a.id=employment_interviews.application_id
    and (a.candidate_id=(select auth.uid()) or private.employment_can_manage_org(j.organization_id))
));
drop policy if exists employment_interviews_employer_insert on public.employment_interviews;
create policy employment_interviews_employer_insert on public.employment_interviews for insert to authenticated
with check (scheduled_by=(select auth.uid()) and exists (
  select 1 from public.employment_applications a
  join public.employment_jobs j on j.id=a.job_id
  where a.id=employment_interviews.application_id and private.employment_can_manage_org(j.organization_id)
));
drop policy if exists employment_interviews_update on public.employment_interviews;
create policy employment_interviews_update on public.employment_interviews for update to authenticated
using (exists (
  select 1 from public.employment_applications a
  join public.employment_jobs j on j.id=a.job_id
  where a.id=employment_interviews.application_id
    and (a.candidate_id=(select auth.uid()) or private.employment_can_manage_org(j.organization_id))
))
with check (exists (
  select 1 from public.employment_applications a
  join public.employment_jobs j on j.id=a.job_id
  where a.id=employment_interviews.application_id
    and (a.candidate_id=(select auth.uid()) or private.employment_can_manage_org(j.organization_id))
));

create or replace function private.guard_employment_interview_update()
returns trigger language plpgsql security definer
set search_path=public,private,pg_temp as $$
declare v_candidate uuid; v_org uuid;
begin
  select a.candidate_id,j.organization_id into v_candidate,v_org
  from public.employment_applications a join public.employment_jobs j on j.id=a.job_id
  where a.id=old.application_id;
  if private.employment_can_manage_org(v_org) then new.updated_at:=now(); return new; end if;
  if v_candidate=auth.uid() then
    if new.application_id is distinct from old.application_id
      or new.scheduled_by is distinct from old.scheduled_by
      or new.scheduled_at is distinct from old.scheduled_at
      or new.duration_minutes is distinct from old.duration_minutes
      or new.interview_type is distinct from old.interview_type
      or new.meeting_url is distinct from old.meeting_url
      or new.location is distinct from old.location
      or new.message is distinct from old.message
      or new.created_at is distinct from old.created_at then
      raise exception 'Candidato só pode responder ao convite de entrevista.';
    end if;
    if new.status not in ('confirmed','reschedule_requested') then raise exception 'Resposta de entrevista inválida.'; end if;
    new.updated_at:=now(); return new;
  end if;
  raise exception 'Sem permissão para alterar esta entrevista.';
end; $$;
drop trigger if exists employment_interview_update_guard on public.employment_interviews;
create trigger employment_interview_update_guard before update on public.employment_interviews
for each row execute function private.guard_employment_interview_update();

create or replace function private.notify_employment_interview()
returns trigger language plpgsql security definer
set search_path=public,pg_temp as $$
declare v_candidate uuid; v_owner uuid; v_job_title text; v_when text;
begin
  select a.candidate_id,o.owner_id,j.title into v_candidate,v_owner,v_job_title
  from public.employment_applications a
  join public.employment_jobs j on j.id=a.job_id
  join public.organizations o on o.id=j.organization_id
  where a.id=new.application_id;
  v_when:=to_char(new.scheduled_at at time zone 'Africa/Luanda','DD/MM/YYYY "às" HH24:MI');
  if tg_op='INSERT' then
    insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
    values(v_candidate,new.scheduled_by,'employment_interview','Convite para entrevista',
      'A empresa convidou-te para uma entrevista de '||coalesce(v_job_title,'uma vaga')||' em '||v_when||'.',
      'employment_application',new.application_id);
    return new;
  end if;
  if old.status is distinct from new.status or old.scheduled_at is distinct from new.scheduled_at then
    if new.status in ('confirmed','reschedule_requested') and auth.uid()=v_candidate then
      if v_owner is not null then
        insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
        values(v_owner,v_candidate,'employment_interview_response','Resposta à entrevista',
          case when new.status='confirmed' then 'O candidato confirmou a entrevista de ' else 'O candidato pediu outra data para a entrevista de ' end
          ||coalesce(v_job_title,'uma vaga')||'.','employment_application',new.application_id);
      end if;
    else
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_candidate,auth.uid(),'employment_interview_update','Entrevista atualizada',
        case when new.status='cancelled' then 'A empresa cancelou a entrevista.'
             when old.scheduled_at is distinct from new.scheduled_at then 'A empresa alterou a entrevista para '||v_when||'.'
             when new.status='completed' then 'A entrevista foi marcada como concluída.'
             else 'A empresa atualizou os detalhes da entrevista.' end,
        'employment_application',new.application_id);
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists employment_interview_notify on public.employment_interviews;
create trigger employment_interview_notify after insert or update on public.employment_interviews
for each row execute function private.notify_employment_interview();

create or replace function public.schedule_employment_interview(
  p_application_id uuid,p_scheduled_at timestamptz,p_duration_minutes integer default 30,
  p_interview_type text default 'video',p_meeting_url text default null,p_location text default null,p_message text default ''
) returns uuid language plpgsql security definer
set search_path=public,private,pg_temp as $$
declare v_org uuid; v_interview_id uuid;
begin
  if auth.uid() is null then raise exception 'É necessário iniciar sessão.'; end if;
  if p_scheduled_at<=now() then raise exception 'A entrevista deve ser marcada para uma data futura.'; end if;
  if p_duration_minutes<15 or p_duration_minutes>240 then raise exception 'A duração deve estar entre 15 e 240 minutos.'; end if;
  if p_interview_type not in ('video','in_person','phone') then raise exception 'Modalidade de entrevista inválida.'; end if;
  select j.organization_id into v_org from public.employment_applications a
  join public.employment_jobs j on j.id=a.job_id where a.id=p_application_id;
  if v_org is null or not private.employment_can_manage_org(v_org) then raise exception 'Não tens permissão para agendar esta entrevista.'; end if;
  insert into public.employment_interviews(application_id,scheduled_by,scheduled_at,duration_minutes,interview_type,meeting_url,location,message,status)
  values(p_application_id,auth.uid(),p_scheduled_at,p_duration_minutes,p_interview_type,nullif(trim(p_meeting_url),''),nullif(trim(p_location),''),coalesce(p_message,''),'scheduled')
  returning id into v_interview_id;
  update public.employment_applications set status='interview',updated_at=now()
  where id=p_application_id and status not in ('hired','rejected');
  return v_interview_id;
end; $$;
revoke all on function public.schedule_employment_interview(uuid,timestamptz,integer,text,text,text,text) from public,anon;
grant execute on function public.schedule_employment_interview(uuid,timestamptz,integer,text,text,text,text) to authenticated;

-- Detailed interview invitations are sent by employment_interviews, avoiding duplicate generic status alerts.
create or replace function private.notify_employment_event()
returns trigger language plpgsql security definer
set search_path=public,pg_temp as $function$
declare v_owner uuid; v_title text; v_body text;
begin
  if tg_table_name='employment_applications' and tg_op='INSERT' then
    select o.owner_id,j.title into v_owner,v_body from public.employment_jobs j
    join public.organizations o on o.id=j.organization_id where j.id=new.job_id;
    if v_owner is not null then
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_owner,new.candidate_id,'employment_application','Nova candidatura recebida',
        'Recebeste uma candidatura para: '||coalesce(v_body,'uma vaga')||'.','employment_application',new.id);
    end if;
    return new;
  end if;
  if tg_table_name='employment_applications' and tg_op='UPDATE' and old.status is distinct from new.status then
    if new.status='interview' then return new; end if;
    v_title:=case new.status
      when 'exam_pending' then 'Teste online disponível'
      when 'exam_completed' then 'Teste concluído'
      when 'under_review' then 'Candidatura em avaliação'
      when 'approved' then 'Candidatura aprovada'
      when 'rejected' then 'Atualização da candidatura'
      when 'hired' then 'Contratação confirmada'
      else 'Atualização da candidatura' end;
    v_body:=case new.status
      when 'exam_pending' then 'A empresa disponibilizou um teste para a tua candidatura.'
      when 'exam_completed' then 'O teu teste foi registado.'
      when 'under_review' then 'A empresa está a analisar a tua candidatura.'
      when 'approved' then 'O empresário aprovou a tua candidatura. Aguarda a confirmação final da contratação.'
      when 'rejected' then 'A empresa atualizou o estado da tua candidatura.'
      when 'hired' then 'Parabéns! A empresa confirmou a tua contratação.'
      else 'O estado da tua candidatura foi atualizado.' end;
    insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
    values(new.candidate_id,auth.uid(),'employment_status',v_title,v_body,'employment_application',new.id);
    return new;
  end if;
  if tg_table_name='employment_exam_attempts' and tg_op='UPDATE' and old.status is distinct from new.status and new.status in ('submitted','graded') then
    select o.owner_id,j.title into v_owner,v_body from public.employment_applications a
    join public.employment_jobs j on j.id=a.job_id join public.organizations o on o.id=j.organization_id
    where a.id=new.application_id;
    if v_owner is not null then
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_owner,new.candidate_id,'employment_exam_submitted','Teste online concluído',
        'Um candidato concluiu o teste para: '||coalesce(v_body,'uma vaga')||'.','employment_application',new.application_id);
    end if;
    update public.employment_applications set status='exam_completed',updated_at=now()
    where id=new.application_id and status in ('sent','exam_pending');
    return new;
  end if;
  return new;
end; $function$;
