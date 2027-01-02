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
  return t.slice(i, i + 260);
}

const row = await runSql("select code, status, driver_id is not null as has_driver, driver_name, driver_car, driver_plate, now() as at from public.rides order by created_at desc limit 1;", 8000);
const before = await runSql('select (select count(*) from public.rides) as rides, (select count(*) from public.ride_shares) as shares, (select count(*) from public.drivers) as drivers, now() as at;', 8000);
const d1 = await runSql('delete from public.ride_shares;', 5000);
const d2 = await runSql('delete from public.rides;', 5000);
const d3 = await runSql('delete from public.drivers;', 5000);
const after = await runSql('select (select count(*) from public.rides) as rides, (select count(*) from public.ride_shares) as shares, (select count(*) from public.drivers) as drivers, now() as at;', 8000);
return 'ROW ' + row + '\nBEFORE ' + before + '\nDEL ' + d1 + ' / ' + d2 + ' / ' + d3 + '\nAFTER ' + after;
