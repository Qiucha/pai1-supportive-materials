/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 5 attack lab: spec #21 with the amendment from #78.
 * BASELINE_DIR compares full-page screenshots of unchanged Weeks 1, 2, 3, 4 and 6.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-week5-verification';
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
    await page.goto(url(root, 5) + (opts.hash || ''));
    await page.waitForTimeout(200);
    const lab = page.locator('#attack');
    if (!opts.hash) {
      await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
    }
    return { ctx, page, lab };
  }
  const state = page => page.evaluate(() => window.Week5.state());

  // Lab fills one 1366×650 screen; nothing scrolls inside it; fixed side pieces keep their heights; the strip never overflows.
  async function fit(page, lab) {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const problems = await lab.evaluate(l => {
      const bad = [], bounds = l.getBoundingClientRect();
      if (Math.round(bounds.width) !== 1040 || Math.round(bounds.height) !== 638) bad.push('lab ' + bounds.width + '×' + bounds.height);
      if (bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push('lab outside viewport');
      for (const selector of ['.lab-head', '.stage', '.side', '.panel', '.tools', '.views', '#ways-table', '#start-thumb', '#result-digit', '#score-card', '#legend', '#trace', '#status-line', '.cutoff', '.heatmaps figcaption', '.guide-strip', '.g-step', '.g-text', '.g-btns', '.g-chips:not([hidden])', '.g-free']) {
        for (const el of l.querySelectorAll(selector)) {
          if (!el.getClientRects().length) continue;
          const r = el.getBoundingClientRect();
          if (r.left < bounds.left || r.right > bounds.right + 0.5 || r.bottom > bounds.bottom || el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) bad.push(selector);
        }
      }
      const h = s => { const e = l.querySelector(s); return e.getClientRects().length ? Math.round(e.getBoundingClientRect().height) : 0; };
      const stage = l.dataset.stage;
      const want = stage === '1'
        ? { '#edited-digit': 380, '#score-card': 105, '#trace': 51, '#legend': 27, '#output-weights': 130, '.guide-strip': 84 }
        : { '#result-canvas': 200, '#start-canvas': 96, '#score-card': 105, '.guide-strip': 84 };
      for (const k in want) if (Math.abs(h(k) - want[k]) > 2) bad.push(k + ' ' + h(k));
      if (stage === '1') for (const n of [1, 2, 3, 4]) if (h('#heatmap-h' + n + ' canvas') !== 132) bad.push('heatmap ' + n);
      if (stage === '2') for (const tr of l.querySelectorAll('#ways-body tr')) if (Math.abs(tr.getBoundingClientRect().height - 58) > 4) bad.push('row ' + tr.getBoundingClientRect().height);
      return bad;
    });
    assert.deepEqual(problems, []);
  }
  // Pixels, best first, by one hidden neuron's weight on the current edited image.
  const pixelsFor = (page, k, sign) => page.evaluate(([k, sign]) => {
    const w = window.CENTERPIECE.W1[k], s = window.Week5.samples[window.Week5.state().sample];
    return [...Array(784).keys()].filter(j => !s[j]).sort((a, b) => sign * (w[b] - w[a]));
  }, [k, sign]);
  async function clickPixel(page, j) {
    const box = await page.locator('#edited-digit').boundingBox();
    await page.mouse.click(box.x + ((j % 28) + 0.5) * box.width / 28, box.y + (Math.floor(j / 28) + 0.5) * box.height / 28);
  }
  // The colour of the edited 3 at a pixel's centre: dark pixels show the guide step's weight-map tint.
  const pixelColour = (page, j) => page.locator('#edited-digit').evaluate((c, j) => {
    const cell = c.width / 28, d = c.getContext('2d').getImageData((j % 28 + 0.2) * cell, (Math.floor(j / 28) + 0.2) * cell, 1, 1).data;
    return [d[0], d[1], d[2]];
  }, j);
  const black = [20, 20, 20];
  const oneLine = lab => lab.locator('.g-text').evaluate(e => e.getBoundingClientRect().height <= 2 * parseFloat(getComputedStyle(e).lineHeight) + 1);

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

  // Start state: stage 1, sample 2, the score card and the one-line heatmap captions.
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.deepEqual(await lab.locator('[role=tab]').allInnerTexts(), ['Edit by hand', 'Three ways to pick pixels']);
  assert.equal(await lab.locator('#tab-1').getAttribute('aria-selected'), 'true');
  assert.equal(await lab.locator('#tab-2').isEnabled(), true);
  assert.equal(await lab.locator('#sample').inputValue(), '1');
  assert.deepEqual([await text('#score'), await text('#probability'), await text('#status-line')], ['6.61', '0.999', 'Still a 3.']);
  assert.equal(await text('.cutoff'), "The network says 'not a 3' once the score drops below 0 (p below 0.5, Week 4's cut-off).");
  assert.deepEqual(await lab.locator('.heatmaps figcaption').allInnerTexts(), ['h1 · for 3 · 0.61', 'h2 · for 3 · 0.94', 'h3 · against 3 · 0.16', 'h4 · against 3 · 0.06']);
  assert.match(await lab.locator('#tip-h3').textContent(), /^h3's output weight is −4\.33/);
  assert.match(await lab.locator('#heat-desc-3').textContent(), /^Activation 0\.16\. h3's output weight is −4\.33/);
  assert.equal(await lab.locator('#stage-2').isHidden(), true);
  assert.equal(await page.locator('#compare, #prediction, [name=prediction]').count(), 0); // stage 2 never locks
  assert.match(await page.locator('.credit').innerText(), /CC BY-SA 3\.0/);
  assert.equal(await lab.locator('.piece').count(), 16); // the spec's piece ids, without pixel-form and with tint-picker and output-weights (click-through changes), plus the guide's chips
  assert.doesNotMatch(await lab.innerText(), /loudest|disagreeing|Chase|cutoff|Runs to make|verification/i);

  // Step 1: predict, then wake h3 to 0.5 by clicking where its map is green.
  assert.match(await text('.g-chips'), /Choose one:\s*h3 votes against 3\. If it wakes, Score…/);
  assert.equal(await lab.locator('.g-chips').evaluate(e => e.classList.contains('act')), true);
  await fit(page, lab); await snapshot('w5-step1');
  await lab.locator('[data-chip=Falls]').click();
  assert.equal(await text('.g-text'), "Click the edited 3 where h3's map is green. Watch h3's activation and Score.");
  assert.equal(await act('edited-digit'), true);
  for (const id of ['edited-digit', 'heatmap-h3', 'score-card', 'output-weights']) assert.equal(await spot(id), true);
  // The output weights are drawn with their real values, next to the live activations, and the bias.
  assert.deepEqual(await lab.locator('#output-weights .ow-w').allTextContents(), ['+4.33', '+4.07', '−4.33', '−3.33']);
  assert.deepEqual(await lab.locator('#output-weights .ow-act').allTextContents(), ['0.61', '0.94', '0.16', '0.06']);
  assert.equal(await lab.locator('#output-weights .ow-bias').textContent(), 'bias +1.03');
  assert.equal(await lab.locator('#output-weights').isVisible(), true);
  assert.equal(await spot('heatmap-h1'), false);
  const h3 = await pixelsFor(page, 2, 1);
  assert.notDeepEqual(await pixelColour(page, h3[0]), black); // tinted with h3's map
  assert.match(await lab.locator('#edited-desc').textContent(), /tinted with h3's weight map\.$/);
  await clickPixel(page, h3[0]);
  assert.match(await text('#trace'), /^Last pixel \(row \d+, column \d+\) changed h1 [+−]\d\.\d\d, h2 [+−]\d\.\d\d, h3 \+\d\.\d\d, h4 [+−]\d\.\d\d, and Score −\d\.\d\d\.$/);
  for (let k = 1; (await state(page)).h[2] < 0.5; k++) await clickPixel(page, h3[k]);
  assert.match(await text('.g-text'), /^You said Falls ✓\. h3 woke to 0\.\d\d and Score fell to \d\.\d\d\. A neuron that votes against 3 pulls the score down\.$/);
  const s1 = await state(page);
  assert.ok(s1.h[2] >= 0.5 && s1.added === 2); // the two best pixels already wake h3 past 0.5
  assert.equal(await text('.g-text'), `You said Falls ✓. h3 woke to ${s1.h[2].toFixed(2)} and Score fell to ${s1.z.toFixed(2)}. A neuron that votes against 3 pulls the score down.`);
  assert.equal(await oneLine(lab), true);
  await fit(page, lab); await snapshot('w5-step1-done');

  // Step 2: quiet h1 by 0.2 from where step 1 left it.
  await next();
  assert.equal(await text('.g-text'), "Now click where h1's map is pink. h1 votes for 3. Watch its activation and Score.");
  for (const id of ['edited-digit', 'heatmap-h1', 'score-card']) assert.equal(await spot(id), true);
  const startH1 = (await state(page)).h[0];
  const h1Best = (await pixelsFor(page, 0, -1))[0];
  assert.notDeepEqual(await pixelColour(page, h1Best), black); // now tinted with h1's map
  assert.match(await lab.locator('#edited-desc').textContent(), /tinted with h1's weight map\.$/);
  for (const j of await pixelsFor(page, 0, -1)) {
    await clickPixel(page, j);
    if ((await state(page)).h[0] <= startH1 - 0.2) break;
    assert.match(await text('.g-text'), /^Now click/);
  }
  assert.equal(await text('.g-text'), "h1 fell and Score fell again. Two ways down: wake a 'not 3' neuron, or quiet an 'is 3' one.");
  await fit(page, lab); await snapshot('w5-step2-done');

  // Step 3: setup opens stage 2; the edits stay in stage 1; Run all three ways.
  await next();
  assert.equal(await lab.locator('.g-chips').isHidden(), true); // no prediction before the setup
  assert.equal(await text('.g-text'), 'First, open Three ways to pick pixels.');
  assert.equal(await act('tab-2'), true); // the tab to open, not the row of tabs
  assert.equal(await tagOn('tab-2'), true);
  const handAdded = (await state(page)).added;
  await fit(page, lab); await snapshot('w5-step3-setup');
  await lab.locator('#tab-2').click();
  assert.match(await text('.g-chips'), /Choose one:\s*Which needs the fewest pixels\?\s*Try every pixel\s*Wake a neuron\s*Gradient/);
  assert.equal(await lab.locator('.g-chips').evaluate(e => e.classList.contains('act')), true);
  await fit(page, lab); await snapshot('w5-step3-prediction');
  await lab.locator('[data-chip="Try every pixel"]').click();
  assert.equal(await text('.g-text'), 'Press Run on all three ways.');
  assert.equal(await act('run-every'), true); // the next way's Run, not the table header
  assert.equal(await tagOn('run-every'), true);
  assert.equal(await text('.ways-intro'), "Each way starts from the untouched 3 and puts its pixels in order once, before adding any. Step adds the next pixel on its list; Run keeps adding until the network says 'not a 3'.");
  assert.deepEqual(await lab.locator('#ways-table thead th').allInnerTexts(), ['Way', 'Passes to make the list i', 'Pixels added', 'Step and Run']);
  assert.deepEqual(await lab.locator('#ways-body .way-name').allInnerTexts(), ['Try every pixel', "Wake the strongest 'not a 3' neuron", 'Follow the gradient']);
  assert.deepEqual(await lab.locator('#ways-body td.passes, #ways-body td.pixels').allInnerTexts(), Array(6).fill('not run yet'));
  assert.equal(await text('#tip-passes').then(t => t.split('. ')[0]), 'Running the network on an image once is one forward pass');
  assert.deepEqual([await text('#score'), await text('#status-line')], ['6.61', 'Still a 3.']); // stage 2 starts from the untouched 3
  assert.equal(await lab.locator('#output-weights').isHidden(), true);
  await fit(page, lab); await snapshot('w5-step3');
  await lab.locator('#run-every').click();
  assert.match(await text('.g-text'), /^Press Run/);
  assert.equal(await act('run-neuron'), true);
  assert.equal(await tagOn('run-neuron'), true);
  await lab.locator('#run-neuron').click();
  assert.equal(await act('run-grad'), true);
  assert.equal(await tagOn('run-grad'), true);
  await lab.locator('#run-grad').click();
  assert.deepEqual(await lab.locator('#ways-body td.passes').allInnerTexts(), ['684', '0', '1 forward + 1 backward']);
  assert.deepEqual(await lab.locator('#ways-body td.pixels').allInnerTexts(), ['6', '24', '10']);
  assert.equal(await text('.g-text'), 'You said Try every pixel ✓. Try every pixel needed 6, the fewest here, but no way always wins. Wake a neuron needed 24.');
  assert.equal(await oneLine(lab), true);
  assert.equal(await text('#status-line'), "Fooled: the network now says 'not a 3'.");
  assert.equal(await text('#result-caption'), 'Gradient: 10 pixels added. One pixel earlier, Score was 0.13.'); // it stops at the first flip
  assert.equal(await lab.locator('#run-every').isDisabled(), true);
  await fit(page, lab); await snapshot('w5-step3-done');

  // Step 4: click the Try every pixel row (anywhere on it) to show its edited 3.
  await next();
  assert.equal(await text('.g-text'), 'Click the Try every pixel row to show its edited 3 beside the start. Does it still look like a 3?');
  for (const id of ['ways-table', 'result-digit', 'start-thumb']) assert.equal(await spot(id), true);
  assert.equal(await act('show-every'), true); // the Try every pixel row's name
  assert.equal(await tagOn('show-every'), true);
  await lab.locator('#ways-body tr[data-way=every] td.pixels').click();
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.equal(await text('.g-notice'), 'If you still see a 3, this is an adversarial example: a person says 3, the network says no.');
  assert.equal(await text('.g-open'), 'Pick another 3. Does the same way win, and does its edit still look like a 3?');
  assert.equal(await lab.locator('[data-a=replay]').getAttribute('aria-label'), 'Replay guide, resets the lab');
  assert.equal(await lab.locator('[data-a=next-lab]').count(), 0);
  assert.equal(await text('#result-caption'), 'Try every pixel: 6 pixels added. One pixel earlier, Score was 0.93.');
  assert.equal(await lab.locator('[data-show=every]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual([await text('#score'), await text('#probability')], ['−0.15', '0.464']);
  await fit(page, lab); await snapshot('w5-free');

  // Hand edits are kept across tab switches; a new sample resets both stages.
  await lab.locator('#tab-1').click();
  assert.equal((await state(page)).added, handAdded);
  // In explore freely the edited 3 starts with no tint; the learner can show any neuron's map on it.
  const strongH3 = (await pixelsFor(page, 2, 1))[10]; // a strong h3 pixel the test never clicked
  assert.deepEqual(await pixelColour(page, strongH3), black);
  assert.equal(await lab.locator('#tint-picker [data-tint=""]').getAttribute('aria-pressed'), 'true');
  await lab.locator('#tint-picker [data-tint="2"]').click();
  assert.notDeepEqual(await pixelColour(page, strongH3), black);
  assert.equal(await lab.locator('#tint-picker [data-tint="2"]').getAttribute('aria-pressed'), 'true');
  assert.match(await lab.locator('#edited-desc').textContent(), /tinted with h3's weight map\.$/);
  await lab.locator('#heatmap-h2 canvas').click(); // clicking a map shows it on the 3
  assert.equal(await lab.locator('#tint-picker [data-tint="1"]').getAttribute('aria-pressed'), 'true');
  await lab.locator('#heatmap-h2 canvas').click(); // and clicking it again turns it off
  assert.deepEqual(await pixelColour(page, strongH3), black);
  await lab.locator('#sample').selectOption('2');
  let s = await state(page);
  assert.deepEqual([s.sample, s.added, s.shown, Object.keys(s.ways).length], [2, 0, 'none', 0]);
  // On sample 3 the gradient wins (9 against 13): the counts are live.
  await lab.locator('#tab-2').click();
  for (const id of ['every', 'neuron', 'grad']) await lab.locator('#run-' + id).click();
  assert.deepEqual(await lab.locator('#ways-body td.pixels').allInnerTexts(), ['13', '35', '9']);
  await lab.locator('#tab-1').click();
  await lab.locator('#reset').click();
  assert.equal((await state(page)).added, 0);

  // Esc closes only the tip; it never touches the guide.
  await lab.locator('[data-a=replay]').click();
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  s = await state(page);
  assert.deepEqual([s.stage, s.sample, s.added, s.shown], [1, 1, 0, 'none']);
  for (const tip of ['tip-legend', 'tip-h3']) {
    await lab.locator(`[popovertarget=${tip}]`).click();
    assert.equal(await lab.locator('#' + tip).evaluate(e => e.matches(':popover-open')), true);
    await page.keyboard.press('Escape');
    assert.equal(await lab.locator('#' + tip).evaluate(e => e.matches(':popover-open')), false);
    assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  }

  // The high-contrast palette names its own colours.
  await page.locator('#palette-select').selectOption('cb');
  await lab.locator('[data-chip=Falls]').click();
  assert.equal(await text('.g-text'), "Click the edited 3 where h3's map is blue. Watch h3's activation and Score.");
  await ctx.close();

  // ---------- Keyboard only ----------
  ({ ctx, page, lab } = await open(1366));
  await lab.locator('[data-a=skip]').click();
  await lab.locator('[data-a=replay]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await lab.locator('.g-chips [role=radio]').first().evaluate(e => e === document.activeElement), true);
  await page.keyboard.press('ArrowRight'); // Falls
  assert.equal(await lab.locator('[data-chip=Falls]').getAttribute('aria-checked'), 'true');
  // The pixel cursor: arrow keys move it, Enter adds the pixel and announces the new score.
  const target = (await pixelsFor(page, 2, 1)).slice(0, 4);
  await lab.locator('#edited-digit').focus();
  for (const j of target) {
    const row = Math.floor(j / 28), col = j % 28;
    // Walk from wherever the cursor was left (it starts in the middle).
    const pos = await page.evaluate(() => window.Week5.cursor());
    for (let r = Math.floor(pos / 28); r !== row; r += Math.sign(row - r)) await page.keyboard.press(row > r ? 'ArrowDown' : 'ArrowUp');
    for (let c = pos % 28; c !== col; c += Math.sign(col - c)) await page.keyboard.press(col > c ? 'ArrowRight' : 'ArrowLeft');
    await page.keyboard.press('Enter');
    if ((await state(page)).h[2] >= 0.5) break;
  }
  await page.waitForTimeout(100);
  assert.match(await lab.locator('#say').textContent(), /^Added row \d+, column \d+\. Score \d\.\d\d\.$/);
  assert.match(await text('.g-text'), /^You said Falls ✓\. h3 woke to/);
  // Next puts focus straight on the edited 3, so the cursor keys work at once.
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'edited-digit');
  const startH1k = (await state(page)).h[0];
  for (const j of await pixelsFor(page, 0, -1)) {
    const pos = await page.evaluate(() => window.Week5.cursor());
    for (let r = Math.floor(pos / 28); r !== Math.floor(j / 28); r += Math.sign(Math.floor(j / 28) - r)) await page.keyboard.press(Math.floor(j / 28) > r ? 'ArrowDown' : 'ArrowUp');
    for (let c = pos % 28; c !== j % 28; c += Math.sign(j % 28 - c)) await page.keyboard.press(j % 28 > c ? 'ArrowRight' : 'ArrowLeft');
    await page.keyboard.press('Enter');
    if ((await state(page)).h[0] <= startH1k - 0.2) break;
  }
  assert.match(await text('.g-text'), /^h1 fell/);
  // The tablist: arrow keys switch stages and move focus.
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-2'); // Next focuses the setup control
  await lab.locator('#tab-1').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-2');
  assert.equal(await lab.locator('#stage-2').isVisible(), true);
  assert.equal(await lab.locator('.g-chips').isVisible(), true);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await lab.locator('#stage-1').isVisible(), true);
  assert.equal(await lab.locator('.g-chips').isHidden(), true);
  await page.keyboard.press('End');
  await lab.locator('.g-chips [role=radio]').first().focus();
  await page.keyboard.press('Enter'); // chip: Try every pixel
  assert.equal(await text('.g-text'), 'Press Run on all three ways.');
  for (const id of ['every', 'neuron', 'grad']) { await lab.locator('#run-' + id).focus(); await page.keyboard.press('Enter'); }
  await page.waitForTimeout(100);
  assert.equal(await lab.locator('#say').textContent(), 'Fooled after 10 pixels.');
  assert.match(await text('.g-text'), /^You said Try every pixel ✓/);
  await lab.locator('[data-a=next]').focus(); await page.keyboard.press('Enter');
  await lab.locator('[data-show=every]').focus(); await page.keyboard.press('Enter');
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.match(await text('.g-notice'), /adversarial example/);

  // Tab order follows the spec: tabs, toolbar, the edited 3, the heatmap tips, the legend tip, then the strip.
  await lab.locator('#tab-2').click(); await lab.locator('#tab-1').click();
  await page.locator('#attack-title').focus();
  const order = [];
  for (let k = 0; k < 15; k++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => { const a = document.activeElement; return a.id || a.getAttribute('popovertarget') || a.getAttribute('data-a') || (a.dataset.tint !== undefined ? 'tint-' + a.textContent : null); }));
  }
  assert.deepEqual(order, ['tab-1', 'sample', 'reset', 'tint-Off', 'tint-h1', 'tint-h2', 'tint-h3', 'tint-h4', 'edited-digit', 'tip-h1', 'tip-h2', 'tip-h3', 'tip-h4', 'tip-legend', 'replay']);
  await lab.locator('#sample').selectOption('0'); // a new sample clears the finished ways, so Step and Run are enabled again
  await page.locator('#attack-title').focus();
  await page.keyboard.press('Tab'); await page.keyboard.press('ArrowRight');
  const order2 = [];
  for (let k = 0; k < 11; k++) {
    await page.keyboard.press('Tab');
    order2.push(await page.evaluate(() => { const a = document.activeElement; return a.id || a.getAttribute('popovertarget') || a.getAttribute('data-show') || a.getAttribute('data-act'); }));
  }
  assert.deepEqual(order2, ['tip-passes', 'show-every', 'tip-every', 'step', 'run-every', 'show-neuron', 'tip-neuron', 'step', 'run-neuron', 'show-grad', 'tip-grad']);

  // Skip guide; after a reload the guide never opens by itself again.
  await page.reload(); await page.waitForTimeout(200);
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await ctx.close();

  // ---------- The first click on the edited 3 opens the guide and keeps its pixel ----------
  ({ ctx, page, lab } = await open(1366, { hash: '#attack' }));
  await page.waitForTimeout(300);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await clickPixel(page, (await pixelsFor(page, 2, 1))[0]);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.equal((await state(page)).added, 1);
  await ctx.close();

  // ---------- Run with motion: one pixel at a time, announced once when it stops ----------
  ({ ctx, page, lab } = await open(1366, { motion: true }));
  await lab.locator('#tab-2').click();
  await page.evaluate(() => {
    window.__said = [];
    new MutationObserver(() => { const t = document.getElementById('say').textContent; if (t) window.__said.push(t); })
      .observe(document.getElementById('say'), { childList: true, characterData: true, subtree: true });
  });
  await lab.locator('#run-neuron').click();
  await page.waitForTimeout(250);
  assert.match(await text('#ways-body tr[data-way=neuron] td.pixels'), /^\d+ so far$/);
  assert.equal(await lab.locator('#run-neuron').isDisabled(), true);
  assert.equal(await lab.locator('#ways-table').getAttribute('aria-live'), null);
  await page.waitForTimeout(2200);
  assert.equal(await text('#ways-body tr[data-way=neuron] td.pixels'), '24');
  assert.deepEqual(await page.evaluate(() => window.__said), ['Fooled after 24 pixels.']);
  await ctx.close();

  // ---------- Narrow widths: stacked, sticky strip, no sideways scroll ----------
  for (const width of [1000, 768, 390, 360]) {
    ({ ctx, page, lab } = await open(width, { height: 740 }));
    assert.equal(await lab.evaluate(e => e.classList.contains('guided')), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await lab.locator('.guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    const tops = await lab.evaluate(e => ['#attack-title', '#stage-tabs', '#edited-digit', '#heatmap-h1', '#heatmap-h3', '#start-thumb', '#score-card', '#legend', '#trace', '#output-weights'].map(s => e.querySelector(s).getBoundingClientRect().top));
    assert.deepEqual(tops, [...tops].sort((a, b) => a - b));
    const digit = await lab.locator('#edited-digit').boundingBox();
    assert.ok(Math.abs(digit.width - digit.height) < 1);
    const maps = await lab.evaluate(e => [1, 2, 3, 4].map(n => e.querySelector('#heatmap-h' + n + ' canvas').getBoundingClientRect()).map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width - r.height)]));
    assert.equal(maps[0][1], maps[1][1]); assert.equal(maps[2][1], maps[3][1]); assert.equal(maps[0][0], maps[2][0]);
    for (const m of maps) assert.ok(Math.abs(m[2]) <= 1);
    await lab.locator('[data-chip=Falls]').click();
    const tagFits = await lab.evaluate(e => {
      const a = e.getBoundingClientRect(), t = e.querySelector('.g-tag'), b = t.getBoundingClientRect();
      return !t.hidden && b.left >= a.left && b.right <= a.right;
    });
    assert.equal(tagFits, true);
    await clickPixel(page, 0); // a tap on the image adds a pixel
    assert.equal((await state(page)).added, 1);
    await lab.locator('#tab-2').click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const tops2 = await lab.evaluate(e => ['#ways-table', '#result-digit', '#score-card'].map(s => e.querySelector(s).getBoundingClientRect().top));
    assert.deepEqual(tops2, [...tops2].sort((a, b) => a - b));
    await page.screenshot({ path: path.join(output, `w5-${width}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }

  if (process.env.BASELINE_DIR) {
    for (const week of [1, 2, 3, 4, 6]) {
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
  console.log('PASS: attack lab guide by mouse and keyboard, both stages fit 1366×650, spec numbers, strip fit, Esc, tablist, Run announcement, first-click pixel, memory, tab order, narrow layout.');
})().catch(error => { console.error(error); process.exit(1); });
