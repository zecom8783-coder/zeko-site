'use strict';
const puppeteer = require('puppeteer-core');
const BASE = 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots104';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
    await p.goto(BASE + '#/home', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mashwarak.lang.v1', 'ar'); sessionStorage.setItem('mashwarak.splash', '1'); });
    await p.reload({ waitUntil: 'domcontentloaded' });
    await sleep(2600);
    const out = await p.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('.home-stats .hs small')).map((e) => e.textContent.trim());
      const sup = document.querySelector('.support-row');
      return { labels, support: sup ? sup.innerText.replace(/\n+/g, ' | ') : null, tel: sup ? sup.getAttribute('href') : null };
    });
    console.log('AR_STATS: ' + JSON.stringify(out));
    const box = await p.evaluate(() => { const c = document.querySelector('.home-stats'); c.scrollIntoView({ block: 'center' }); return true; });
    await sleep(800);
    await p.screenshot({ path: OUT + '/05-home-ar-stats.png' });
  } catch (e) { console.log('ar-home-check failed: ' + e.message.slice(0, 160)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
