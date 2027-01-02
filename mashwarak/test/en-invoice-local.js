'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots101';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
    await p.goto(BASE + '#/home', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
    await p.reload({ waitUntil: 'domcontentloaded' });
    await sleep(2600);
    await p.evaluate(() => {
      const st = window.MSW.state();
      const now = Date.now();
      st.history = [{
        id: 'ride-local-1', status: 'finished', invoice: 'M-261210-901', createdAt: now - 3600000, finishedAt: now - 3000000,
        pickup: { label: 'Tahrir Square' }, dropoff: { label: 'Nile Corniche — Maadi' },
        distanceM: 8769, durationS: 656, tip: 10, rating: 5, riderRating: 4,
        fare: { base: 15, kmCost: 61, minCost: 14, total: 90, extras: [{ k: 'toll', amount: 10 }, { k: 'wait', amount: 5 }], classLabel: 'Standard', surge: 1 },
        driver: { name: 'Mashwarak driver', plate: 'ABC 1234' }
      }];
      window.MSW.save(); window.MSW.render(true);
    });
    await sleep(2500);
    await p.screenshot({ path: OUT + '/06-home-lasttrip.png' });
    await p.evaluate(() => { location.hash = '#/invoice?id=ride-local-1'; });
    await sleep(2500);
    const t = await p.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | '));
    console.log('INVOICE: ' + JSON.stringify(t.slice(0, 460)));
    await p.screenshot({ path: OUT + '/07-invoice-local.png' });
    const ar = await ctx.newPage();
    await ar.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
    await ar.goto(BASE + '#/home', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await ar.evaluate(() => { localStorage.setItem('mashwarak.lang.v1', 'ar'); sessionStorage.setItem('mashwarak.splash', '1'); });
    await ar.reload({ waitUntil: 'domcontentloaded' });
    await sleep(2600);
    await ar.screenshot({ path: OUT + '/08-home-ar.png' });
  } catch (e) { console.log('en-invoice-local failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
