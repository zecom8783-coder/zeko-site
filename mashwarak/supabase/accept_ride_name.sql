-- accept_ride: نسخ بيانات السائق على صف المشوار وقت القبول
-- السبب: لوحة التشغيل بتقرا rides.driver_name من الصف نفسه (مش join)،
-- فكانت بتقول «من غير سائق» رغم إن المشوار اتقبل. track_ride بتعمل join فبتظهر الاسم.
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
