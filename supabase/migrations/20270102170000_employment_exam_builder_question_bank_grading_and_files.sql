alter table public.employment_exams
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz,
  add column if not exists randomize_questions boolean not null default false,
  add column if not exists randomize_options boolean not null default false,
  add column if not exists show_feedback boolean not null default false;

alter table public.employment_questions
  add column if not exists explanation text not null default '',
  add column if not exists rubric text not null default '',
  add column if not exists difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard'));

alter table public.employment_questions drop constraint if exists employment_questions_question_type_check;
alter table public.employment_questions add constraint employment_questions_question_type_check
  check (question_type = any(array['multiple_choice','multiple_select','true_false','short_answer','practical']::text[]));

create table if not exists public.employment_question_bank (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null default 'Geral',
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  question_type text not null check (question_type in ('multiple_choice','multiple_select','true_false','short_answer','practical')),
  prompt text not null check (char_length(trim(prompt)) between 3 and 2000),
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb,
  points numeric not null default 1 check (points > 0 and points <= 100),
  explanation text not null default '',
  rubric text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.employment_question_bank enable row level security;
grant select,insert,update,delete on public.employment_question_bank to authenticated;
drop policy if exists employment_question_bank_manage on public.employment_question_bank;
create policy employment_question_bank_manage on public.employment_question_bank
for all to authenticated
using (private.employment_can_manage_org(organization_id))
with check (private.employment_can_manage_org(organization_id));

revoke select on table public.employment_questions from authenticated;
grant select (id,exam_id,question_type,prompt,options,points,position,created_at,explanation,rubric)
on table public.employment_questions to authenticated;

drop policy if exists employment_answers_employer_update on public.employment_exam_answers;
create policy employment_answers_employer_update on public.employment_exam_answers
for update to authenticated
using (
 exists (
  select 1 from public.employment_exam_attempts a
  join public.employment_applications ap on ap.id=a.application_id
  join public.employment_jobs j on j.id=ap.job_id
  where a.id=employment_exam_answers.attempt_id
    and a.status in ('submitted','graded')
    and private.employment_can_manage_org(j.organization_id)
 )
)
with check (
 exists (
  select 1 from public.employment_exam_attempts a
  join public.employment_applications ap on ap.id=a.application_id
  join public.employment_jobs j on j.id=ap.job_id
  where a.id=employment_exam_answers.attempt_id
    and a.status in ('submitted','graded')
    and private.employment_can_manage_org(j.organization_id)
 )
);

drop policy if exists employment_attempts_employer_update on public.employment_exam_attempts;
create policy employment_attempts_employer_update on public.employment_exam_attempts
for update to authenticated
using (
 status in ('submitted','graded') and exists (
  select 1 from public.employment_applications ap
  join public.employment_jobs j on j.id=ap.job_id
  where ap.id=employment_exam_attempts.application_id
    and private.employment_can_manage_org(j.organization_id)
 )
)
with check (
 status in ('submitted','graded') and exists (
  select 1 from public.employment_applications ap
  join public.employment_jobs j on j.id=ap.job_id
  where ap.id=employment_exam_attempts.application_id
    and private.employment_can_manage_org(j.organization_id)
 )
);

drop policy if exists employment_attempts_candidate_insert on public.employment_exam_attempts;
create policy employment_attempts_candidate_insert on public.employment_exam_attempts
for insert to authenticated
with check (
 candidate_id=(select auth.uid())
 and status='in_progress'
 and exists (
  select 1 from public.employment_applications a
  join public.employment_exams e on e.job_id=a.job_id
  where a.id=employment_exam_attempts.application_id
    and a.candidate_id=(select auth.uid())
    and e.id=employment_exam_attempts.exam_id
    and a.status in ('exam_pending','exam_completed','sent')
 )
);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('employment-exam-submissions','employment-exam-submissions',false,10485760,
 array['application/pdf','image/jpeg','image/png','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists employment_exam_files_candidate_upload on storage.objects;
create policy employment_exam_files_candidate_upload on storage.objects
for insert to authenticated
with check (
 bucket_id='employment-exam-submissions'
 and (storage.foldername(name))[1]=auth.uid()::text
 and exists (
  select 1 from public.employment_exam_attempts a
  where a.id::text=(storage.foldername(name))[2]
    and a.candidate_id=auth.uid() and a.status='in_progress'
 )
);
drop policy if exists employment_exam_files_candidate_read on storage.objects;
create policy employment_exam_files_candidate_read on storage.objects
for select to authenticated
using (
 bucket_id='employment-exam-submissions'
 and (
  (storage.foldername(name))[1]=auth.uid()::text
  or exists (
   select 1 from public.employment_exam_attempts a
   join public.employment_applications ap on ap.id=a.application_id
   join public.employment_jobs j on j.id=ap.job_id
   where a.id::text=(storage.foldername(name))[2]
     and private.employment_can_manage_org(j.organization_id)
  )
 )
);

create or replace function private.guard_employment_attempt_insert()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $function$
declare
  v_max_attempts integer;
  v_exam_job uuid;
  v_next_attempt integer;
  v_starts timestamptz;
  v_ends timestamptz;
begin
  select e.max_attempts,e.job_id,e.starts_at,e.ends_at
    into v_max_attempts,v_exam_job,v_starts,v_ends
  from public.employment_exams e where e.id=new.exam_id and e.status='published';
  if v_max_attempts is null then raise exception 'Este exame não está disponível.'; end if;
  if v_starts is not null and now()<v_starts then raise exception 'Este exame ainda não abriu.'; end if;
  if v_ends is not null and now()>v_ends then raise exception 'O prazo para realizar este exame terminou.'; end if;
  if not exists (
    select 1 from public.employment_applications a
    where a.id=new.application_id and a.job_id=v_exam_job
      and a.candidate_id=new.candidate_id and a.candidate_id=(select auth.uid())
      and a.status in ('exam_pending','exam_completed','sent')
  ) then raise exception 'Candidatura inválida ou fora da fase de exame.'; end if;
  select coalesce(max(a.attempt_number),0)+1 into v_next_attempt
  from public.employment_exam_attempts a where a.application_id=new.application_id;
  if new.attempt_number<>v_next_attempt or new.attempt_number>v_max_attempts or exists (
    select 1 from public.employment_exam_attempts a
    where a.application_id=new.application_id and a.status='in_progress'
  ) then raise exception 'Limite de tentativas atingido ou existe um exame em curso.'; end if;
  return new;
end;
$function$;

create or replace function private.finalize_employment_attempt()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $function$
declare
  v_score numeric(7,2);
  v_max numeric(7,2);
  v_pass numeric(5,2);
  v_objective_count integer;
  v_total_count integer;
  v_answer_count integer;
begin
  if new.status='graded' and old.status in ('submitted','graded') then
    if not exists (
      select 1 from public.employment_applications ap
      join public.employment_jobs j on j.id=ap.job_id
      where ap.id=new.application_id
        and private.employment_can_manage_org(j.organization_id)
    ) then raise exception 'Apenas a organização responsável pode corrigir este exame.'; end if;
    select e.passing_score into v_pass from public.employment_exams e where e.id=new.exam_id;
    if coalesce(new.max_score,0)>0 then new.passed:=(new.score/new.max_score*100)>=coalesce(v_pass,60);
    else new.passed:=false; end if;
    new.submitted_at:=coalesce(new.submitted_at,now());
    return new;
  end if;
  if new.status='graded' then raise exception 'A classificação do exame não pode ser alterada nesta fase.'; end if;
  if new.status='submitted' and old.status='in_progress' then
    select count(*) into v_total_count from public.employment_questions q where q.exam_id=new.exam_id;
    select count(*) into v_answer_count from public.employment_exam_answers a where a.attempt_id=new.id;
    if v_total_count=0 or v_answer_count<>v_total_count then raise exception 'Responde a todas as perguntas antes de submeter o exame.'; end if;
    select coalesce(sum(a.points_awarded),0),coalesce(sum(q.points),0),
      count(*) filter (where q.question_type in ('multiple_choice','multiple_select','true_false'))
    into v_score,v_max,v_objective_count
    from public.employment_exam_answers a
    join public.employment_questions q on q.id=a.question_id
    where a.attempt_id=new.id;
    select count(*) into v_total_count from public.employment_questions q where q.exam_id=new.exam_id;
    select e.passing_score into v_pass from public.employment_exams e where e.id=new.exam_id;
    new.score:=v_score; new.max_score:=v_max; new.submitted_at:=now();
    if v_objective_count=v_total_count then
      new.passed:=case when v_max>0 then (v_score/v_max*100)>=coalesce(v_pass,60) else false end;
      new.status:='graded';
    else new.passed:=null; end if;
  end if;
  return new;
end;
$function$;

create or replace function private.notify_employment_event()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $function$
declare
  v_owner uuid;
  v_title text;
  v_body text;
  v_reveal boolean;
begin
  if tg_table_name='employment_applications' and tg_op='INSERT' then
    select o.owner_id,j.title into v_owner,v_body
    from public.employment_jobs j join public.organizations o on o.id=j.organization_id
    where j.id=new.job_id;
    if v_owner is not null then
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_owner,new.candidate_id,'employment_application','Nova candidatura recebida','Recebeste uma candidatura para: '||coalesce(v_body,'uma vaga')||'.','employment_application',new.id);
    end if;
    return new;
  end if;
  if tg_table_name='employment_applications' and tg_op='UPDATE' and old.status is distinct from new.status then
    if new.status='interview' then return new; end if;
    v_title:=case new.status when 'exam_pending' then 'Teste online disponível' when 'exam_completed' then 'Teste concluído' when 'under_review' then 'Candidatura em avaliação' when 'approved' then 'Candidatura aprovada' when 'rejected' then 'Atualização da candidatura' when 'hired' then 'Contratação confirmada' else 'Atualização da candidatura' end;
    v_body:=case new.status when 'exam_pending' then 'A empresa disponibilizou um teste para a tua candidatura.' when 'exam_completed' then 'O teu teste foi registado.' when 'under_review' then 'A empresa está a analisar a tua candidatura.' when 'approved' then 'O empresário aprovou a tua candidatura. Aguarda a confirmação final da contratação.' when 'rejected' then 'A empresa atualizou o estado da tua candidatura.' when 'hired' then 'Parabéns! A empresa confirmou a tua contratação.' else 'O estado da tua candidatura foi atualizado.' end;
    insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
    values(new.candidate_id,auth.uid(),'employment_status',v_title,v_body,'employment_application',new.id);
    return new;
  end if;
  if tg_table_name='employment_exam_attempts' and tg_op='UPDATE' and old.status is distinct from new.status and new.status in ('submitted','graded') then
    select o.owner_id,j.title into v_owner,v_body
    from public.employment_applications a join public.employment_jobs j on j.id=a.job_id
    join public.organizations o on o.id=j.organization_id where a.id=new.application_id;
    if v_owner is not null and new.status='submitted' then
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_owner,new.candidate_id,'employment_exam_submitted','Teste online concluído','Um candidato concluiu o teste para: '||coalesce(v_body,'uma vaga')||'.','employment_application',new.application_id);
    end if;
    update public.employment_applications set status='exam_completed',updated_at=now()
    where id=new.application_id and status in ('sent','exam_pending');
    if new.status='graded' then
      select e.reveal_score into v_reveal from public.employment_exams e where e.id=new.exam_id;
      if coalesce(v_reveal,false) then
        insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
        values(new.candidate_id,coalesce(auth.uid(),v_owner),'employment_exam_result','Resultado do exame disponível',
          'A avaliação do teu exame foi concluída: '||coalesce(new.score,0)::text||'/'||coalesce(new.max_score,0)::text||'.',
          'employment_application',new.application_id);
      end if;
    end if;
    return new;
  end if;
  return new;
end;
$function$;


-- Ensure organizations are notified for both objective auto-grading and manual grading.
create or replace function private.notify_employment_event()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $function$
declare v_owner uuid; v_title text; v_body text; v_reveal boolean;
begin
  if tg_table_name='employment_applications' and tg_op='INSERT' then
    select o.owner_id,j.title into v_owner,v_body from public.employment_jobs j join public.organizations o on o.id=j.organization_id where j.id=new.job_id;
    if v_owner is not null then
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_owner,new.candidate_id,'employment_application','Nova candidatura recebida','Recebeste uma candidatura para: '||coalesce(v_body,'uma vaga')||'.','employment_application',new.id);
    end if; return new;
  end if;
  if tg_table_name='employment_applications' and tg_op='UPDATE' and old.status is distinct from new.status then
    if new.status='interview' then return new; end if;
    v_title:=case new.status when 'exam_pending' then 'Teste online disponível' when 'exam_completed' then 'Teste concluído' when 'under_review' then 'Candidatura em avaliação' when 'approved' then 'Candidatura aprovada' when 'rejected' then 'Atualização da candidatura' when 'hired' then 'Contratação confirmada' else 'Atualização da candidatura' end;
    v_body:=case new.status when 'exam_pending' then 'A empresa disponibilizou um teste para a tua candidatura.' when 'exam_completed' then 'O teu teste foi registado.' when 'under_review' then 'A empresa está a analisar a tua candidatura.' when 'approved' then 'O empresário aprovou a tua candidatura. Aguarda a confirmação final da contratação.' when 'rejected' then 'A empresa atualizou o estado da tua candidatura.' when 'hired' then 'Parabéns! A empresa confirmou a tua contratação.' else 'O estado da tua candidatura foi atualizado.' end;
    insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id) values(new.candidate_id,auth.uid(),'employment_status',v_title,v_body,'employment_application',new.id);
    return new;
  end if;
  if tg_table_name='employment_exam_attempts' and tg_op='UPDATE' and old.status is distinct from new.status and new.status in ('submitted','graded') then
    select o.owner_id,j.title into v_owner,v_body from public.employment_applications a join public.employment_jobs j on j.id=a.job_id join public.organizations o on o.id=j.organization_id where a.id=new.application_id;
    if v_owner is not null and (new.status='submitted' or old.status='in_progress') then
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      values(v_owner,new.candidate_id,'employment_exam_submitted','Teste online concluído','Um candidato concluiu o teste para: '||coalesce(v_body,'uma vaga')||'.','employment_application',new.application_id);
    end if;
    update public.employment_applications set status='exam_completed',updated_at=now() where id=new.application_id and status in ('sent','exam_pending');
    if new.status='graded' then
      select e.reveal_score into v_reveal from public.employment_exams e where e.id=new.exam_id;
      if coalesce(v_reveal,false) then
        insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
        values(new.candidate_id,coalesce(auth.uid(),v_owner),'employment_exam_result','Resultado do exame disponível','A avaliação do teu exame foi concluída: '||coalesce(new.score,0)::text||'/'||coalesce(new.max_score,0)::text||'.','employment_application',new.application_id);
      end if;
    end if; return new;
  end if;
  return new;
end;
$function$;


-- Notify candidates when a required or optional exam is published after they applied.
create or replace function private.notify_employment_exam_published()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $function$
declare v_owner uuid; v_job_title text;
begin
  if old.status='draft' and new.status='published' then
    select o.owner_id,j.title into v_owner,v_job_title
    from public.employment_jobs j join public.organizations o on o.id=j.organization_id
    where j.id=new.job_id;
    if new.is_required then
      update public.employment_applications set status='exam_pending',updated_at=now()
      where job_id=new.job_id and status='sent';
    else
      insert into public.notifications(user_id,actor_id,notification_type,title,body,target_type,target_id)
      select a.candidate_id,coalesce(auth.uid(),v_owner),'employment_exam_available','Novo exame disponível',
        'A organização publicou um exame para a vaga: '||coalesce(v_job_title,'oportunidade')||'.',
        'employment_application',a.id
      from public.employment_applications a where a.job_id=new.job_id and a.status='sent';
    end if;
  end if;
  return new;
end;
$function$;
drop trigger if exists employment_exam_published_notify on public.employment_exams;
create trigger employment_exam_published_notify after update of status on public.employment_exams
for each row execute function private.notify_employment_exam_published();
