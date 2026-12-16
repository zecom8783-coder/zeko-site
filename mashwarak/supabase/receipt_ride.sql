create or replace function public.receipt_ride(p_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(x) from (
    select r.id, r.status, r.invoice, r.pay_method,
           r.pickup_label, r.dropoff_label, r.distance_m, r.duration_s,
           r.stops, r.stop_idx,
           r.fare, r.rating, r.created_at, r.finished_at,
           d.name as driver_name, d.car as driver_car, d.plate as driver_plate
      from public.rides r
      left join public.drivers d on d.id = r.driver_id
     where r.id = p_id and r.status in ('finished', 'canceled')
     limit 1
  ) x;
$$;
grant execute on function public.receipt_ride(uuid) to anon;
