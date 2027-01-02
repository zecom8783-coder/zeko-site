'use strict';
/* هل خريطة صفحة المتابعة تفضل ظاهرة بعد دقيقة؟ */
const puppeteer = require('puppeteer-core');
const URLX = process.env.URLX;
const OUT = process.env.OUT || '/downloads/shots70';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 140)));
    await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
    await page.goto(URLX, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const probe = () => page.evaluate(() => {
      const tiles = Array.from(document.querySelectorAll('img.leaflet-tile'));
      const ok = tiles.filter((t) => t.complete && t.naturalWidth > 0).length;
      const box = document.querySelector('#map');
      return { tiles: tiles.length, loaded: ok, h: box ? box.clientHeight : null, L: !!window.L, txt: (document.body.innerText||'').replace(/\s+/g,' ').slice(0,110) };
    });
    await sleep(9000);  console.log('t9  ' + JSON.stringify(await probe())); await page.screenshot({ path: OUT + '/01-at-9s.png' });
    await sleep(21000); console.log('t30 ' + JSON.stringify(await probe())); await page.screenshot({ path: OUT + '/02-at-30s.png' });
    await sleep(30000); console.log('t60 ' + JSON.stringify(await probe())); await page.screenshot({ path: OUT + '/03-at-60s.png' });
  } catch (e) { console.log('failed: ' + e.message.slice(0, 160)); process.exitCode = 1; }
  finally { await browser.close(); }
})();
