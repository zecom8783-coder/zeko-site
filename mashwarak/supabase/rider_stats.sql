-- مشوارك: بيانات الراكب للسائق قبل القبول (عدد المشاوير + التقييم) من غير فتح جدول المشاوير
create or replace function public.rider_stats(p_key text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'trips', count(*),
    'rated', count(*) filter (where coalesce(rider_rating, 0) > 0),
    'avg', coalesce(round(avg(rider_rating) filter (where coalesce(rider_rating, 0) > 0)::numeric, 1), 0)
  )
  from public.rides
  where rider_key = p_key and status = 'finished';
$$;
grant execute on function public.rider_stats(text) to anon;

-- نسخة بالـride نفسه: السائق عنده رقم المشوار بس (من غير ما نكشف مفتاح جهاز الراكب)
create or replace function public.rider_stats_for_ride(p_ride uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'trips', count(*),
    'rated', count(*) filter (where coalesce(rider_rating, 0) > 0),
    'avg', coalesce(round(avg(rider_rating) filter (where coalesce(rider_rating, 0) > 0)::numeric, 1), 0)
  )
  from public.rides r2
  where r2.rider_key = (select r3.rider_key from public.rides r3 where r3.id = p_ride)
    and r2.status = 'finished';
$$;
grant execute on function public.rider_stats_for_ride(uuid) to anon;
