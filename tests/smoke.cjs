const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
fs.mkdirSync('artifacts/screenshots', { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', r => errors.push('request failed: ' + r.url()));
    await page.goto('http://127.0.0.1:4173/?test=1', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const ready = await page.evaluate(() => Boolean(window.__wildfrontTest && document.querySelector('#game canvas')));
    assert(ready, '3D module did not initialize: ' + errors.join(' | ') + ' | title=' + await page.title());
    assert.equal(await page.locator('#start').isVisible(), true, 'game should show the world-entry screen');
    await page.screenshot({ path: 'artifacts/screenshots/01-world-entry.png', fullPage: true });
    await page.locator('#startBtn').click();
    await page.waitForTimeout(1800);
    await page.screenshot({ path: 'artifacts/screenshots/02-first-person-world.png', fullPage: true });
    const initial = await page.evaluate(() => window.__wildfrontTest.snapshot());
    assert(initial.resources > 20, 'the world should contain harvestable objects');
    assert((await page.evaluate(() => window.__wildfrontTest.feedback())).rigVisible, 'first-person arm/tool rig should be attached and visible in the scene');

    async function harvest(type, hits, nodes) {
      for (let n = 0; n < nodes; n++) {
        assert.equal(await page.evaluate(t => window.__wildfrontTest.aimAt(t), type), true, 'should find ' + type);
        for (let h = 0; h < hits; h++) { const before = await page.evaluate(() => window.__wildfrontTest.feedback().started); await page.locator('#touchMine').evaluate(el => el.click()); await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.started > n && !f.active && f.queued === 0; }, before, { timeout: 6000 }); }
      }
    }
    await harvest('wood', 3, 3); console.log('PASS: wood harvesting');
    await harvest('stone', 3, 2); console.log('PASS: stone harvesting');
    await harvest('crystal', 4, 2); console.log('PASS: crystal harvesting');
    let state = await page.evaluate(() => window.__wildfrontTest.snapshot());
    const feedback = await page.evaluate(() => window.__wildfrontTest.feedback());
    console.log('HARVEST RESULT', JSON.stringify(state), 'FEEDBACK', JSON.stringify(feedback));
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'artifacts/screenshots/03-harvest-feedback.png', fullPage: true });
    assert(state.wood >= 9 && state.stone >= 4 && state.crystal >= 6, 'harvesting should add the correct resources: ' + JSON.stringify(state));
    assert.equal(feedback.started, 23, 'each requested harvesting input should start exactly one action');
    assert.equal(feedback.executes, 23, 'each action should enter its execution phase exactly once');
    assert.equal(feedback.hits, 23, 'each harvesting action should apply exactly one hit');
    assert.equal(feedback.targetFeedback, 23, 'each hit should emit one target feedback event');
    assert.equal(feedback.completed, 23, 'every harvesting action should complete');
    assert.equal(feedback.rewards, 7, 'three trees, two stone nodes and two crystal nodes should each reward exactly once');
    assert.equal(feedback.levelUpEffects, 1, 'reaching a new workshop level should trigger one level-up effect');
    assert(feedback.dropped === 0, 'normal-paced harvesting should not overflow the action queue');
    assert.equal(feedback.treeFalls, 3, 'each harvested tree should fall exactly once');
    assert.equal(feedback.lootFlights, 7, 'each completed node should fly one reward indicator to the HUD');
    assert.equal(feedback.visualErrors, 0, 'visual feedback should not throw runtime errors');
    console.log('PASS: event-driven action lifecycle, break feedback, HUD flight, reward settlement and animation completion');

    const poseBefore = await page.evaluate(() => window.__wildfrontTest.feedback().completed);
    assert.equal(await page.evaluate(() => window.__wildfrontTest.queueAction('wood')), true, 'pose acceptance action should queue');
    await page.waitForFunction(() => window.__wildfrontTest.feedback().active, null, { timeout: 2000 });
    await page.waitForTimeout(70);
    const windupPose = await page.evaluate(() => window.__wildfrontTest.pose());
    await page.waitForTimeout(130);
    const swingPose = await page.evaluate(() => window.__wildfrontTest.pose());
    assert.equal(windupPose.phase, 'prepare', 'first-person rig should visibly enter wind-up pose');
    assert.equal(swingPose.phase, 'execute', 'first-person rig should visibly enter swing pose');
    assert(Math.abs(swingPose.toolRotationZ - windupPose.toolRotationZ) > 0.35, 'tool should rotate through a visible swing arc');
    await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.completed > n && !f.active && f.queued === 0; }, poseBefore, { timeout: 3000 });
    console.log('PASS: continuous first-person wind-up and swing pose progression');

    const fallbackBefore = await page.evaluate(() => window.__wildfrontTest.feedback());
    assert.equal(await page.evaluate(() => { window.__wildfrontTest.pauseVisuals(true); return window.__wildfrontTest.queueAction('wood', true); }), true, 'fallback test should queue a valid harvest action');
    await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.completed > n && !f.active && f.queued === 0; }, fallbackBefore.completed, { timeout: 5000 });
    const fallbackAfter = await page.evaluate(() => window.__wildfrontTest.feedback());
    assert.equal(fallbackAfter.executes, fallbackBefore.executes + 1, 'timer fallback must preserve the execute event');
    assert.equal(fallbackAfter.hits, fallbackBefore.hits + 1, 'hit settlement must run even while action animation updates are paused');
    assert.equal(fallbackAfter.targetFeedback, fallbackBefore.targetFeedback + 1, 'timer fallback must preserve target feedback event delivery');
    assert.equal(fallbackAfter.rewards, fallbackBefore.rewards + 1, 'reward must not be lost when visual animation updates fail');
    assert(!fallbackAfter.active && fallbackAfter.queued === 0, 'fallback completion must release the action queue');
    await page.evaluate(() => window.__wildfrontTest.pauseVisuals(false));
    console.log('PASS: reward settlement and queue recovery when visual animation updates are unavailable');

    const cancelBefore = await page.evaluate(() => window.__wildfrontTest.feedback());
    await page.evaluate(() => { window.__wildfrontTest.pauseVisuals(true); window.__wildfrontTest.queueAction('wood'); });
    await page.waitForFunction(() => window.__wildfrontTest.feedback().active, null, { timeout: 2000 });
    await page.evaluate(() => { window.__wildfrontTest.cancelActions(); window.__wildfrontTest.pauseVisuals(false); });
    await page.waitForTimeout(350);
    const cancelAfter = await page.evaluate(() => window.__wildfrontTest.feedback());
    assert.equal(cancelAfter.hits, cancelBefore.hits, 'cancelling an active pre-hit action must prevent damage');
    assert.equal(cancelAfter.rewards, cancelBefore.rewards, 'cancelling an active pre-hit action must not grant a reward');
    assert(!cancelAfter.active && cancelAfter.queued === 0, 'cancelling an active action must clear timers and queue state');
    console.log('PASS: active action cancellation before hit');

    await page.locator('#craftBtn').click();
    await page.locator('.recipe').nth(0).locator('button').click();
    state = await page.evaluate(() => window.__wildfrontTest.snapshot());
    assert.equal(state.axe, 1, 'crafting should unlock the stone axe'); console.log('PASS: crafting');
    await page.locator('#closePanel').click();
    await page.locator('#bottom [data-slot="1"]').click();
    assert((await page.evaluate(() => window.__wildfrontTest.feedback())).toolActive, 'selected axe should render in the first-person rig');
    await harvest('wood', 2, 2);
    await page.screenshot({ path: 'artifacts/screenshots/04-axe-equipped.png', fullPage: true });
    await harvest('stone', 3, 2);
    await page.locator('#craftBtn').click();
    await page.locator('.recipe').nth(2).locator('button').click();
    await page.locator('#closePanel').click();
    state = await page.evaluate(() => window.__wildfrontTest.snapshot());
    assert(state.wood < 7 && state.stone < 8, 'crafting a solar unit should consume its materials');
    assert.equal(state.solar, 0, 'crafting a solar unit should not count as a placed machine');
    assert.equal(state.kitSolar, 1, 'crafting should create one placeable solar machine kit');
    const beforeBuild = await page.evaluate(() => window.__wildfrontTest.feedback().started);
    await page.locator('#touchPlace').evaluate(el => el.click());
    await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.started > n && !f.active && f.queued === 0; }, beforeBuild, { timeout: 6000 });
    state = await page.evaluate(() => window.__wildfrontTest.snapshot());
    assert.equal(state.solar, 1, 'placing a solar machine should start passive production');
    assert.equal(state.kitSolar, 0, 'placing should consume the crafted machine kit');
    assert.equal(state.placed, 1, 'placed machine should be recorded in the world'); console.log('PASS: machine placement and shared build feedback');
    assert.equal(await page.evaluate(() => window.__wildfrontTest.aimAtMachine()), true, 'the placed machine should be targetable for operation');
    const beforeMachineUse = await page.evaluate(() => window.__wildfrontTest.feedback().started);
    await page.keyboard.press('E');
    await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.started > n && !f.active && f.queued === 0; }, beforeMachineUse, { timeout: 6000 });
    await page.screenshot({ path: 'artifacts/screenshots/05-machine-interaction.png', fullPage: true });
    console.log('PASS: machine operation feedback');

    const beforeAutoHits = await page.evaluate(() => window.__wildfrontTest.feedback().hits);
    assert.equal(await page.evaluate(() => window.__wildfrontTest.autoHarvest('wood')), true, 'auto harvesting should start on a valid resource');
    await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.hits > n && !f.active && f.queued === 0; }, beforeAutoHits, { timeout: 8000 });
    await page.evaluate(() => window.__wildfrontTest.stopAuto());
    const beforeCancelHits = await page.evaluate(() => window.__wildfrontTest.feedback().hits);
    await page.evaluate(() => { window.__wildfrontTest.autoHarvest('wood'); window.__wildfrontTest.cancelActions(); });
    await page.waitForTimeout(650);
    assert.equal((await page.evaluate(() => window.__wildfrontTest.feedback())).hits, beforeCancelHits, 'cancelled automatic action must not apply a hit');
    console.log('PASS: automatic repeated action and cancellation');

    assert.equal(await page.evaluate(() => window.__wildfrontTest.aimAt('wood')), true, 'hold-to-repeat test should aim at a tree');
    const beforeHoldHits = await page.evaluate(() => window.__wildfrontTest.feedback().hits);
    await page.locator('#touchMine').hover();
    await page.mouse.down();
    await page.waitForTimeout(1500);
    await page.mouse.up();
    await page.waitForFunction(n => { const f = window.__wildfrontTest.feedback(); return f.hits > n && !f.auto && !f.active && f.queued === 0; }, beforeHoldHits, { timeout: 8000 });
    console.log('PASS: player-facing hold-to-repeat control');

    await page.waitForTimeout(5200);
    const productionFeedback = await page.evaluate(() => window.__wildfrontTest.feedback());
    assert(productionFeedback.productionPulses >= 1, 'operating machines should visibly emit production feedback');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__wildfrontTest);
    const afterReload = await page.evaluate(() => window.__wildfrontTest.snapshot());
    assert.equal(afterReload.solar, 1, 'machine count should persist');
    assert.equal(afterReload.placed, 1, 'machine should be rebuilt at its saved position');
    assert(afterReload.resources < initial.resources, 'harvested world objects should stay removed after reload');
    assert(afterReload.energy > 0, 'passive production should be saved and restored');
    assert.deepEqual(errors, [], 'browser should have no uncaught errors or failed requests');
    console.log('PASS: 3D world loads, first-person controls, resource harvesting, crafting, machine placement, passive production, world persistence, and reload');
    await context.close();
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
