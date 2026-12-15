/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 6 audit lab: spec #22 with the amendment from #89.
 * BASELINE_DIR compares full-page screenshots of unchanged Weeks 1–5.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-week6-verification';
fs.mkdirSync(output, { recursive: true });
const url = (dir, week) => pathToFileURL(path.join(dir, `lessons/week${week}.html`)).href;
const START = { case: 'crash', cutoff: 57, dataset: 'bdd', stickers: 'off', prob: null };

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];

  async function open(width, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: opts.height || 650 }, reducedMotion: opts.motion ? 'no-preference' : 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(root, 6) + (opts.hash || ''));
    await page.waitForTimeout(200);
    const lab = page.locator('#audit');
    if (!opts.hash) {
      await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
    }
    return { ctx, page, lab };
  }
  const state = page => page.evaluate(() => { const s = window.Week6.state(); delete s.seen; return s; });

  // The lab fills one 1366×650 screen; nothing scrolls inside it; chart text stays at least 12px; the strip never overflows.
  async function fit(page, lab) {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const problems = await lab.evaluate(l => {
      const bad = [], bounds = l.getBoundingClientRect();
      if (Math.round(bounds.width) !== 1040 || Math.round(bounds.height) !== 638) bad.push('lab ' + bounds.width + '×' + bounds.height);
      if (bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push('lab outside viewport');
      for (const selector of ['.lab-head', '#case-tabs', '.stage', '.side', '.panel', '.tools', '.views', '#claim-card', '.readout', '.tips', '.guide-strip', '.g-step', '.g-text', '.g-btns', '.g-chips:not([hidden])', '.g-free']) {
        for (const el of l.querySelectorAll(selector)) {
          if (!el.getClientRects().length) continue;
          const r = el.getBoundingClientRect();
          if (r.left < bounds.left || r.right > bounds.right + 0.5 || r.bottom > bounds.bottom || el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) bad.push(selector);
        }
      }
      // The tabs sit on one row beside the title.
      const tabs = [...l.querySelectorAll('[role=tab]')].map(t => Math.round(t.getBoundingClientRect().top));
      if (new Set(tabs).size !== 1) bad.push('tabs wrap');
      for (const t of l.querySelectorAll('.views svg text')) {
        if (!t.getClientRects().length) continue;
        const px = parseFloat(getComputedStyle(t).fontSize) * t.getScreenCTM().a;
        if (px < 12) bad.push('text ' + px.toFixed(1) + 'px: ' + t.textContent);
      }
      if (Math.abs(l.querySelector('.guide-strip').getBoundingClientRect().height - 84) > 1) bad.push('strip height');
      return bad;
    });
    assert.deepEqual(problems, []);
  }

  // ---------- Wide, by mouse ----------
  let { ctx, page, lab } = await open(1366);
  const text = selector => lab.locator(selector).innerText();
  const next = async () => { await lab.locator('[data-a=next]').click(); await page.waitForTimeout(100); };
  const act = id => lab.locator('#' + id).evaluate(e => e.classList.contains('act'));
  // The "▼ here" tag sits just above the control the step names, starting over it (#94).
  // Wait two frames first: reduced motion still gives the tag a 0.01ms move.
  const tagOn = id => lab.evaluate((l, id) => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const t = l.querySelector('.g-tag'), r = t.getBoundingClientRect(), b = l.querySelector('#' + id).getBoundingClientRect();
    // Under 600px it is a small "here" badge astride the control's top-left edge instead (#117).
    const badge = l.getBoundingClientRect().width < 600;
    done(!t.hidden && t.classList.contains('badge') === badge && r.left >= b.left && r.left < b.right && (badge ? r.top < b.top && r.bottom > b.top : r.bottom <= b.top + 1));
  }))), id);
  const spot = id => lab.locator('#' + id).evaluate(e => e.classList.contains('spot'));
  const snapshot = name => page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled' });
  const claimRows = () => lab.locator('#claim-card dd').allInnerTexts();
  // A step's prediction row is one line, and its notice with the "You said … ✓." prefix stays inside the strip.
  async function stripFits() {
    if (await lab.locator('.g-chips').isVisible()) assert.ok((await lab.locator('.g-chips').boundingBox()).height < 32, 'chips on one line');
    assert.ok(await lab.evaluate(l => { const t = l.querySelector('.g-text').getBoundingClientRect(), s = l.querySelector('.guide-strip').getBoundingClientRect(); return t.top >= s.top && t.bottom <= s.bottom; }), 'strip text inside the strip');
  }

  // Start state: the crash tab, k = 57, BDD100K, stickers off, no probability chosen.
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.equal(await text('#audit-title'), 'Is it ready for the road?');
  assert.deepEqual(await lab.locator('[role=tab]').allInnerTexts(), ['Is 3 low?', 'Who gets missed?', 'Can stickers fool it?', 'Does 80% mean 80%?']);
  assert.deepEqual(await state(page), START);
  assert.equal(await lab.locator('.piece').count(), 17); // the spec's 16 piece ids plus the guide's chips
  for (const id of ['case-tabs', 'claim-card', 'cutoff', 'crash-chart', 'tail-chart', 'tail-result', 'dataset-picker', 'scene', 'miss-chart', 'miss-result', 'stickers', 'sign-figure', 'attack-result', 'prob-picker', 'cal-chart', 'cal-result'])
    assert.equal(await lab.locator('#' + id + '.piece').count(), 1, id);
  assert.equal(await page.locator('#stop-title, select#dataset, #confidence-buttons').count(), 0); // the old sections are gone
  assert.equal((await lab.locator('label[for=cutoff-k]').textContent()).replace(/\s+/g, ' ').trim(), 'Crashes up to k =');
  assert.deepEqual(await claimRows(), ['a Waymo car in a serious-injury-or-worse crash', '271.3 M rider-only miles', 'the 57.876 crashes expected at the human rate']);
  // P(X ≤ k) under Poi(57.876), from the spec's facts.
  assert.equal(await text('#tail-result'), 'At the human rate, the probability of 57 or fewer crashes is P(X ≤ 57) ≈ 0.4890. The expected count stays at 57.876.');
  const tail = await page.evaluate(() => [40, 20, 3].map(k => window.Week6.logTail(k) / Math.LN10));
  assert.ok(Math.abs(Math.pow(10, tail[0]) - 0.0084) < 0.0001);
  assert.ok(Math.abs(Math.pow(10, tail[1] + 9) - 8.1) < 0.1);
  assert.ok(Math.abs(tail[2] + 20.60) < 0.01);
  assert.deepEqual(await lab.locator('#tail-chart text').allTextContents(), ['P(X ≤ k) on a log scale', '10⁻²⁵', '10⁻²⁰', '10⁻¹⁵', '10⁻¹⁰', '10⁻⁵', '1']);
  assert.doesNotMatch(await lab.innerText(), /cutoff|confidence|misclassif|mislabel|percentage points|denominator|exposure|synthetic|Interactive|imbalance/i);

  const chipsHidden = () => lab.locator('.g-chips').evaluate(e => e.hidden);
  const chipsAct = () => lab.locator('.g-chips').evaluate(e => e.classList.contains('act'));
  // The chips appear only once the tab opens; let them settle a frame, or Playwright's click retry scrolls the page.
  const choose = async name => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await lab.locator(`[data-chip="${name}"]`).click(); };
  // Step 1: open the tab, even though it is already showing; then predict, then drag k to 3.
  assert.equal(await text('.g-text'), 'First, open Is 3 low?');
  assert.equal(await chipsHidden(), true); // no guessing before the tab is open
  assert.equal(await act('tab-crash'), true); // the tag and ring sit on the tab to click
  assert.equal(await spot('case-tabs'), true);
  assert.ok(await lab.evaluate(l => { const t = l.querySelector('.g-tag').getBoundingClientRect(), b = l.querySelector('#tab-crash').getBoundingClientRect(); return t.left >= b.left && t.left < b.right && t.bottom <= b.top + 1; }));
  await fit(page, lab); await stripFits(); await snapshot('w6-step1');
  await lab.locator('#tab-crash').click();
  assert.match(await text('.g-chips'), /^Choose one:\s*At the human rate, what is the probability of 3 or fewer crashes\?/);
  assert.equal(await chipsAct(), true);
  await fit(page, lab); await stripFits();
  await choose('Far smaller');
  assert.equal(await text('.g-text'), 'Drag k down to the observed 3. Watch P(X ≤ k) and the log scale.');
  assert.equal(await act('cutoff'), true);
  for (const id of ['cutoff', 'crash-chart', 'tail-chart', 'tail-result', 'claim-card']) assert.equal(await spot(id), true);
  await lab.locator('#cutoff-k').fill('40');
  assert.match(await text('.g-text'), /^Drag k/); // not done until k = 3
  assert.equal(await text('#tail-result'), 'At the human rate, the probability of 40 or fewer crashes is P(X ≤ 40) ≈ 0.0084. The expected count stays at 57.876.');
  await lab.locator('#cutoff-k').fill('3');
  assert.equal(await text('#tail-result'), 'At the human rate, the probability of 3 or fewer crashes is P(X ≤ 3) ≈ 2.49 × 10-21. The expected count stays at 57.876.');
  assert.equal(await text('.g-text'), "You said Far smaller ✓. At the human rate, the probability of 3 or fewer is about 2.5 × 10⁻²¹. So Waymo's rate is very likely lower. That isn't the same as safe.");
  await fit(page, lab); await stripFits(); await snapshot('w6-step1-done');
  await page.waitForTimeout(500);
  assert.match(await lab.locator('#say').textContent(), /^At the human rate, the probability of 3 or fewer crashes is P\(X ≤ 3\) ≈ 2\.49 × 10 to the power -21\./); // announced once the slider settles

  // Step 2: open the tab (setup) first, then predict, then show all four datasets.
  await next();
  assert.equal(await text('.g-text'), 'First, open Who gets missed?');
  assert.equal(await chipsHidden(), true); // no guessing before the tab is open
  assert.equal(await act('tab-misses'), true);
  assert.equal(await act('tab-crash'), false);
  assert.ok(await lab.evaluate(l => { const t = l.querySelector('.g-tag').getBoundingClientRect(), b = l.querySelector('#tab-misses').getBoundingClientRect(); return t.left >= b.left && t.left < b.right && t.bottom <= b.top + 1; }));
  await fit(page, lab); await stripFits();
  await lab.locator('#tab-misses').click();
  assert.equal(await chipsHidden(), false);
  assert.match(await text('.g-chips'), /^Choose one:\s*Which group does YOLOX miss more often\?/);
  assert.equal(await chipsAct(), true);
  assert.equal(await act('dataset-picker'), false); // the prediction comes before the action
  await fit(page, lab); await stripFits();
  await choose('Children');
  assert.equal(await text('.g-text'), 'Click through all four datasets. Watch the adult and child bars.');
  assert.equal(await act('dataset-city-label'), true); // the next dataset not yet seen
  assert.deepEqual(await claimRows(), ['a labeled pedestrian YOLOX misses', 'labeled adults; labeled children (separately)', 'adult rate vs child rate']);
  assert.equal(await text('#miss-result'), 'Adults missed: 5.2%. Children missed: 23.7%. Children minus adults: 18.5 points.');
  assert.match(await lab.locator('#scene-desc').textContent(), /^Dataset: BDD100K\./);
  const gaps = [];
  for (const v of ['city', 'day', 'night']) {
    assert.match(await text('.g-text'), /^Click through/);
    assert.equal(await act(`dataset-${v}-label`), true);
    assert.equal(await tagOn(`dataset-${v}-label`), true);
    await lab.locator(`[name=dataset][value=${v}]`).check();
    gaps.push((await text('#miss-result')).match(/minus adults: ([\d.]+)/)[1]);
  }
  assert.deepEqual(gaps, ['32.4', '43.1', '34.0']);
  assert.equal(await text('.g-text'), 'You said Children ✓. Children are missed more on every dataset, by about 18 to 43 points. Adults far outnumber children, so an overall rate would sit near the adult rate and hide the gap.');
  await fit(page, lab); await stripFits(); await snapshot('w6-step2-done');

  // Step 3: open the tab, predict, turn the stickers on.
  await next();
  assert.equal(await text('.g-text'), 'First, open Can stickers fool it?');
  assert.equal(await chipsHidden(), true);
  await lab.locator('#tab-stop').click();
  assert.equal(await chipsAct(), true);
  await choose('Speed Limit 45');
  assert.equal(await text('#attack-result'), 'Without stickers: all 15 lab photos and every drive-by frame read Stop.');
  assert.equal(await lab.locator('#sign-figure .sticker').count(), 0);
  assert.deepEqual(await claimRows(), ['the sign classifier reads something other than Stop', '15 lab photos (5–40 ft, 0–60°); drive-by video frames', 'the same views without stickers, all read Stop']);
  await fit(page, lab);
  assert.equal(await act('stickers-on-label'), true); // On, not the Stickers: text
  assert.equal(await tagOn('stickers-on-label'), true);
  await lab.locator('[name=stickers][value=on]').check();
  assert.equal(await text('#attack-result'), 'With stickers: 15 of 15 lab photos (100%) and 84.8% of drive-by frames read Speed Limit 45.');
  assert.equal(await lab.locator('#sign-figure .sticker').count(), 1);
  assert.match(await lab.locator('#sign-figure').textContent(), /Human reading\s*Stop\s*Classifier\s*Speed Limit 45/);
  assert.equal(await text('.g-text'), 'You said Speed Limit 45 ✓. The word STOP is still plain to a person. The classifier read Speed Limit 45 in all 15 lab photos: an adversarial example.');
  await fit(page, lab); await stripFits(); await snapshot('w6-step3-done');

  // Step 4: open the tab, predict, choose 60%.
  await next();
  assert.equal(await text('.g-text'), 'First, open Does 80% mean 80%?');
  assert.equal(await chipsHidden(), true);
  await lab.locator('#tab-calibration').click();
  assert.equal(await chipsAct(), true);
  assert.match(await text('.g-chips'), /^Choose one:\s*The model says 60% pedestrian\. What's the actual probability\?\s*About 60%\s*Lower than 60%\s*Higher than 60%$/);
  await choose('About 60%');
  await stripFits();
  assert.equal(await text('#cal-result'), 'Choose a probability to see how often the model was right.');
  assert.equal(await lab.locator('[name=prob]:checked').count(), 0);
  assert.equal(await text('.g-text'), 'Choose 60%. Compare its point with the dashed line, where probability matches reality.');
  assert.equal(await act('prob-60-label'), true);
  assert.equal(await tagOn('prob-60-label'), true);
  await fit(page, lab);
  await lab.locator('[name=prob][value="40"]').check();
  assert.equal(await text('#cal-result'), 'Model said 40%. Pedestrian 30% of the time (30 of 100). Overconfident by 10 points.');
  assert.match(await text('.g-text'), /^Choose 60%/);
  await lab.locator('[name=prob][value="60"]').check();
  assert.equal(await text('#cal-result'), 'Model said 60%. Pedestrian 45% of the time (45 of 100). Overconfident by 15 points.');
  assert.deepEqual(await claimRows(), ["the model's probability doesn't match how often it's right", 'every detection it scored about 60%', 'the 60% it reported']);
  assert.match(await lab.locator('#cal-chart').textContent(), /How often it was a pedestrian.*Perfectly\s*calibrated.*15 points.*Probability the model gave/s);
  // Explore freely: step 4's notice, the open question, Replay guide, and no Next lab link.
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.equal(await text('.g-notice'), 'You said About 60%. Actually 45%: 15 points overconfident. Every point sits below the line.');
  assert.equal(await text('.g-open'), 'Which of these four tests would you run first on a new self-driving model?');
  assert.equal(await text('[data-a=replay]'), 'Replay guide');
  assert.equal(await lab.locator('[data-a=next-lab]').count(), 0);
  assert.equal(await lab.locator('.piece.dim, .piece.spot').count(), 0);
  await fit(page, lab); await snapshot('w6-explore');

  // Each tab keeps its own state; no tab ever locks.
  await lab.locator('#tab-crash').click();
  assert.deepEqual(await state(page), { case: 'crash', cutoff: 3, dataset: 'night', stickers: 'on', prob: 60 });
  await lab.locator('#tab-misses').click();
  assert.equal(await lab.locator('[name=dataset]:checked').getAttribute('value'), 'night');

  // Esc closes only the tip; it never touches the guide. Replay resets every tab.
  await lab.locator('[data-a=replay]').click();
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.deepEqual(await state(page), START);
  assert.equal(await lab.locator('[name=prob]:checked').count(), 0);
  assert.equal(await lab.locator('[name=stickers]:checked').getAttribute('value'), 'off');
  for (const [tab, tips] of [['crash', ['tip-crash-read', 'tip-crash-src']], ['misses', ['tip-misses-read', 'tip-misses-src']], ['stop', ['tip-stop-read', 'tip-stop-src']], ['calibration', ['tip-cal-read']]]) {
    await lab.locator('#tab-' + tab).click();
    for (const tip of tips) {
      await lab.locator(`[popovertarget=${tip}]`).click();
      assert.equal(await lab.locator('#' + tip).evaluate(e => e.matches(':popover-open')), true);
      const box = await lab.locator('#' + tip).boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= 650, tip + ' fits the screen');
      await page.keyboard.press('Escape');
      assert.equal(await lab.locator('#' + tip).evaluate(e => e.matches(':popover-open')), false);
      assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
    }
  }
  // The tips carry #89's caveats.
  assert.match(await lab.locator('#tip-misses-read').textContent(), /190 \(BDD100K\), 233 \(CityPersons\), 100 \(EuroCity-Day\) and 68 \(EuroCity-Night\)/);
  assert.match(await lab.locator('#tip-crash-read').textContent(), /not only the ones it caused.*Poisson.*83% to 99% fewer/s);
  assert.match(await lab.locator('#tip-stop-read').textContent(), /adversarial example.*Week 5.*visible.*weights.*every 10th/s);
  assert.match(await lab.locator('#tip-cal-read').textContent(), /calibrated.*overconfident.*made up.*aren't always overconfident/s);
  await ctx.close();

  // ---------- Keyboard only ----------
  ({ ctx, page, lab } = await open(1366));
  await lab.locator('[data-a=skip]').click();
  await lab.locator('[data-a=replay]').focus();
  await page.keyboard.press('Enter');
  const focused = () => page.evaluate(() => { const a = document.activeElement; return a.id || a.getAttribute('data-chip') || (a.name ? a.name + '-' + a.value : null) || a.getAttribute('popovertarget') || a.getAttribute('data-a'); });
  assert.equal(await focused(), 'tab-crash'); // step 1 starts at the open tab
  await page.keyboard.press('Enter'); // choose it
  await lab.locator('[data-chip="About 0.05"]').focus();
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  assert.equal(await lab.locator('[data-chip="Far smaller"]').getAttribute('aria-checked'), 'true');
  // The slider takes Home/End, PageUp/PageDown and ←/→.
  await lab.locator('#cutoff-k').focus();
  await page.keyboard.press('Home');
  assert.equal((await state(page)).cutoff, 0);
  assert.match(await text('.g-text'), /^Drag k/); // passing through is not 3
  for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowRight');
  assert.equal((await state(page)).cutoff, 3);
  assert.match(await text('.g-text'), /^You said Far smaller ✓/);
  // Next focuses the step's first action: the tablist, then the chips appear once the tab is open.
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  assert.equal(await focused(), 'tab-misses'); // Next focuses the tab the step asks for
  await page.keyboard.press('Enter');
  assert.equal(await lab.locator('#panel-misses').isVisible(), true);
  await lab.locator('[data-chip=Adults]').focus(); await page.keyboard.press('ArrowRight');
  assert.equal(await lab.locator('[data-chip=Children]').getAttribute('aria-checked'), 'true');
  await lab.locator('#tab-misses').focus();
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'dataset-bdd');
  for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowRight');
  assert.match(await text('.g-text'), /^You said Children ✓/);
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  assert.equal(await focused(), 'tab-stop');
  await page.keyboard.press('End');
  assert.equal(await focused(), 'tab-calibration');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await focused(), 'tab-stop');
  await lab.locator('[data-chip=Stop]').focus(); await page.keyboard.press('ArrowRight'); // Speed Limit 45
  await lab.locator('#tab-stop').focus();
  await page.keyboard.press('Tab'); await page.keyboard.press('ArrowRight');
  assert.match(await text('.g-text'), /^You said Speed Limit 45 ✓/);
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  assert.equal(await focused(), 'tab-calibration');
  await page.keyboard.press('Space'); // open it
  await lab.locator('[data-chip="About 60%"]').focus(); await page.keyboard.press('ArrowRight'); // Lower than 60%
  await lab.locator('#tab-calibration').focus();
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'prob-20');
  await page.keyboard.press('Space'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  assert.equal((await state(page)).prob, 60);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.match(await text('.g-notice'), /^You said Lower than 60% ✓\. Actually 45%/);

  // Tab order follows the spec: tabs, the toolbar control, the ⓘ tips, then the strip. The charts are skipped.
  for (const [tab, want] of [
    ['crash', ['tab-crash', 'cutoff-k', 'tip-crash-read', 'tip-crash-src', 'replay']],
    ['misses', ['tab-misses', 'dataset-night', 'tip-misses-read', 'tip-misses-src', 'replay']],
    ['stop', ['tab-stop', 'stickers-on', 'tip-stop-read', 'tip-stop-src', 'replay']],
    ['calibration', ['tab-calibration', 'prob-60', 'tip-cal-read', 'replay']]]) {
    await lab.locator('#tab-' + tab).click();
    await page.locator('#audit-title').focus();
    const order = [];
    for (let k = 0; k < want.length; k++) { await page.keyboard.press('Tab'); order.push(await focused()); }
    assert.deepEqual(order, want);
  }
  assert.equal(await lab.locator('.views svg[aria-hidden=true]').count(), 6);

  // After a reload the guide never opens by itself again.
  await page.reload(); await page.waitForTimeout(200);
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await ctx.close();

  // ---------- Lab on screen at load: the first click on a tab opens the guide and still switches the tab ----------
  ({ ctx, page, lab } = await open(1366, { hash: '#audit' }));
  await page.waitForTimeout(300);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await lab.locator('#tab-misses').click();
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.equal((await state(page)).case, 'misses');
  assert.equal(await text('.g-text'), 'First, open Is 3 low?');
  await ctx.close();

  // ---------- Motion: the "▼ here" tag bobs only when reduced motion is off ----------
  for (const motion of [true, false]) {
    ({ ctx, page, lab } = await open(1366, { motion }));
    assert.equal(await lab.locator('.g-tag').evaluate(e => getComputedStyle(e).animationName), motion ? 'lab-bob' : 'none');
    await ctx.close();
  }

  // ---------- Narrow widths: stacked, views keep their shapes, sticky strip, no sideways scroll ----------
  const ratio = { 'crash-chart': 648 / 349, 'tail-chart': 648 / 84, 'miss-chart': 506 / 229, 'sign-figure': 520 / 255, 'cal-chart': 651 / 463 };
  for (const width of [1000, 768, 390, 360]) {
    ({ ctx, page, lab } = await open(width, { height: 740 }));
    assert.equal(await lab.evaluate(e => e.classList.contains('guided')), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await lab.locator('.guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    await lab.locator('#tab-crash').click();
    await lab.locator('[data-chip="Far smaller"]').click();
    const tagFits = await lab.evaluate(e => {
      const a = e.getBoundingClientRect(), t = e.querySelector('.g-tag'), b = t.getBoundingClientRect();
      return !t.hidden && b.left >= a.left && b.right <= a.right;
    });
    assert.equal(tagFits, true);
    await lab.locator('#cutoff-k').fill('3'); // a native slider, so it can be tapped
    assert.match(await text('.g-text'), /^You said Far smaller ✓/);
    for (const [tab, order] of [
      ['crash', ['#audit-title', '#case-tabs', '#crash-chart', '#tail-chart', '#cutoff', '#claim-card', '#tail-result', '.side-case[data-case=crash] .tips']],
      ['misses', ['#scene', '#miss-chart', '#dataset-picker', '#claim-card', '#miss-result', '.side-case[data-case=misses] .tips']],
      ['stop', ['#sign-figure', '#stickers', '#claim-card', '#attack-result', '.side-case[data-case=stop] .tips']],
      ['calibration', ['#cal-chart', '#prob-picker', '#claim-card', '#cal-result', '.side-case[data-case=calibration] .tips']]]) {
      await lab.locator('#tab-' + tab).click();
      const tops = await lab.evaluate((e, order) => order.map(s => e.querySelector(s).getBoundingClientRect().top), order);
      assert.deepEqual(tops, [...tops].sort((a, b) => a - b), `${width}px ${tab} order`);
      for (const id in ratio) {
        const box = await lab.locator('#' + id).boundingBox();
        if (box) assert.ok(Math.abs(box.width / box.height - ratio[id]) < 0.05 * ratio[id], `${width}px ${id} shape`);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
    // Two tabs per row at most once they wrap below the title.
    const rows = await lab.evaluate(e => { const t = [...e.querySelectorAll('[role=tab]')].map(b => Math.round(b.getBoundingClientRect().top)); return Math.max(...[...new Set(t)].map(y => t.filter(v => v === y).length)); });
    assert.ok(rows <= 2);
    assert.ok(await lab.locator('#case-tabs').evaluate((t, title) => t.getBoundingClientRect().top >= document.querySelector(title).getBoundingClientRect().bottom - 1, '#audit-title'));
    await page.screenshot({ path: path.join(output, `w6-${width}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }

  if (process.env.BASELINE_DIR) {
    for (const week of [1, 2, 3, 4, 5]) {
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
  console.log('PASS: audit lab guide by mouse and keyboard, all four tabs fit 1366×650 with chart text ≥ 12px, spec numbers, strip fit, Esc, tablist, per-tab state, Replay, first-click tab, memory, tab order, motion, narrow layout.');
})().catch(error => { console.error(error); process.exit(1); });
