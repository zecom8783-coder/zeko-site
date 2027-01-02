-- مشوارك — إلغاء الراكب بسبب واضح يوصل للسائق ولوحة التشغيل — 2.9.11
alter table public.rides add column if not exists rider_cancel_reason text;
alter table public.rides add column if not exists rider_canceled_at timestamptz;
