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
const COUNT = 'select (select count(*) from public.rides) as rides, (select count(*) from public.ride_shares) as shares, (select count(*) from public.drivers) as drivers, now() as at;';
const before = await runSql(COUNT, 8000);
const d1 = await runSql('delete from public.ride_shares;', 5000);
const d2 = await runSql('delete from public.rides;', 5000);
const d3 = await runSql('delete from public.drivers;', 5000);
const after = await runSql(COUNT, 8000);
return 'BEFORE ' + before + '\nDEL shares ' + d1 + '\nDEL rides ' + d2 + '\nDEL drivers ' + d3 + '\nAFTER ' + after;
