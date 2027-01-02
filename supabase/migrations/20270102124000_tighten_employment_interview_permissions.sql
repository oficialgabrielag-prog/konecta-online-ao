revoke all on function public.schedule_employment_interview(uuid,timestamptz,integer,text,text,text,text) from public,anon;
grant execute on function public.schedule_employment_interview(uuid,timestamptz,integer,text,text,text,text) to authenticated;

create or replace function private.notify_employment_interview()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_candidate uuid; v_owner uuid; v_job_title text; v_when text;
begin
  select a.candidate_id,o.owner_id,j.title into v_candidate,v_owner,v_job_title
  from public.employment_applications a join public.employment_jobs j on j.id=a.job_id
  join public.organizations o on o.id=j.organization_id where a.id=new.application_id;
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
          case when new.status='confirmed' then 'O candidato confirmou a entrevista de ' else 'O candidato pediu outra data para a entrevista ' end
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
