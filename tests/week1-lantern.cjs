/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * BASELINE_DIR optionally compares full-page screenshots of unchanged Weeks 2–6.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-lantern-verification';
fs.mkdirSync(output, { recursive: true });
const url = (dir, week) => pathToFileURL(path.join(dir, `lessons/week${week}.html`)).href;

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  const click = selector => page.locator(selector).click();
  const text = selector => page.locator(selector).innerText();
  const next = () => click('#lantern [data-a=next]');
  // The "▼ here" tag sits just above the control the step names, starting over it (#94).
  // Wait two frames first: reduced motion still gives the tag a 0.01ms move.
  const tagOn = (l, id) => l.evaluate((e, id) => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const t = e.querySelector('.g-tag'), r = t.getBoundingClientRect(), b = e.querySelector('#' + id).getBoundingClientRect();
    // Under 600px it is a small "here" badge astride the control's top-left edge instead (#117).
    const badge = e.getBoundingClientRect().width < 600;
    done(!t.hidden && t.classList.contains('badge') === badge && r.left >= b.left && r.left < b.right && (badge ? r.top < b.top && r.bottom > b.top : r.bottom <= b.top + 1));
  }))), id);
  const snapshot = name => page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled' });
  async function fit() {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const problems = await page.locator('#lantern').evaluate(lab => {
      const bad = [];
      const bounds = lab.getBoundingClientRect();
      if (bounds.height > innerHeight) bad.push('lab taller than viewport');
      if (bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push('lab outside viewport');
      for (const selector of ['.stage', '.side', '.guide-strip', '.g-text', '.g-btns', '.g-chips:not([hidden])', '#latest', '#count-note', '#status']) {
        const el = lab.querySelector(selector);
        if (!el || !el.getClientRects().length) continue;
        const r = el.getBoundingClientRect();
        if (r.left < bounds.left || r.right > bounds.right || r.bottom > bounds.bottom || el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) bad.push(selector);
      }
      return bad;
    });
    assert.deepEqual(problems, []);
  }
  await page.goto(url(root, 1));
  await page.waitForTimeout(200);
  // Automatic scroll open leaves keyboard focus alone.
  await page.locator('#main-content').focus();
  await page.locator('#lantern').evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#lantern').evaluate(l => l.classList.contains('guided')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
  assert.equal(await page.locator('#branch-tree .chance').count(), 0);
  await fit(); await snapshot('lantern-step1');
  assert.equal(await page.locator('#run-one').evaluate(e => e.classList.contains('act')), true); // the button the step names
  assert.equal(await tagOn(page.locator('#lantern'), 'run-one'), true);
  // Deterministic draws exercise both failure and success without changing the lab algorithm.
  await page.evaluate(() => { Math.random = () => 0.1; });
  await click('#run-one');
  assert.equal(await text('#lantern [data-a=next]'), 'Skip step');
  await page.evaluate(() => { Math.random = () => 0.7; });
  await click('#run-one');
  assert.equal(await text('#lantern [data-a=next]'), 'Next');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'run-one');
  await next();
  // The prediction waits until the setup is met: first the rule, then the choices.
  assert.equal(await page.locator('#lantern .g-chips').isHidden(), true);
  assert.equal(await text('#lantern .g-text'), 'First, choose Pick the highest.');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'rule');
  assert.equal(await page.locator('#rule-select').evaluate(e => e.classList.contains('act')), true);
  await fit(); await snapshot('lantern-step2-setup');
  await page.selectOption('#rule', 'highest');
  assert.equal(await page.locator('#lantern .g-chips').isVisible(), true);
  assert.equal(await page.locator('#lantern .g-chips').evaluate(e => e.classList.contains('act')), true);
  await page.locator('#lantern .g-chips [role=radio]').first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#lantern [data-chip="A mix"]').getAttribute('aria-checked'), 'true');
  await fit(); await snapshot('lantern-prediction');
  assert.equal(await text('#counts-cleared'), 'Counts cleared');
  assert.equal(await page.locator('#run-twenty').evaluate(e => e.classList.contains('act')), true); // Run 20, not the first button
  assert.equal(await tagOn(page.locator('#lantern'), 'run-twenty'), true);
  await click('#run-twenty');
  assert.equal(await text('#counts tbody tr:first-child td'), '20 / 20');
  assert.match(await text('#lantern .g-text'), /You said A mix/);
  await fit(); await snapshot('lantern-step2-done');
  await next();
  assert.equal(await page.locator('#branch-tree .chance').count(), 0);
  assert.match(await text('#lantern .g-chips'), /On the tree/);
  await fit(); await snapshot('lantern-step3');
  await click('#lantern [data-chip="Faint light"]');
  await page.locator('#chances').check();
  assert.match(await page.locator('#branch-tree').textContent(), /warm glow 37.5%/);
  assert.match(await page.locator('#branch-tree').textContent(), /warm light 12.5%/);
  assert.match(await text('#lantern .g-text'), /You said Faint light ✓/);
  await fit(); await snapshot('lantern-step3-done');
  await next();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'rule');
  await page.selectOption('#rule', 'sample');
  assert.equal(await tagOn(page.locator('#lantern'), 'run-twenty'), true);
  await click('#run-twenty');
  assert.equal(await page.locator('#lantern').evaluate(l => l.classList.contains('guided')), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'run-twenty');
  assert.match(await text('#lantern .g-notice'), /average count approaches/);
  await fit(); await snapshot('lantern-explore');
  assert.equal(await page.locator('#lantern [data-a=next-lab]').count(), 0);
  await click('#lantern [data-a=replay]');
  assert.equal(await text('#counts caption'), 'Sample · 0 runs');
  assert.equal(await page.locator('#chances').isChecked(), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'run-one');
  assert.equal(await page.locator('#lantern .g-tag').evaluate(e => getComputedStyle(e).animationName), 'none');
  await click('[popovertarget=tip-run]');
  assert.equal(await page.locator('#tip-run').evaluate(e => e.matches(':popover-open')), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#tip-run').evaluate(e => e.matches(':popover-open')), false);
  assert.equal(await page.locator('#lantern').evaluate(l => l.classList.contains('guided')), true);
  await click('#lantern [data-a=skip]');
  await page.reload(); await page.waitForTimeout(200);
  await page.locator('#lantern').evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#lantern').evaluate(l => l.classList.contains('guided')), false);

  // Tall, stacked labs still open automatically, keep their tag inside the panel,
  // and allow completion of every step without internal scrolling.
  for (const width of [1000, 768, 390, 320]) {
    const narrow = await browser.newContext({ viewport: { width, height: 650 }, reducedMotion: 'reduce' });
    const p = await narrow.newPage();
    p.on('pageerror', error => errors.push(error.message));
    await p.goto(url(root, 1)); await p.waitForTimeout(200);
    await p.locator('#lantern').evaluate(l => l.scrollIntoView({ block: 'start' }));
    await p.waitForTimeout(400);
    assert.equal(await p.locator('#lantern').evaluate(l => l.classList.contains('guided')), true);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await p.locator('#lantern .guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    await p.locator('#lantern [data-a=next]').click();
    assert.equal(await p.locator('#lantern .g-chips').isHidden(), true);
    await p.selectOption('#rule', 'highest');
    await p.locator('#lantern [data-chip="All warm glow"]').click();
    assert.equal(await tagOn(p.locator('#lantern'), 'run-twenty'), true);
    await p.locator('#run-twenty').click();
    assert.equal(await p.locator('#lantern [data-a=next]').innerText(), 'Next');
    await p.locator('#lantern [data-a=next]').click();
    await p.locator('#lantern [data-chip="Faint light"]').click();
    await p.locator('#chances').check();
    await p.locator('#lantern [data-a=next]').click();
    await p.selectOption('#rule', 'sample');
    await p.locator('#run-twenty').click();
    assert.equal(await p.locator('#lantern').evaluate(l => l.classList.contains('guided')), false);
    await p.locator('#lantern [data-a=replay]').click();
    const tagFits = await p.locator('#lantern').evaluate(l => {
      const a = l.getBoundingClientRect(), b = l.querySelector('.g-tag').getBoundingClientRect();
      return b.left >= a.left && b.right <= a.right;
    });
    assert.equal(tagFits, true);
    await p.screenshot({ path: path.join(output, `lantern-${width}.png`), fullPage: true, animations: 'disabled' });
    await narrow.close();
  }

  // First interactions still work, including with ordinary smooth scrolling.
  for (const motion of ['reduce', 'no-preference']) {
    for (const selector of ['#run-one', '#chances']) {
      const fresh = await browser.newContext({ viewport: { width: 1366, height: 650 }, reducedMotion: motion });
      const p = await fresh.newPage();
      await p.goto(url(root, 1)); await p.waitForTimeout(200);
      await p.locator('#lantern').evaluate(l => l.scrollIntoView({ block: 'start' }));
      await p.locator(selector).click();
      if (selector === '#run-one') assert.equal(await p.locator('#counts caption').innerText(), 'Sample · 1 runs');
      else assert.equal(await p.locator('#chances').isChecked(), true);
      await fresh.close();
    }
  }

  const smooth = await browser.newContext({ viewport: { width: 1366, height: 650 } });
  const smoothPage = await smooth.newPage();
  await smoothPage.goto(url(root, 1)); await smoothPage.waitForTimeout(200);
  await smoothPage.locator('#lantern').evaluate(l => l.scrollIntoView({ block: 'start' }));
  await smoothPage.waitForTimeout(1000);
  const smoothBounds = await smoothPage.locator('#lantern').boundingBox();
  assert.ok(Math.abs(smoothBounds.y) < 1);
  assert.equal(await smoothPage.locator('#lantern').evaluate(l => l.classList.contains('guided')), true);
  await smooth.close();

  if (process.env.BASELINE_DIR) {
    for (let week = 2; week <= 6; week++) {
      const shots = [];
      for (const [name, dir] of [['before', process.env.BASELINE_DIR], ['after', root]]) {
        const ctx = await browser.newContext({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' });
        const p = await ctx.newPage();
        await p.goto(url(dir, week)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
        shots.push(await p.screenshot({ path: path.join(output, `week${week}-${name}.png`), fullPage: true, animations: 'disabled' }));
        await ctx.close();
      }
      assert.equal(shots[0].equals(shots[1]), true, `Week ${week} screenshots changed`);
      console.log(`Week ${week}: identical before/after screenshots`);
    }
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: lantern guide, probability readouts, focus, predictions, popover/Esc, replay, memory, auto-open, and responsive layouts.');
})().catch(error => { console.error(error); process.exit(1); });
