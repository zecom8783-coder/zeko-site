-- مشوارك — حراسة بدء/إنهاء المشوار على السيرفر (2.8.0)
-- محمد ماجد، مالك ومطوّر — ENG/ MOHAMED MAGED · OWNER & DEVELOPER
-- الهدف: السائق ما يقدرش يبدأ مشوار من غير كود الراكب، وما يقدرش يلمس مشوار مش عليه.
-- كل كتابة من السائق بقت من خلال دوال محمية، وقفلنا التحديث المباشر على جدول rides.

-- ---------- وصلت نقطة الركوب ----------
create or replace function public.arrive_ride(p_ride uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status not in ('accepted', 'arrived') then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  update public.rides set status = 'arrived', updated_at = now() where id = p_ride;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- بدء المشوار بكود الراكب ----------
create or replace function public.start_ride(p_ride uuid, p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status not in ('accepted', 'arrived') then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  if coalesce(btrim(p_code), '') = '' or btrim(p_code) <> btrim(coalesce(r.code, '')) then
    return jsonb_build_object('ok', false, 'reason', 'code');
  end if;
  update public.rides set status = 'started', started_at = now(), updated_at = now() where id = p_ride;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- إنهاء المشوار ----------
create or replace function public.finish_ride(p_ride uuid, p_invoice text default null, p_fare jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status not in ('started', 'finished') then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  update public.rides
     set status = 'finished', finished_at = coalesce(finished_at, now()),
         invoice = coalesce(p_invoice, invoice),
         fare = coalesce(p_fare, fare),
         updated_at = now()
   where id = p_ride;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- موقع السائق أثناء المشوار ----------
create or replace function public.ping_ride(p_ride uuid, p_lat double precision, p_lng double precision)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status not in ('accepted', 'arrived', 'started') then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  update public.rides set driver_lat = p_lat, driver_lng = p_lng, updated_at = now() where id = p_ride;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- التحديث المباشر: الراكب على مشواره بس ----------
drop policy if exists rides_participant_update on public.rides;
drop policy if exists rides_rider_update on public.rides;
create policy rides_rider_update on public.rides for update
  using (rider_key = public.hdr_device_key())
  with check (rider_key = public.hdr_device_key());

grant execute on function public.arrive_ride(uuid) to anon;
grant execute on function public.start_ride(uuid, text) to anon;
grant execute on function public.finish_ride(uuid, text, jsonb) to anon;
grant execute on function public.ping_ride(uuid, double precision, double precision) to anon;

-- ---------- عمود updated_at + تريجر: لوحة التشغيل بتحتاجه تعرف المشوار لسه شغّال ----------
alter table public.rides add column if not exists updated_at timestamptz not null default now();
create or replace function public.touch_rides() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists rides_touch on public.rides;
create trigger rides_touch before update on public.rides for each row execute function public.touch_rides();

-- ---------- طلبات السائق: لازم تشيل المحطات معاها ----------
create or replace function public.list_open_rides() returns setof jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(x) from (
    select id, code, status, pickup_label, pickup_lat, pickup_lng,
           dropoff_label, dropoff_lat, dropoff_lng, stops,
           distance_m, duration_s, class_key, fare, pay_method, scheduled_at, created_at
      from public.rides
     where status = 'searching' and driver_id is null
       and created_at > now() - interval '8 minutes'
       and (scheduled_at is null or scheduled_at <= now())
     order by created_at desc
     limit 20
  ) x;
$$;

-- ---------- السائق يعتذر عن مشوار: يرجع الطلب للسيرفر أو يتلغي ----------
alter table public.rides add column if not exists driver_cancel_reason text;
alter table public.rides add column if not exists driver_canceled_at timestamptz;

create or replace function public.driver_cancel_ride(p_ride uuid, p_reason text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides; back text;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status not in ('accepted', 'arrived', 'started') then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  if r.status = 'started' then
    update public.rides
       set status = 'canceled', driver_cancel_reason = p_reason, driver_canceled_at = now()
     where id = p_ride;
    back := 'canceled';
  else
    /* لسه ما بدأش: الطلب بيرجع للسيرفر عشان سائق تاني ياخده */
    update public.rides
       set status = 'searching', driver_id = null, accepted_at = null,
           driver_lat = null, driver_lng = null,
           driver_cancel_reason = p_reason, driver_canceled_at = now()
     where id = p_ride;
    back := 'searching';
  end if;
  return jsonb_build_object('ok', true, 'back', back);
end $$;

grant execute on function public.driver_cancel_ride(uuid, text) to anon;

-- ---------- حراسة الانتقالات: السائق يقدر يعتذر ويرجّع الطلب للسيرفر ----------
create or replace function public.ride_transition_guard() returns trigger language plpgsql as $$
begin
  if new.status <> old.status then
    if not (
      (old.status = 'searching' and new.status in ('accepted', 'canceled'))
      or (old.status = 'accepted' and new.status in ('arrived', 'started', 'canceled', 'searching'))
      or (old.status = 'arrived' and new.status in ('started', 'canceled', 'searching'))
      or (old.status = 'started' and new.status in ('finished', 'canceled'))
    ) then
      raise exception 'invalid ride transition % -> %', old.status, new.status;
    end if;
  end if;
  return new;
end $$;

-- ---------- أثر الاعتذار: السائق يفضل شايف المشوار اللي اعتذر عنه (للمراجعة) ----------
alter table public.rides add column if not exists last_driver_id uuid;

drop policy if exists rides_last_driver_select on public.rides;
create policy rides_last_driver_select on public.rides for select
  using (last_driver_id = public.my_driver_id());

create or replace function public.driver_cancel_ride(p_ride uuid, p_reason text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides; back text;
begin
  d := public.my_driver_id();
  if d is null then return jsonb_build_object('ok', false, 'reason', 'no_driver'); end if;
  select * into r from public.rides where id = p_ride for update;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if r.driver_id is distinct from d then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
  if r.status not in ('accepted', 'arrived', 'started') then return jsonb_build_object('ok', false, 'reason', 'status'); end if;
  if r.status = 'started' then
    update public.rides
       set status = 'canceled', driver_cancel_reason = p_reason, driver_canceled_at = now(), last_driver_id = d
     where id = p_ride;
    back := 'canceled';
  else
    update public.rides
       set status = 'searching', driver_id = null, accepted_at = null,
           driver_lat = null, driver_lng = null,
           driver_cancel_reason = p_reason, driver_canceled_at = now(), last_driver_id = d
     where id = p_ride;
    back := 'searching';
  end if;
  return jsonb_build_object('ok', true, 'back', back);
end $$;

grant execute on function public.driver_cancel_ride(uuid, text) to anon;
