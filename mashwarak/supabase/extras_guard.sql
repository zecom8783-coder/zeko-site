-- مشوارك — مصاريف إضافية من السائق (كوبري/انتظار) — 2.9.5
-- محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
-- السائق ما يقدرش يزوّد مصاريف غير على مشواره، وهو شغّال، وبحد أقصى 100 جنيه.

create or replace function public.set_ride_extras(p_ride uuid, p_extras jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d uuid; r public.rides; x jsonb; k text; amt numeric; tot numeric := 0; clean jsonb := '[]'::jsonb;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status <> 'started' then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  if p_extras is not null and jsonb_typeof(p_extras) <> 'array' then
    return jsonb_build_object('ok', false, 'reason', 'shape');
  end if;
  for x in select * from jsonb_array_elements(coalesce(p_extras, '[]'::jsonb)) loop
    k := coalesce(x->>'k', '');
    if k not in ('toll', 'wait', 'other') then return jsonb_build_object('ok', false, 'reason', 'kind'); end if;
    if coalesce(x->>'amount', '') !~ '^[0-9]+([.][0-9]+)?$' then
      return jsonb_build_object('ok', false, 'reason', 'amount');
    end if;
    amt := (x->>'amount')::numeric;
    if amt < 0 then return jsonb_build_object('ok', false, 'reason', 'amount'); end if;
    tot := tot + amt;
    if tot > 100 then return jsonb_build_object('ok', false, 'reason', 'cap'); end if;
    if amt > 0 then clean := clean || jsonb_build_array(jsonb_build_object('k', k, 'amount', round(amt))); end if;
  end loop;
  update public.rides
     set fare = jsonb_set(coalesce(fare, '{}'::jsonb), '{extras}', clean, true),
         updated_at = now()
   where id = p_ride;
  return jsonb_build_object('ok', true, 'extras', clean, 'total', tot);
end $$;

grant execute on function public.set_ride_extras(uuid, jsonb) to anon, authenticated;
