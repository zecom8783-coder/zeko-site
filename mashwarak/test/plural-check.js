'use strict';
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots97';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
    await page.goto(BASE + '#/drive', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await sleep(2500);
    const out = await page.evaluate(() => {
      const st = window.MSW.state();
      const now = Date.now();
      st.driver.today = { trips: 2, total: 210 };
      st.driver.online = true;
      st.history = [1, 2].map((i) => ({
        id: 'r' + i, status: 'finished', createdAt: now - i * 3600000, finishedAt: now - i * 3500000,
        pickup: { label: 'Tahrir Square' }, dropoff: { label: 'Maadi' },
        distanceM: 8000, durationS: 900, tip: 0,
        fare: { base: 15, kmCost: 60, minCost: 15, total: 105, extras: [], classLabel: 'Standard' },
        driver: { name: 'Mashwarak driver', plate: 'ABC 1234' }
      }));
      window.MSW.save(); window.MSW.render(true);
      return true;
    });
    await sleep(3000);
    const txt = await page.evaluate(() => ((document.querySelector('#app') || {}).innerText || '').replace(/\n+/g, ' | '));
    const i = txt.indexOf("Today's earnings");
    console.log('PLURAL: ' + JSON.stringify(txt.slice(i, i + 140)));
    await page.screenshot({ path: OUT + '/04-plural.png' });
    console.log('done ' + out);
  } catch (e) { console.log('plural-check failed: ' + e.message.slice(0, 200)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
