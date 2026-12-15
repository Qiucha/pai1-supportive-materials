/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * BASELINE_DIR compares full-page screenshots of unchanged Weeks 2–6.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-faces-verification';
fs.mkdirSync(output, { recursive: true });
const url = (dir, week) => pathToFileURL(path.join(dir, `lessons/week${week}.html`)).href;

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  const lab = page.locator('#faces');
  const click = selector => lab.locator(selector).click();
  const text = selector => lab.locator(selector).innerText();
  const next = () => click('[data-a=next]');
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
    const problems = await lab.evaluate(l => {
      const bad = [], bounds = l.getBoundingClientRect();
      if (bounds.height > innerHeight || bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push('lab outside viewport');
      for (const selector of ['.stage', '.side', '.toolbar', '.diagram', '.guide-strip', '.g-text', '.g-btns', '.g-chips:not([hidden])', '#compare', '#relation', '#rows', '#faces-status']) {
        const el = l.querySelector(selector);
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
  assert.deepEqual(await page.locator('.interactive-stack .lab').evaluateAll(labs => labs.map(l => l.id)), ['faces', 'lantern']);
  await page.locator('#main-content').focus();
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
  assert.match(await text('#relation'), /Choose a given event/);
  assert.equal(await lab.locator('#die-grid').getAttribute('aria-hidden'), 'true');
  assert.equal(await lab.locator('#die-table tbody tr').count(), 6);
  assert.equal(await lab.locator('.g-chips').evaluate(e => e.classList.contains('act')), true);
  assert.equal(await lab.locator('[disabled], [inert]').count(), 1); // Only Back is unavailable.
  await fit(); await snapshot('faces-step1');
  await click('[data-chip="Stays 1/6"]');
  assert.equal(await lab.locator('#given-select').evaluate(e => e.classList.contains('act')), true);
  assert.equal(await tagOn(lab, 'given-select'), true);
  await lab.locator('#given').focus();
  await page.keyboard.press('f'); // Type-ahead to "F: even"; ArrowDown opens the popup on macOS instead of changing the value.
  assert.equal(await lab.locator('#given').inputValue(), 'even');
  assert.match(await text('#compare'), /Given F \(even\): 1 of 3 = 1\/3/);
  assert.equal(await lab.locator('.die.ruled-out').count(), 3);
  assert.match(await text('.g-text'), /You said Stays 1\/6/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'given');
  await fit(); await snapshot('faces-step1-done');
  await next();
  assert.equal(await lab.locator('.g-chips [role=radio]').first().evaluate(e => e === document.activeElement), true);
  assert.match(await lab.locator('.g-chips [role=radio]').first().getAttribute('aria-describedby'), /faces-g-text/);
  await page.keyboard.press('ArrowRight');
  assert.equal(await lab.locator('[data-chip="Stays 1/3"]').getAttribute('aria-checked'), 'true');
  await page.selectOption('#given', 'odd');
  assert.match(await text('.g-text'), /First, set Given to F: even/);
  assert.equal(await lab.locator('#given-select').evaluate(e => e.classList.contains('act')), true);
  await page.selectOption('#event', 'three');
  assert.equal(await text('[data-a=next]'), 'Skip step');
  await page.selectOption('#given', 'even');
  assert.equal(await text('[data-a=next]'), 'Skip step'); // Setup does not perform the action.
  await page.selectOption('#event', 'six');
  await click('[popovertarget=tip-given]');
  assert.equal(await lab.locator('#tip-given').evaluate(e => e.matches(':popover-open')), true);
  await page.keyboard.press('Escape');
  assert.equal(await lab.locator('#tip-given').evaluate(e => e.matches(':popover-open')), false);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  await lab.locator('#event').focus();
  await page.keyboard.press('r'); // Every option starts with "Roll", so type-ahead moves to the next one.
  assert.match(await text('#relation'), /Independent: given F, E stays 1\/3/);
  assert.match(await text('.g-text'), /You said Stays 1\/3 ✓/);
  await fit(); await snapshot('faces-step2-done');
  await next();
  await fit(); await snapshot('faces-step3');
  await click('[data-chip="No"]');
  await lab.locator('#event').focus();
  await page.keyboard.press('r'); // Every option starts with "Roll", so type-ahead moves to the next one.
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'event');
  assert.match(await text('.g-notice'), /Sharing no faces isn't independence. Here it makes them dependent/);
  assert.match(await text('.g-open'), /Try Roll a 1, 2, 3, or 4/);
  assert.equal(await lab.locator('[data-a=next-lab]').getAttribute('href'), '#lantern-title');
  await fit(); await snapshot('faces-explore');
  await click('[data-a=next-lab]');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'lantern-title');
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));

  // Independently count the 12 combinations, including odd conditioning and the open question.
  const events = { six: [6], three: [3, 6], odd: [1, 3, 5], four: [1, 2, 3, 4] };
  const givens = { all: [1, 2, 3, 4, 5, 6], even: [2, 4, 6], odd: [1, 3, 5] };
  for (const [event, E] of Object.entries(events)) {
    for (const [given, F] of Object.entries(givens)) {
      await page.selectOption('#event', event); await page.selectOption('#given', given);
      const k = F.filter(n => E.includes(n)).length;
      assert.match(await text('#compare .before'), new RegExp(`${E.length} of 6`));
      assert.match(await text('#compare .after'), new RegExp(`${k} of ${F.length}`));
      assert.equal(await lab.locator('.die').count(), 6);
      assert.equal(await lab.locator('.die.ruled-out').count(), 6 - F.length);
      assert.deepEqual(await lab.locator('#die-table tbody tr').evaluateAll(rows => rows.map(r => Array.from(r.cells, c => c.textContent))),
        [1, 2, 3, 4, 5, 6].map(n => [String(n), E.includes(n) ? 'yes' : 'no', n % 2 === 0 ? 'yes' : 'no', F.includes(n) ? 'yes' : 'crossed out']));
      if (given !== 'all') assert.match(await text('#relation'), k * 6 === E.length * F.length ? /Independent:/ : /Dependent:/);
      await fit();
    }
  }
  await click('[data-a=replay]');
  assert.equal(await lab.locator('#event').inputValue(), 'six');
  assert.equal(await lab.locator('#given').inputValue(), 'all');
  assert.equal(await lab.locator('.g-chips [role=radio]').first().evaluate(e => e === document.activeElement), true);
  assert.equal(await lab.locator('.g-tag').evaluate(e => getComputedStyle(e).animationName), 'none');
  assert.equal(await lab.locator('[data-a=back]').isDisabled(), true);
  await click('[data-a=skip]');
  await page.reload(); await page.waitForTimeout(200);
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'lessons/week1.html'), 'utf8'), /evidence/i);

  for (const width of [1000, 768, 390, 320]) {
    const ctx = await browser.newContext({ viewport: { width, height: 650 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.on('pageerror', error => errors.push(error.message));
    await p.goto(url(root, 1)); await p.waitForTimeout(200);
    const l = p.locator('#faces');
    await l.evaluate(e => e.scrollIntoView({ block: 'start' })); await p.waitForTimeout(450);
    assert.equal(await l.evaluate(e => e.classList.contains('guided')), true);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await l.locator('.guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    assert.equal(await l.evaluate(e => e.querySelector('.diagram').getBoundingClientRect().bottom <= e.querySelector('.toolbar').getBoundingClientRect().top + 1), true);
    for (const [choice, control, value] of [['Becomes 1/3', '#given', 'even'], ['Stays 1/3', '#event', 'three'], ['No', '#event', 'odd']]) {
      await l.locator(`[data-chip="${choice}"]`).click();
      const fits = await l.evaluate(e => {
        const a = e.getBoundingClientRect(), b = e.querySelector('.g-tag').getBoundingClientRect();
        return b.left >= a.left && b.right <= a.right;
      });
      assert.equal(fits, true);
      assert.equal(await tagOn(l, control.slice(1) + '-select'), true);
      await p.selectOption(control, value);
      if (choice !== 'No') await l.locator('[data-a=next]').click();
    }
    assert.equal(await l.evaluate(e => e.classList.contains('guided')), false);
    await l.locator('[data-a=replay]').click();
    await p.screenshot({ path: path.join(output, `faces-${width}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }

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
  console.log('PASS: count-faces guide, 12 probability combinations, keyboard/focus, popover/Esc, replay, memory, responsive layout, and given-event wording.');
})().catch(error => { console.error(error); process.exit(1); });
