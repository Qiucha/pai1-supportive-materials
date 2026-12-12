/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 4 boat lab: spec #20 with the amendments from #65.
 * BASELINE_DIR compares full-page screenshots of unchanged Weeks 1, 2, 3, 5 and 6.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-boat-verification';
fs.mkdirSync(output, { recursive: true });
const url = (dir, week) => pathToFileURL(path.join(dir, `lessons/week${week}.html`)).href;

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];

  async function open(width, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: opts.height || 650 }, reducedMotion: opts.motion ? 'no-preference' : 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(root, 4));
    await page.waitForTimeout(200);
    const lab = page.locator('#boat');
    await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(450);
    return { ctx, page, lab };
  }
  const sliders = page => page.evaluate(() => ['w1', 'w2', 'bias'].map(id => Number(document.getElementById(id).value)));
  async function setSlider(page, id, v) {
    await page.locator('#' + id).evaluate((e, value) => { e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
  }

  // Lab fills one 1366×650 screen; nothing scrolls inside it; fixed side pieces keep their heights; the strip never overflows.
  async function fit(page, lab) {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const problems = await lab.evaluate(l => {
      const bad = [], bounds = l.getBoundingClientRect();
      if (Math.round(bounds.width) !== 1040 || Math.round(bounds.height) !== 638) bad.push('lab ' + bounds.width + '×' + bounds.height);
      if (bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push('lab outside viewport');
      for (const selector of ['.stage', '.side', '.plot', '.dock', '#boats', '#card', '#matches', '#status', '#prediction', '#selected-ratings', '.guide-strip', '.g-step', '.g-text', '.g-btns', '.g-chips:not([hidden])', '.g-free']) {
        for (const el of l.querySelectorAll(selector)) {
          if (!el.getClientRects().length) continue;
          const r = el.getBoundingClientRect();
          if (r.left < bounds.left || r.right > bounds.right || r.bottom > bounds.bottom || el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) bad.push(selector);
        }
      }
      const side = l.querySelector('.side').getBoundingClientRect(), status = l.querySelector('#status').getBoundingClientRect();
      if (status.bottom > side.bottom + 1) bad.push('side column overflows');
      const h = id => Math.round(l.querySelector(id).getBoundingClientRect().height);
      const heights = { boats: h('#boats'), card: h('#card'), matches: h('#matches'), status: h('#status'), sigmoid: h('#sigmoid'), strip: h('.guide-strip') };
      const want = { boats: 111, card: 261, matches: 37, status: 33, sigmoid: 96, strip: 84 };
      // The spec lists the card at 265px; the approved prototype measures 261px, and this build matches the prototype.
      for (const k in want) if (Math.abs(heights[k] - want[k]) > 2) bad.push(k + ' ' + heights[k]);
      const gap = l.querySelector('#card').getBoundingClientRect().left - l.querySelector('.dock').getBoundingClientRect().right;
      if (gap > 30) bad.push('sliders ' + gap + 'px from the card');
      return bad;
    });
    assert.deepEqual(problems, []);
  }
  // A notice, with its "You said …" prefix, fits in 2 lines of the strip.
  const twoLines = lab => lab.locator('.g-text').evaluate(e => e.getBoundingClientRect().height <= 2 * parseFloat(getComputedStyle(e).lineHeight) + 1);

  // ---------- Wide, by mouse ----------
  let { ctx, page, lab } = await open(1366);
  const text = selector => lab.locator(selector).innerText();
  const next = async () => { await lab.locator('[data-a=next]').click(); await page.waitForTimeout(100); };
  const act = id => lab.locator('#' + id).evaluate(e => e.classList.contains('act'));
  // The "▼ here" tag sits just above the control the step names, starting over it (#94).
  // Wait two frames first: reduced motion still gives the tag a 0.01ms move.
  const tagOn = id => lab.evaluate((l, id) => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const t = l.querySelector('.g-tag'), r = t.getBoundingClientRect(), b = l.querySelector('#' + id).getBoundingClientRect();
    done(!t.hidden && r.left >= b.left && r.left < b.right && r.bottom <= b.top + 1);
  }))), id);
  const spot = id => lab.locator('#' + id).evaluate(e => e.classList.contains('spot'));
  const snapshot = name => page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled' });

  // Start state, readouts and reading lines.
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.equal(await text('#boat-title'), 'Can we set the weights and bias so the predictions match the labels?');
  assert.deepEqual(await sliders(page), [3, -2, -0.5]);
  assert.equal(await lab.locator('input[name=boat]:checked').getAttribute('value'), '1');
  assert.equal(await text('#selected-name'), 'Sailboat with a cabin');
  assert.equal(await text('#selected-ratings'), 'Mast 0.55 · Cabin 0.65 · Known label: sailboat');
  assert.deepEqual([await text('#mast-term'), await text('#cabin-term'), await text('#bias-term')], ['+1.65', '−1.30', '−0.50']);
  assert.deepEqual([await text('#score'), await text('#probability')], ['−0.15', '0.463']);
  assert.equal(await text('#prediction'), 'Prediction: not a sailboat ✗ not its label');
  assert.equal(await text('#matches-text'), 'Matches the known label: 7 of 12 boats');
  assert.equal(await text('#status'), 'Sailboat with a cabin: z −0.15, p 0.463, not a sailboat. Matches 7 of 12.');
  assert.match(await lab.locator('#sigmoid').textContent(), /p = 0\.463/);
  assert.equal(await page.locator('.boat-table').evaluate(d => d.open), false);
  assert.equal(await page.locator('#boat-results tr').count(), 12);
  assert.match(await page.locator('.interactive-lead').first().innerText(), /A score of 0 lands exactly on 0\.5\.$/);
  assert.match(await page.locator('#real-names').innerText(), /decision boundary.*logistic regression/);
  assert.match(await lab.locator('#tip-card').textContent(), /The neuron predicts sailboat when p is at least 0\.5\.$/);
  assert.doesNotMatch(await lab.locator('#tip-card').textContent(), /z ≥ 0/);
  assert.doesNotMatch(await lab.evaluate(l => l.querySelector('.stage').textContent + l.querySelector('.side').textContent), /parameter|Interactive|linear score|clue|input|class probability|threshold|decision boundary/i);
  assert.equal(await lab.locator('.piece').count(), 11); // 10 lab pieces plus the guide's chips
  // Both SVGs are view-only and hidden from screen readers.
  assert.deepEqual(await lab.evaluate(l => ['#feature-plot', '#sigmoid'].map(s => l.querySelector(s).getAttribute('aria-hidden'))), ['true', 'true']);

  // Step 1: setup (choose the Open sailboat), then predict, then drag the cabin weight.
  assert.equal(await lab.locator('.g-chips').isHidden(), true); // no prediction before the setup
  assert.equal(await text('.g-text'), 'First, choose the Open sailboat.');
  assert.equal(await act('boat-0'), true); // the boat to choose, not the whole picker
  assert.equal(await tagOn('boat-0'), true);
  await fit(page, lab); await snapshot('boat-step1-setup');
  await setSlider(page, 'w2', -3); // dragging before the setup is met doesn't finish the step
  assert.equal(await text('.g-text'), 'First, choose the Open sailboat.');
  await lab.locator('.boat-card').nth(0).click();
  assert.match(await text('.g-chips'), /^Choose one:\s*Will the Open sailboat's probability move\?\s*Yes\s*No$/);
  assert.equal(await text('.g-text'), "Drag the cabin weight w₂ and watch the Open sailboat's cabin contribution and probability.");
  assert.equal(await lab.locator('.g-chips').evaluate(e => e.classList.contains('act')), true);
  await fit(page, lab); await snapshot('boat-step1');
  await lab.locator('[data-chip=No]').click();
  assert.equal(await act('w2-ctl'), true);
  for (const id of ['w2-ctl', 'card', 'feature-plot']) assert.equal(await spot(id), true);
  const before = [await text('#score'), await text('#probability')];
  await setSlider(page, 'w2', 1.5);
  assert.deepEqual([await text('#score'), await text('#probability'), await text('#cabin-term')], [...before, '0.00']);
  assert.equal(await text('.g-text'), 'You said No ✓. Its cabin rating is 0, and 0 times any weight is 0, so its score never moved. The line turned around a point on the bottom edge and never crossed it.');
  assert.equal(await twoLines(lab), true);
  await fit(page, lab); await snapshot('boat-step1-done');

  // Step 2: setup asks for Reset; the step finishes when z reaches 0 (mast weight 3.3).
  await next();
  assert.equal(await lab.locator('.g-chips').isHidden(), true); // no prediction before Reset
  assert.equal(await text('.g-text'), 'First, press Reset to bring back the start settings and the Sailboat with a cabin.');
  assert.equal(await act('reset'), true);
  await fit(page, lab); await snapshot('boat-step2-setup');
  await lab.locator('#reset').click();
  assert.match(await text('.g-chips'), /The Sailboat with a cabin flips when its score z reaches what\?/);
  await snapshot('boat-step2-prediction');
  await lab.locator('[data-chip="0.5"]').click();
  assert.equal(await text('.g-text'), 'The neuron predicts the Sailboat with a cabin is not a sailboat. Raise the mast weight w₁ until it predicts sailboat. Watch the dot on the curve.');
  assert.equal(await act('w1-ctl'), true);
  // Choosing another boat brings the setup prompt back; Reset meets it again.
  await lab.locator('.boat-card').nth(2).click();
  assert.equal(await text('.g-text'), 'First, press Reset to bring back the start settings and the Sailboat with a cabin.');
  await lab.locator('#reset').click();
  await setSlider(page, 'w2', -1.9); // the setup stays met while dragging
  assert.match(await text('.g-text'), /^The neuron predicts/);
  await setSlider(page, 'w2', -2);
  await setSlider(page, 'w1', 3.2);
  assert.match(await text('.g-text'), /^The neuron predicts/);
  await setSlider(page, 'w1', 3.3);
  assert.deepEqual([await text('#score'), await text('#probability')], ['+0.01', '0.504']);
  assert.equal(await text('#prediction'), 'Prediction: sailboat ✓ matches its label');
  assert.equal(await text('.g-text'), 'You said 0.5. It flipped as z crossed 0. On the curve, p crossed 0.5; on the plot, the boat crossed the line.');
  assert.equal(await twoLines(lab), true);
  await fit(page, lab); await snapshot('boat-step2-done');

  // Step 3: drag the bias by 1 or more.
  await next();
  assert.match(await text('.g-chips'), /Drag the bias\. Does the line tilt or slide\?/);
  await lab.locator('[data-chip=Slide]').click();
  assert.equal(await text('.g-text'), 'Drag the bias b by 1 or more and watch which boats the line passes.');
  for (const id of ['bias-ctl', 'feature-plot', 'card']) assert.equal(await spot(id), true);
  assert.equal(await spot('matches'), false);
  await fit(page, lab); await snapshot('boat-step3');
  const b0 = (await sliders(page))[2];
  await setSlider(page, 'bias', b0 + 0.9);
  assert.match(await text('.g-text'), /^Drag the bias/);
  await setSlider(page, 'bias', b0 - 1);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.equal(await text('.g-notice'), 'You said Slide ✓. The line slid without turning. Every probability moved the same way, but only boats crossing the line changed prediction.');
  assert.equal(await text('.g-open'), 'Can any setting get all 12 boats right? Watch the matches count.');
  assert.equal(await lab.locator('[data-a=replay]').getAttribute('aria-label'), 'Replay guide, resets the lab');
  assert.equal(await lab.locator('[data-a=next-lab]').count(), 0);
  await fit(page, lab); await snapshot('boat-free');

  // The status line waits 0.4 s after a change.
  await lab.locator('.boat-card').nth(1).click();
  await page.waitForTimeout(500);
  assert.match(await text('#status'), /^Sailboat with a cabin: z /);

  // Spec facts: the best any 0.1-grid setting reaches is 9 of 12; Reset restores the start state.
  const best = await page.evaluate(() => {
    const ratings = [[.9, 0, 1], [.55, .65, 1], [.1, .9, 0], [.6, .95, 0], [.82, .1, 1], [.72, .43, 1], [.4, .55, 1], [.23, .76, 1], [.08, .3, 0], [.32, .18, 0], [.74, .35, 0], [.48, .66, 0]];
    let top = 0;
    for (let a = -50; a <= 50; a++) for (let c = -50; c <= 50; c++) for (let d = -50; d <= 50; d++) {
      let m = 0;
      for (const [x, y, l] of ratings) if ((a / 10 * x + c / 10 * y + d / 10 >= 0) === !!l) m++;
      if (m > top) top = m;
    }
    return top;
  });
  assert.equal(best, 9);
  await lab.locator('#reset').click();
  assert.deepEqual(await sliders(page), [3, -2, -0.5]);

  // Esc closes only the tip.
  for (const tip of ['tip-plot', 'tip-card', 'tip-matches']) {
    await lab.locator(`[popovertarget=${tip}]`).click();
    assert.equal(await lab.locator('#' + tip).evaluate(e => e.matches(':popover-open')), true);
    await page.keyboard.press('Escape');
    assert.equal(await lab.locator('#' + tip).evaluate(e => e.matches(':popover-open')), false);
  }
  await ctx.close();

  // ---------- Replay, keyboard only ----------
  ({ ctx, page, lab } = await open(1366));
  await lab.locator('[data-a=skip]').click();
  await setSlider(page, 'w1', -4);
  await lab.locator('[data-a=replay]').focus();
  await page.keyboard.press('Enter');
  assert.deepEqual(await sliders(page), [3, -2, -0.5]);
  assert.equal(await lab.locator('.g-tag').evaluate(e => getComputedStyle(e).animationName), 'none');
  // The picker is one radio group: arrow keys move between the boats.
  await lab.locator('input[name=boat][value="1"]').focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await lab.locator('input[name=boat]:checked').getAttribute('value'), '0');
  await lab.locator('.g-chips [role=radio]').first().focus();
  await page.keyboard.press('ArrowRight'); // No
  assert.equal(await lab.locator('[data-chip=No]').getAttribute('aria-checked'), 'true');
  await lab.locator('#w2').focus();
  await page.keyboard.press('ArrowRight');
  assert.match(await text('.g-text'), /^You said No ✓/);
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'reset'); // Next focuses the setup control
  await page.keyboard.press('Enter');
  await lab.locator('.g-chips [role=radio]').first().focus();
  await page.keyboard.press('Enter'); // chip 0
  await lab.locator('#w1').focus();
  for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowRight');
  assert.equal((await sliders(page))[0], 3.3);
  assert.match(await text('.g-text'), /^You said 0 ✓\. It flipped as z crossed 0/);
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight'); // Slide
  await lab.locator('#bias').focus();
  await page.keyboard.press('PageUp');
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.match(await text('.g-notice'), /^You said Slide ✓/);

  // Tab order follows reading order (spec #20).
  await page.locator('#boat-title').focus();
  const order = [];
  for (let k = 0; k < 9; k++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => { const a = document.activeElement; return a.id || a.getAttribute('popovertarget') || a.getAttribute('data-a') || a.name; }));
  }
  assert.deepEqual(order, ['tip-plot', 'w1', 'w2', 'bias', 'reset', 'boat', 'tip-card', 'tip-matches', 'replay']);

  // Skip guide; after a reload the guide never opens by itself again.
  await page.reload(); await page.waitForTimeout(200);
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await ctx.close();

  // ---------- Narrow widths: stacked, sticky strip, no sideways scroll ----------
  for (const width of [1000, 768, 390, 360]) {
    ({ ctx, page, lab } = await open(width, { height: 740 }));
    assert.equal(await lab.evaluate(e => e.classList.contains('guided')), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await lab.locator('.guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    const order = await lab.evaluate(e => ['.plot', '.dock', '#boats', '#card', '#matches', '#status'].map(s => e.querySelector(s).getBoundingClientRect().top));
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
    const plot = await lab.locator('.plot').boundingBox();
    assert.ok(Math.abs(plot.width / plot.height - 440 / 430) < 0.02);
    assert.equal(Math.round((await lab.locator('#sigmoid').boundingBox()).height), 96);
    const tagFits = await lab.evaluate(e => {
      const a = e.getBoundingClientRect(), t = e.querySelector('.g-tag'), b = t.getBoundingClientRect();
      return !t.hidden && b.left >= a.left && b.right <= a.right;
    });
    assert.equal(tagFits, true);
    assert.equal(await lab.locator('.g-chips').isHidden(), true);
    await lab.locator('.boat-card').nth(0).click();
    await lab.locator('[data-chip=No]').click();
    await setSlider(page, 'w2', 0);
    assert.match(await lab.locator('.g-text').innerText(), /^You said No ✓/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({ path: path.join(output, `boat-${width}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }

  if (process.env.BASELINE_DIR) {
    for (const week of [1, 2, 3, 5, 6]) {
      const shots = [];
      for (const [name, dir] of [['before', process.env.BASELINE_DIR], ['after', root]]) {
        const c = await browser.newContext({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' });
        const p = await c.newPage();
        await p.goto(url(dir, week)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
        shots.push(await p.screenshot({ path: path.join(output, `week${week}-${name}.png`), fullPage: true, animations: 'disabled' }));
        await c.close();
      }
      assert.equal(shots[0].equals(shots[1]), true, `Week ${week} screenshots changed`);
      console.log(`Week ${week}: identical before/after screenshots`);
    }
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: boat guide by mouse and keyboard, fixed side column at 1366×650, spec numbers, strip fit, Esc, replay, memory, tab order, narrow layout.');
})().catch(error => { console.error(error); process.exit(1); });
