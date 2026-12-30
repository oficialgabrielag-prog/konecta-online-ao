-- KONECTA: align rewarded-ad SSV validation with the active AdMob unit.
-- Rewards are still issued only through the signed AdMob callback and service-role RPC.

do $$
declare
  v_definition text;
  v_old constant text := 'ca-app-pub-6416409704289308/8647442787';
  v_new constant text := 'ca-app-pub-6416409704289308/4422376876';
begin
  select pg_get_functiondef(p.oid)
    into v_definition
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname = 'credit_konecta_ad_reward'
    and pg_get_function_identity_arguments(p.oid) =
      'p_user_id uuid, p_transaction_id text, p_ad_unit_id text, p_reward_amount integer, p_reward_item text, p_admob_timestamp text';

  if v_definition is null then
    raise exception 'credit_konecta_ad_reward_not_found';
  end if;

  if position(v_old in v_definition) > 0 then
    v_definition := replace(v_definition, v_old, v_new);
    execute v_definition;
  elsif position(v_new in v_definition) = 0 then
    raise exception 'unexpected_ad_unit_in_credit_konecta_ad_reward';
  end if;
end $$;

revoke all on function public.credit_konecta_ad_reward(uuid, text, text, integer, text, text)
  from public, anon, authenticated;
grant execute on function public.credit_konecta_ad_reward(uuid, text, text, integer, text, text)
  to service_role;

grant select on table public.konecta_rewarded_ad_events to authenticated;
drop policy if exists "Users can read own rewarded ad events" on public.konecta_rewarded_ad_events;
create policy "Users can read own rewarded ad events"
  on public.konecta_rewarded_ad_events
  for select
  to authenticated
  using (auth.uid() = user_id);
