const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const parseAmount = text => {
  const match = text.replaceAll(',', '').trim().match(/^([\d.]+)(K|M|B|T|Qa|Qi)?$/);
  if (!match) return NaN;
  const scale = { K: 1e3, M: 1e6, B: 1e9, T: 1e12, Qa: 1e15, Qi: 1e18 };
  return Number(match[1]) * (scale[match[2]] || 1);
};

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'load' });
    await page.locator('#mine').click();
    const firstEnergy = parseAmount(await page.locator('#energy').innerText());
    assert(firstEnergy > 0, 'pulse collection should increase energy');
    const gl = await page.locator('#space').evaluate(canvas => Boolean(canvas.getContext('webgl')));
    assert(gl, 'WebGL context should initialize');

    const seeded = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await seeded.addInitScript(() => {
      if (!localStorage.getItem('nebula-forge-save')) localStorage.setItem('nebula-forge-save', JSON.stringify({
        energy: 500, total: 10000, level: 1, prestige: 0,
        buildings: [2, 1, 0, 0], last: Date.now(), tab: 'build'
      }));
    });
    const mobile = await seeded.newPage();
    mobile.on('pageerror', error => errors.push(error.message));
    await mobile.goto('http://127.0.0.1:4173/', { waitUntil: 'load' });
    const before = parseAmount(await mobile.locator('#energy').innerText());
    await mobile.locator('.buy').first().click();
    const after = Number((await mobile.locator('#energy').innerText()).replaceAll(',', ''));
    assert(after < before, 'building purchase should spend energy');
    await mobile.locator('[data-tab="research"]').click();
    await mobile.locator('.buy').first().click();
    assert.equal(await mobile.locator('#level').innerText(), '2', 'research should increase core level');
    await mobile.waitForTimeout(5200);
    await mobile.reload({ waitUntil: 'load' });
    assert.equal(await mobile.locator('#level').innerText(), '2', 'save should persist core level');
    assert.equal(await mobile.locator('#space').evaluate(c => c.width > 0 && c.height > 0), true, 'mobile canvas should have a drawable size');
    assert.deepEqual(errors, [], 'browser should have no uncaught or console errors');

    const offlineContext = await browser.newContext();
    await offlineContext.addInitScript(() => localStorage.setItem('nebula-forge-save', JSON.stringify({
      energy: 0, total: 0, level: 1, prestige: 0,
      buildings: [1, 0, 0, 0], last: Date.now() - 10 * 60 * 60 * 1000
    })));
    const offlinePage = await offlineContext.newPage();
    await offlinePage.goto('http://127.0.0.1:4173/', { waitUntil: 'load' });
    const offlineEnergy = parseAmount(await offlinePage.locator('#energy').innerText());
    assert(offlineEnergy > 9000 && offlineEnergy < 11000, 'offline earnings should be capped at eight hours and half production');
    await offlineContext.close();

    const corruptContext = await browser.newContext();
    await corruptContext.addInitScript(() => localStorage.setItem('nebula-forge-save', '{broken-json'));
    const corruptPage = await corruptContext.newPage();
    await corruptPage.goto('http://127.0.0.1:4173/', { waitUntil: 'load' });
    assert.equal(await corruptPage.locator('#energy').innerText(), '0', 'corrupt save should recover to a fresh game');
    await corruptContext.close();

    await seeded.close();
    await context.close();
    console.log('PASS: WebGL, pulse collection, building purchase, research, mobile layout, autosave/reload, no browser errors');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
