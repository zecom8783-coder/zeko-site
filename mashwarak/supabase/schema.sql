-- ==========================================================
-- مشوارك / Mashwarak — مخطط قاعدة البيانات على Supabase (مجاني)
-- الهدف: الراكب والسائق على موبايلين مختلفين، والطلبات تتزامن لحظياً.
-- يُنفَّذ مرة واحدة في SQL Editor جوه مشروع Supabase.
-- ==========================================================

create extension if not exists pgcrypto;

-- ---------- السائقون ----------
create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  device_key text not null unique,          -- مفتاح الجهاز (بدون تسجيل دخول في النسخة الأولى)
  name text not null default 'سائق مشوارك',
  car text,
  plate text,
  online boolean not null default false,
  lat double precision,
  lng double precision,
  updated_at timestamptz not null default now()
);

-- ---------- المشاوير ----------
create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  code text not null,                        -- كود قصير يظهر للراكب والسائق
  rider_key text not null,                   -- مفتاح جهاز الراكب
  rider_name text not null default 'راكب مشوارك',
  driver_id uuid references public.drivers(id) on delete set null,
  status text not null default 'searching'
    check (status in ('searching','accepted','arrived','started','finished','canceled')),
  pickup_label text not null,
  pickup_lat double precision not null,
  pickup_lng double precision not null,
  dropoff_label text not null,
  dropoff_lat double precision not null,
  dropoff_lng double precision not null,
  distance_m double precision not null default 0,
  duration_s double precision not null default 0,
  class_key text not null default 'normal',
  fare jsonb not null default '{}'::jsonb,
  pay_method text not null default 'cash',
  driver_lat double precision,               -- آخر موقع معلن للسائق أثناء المشوار
  driver_lng double precision,
  driver_key text,                           -- مفتاح جهاز السائق اللي قبل المشوار
  driver_name text,                          -- اسم السائق وقت القبول (بيظهر للراكب)
  driver_car text,
  driver_plate text,
  rating int,
  rider_rating int,
  invoice text,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  started_at timestamptz,
  finished_at timestamptz
);

create index if not exists rides_status_idx on public.rides (status, created_at desc);
create index if not exists rides_rider_idx on public.rides (rider_key, created_at desc);

-- ---------- الأحداث (سجل تغيّر الحالة) ----------
create table if not exists public.ride_events (
  id bigserial primary key,
  ride_id uuid references public.rides(id) on delete cascade,
  status text not null,
  at timestamptz not null default now()
);

-- ---------- التزامن اللحظي ----------
alter publication supabase_realtime add table public.rides;
alter publication supabase_realtime add table public.drivers;

-- ---------- الصلاحيات ----------
-- النسخة الأولى بدون تسجيل دخول: القراءة والكتابة عبر مفتاح anon،
-- والفلترة على مستوى الصفوف بمفاتيح الأجهزة. مبسّطة عن قصد للمرحلة التجريبية.
alter table public.rides enable row level security;
alter table public.drivers enable row level security;
alter table public.ride_events enable row level security;

drop policy if exists rides_read on public.rides;
create policy rides_read on public.rides for select using (true);

drop policy if exists rides_insert on public.rides;
create policy rides_insert on public.rides for insert with check (true);

drop policy if exists rides_update on public.rides;
create policy rides_update on public.rides for update using (true) with check (true);

drop policy if exists drivers_all on public.drivers;
create policy drivers_all on public.drivers for all using (true) with check (true);

drop policy if exists events_all on public.ride_events;
create policy events_all on public.ride_events for all using (true) with check (true);

-- ---------- ملاحظة أمنية مهمة ----------
-- السياسات دي مفتوحة لأن النسخة الأولى بدون حسابات. قبل ما يبقى فيه فلوس أو بيانات ناس حقيقية،
-- لازم تسجيل دخول (Supabase Auth) وسياسات مربوطة بالمستخدم، وإلا أي حد عنده مفتاح anon يقدر يقرا الطلبات.
