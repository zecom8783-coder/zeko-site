const SQL = `-- ============================================================
-- مشوارك — وضع الحسابات (معاينة)
-- كل صف بيتقفل على صاحب الحساب (auth.uid()) بدل مفتاح الجهاز.
-- التطبيق القديم (زائر anon) بيفضل شغال زي ما هو: سياساته بقت to anon بس.
-- ============================================================

-- 1) أعمدة الملكية
alter table public.rides   add column if not exists rider_uid  uuid default auth.uid();
alter table public.rides   add column if not exists driver_uid uuid;
alter table public.drivers add column if not exists owner_uid  uuid default auth.uid();

create index if not exists rides_rider_uid_idx  on public.rides (rider_uid);
create index if not exists rides_driver_uid_idx on public.rides (driver_uid);
create index if not exists drivers_owner_uid_idx on public.drivers (owner_uid);

-- 2) سياسات الزائر (التطبيق الحالي) — تبقى زي ما هي لكن على anon بس
drop policy if exists rides_rider_select on public.rides;
create policy rides_rider_select on public.rides for select to anon
  using (public.hdr_device_key() <> '' and (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id()));

drop policy if exists rides_rider_insert on public.rides;
create policy rides_rider_insert on public.rides for insert to anon
  with check (public.hdr_device_key() <> '' and rider_key = public.hdr_device_key());

drop policy if exists rides_participant_update on public.rides;
create policy rides_participant_update on public.rides for update to anon
  using (public.hdr_device_key() <> '' and (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id()))
  with check (public.hdr_device_key() <> '' and (rider_key = public.hdr_device_key() or driver_id = public.my_driver_id()));

drop policy if exists drivers_read on public.drivers;
create policy drivers_read on public.drivers for select to anon
  using (public.hdr_device_key() <> '' and (device_key = public.hdr_device_key() or online = true or id in (select public.my_ride_driver_ids())));

drop policy if exists drivers_self_write on public.drivers;
create policy drivers_self_write on public.drivers for insert to anon
  with check (public.hdr_device_key() <> '' and device_key = public.hdr_device_key());

drop policy if exists drivers_self_update on public.drivers;
create policy drivers_self_update on public.drivers for update to anon
  using (public.hdr_device_key() <> '' and device_key = public.hdr_device_key())
  with check (public.hdr_device_key() <> '' and device_key = public.hdr_device_key());

-- 3) سياسات الحساب (التطبيق الجديد) — على auth.uid() بس
drop policy if exists rides_owner_select on public.rides;
create policy rides_owner_select on public.rides for select to authenticated
  using (rider_uid = auth.uid() or driver_uid = auth.uid());

drop policy if exists rides_owner_insert on public.rides;
create policy rides_owner_insert on public.rides for insert to authenticated
  with check (rider_uid = auth.uid());

drop policy if exists rides_owner_update on public.rides;
create policy rides_owner_update on public.rides for update to authenticated
  using (rider_uid = auth.uid() or driver_uid = auth.uid())
  with check (rider_uid = auth.uid() or driver_uid = auth.uid());

drop policy if exists drivers_owner_read on public.drivers;
create policy drivers_owner_read on public.drivers for select to authenticated
  using (owner_uid = auth.uid() or online = true or id in (
    select r.driver_id from public.rides r where r.rider_uid = auth.uid() and r.driver_id is not null));

drop policy if exists drivers_owner_insert on public.drivers;
create policy drivers_owner_insert on public.drivers for insert to authenticated
  with check (owner_uid = auth.uid());

drop policy if exists drivers_owner_update on public.drivers;
create policy drivers_owner_update on public.drivers for update to authenticated
  using (owner_uid = auth.uid())
  with check (owner_uid = auth.uid());

-- 4) مفتاح الجهاز ما يتقريش من أي عميل، واللينكات بتتقرا بالتوكن بس
-- الزائر (التطبيق الحالي) سايبه زي ما هو: عنده كل الأعمدة عشان ما يتكسرش
-- الحساب الجديد (authenticated) ما بيشوفش device_key خالص
revoke select on public.drivers from authenticated;
grant select (id, name, car, plate, online, lat, lng, updated_at, owner_uid) on public.drivers to authenticated;

drop policy if exists shares_none on public.ride_shares;
create policy shares_none on public.ride_shares for select to anon, authenticated using (false);

-- 5) قبول المشوار بالحساب
create or replace function public.accept_ride(p_ride uuid, p_driver uuid default null, p_name text default null,
                                              p_car text default null, p_plate text default null,
                                              p_lat double precision default null, p_lng double precision default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare d uuid; r public.rides; dn text; dc text; dp text;
begin
  if auth.uid() is not null then
    select id into d from public.drivers where owner_uid = auth.uid() limit 1;
    if d is null then raise exception 'no driver profile'; end if;
  else
    d := public.my_driver_id();
    if d is null then
      d := p_driver;
      if d is null or not exists (select 1 from public.drivers where id = d and device_key = public.hdr_device_key()) then
        raise exception 'not allowed';
      end if;
    end if;
  end if;
  select coalesce(nullif(btrim(name), ''), p_name),
         coalesce(nullif(btrim(car), ''), p_car),
         coalesce(nullif(btrim(plate), ''), p_plate)
    into dn, dc, dp
    from public.drivers where id = d;
  update public.rides
     set driver_id = d, status = 'accepted', accepted_at = now(),
         driver_uid = auth.uid(),
         driver_lat = coalesce(p_lat, driver_lat), driver_lng = coalesce(p_lng, driver_lng),
         driver_name = coalesce(dn, driver_name),
         driver_car = coalesce(dc, driver_car),
         driver_plate = coalesce(dp, driver_plate)
   where id = p_ride and status = 'searching' and driver_id is null
   returning * into r;
  if r.id is null then return null; end if;
  return to_jsonb(r);
end $$;

grant execute on function public.accept_ride(uuid, uuid, text, text, text, double precision, double precision) to anon, authenticated;
`;
async function runSql(sql, waitMs) {
  const models = (window.monaco && window.monaco.editor) ? window.monaco.editor.getModels() : [];
  if (!models.length) return 'NO_MONACO';
  models[models.length - 1].setValue(sql);
  await new Promise(r => setTimeout(r, 700));
  const run = [...document.querySelectorAll('button,[role=button]')].find(b => /Run/.test((b.textContent || '').trim()));
  if (!run) return 'NO_RUN_BTN';
  run.click();
  await new Promise(r => setTimeout(r, 2000));
  const conf = [...document.querySelectorAll('button,[role=button]')].find(b => (b.textContent || '').trim() === 'Run query');
  if (conf) conf.click();
  await new Promise(r => setTimeout(r, waitMs || 7000));
  const t = document.body.innerText.replace(/\n/g, ' | ');
  const i = t.indexOf('Results');
  return t.slice(i, i + 220);
}

const applied = await runSql(SQL, 12000);
const pol = await runSql("select c.relname, p.polname, p.polroles::regrole[] as roles from pg_policy p join pg_class c on c.oid = p.polrelid where c.relname in ('rides','drivers','ride_shares') order by c.relname, p.polname;", 9000);
const anoncols = await runSql("select has_column_privilege('authenticated','public.drivers','device_key','select') as auth_can_read_device_key, has_column_privilege('anon','public.drivers','device_key','select') as anon_can_read_device_key;", 8000);
return 'APPLY ' + applied + '\nPOLICIES ' + pol + '\nCOLS ' + anoncols;
