-- تقييم المشوار من الطرفين: الراكب يقيّم السائق، والسائق يقيّم الراكب
create or replace function public.rate_ride(p_ride uuid, p_stars int, p_side text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int; r record;
begin
  n := greatest(1, least(5, coalesce(p_stars, 0)));
  select * into r from public.rides where id = p_ride;
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if r.status <> 'finished' then return jsonb_build_object('ok', false, 'error', 'not_finished'); end if;
  if p_side = 'driver' then
    if r.driver_id is null or r.driver_id <> public.my_driver_id() then
      return jsonb_build_object('ok', false, 'error', 'not_driver');
    end if;
    update public.rides set rider_rating = n where id = p_ride;
  elsif p_side = 'rider' then
    if coalesce(r.rider_key, '') <> public.hdr_device_key() then
      return jsonb_build_object('ok', false, 'error', 'not_rider');
    end if;
    update public.rides set rating = n where id = p_ride;
  else
    return jsonb_build_object('ok', false, 'error', 'bad_side');
  end if;
  return jsonb_build_object('ok', true, 'stars', n);
end $$;
grant execute on function public.rate_ride(uuid, int, text) to anon;
