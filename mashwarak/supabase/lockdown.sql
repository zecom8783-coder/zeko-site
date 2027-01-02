-- ==========================================================
-- مشوارك — تأمين الوصول للبيانات (بدون حسابات)
-- كل عميل بيبعت مفتاح جهازه في هيدر x-device-key
-- ==========================================================

create extension if not exists pgcrypto;

-- مفتاح الجهاز من الهيدر
create or replace function public.hdr_device_key() returns text
language sql stable as $$
  select coalesce(
    nullif(coalesce(current_setting('request.headers', true), '{}')::json ->> 'x-device-key', ''),
    ''
  );
$$;

-- معرّف السائق بتاع الجهاز ده
create or replace function public.my_driver_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.drivers where device_key = public.hdr_device_key() limit 1;
$$;

-- السائقين المرتبطين بمشاوير الراكب ده (من غير تكرار لا نهائي في السياسات)
create or replace function public.my_ride_driver_ids() returns setof uuid
language sql stable security definer set search_path = public as $$
  select distinct driver_id from public.rides
   where rider_key = public.hdr_device_key() and driver_id is not null;
$$;

-- ---------- المشاوير: الراكب أو السائق المعيّن بس ----------
alter table public.rides enable row level security;
drop policy if exists rides_read on public.rides;
drop policy if exists rides_insert on public.rides;
drop policy if exists rides_update on public.rides;
drop policy if exists rides_rider_select on public.rides;
drop policy if exists rides_driver_select on public.rides;
drop policy if exists rides_rider_insert on public.rides;
drop policy if exists rides_participant_update on public.rides;

create policy rides_rider_select on public.rides for select
  using (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id());

create policy rides_rider_insert on public.rides for insert
  with check (rider_key = public.hdr_device_key());

create policy rides_participant_update on public.rides for update
  using (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id())
  with check (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id());

-- ---------- السائقين: صفك أو السائقين المتاحين أو سائق مشوارك ----------
alter table public.drivers enable row level security;
drop policy if exists drivers_all on public.drivers;
drop policy if exists drivers_self_write on public.drivers;
drop policy if exists drivers_read on public.drivers;

create policy drivers_read on public.drivers for select
  using (device_key = public.hdr_device_key() or online = true or id in (select public.my_ride_driver_ids()));

create policy drivers_self_write on public.drivers for insert
  with check (device_key = public.hdr_device_key());

create policy drivers_self_update on public.drivers for update
  using (device_key = public.hdr_device_key())
  with check (device_key = public.hdr_device_key());

-- ---------- أحداث المشوار: من غير قراءة مباشرة ----------
alter table public.ride_events enable row level security;
drop policy if exists events_all on public.ride_events;
drop policy if exists events_none on public.ride_events;
create policy events_none on public.ride_events for select using (false);

-- ---------- الطلبات المفتوحة للسائقين (بالحد الأدنى من البيانات) ----------
create or replace function public.list_open_rides() returns setof jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(x) from (
    select id, code, status, pickup_label, pickup_lat, pickup_lng,
           dropoff_label, dropoff_lat, dropoff_lng,
           distance_m, duration_s, class_key, fare, pay_method, scheduled_at, created_at
      from public.rides
     where status = 'searching' and driver_id is null
       and created_at > now() - interval '8 minutes'
       and (scheduled_at is null or scheduled_at <= now())
     order by created_at desc
     limit 20
  ) x;
$$;

-- ---------- القبول: أول سائق بس ----------
drop function if exists public.accept_ride(uuid,uuid,text,text,text,double precision,double precision);
create or replace function public.accept_ride(p_ride uuid, p_driver uuid default null, p_name text default null,
                                              p_car text default null, p_plate text default null,
                                              p_lat double precision default null, p_lng double precision default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides; dn text; dc text; dp text;
begin
  d := public.my_driver_id();
  if d is null then
    d := p_driver;
    if d is null or not exists (select 1 from public.drivers where id = d and device_key = public.hdr_device_key()) then
      raise exception 'not allowed';
    end if;
  end if;
  select coalesce(nullif(btrim(name), ''), p_name),
         coalesce(nullif(btrim(car), ''), p_car),
         coalesce(nullif(btrim(plate), ''), p_plate)
    into dn, dc, dp
    from public.drivers where id = d;
  update public.rides
     set driver_id = d, status = 'accepted', accepted_at = now(),
         driver_lat = coalesce(p_lat, driver_lat), driver_lng = coalesce(p_lng, driver_lng),
         driver_name = coalesce(dn, driver_name),
         driver_car = coalesce(dc, driver_car),
         driver_plate = coalesce(dp, driver_plate)
   where id = p_ride and status = 'searching' and driver_id is null
   returning * into r;
  if r.id is null then return null; end if;
  return to_jsonb(r);
end $$;

-- ---------- لينك متابعة: توكن عشوائي، بمدة، وينلغي ----------
create table if not exists public.ride_shares (
  token text primary key,
  ride_id uuid not null references public.rides(id) on delete cascade,
  expires_at timestamptz not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.ride_shares enable row level security;
drop policy if exists shares_none on public.ride_shares;
create policy shares_none on public.ride_shares for select using (false);

create or replace function public.create_ride_share(p_ride uuid, p_hours int default 24) returns text
language plpgsql security definer set search_path = public as $$
declare t text; ok boolean;
begin
  select (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id()) into ok
    from public.rides where id = p_ride;
  if not coalesce(ok, false) then raise exception 'not allowed'; end if;
  t := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.ride_shares(token, ride_id, expires_at)
    values (t, p_ride, now() + make_interval(hours => greatest(1, least(72, coalesce(p_hours, 24)))));
  return t;
end $$;

create or replace function public.revoke_ride_share(p_token text) returns boolean
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  update public.ride_shares s set revoked = true
   where s.token = p_token
     and exists (select 1 from public.rides r where r.id = s.ride_id
                  and (r.rider_key = public.hdr_device_key() or r.driver_id = public.my_driver_id()));
  get diagnostics ok = row_count;
  return coalesce(ok, false);
end $$;

create or replace function public.track_ride(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(x) from (
    select r.id, r.status, r.pickup_label, r.pickup_lat, r.pickup_lng,
           r.dropoff_label, r.dropoff_lat, r.dropoff_lng,
           r.distance_m, r.duration_s, r.fare, r.driver_lat, r.driver_lng,
           r.driver_id, r.created_at, r.accepted_at, r.started_at, r.finished_at,
           d.name as driver_name, d.car as driver_car, d.plate as driver_plate
      from public.rides r
      join public.ride_shares s on s.ride_id = r.id
      left join public.drivers d on d.id = r.driver_id
     where s.token = p_token and s.revoked = false and s.expires_at > now()
     limit 1
  ) x;
$$;

-- ---------- تنظيف بيانات الاختبار القديمة ----------
update public.rides set pickup_label = '—', dropoff_label = '—',
       pickup_lat = 0, pickup_lng = 0, dropoff_lat = 0, dropoff_lng = 0
 where created_at < now() - interval '1 hour' and status in ('searching','accepted','arrived','started');

grant execute on function public.list_open_rides() to anon;
grant execute on function public.create_ride_share(uuid, int) to anon;
grant execute on function public.revoke_ride_share(text) to anon;
grant execute on function public.track_ride(text) to anon;
grant execute on function public.accept_ride(uuid, uuid, text, text, text, double precision, double precision) to anon;
