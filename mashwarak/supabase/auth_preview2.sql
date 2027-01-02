-- ============================================================
-- مشوارك — معاينة الحسابات، الجزء التاني
-- الدوال بقت تعرف صاحب الحساب من auth.uid()، وبترجع لمفتاح الجهاز
-- لو مفيش جلسة — يعني التطبيق الحالي (زائر) ما بيتأثرش.
-- ============================================================

-- 1) السائق الحالي: بالحساب لو فيه جلسة، وبمفتاح الجهاز لو زائر
create or replace function public.my_driver_id()
returns uuid language sql stable security definer set search_path = public as $f$
  select id from public.drivers
   where case when auth.uid() is not null then owner_uid = auth.uid()
              else device_key = public.hdr_device_key() end
   limit 1;
$f$;

-- 2) هو راكب المشوار ده؟
create or replace function public.is_ride_rider(p_ride uuid)
returns boolean language sql stable security definer set search_path = public as $f$
  select exists (
    select 1 from public.rides r
     where r.id = p_ride
       and ((auth.uid() is not null and r.rider_uid = auth.uid())
         or (public.hdr_device_key() <> '' and r.rider_key = public.hdr_device_key())));
$f$;

-- 3) هو سائق المشوار ده؟
create or replace function public.is_ride_driver(p_ride uuid)
returns boolean language sql stable security definer set search_path = public as $f$
  select exists (
    select 1 from public.rides r
     where r.id = p_ride
       and ((auth.uid() is not null and r.driver_uid = auth.uid())
         or r.driver_id = public.my_driver_id()));
$f$;

grant execute on function public.is_ride_rider(uuid) to anon, authenticated;
grant execute on function public.is_ride_driver(uuid) to anon, authenticated;

-- 4) السواقين اللي ركبوا مع الراكب ده
create or replace function public.my_ride_driver_ids()
returns setof uuid language sql stable security definer set search_path = public as $f$
  select distinct driver_id from public.rides
   where driver_id is not null
     and ((auth.uid() is not null and rider_uid = auth.uid())
       or (public.hdr_device_key() <> '' and rider_key = public.hdr_device_key()));
$f$;

-- 5) لينك المتابعة
create or replace function public.create_ride_share(p_ride uuid, p_hours integer default 24)
returns text language plpgsql security definer set search_path = public as $f$
declare t text;
begin
  if not (public.is_ride_rider(p_ride) or public.is_ride_driver(p_ride)) then raise exception 'not allowed'; end if;
  t := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.ride_shares(token, ride_id, expires_at)
    values (t, p_ride, now() + make_interval(hours => greatest(1, least(72, coalesce(p_hours, 24)))));
  return t;
end $f$;

create or replace function public.revoke_ride_share(p_token text)
returns boolean language plpgsql security definer set search_path = public as $f$
declare ok boolean;
begin
  update public.ride_shares s set revoked = true
   where s.token = p_token
     and (public.is_ride_rider(s.ride_id) or public.is_ride_driver(s.ride_id));
  get diagnostics ok = row_count;
  return coalesce(ok, false);
end $f$;

-- 6) التقييم
create or replace function public.rate_ride(p_ride uuid, p_stars integer, p_side text)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare n int; r record;
begin
  n := greatest(1, least(5, coalesce(p_stars, 0)));
  select * into r from public.rides where id = p_ride;
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if r.status <> 'finished' then return jsonb_build_object('ok', false, 'error', 'not_finished'); end if;
  if p_side = 'driver' then
    if not public.is_ride_driver(p_ride) then return jsonb_build_object('ok', false, 'error', 'not_driver'); end if;
    update public.rides set rider_rating = n where id = p_ride;
  elsif p_side = 'rider' then
    if not public.is_ride_rider(p_ride) then return jsonb_build_object('ok', false, 'error', 'not_rider'); end if;
    update public.rides set rating = n where id = p_ride;
  else
    return jsonb_build_object('ok', false, 'error', 'bad_side');
  end if;
  return jsonb_build_object('ok', true, 'stars', n);
end $f$;

-- 7) ملف السائق بالحساب — من غير ما العميل يقرا device_key
create or replace function public.driver_upsert(p_name text, p_car text, p_plate text,
    p_online boolean, p_lat double precision, p_lng double precision)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare d public.drivers;
begin
  if auth.uid() is null then raise exception 'auth required'; end if;
  select * into d from public.drivers where owner_uid = auth.uid() limit 1;
  if d.id is null then
    insert into public.drivers(device_key, owner_uid, name, car, plate, online, lat, lng, updated_at)
    values ('acct-' || auth.uid()::text, auth.uid(),
            coalesce(nullif(btrim(p_name), ''), 'سائق مشوارك'),
            coalesce(p_car, ''), coalesce(p_plate, ''),
            coalesce(p_online, false), p_lat, p_lng, now())
    returning * into d;
  else
    update public.drivers
       set name = coalesce(nullif(btrim(p_name), ''), name),
           car = coalesce(p_car, car), plate = coalesce(p_plate, plate),
           online = coalesce(p_online, online),
           lat = p_lat, lng = p_lng, updated_at = now()
     where id = d.id
     returning * into d;
  end if;
  return (to_jsonb(d) - 'device_key');
end $f$;

grant execute on function public.driver_upsert(text, text, text, boolean, double precision, double precision) to authenticated;

select 'applied' as step;
