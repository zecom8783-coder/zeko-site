'use strict';
/* السيرفر واقع: بار واضح + حلقة تركيز بالمفاتيح */
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE || 'https://zeko-apps.onrender.com/mashwarak/';
const OUT = process.env.OUT || '/downloads/shots63';
const EN = process.env.LANGX === 'en';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 430, height: 900, deviceScaleFactor: 1 });
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const u = req.url();
      if (u.indexOf('supabase.co') >= 0) { req.abort(); return; }
      req.continue();
    });
    page.on('pageerror', (e) => console.log('ERR: ' + e.message.slice(0, 120)));
    await page.goto(BASE + '#/home', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate((en) => { localStorage.clear(); if (en) localStorage.setItem('mashwarak.lang.v1', 'en'); sessionStorage.setItem('mashwarak.splash', '1'); }, EN);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await sleep(32000);
    const shown = await page.evaluate(() => { const b = document.getElementById('srvbar'); return b ? b.innerText.replace(/\n/g, ' ') : null; });
    await page.screenshot({ path: OUT + '/01-server-down-banner.png' });
    /* حلقة التركيز: نمشي بالمفاتيح */
    await page.evaluate(() => document.body.focus());
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await sleep(600);
    const focus = await page.evaluate(() => { const a = document.activeElement; return a ? (a.tagName + ' ' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40)) : null; });
    await page.screenshot({ path: OUT + '/02-focus-ring.png' });
    console.log('SRVBAR: ' + JSON.stringify(shown) + ' | FOCUS: ' + JSON.stringify(focus));
  } catch (e) {
    console.log('shot script failed: ' + e.message.slice(0, 180));
    process.exitCode = 1;
  } finally { await browser.close(); }
})();
