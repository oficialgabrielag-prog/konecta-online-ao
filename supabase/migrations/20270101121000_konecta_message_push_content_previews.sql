create or replace function app_private.notify_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  recipient record;
  preview text;
begin
  preview := coalesce(
    nullif(btrim(new.body), ''),
    case new.message_type
      when 'image' then 'Enviou uma fotografia'
      when 'video' then 'Enviou um vídeo'
      when 'audio' then 'Enviou uma mensagem de voz'
      when 'share' then 'Partilhou um conteúdo'
      else 'Enviou um anexo'
    end
  );

  for recipient in
    select cm.user_id
    from public.conversation_members cm
    where cm.conversation_id = new.conversation_id
      and cm.user_id <> new.sender_id
  loop
    perform app_private.push_notification(
      recipient.user_id,
      new.sender_id,
      'message',
      app_private.display_name_of(new.sender_id),
      left(preview, 180),
      'conversation',
      new.conversation_id,
      'messages'
    );
  end loop;

  return new;
end;
$function$;
