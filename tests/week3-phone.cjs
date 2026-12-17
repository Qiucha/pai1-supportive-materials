/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 3 phone lab: spec #15 with the amendments from #47 and #51.
 * Week 3's terrain lab and the other weeks' screenshots are checked by tests/week3-terrain.cjs.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-phone-verification';
fs.mkdirSync(output, { recursive: true });
const pageUrl = pathToFileURL(path.join(root, 'lessons/week3.html')).href;
const noWebGL = () => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : get.call(this, type, ...rest); };
};

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'], ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];

  async function open(width, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 650 }, reducedMotion: opts.motion ? 'no-preference' : 'reduce' });
    if (opts.noWebGL) await ctx.addInitScript(noWebGL);
    const page = await ctx.newPage();
    if (opts.clock) await page.clock.install();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(pageUrl);
    await page.waitForTimeout(200);
    const lab = page.locator('#phone');
    await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(450);
    return { ctx, page, lab };
  }
  const state = page => page.evaluate(() => Week3.state());
  async function clickMap(page, lab, p) {
    const box = await lab.locator('#phone-map').boundingBox();
    await page.mouse.click(box.x + ((p[0] + 40) / 80) * box.width, box.y + ((40 - p[1]) / 80) * box.height);
  }
  async function typeStart(lab, p) {
    await lab.locator('#phone-x').fill(String(p[0]));
    await lab.locator('#phone-y').fill(String(p[1]));
    await lab.locator('#phone-y').press('Enter');
  }
  async function setAlpha(lab, a) {
    await lab.locator('#alpha').fill(String(a));
    await lab.locator('#alpha').dispatchEvent('change');
  }

  async function fit(page, lab) {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const problems = await lab.evaluate(l => {
      const bad = [], bounds = l.getBoundingClientRect();
      if (bounds.height > innerHeight || bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push("lab outside viewport " + bounds.top + " " + bounds.height + " " + document.activeElement.id);
      for (const selector of ['.stage', '.side', '#phone-3d', '#tower-group', '#climb-controls', '#phone-camera-presets', '#candidate-map', '#start-form', '#rates', '#phone-readout', '#phone-readout .row', '#stop-line', '#reveal', '.guide-strip', '.g-text', '.g-btns', '.g-chips:not([hidden])', '.g-free']) {
        for (const el of l.querySelectorAll(selector)) {
          if (!el.getClientRects().length) continue;
          const r = el.getBoundingClientRect();
          if (selector.includes("row") && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) bad.push(el.innerText);
          if (r.left < bounds.left || r.right > bounds.right || r.bottom > bounds.bottom || el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) bad.push(selector);
        }
      }
      const side = l.querySelector('.side').getBoundingClientRect(), reveal = l.querySelector('#reveal').getBoundingClientRect();
      if (reveal.bottom > side.bottom + 1) bad.push('side column overflows');
      const map = l.querySelector('#phone-map').getBoundingClientRect();
      if (Math.round(map.width) !== 266 || Math.round(map.height) !== 266) bad.push('map not 266px');
      const tl = l.querySelector('#tower-group').getBoundingClientRect(), bl = l.querySelector('#climb-controls').getBoundingClientRect(), br = l.querySelector('#phone-camera-presets').getBoundingClientRect();
      if (bl.right > br.left || tl.bottom > bl.top) bad.push('floats overlap');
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
  const snapshot = name => page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled' });

  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);
  assert.equal(await text('#phone-title'), 'Find the phone by climbing the log-likelihood mountain');
  assert.equal((await state(page)).view, '3d');
  assert.deepEqual((await state(page)).counts, [16, 32, 43]);
  assert.match(await text('.g-chips'), /Choose one:\s*Where is Tower A's log-likelihood highest\?/);
  assert.equal(await text('.g-text'), 'On the terrain we climbed height. Here we climb the log-likelihood. Click beside Tower A.');
  assert.equal(await text('#stop-line'), 'Choose a start, then Step or Run.');
  assert.match(await text('#phone-row-position'), /^Position \(−12\.00, 0\.00\) · Log-likelihood −\d+\.\d$/);
  assert.match(await text('#phone-row-steps'), /^Steps 0 · Last move none yet$/);
  assert.match(await text('#rates'), /B\s+off/);
  assert.equal(await lab.locator('#preview').isChecked(), false);
  assert.doesNotMatch(await lab.evaluate(l => l.querySelector('.stage').textContent + l.querySelector('.side').textContent), /score|magnitude|candidate|estimate|synthetic/i);
  await fit(page, lab); await snapshot('phone-step1');

  // Step 1: a map click far from Tower A doesn't finish it; one beside Tower A does.
  await lab.locator('[data-chip="A ring"]').click();
  assert.equal(await act('candidate-map'), true);
  await clickMap(page, lab, [10, 10]);
  assert.match(await text('.g-text'), /^On the terrain we climbed height/);
  await clickMap(page, lab, [-17, -14]);
  assert.equal(await text('.g-text'), 'You said A ring ✓. This close, the model expects almost all 50 packets, but Tower A got 16. Too near gives a low log-likelihood. The best spots lie on the dashed ring, which runs off the map.');
  assert.equal((await state(page)).trail.length, 1);
  await fit(page, lab); await snapshot('phone-step1-done');

  // Step 2: the tag and focus move to the next tower to turn on.
  await next();
  assert.equal(await act('tower-b'), true); // the tower to turn on, not the row
  assert.equal(await tagOn('tower-b'), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tower-b');
  await lab.locator('#tower-b').click();
  assert.match(await text('.g-text'), /^Turn on Tower B, then Tower C/);
  assert.equal(await act('tower-c'), true);
  assert.equal(await tagOn('tower-c'), true);
  await lab.locator('#tower-c').click();
  assert.equal(await text('.g-text'), "Three rings, one peak: the towers' log-likelihoods add, and they peak where the rings agree.");
  await fit(page, lab); await snapshot('phone-step2-done');

  // Step 3: setup asks for (−12, 0), then α = 5; only then the prediction. A raising first step or a refused move doesn't finish it.
  await next();
  assert.equal(await lab.locator('.g-chips').isHidden(), true); // no prediction before the setup
  assert.equal(await text('.g-text'), 'First, choose start x −12, y 0.');
  assert.equal(await act('start-form'), true);
  await snapshot('phone-step3-setup-start');
  await typeStart(lab, [-12, 0]);
  assert.equal(await lab.locator('.g-chips').isHidden(), true);
  assert.equal(await text('.g-text'), 'First, type 5 in the step size α box.');
  assert.equal(await act('alpha'), true);
  assert.equal(await tagOn('alpha'), true);
  await snapshot('phone-step3-setup-alpha');
  await lab.locator('#step').click(); // α = 0.5 raises it: start again
  assert.equal(await text('.g-text'), 'First, choose start x −12, y 0.');
  await typeStart(lab, [-12, 0]);
  await setAlpha(lab, 7); // leaves the map
  await lab.locator('#step').click();
  assert.equal(await text('#stop-line'), 'Step refused: it would leave the map. Lower α.');
  assert.equal((await state(page)).trail.length, 1);
  assert.match(await text('.g-text'), /^First, type 5/);
  await fit(page, lab);
  await setAlpha(lab, 5);
  assert.equal(await lab.locator('#alpha-range').inputValue(), '3');
  assert.match(await text('.g-chips'), /Choose one:\s*Does α = 5 raise the log-likelihood\?/);
  assert.equal(await text('.g-text'), 'Press Step. Watch Log-likelihood.');
  assert.equal(await lab.locator('.g-chips').evaluate(e => e.classList.contains('act')), true);
  await snapshot('phone-step3-prediction');
  await lab.locator('[data-chip="No"]').click();
  assert.equal(await act('step'), true);
  assert.equal(await tagOn('step'), true);
  await lab.locator('#step').click();
  assert.equal(await text('.g-text'), 'You said No ✓. Log-likelihood fell: α = 5 jumped past the peak. On the terrain you chose each move; here α does.');
  assert.match(await text('#phone-row-position'), /^Position \(33\.\d\d, 18\.\d\d\) · Log-likelihood −234\.3$/);
  assert.match(await text('#phone-row-steps'), /^Steps 1 · Last move \d+\.\d\d, change −66\.\d\d$/);
  await fit(page, lab); await snapshot('phone-step3-done');

  // Step 4: setup caps α at 2.5; Run at 0.5 stops flat at (4.04, 2.01) after 39 more steps.
  await next();
  assert.equal(await text('.g-text'), 'First, set α to 0.5.');
  assert.equal(await act('alpha'), true);
  assert.equal(await tagOn('alpha'), true);
  await setAlpha(lab, 0.5);
  assert.equal(await lab.locator('#alpha-range').inputValue(), '0.5');
  assert.equal(await text('.g-text'), 'Set α to 0.5, then press Run. Watch the trail in the 3D view.');
  assert.equal(await act('run'), true);
  assert.equal(await tagOn('run'), true);
  await lab.locator('#run').click();
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  const end = await state(page);
  assert.equal(end.trail.length, 41);
  assert.deepEqual(end.point.map(v => v.toFixed(2)), ['4.04', '2.01']);
  assert.equal(await text('#stop-line'), 'Stopped: almost flat. Maybe not the highest peak.');
  assert.equal(await text('.g-notice'), 'Stopped where the gradient is flat. This is our best guess for the phone. Press Reveal simulated phone to compare.');
  assert.equal(await text('.g-open'), 'Press New random counts a few times and climb. How far does the guess stray from the phone?');
  assert.equal(await lab.locator('[data-a=next-lab]').count(), 0); // the week's last lab
  assert.equal(await page.locator('#phone-status').innerText(), 'Stopped: almost flat. Maybe not the highest peak. Guess (4.04, 2.01).');
  await fit(page, lab); await snapshot('phone-explore');
  await lab.locator('#reveal-phone').click();
  assert.equal(await text('#stop-line'), 'Phone (4, 2) · guess is about 0.05 away'); // live: (4.044, 2.010) after the guide's α = 5 step
  await fit(page, lab); await snapshot('phone-revealed');

  // Explore freely: limit, Stop, preview, In a line (B gets 50 of 50 and has no ring), random counts.
  await setAlpha(lab, 3);
  await typeStart(lab, [33.2, 18.7]);
  assert.equal((await state(page)).shown, false);
  await lab.locator('#run').click();
  assert.equal(await text('#stop-line'), 'Stopped: 300-step limit.');
  assert.equal((await state(page)).trail.length, 301);
  await setAlpha(lab, 0.5);
  await lab.locator('#preview').check();
  await lab.locator('#phone-restart').click();
  assert.equal((await state(page)).trail.length, 1);
  await fit(page, lab); await snapshot('phone-preview');
  await lab.locator('[data-layout=line]').click();
  let s = await state(page);
  assert.deepEqual([s.layout, s.counts, s.trail.length], ['line', [27, 50, 43], 1]);
  await typeStart(lab, [-12, 0]);
  await lab.locator('#run').click();
  s = await state(page);
  assert.equal(s.reason, 'flat');
  assert.ok(Math.abs(s.point[1]) < 0.01, String(s.point)); // stalls on the tower line, between the two peaks
  await fit(page, lab); await snapshot('phone-line');
  await lab.locator('#counts-random').click();
  s = await state(page);
  assert.equal(s.sampled, true);
  assert.ok(s.counts.every(k => Number.isInteger(k) && k >= 0 && k <= 50));
  // Worst-case readout and rates widths at the map's corners.
  for (const corner of [[-40, -40], [40, 40], [-40, 40], [40, -40]]) {
    await typeStart(lab, corner);
    await fit(page, lab);
  }
  await lab.locator('[data-layout=tri]').click();
  await lab.locator('#counts-expected').click();
  assert.deepEqual((await state(page)).counts, [16, 32, 43]);

  // The last tower on can't be turned off.
  await lab.locator('#tower-b').click(); await lab.locator('#tower-c').click();
  assert.equal(await lab.locator('#tower-a').getAttribute('aria-disabled'), 'true');
  await lab.locator('#tower-a').click({ force: true }); // Playwright treats aria-disabled as disabled
  assert.deepEqual((await state(page)).on, [true, false, false]);
  assert.equal(await lab.locator('#step').isDisabled(), true);

  // Tab order (#15): tower group, 3D view, camera presets, climb controls; the map canvas is skipped.
  await lab.locator('[popovertarget=tip-towers]').focus();
  const order = [];
  for (let k = 0; k < 6; k++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => document.activeElement.id || document.activeElement.dataset.view)); }
  assert.deepEqual(order, ['phone-canvas', 'perspective', 'top', 'side', 'alpha-range', 'alpha']);
  await lab.locator('[popovertarget=tip-climb]').focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'phone-x');

  // 3D view: focusable, arrow keys turn it without scrolling, presets work.
  const y0 = await page.evaluate(() => scrollY);
  await lab.locator('#phone-canvas').focus();
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(() => scrollY), y0);
  for (const v of ['top', 'side', 'perspective']) await lab.locator(`#phone-camera-presets [data-view=${v}]`).click();

  // Esc closes only the tip.
  await lab.locator('[popovertarget=tip-readout]').click();
  assert.match(await lab.locator('#tip-readout').innerText(), /It's the log of a probability, so it's negative\. Closer to 0 is better\./);
  await page.keyboard.press('Escape');
  assert.equal(await lab.locator('#tip-readout').evaluate(e => e.matches(':popover-open')), false);
  assert.match(await lab.locator('#tip-towers').textContent(), /Each tower is 8 units tall/);

  // ---------- Replay, keyboard only ----------
  await lab.locator('[data-a=replay]').click();
  s = await state(page);
  assert.deepEqual([s.on, s.layout, s.sampled, s.start, s.alpha, s.preview, s.shown], [[true, false, false], 'tri', false, [-12, 0], 0.5, false, false]);
  assert.equal(await lab.locator('.g-chips [role=radio]').first().evaluate(e => e === document.activeElement), true);
  assert.equal(await lab.locator('.g-tag').evaluate(e => getComputedStyle(e).animationName), 'none');
  await page.keyboard.press('Enter');
  await lab.locator('[data-a=next]').focus();
  await page.keyboard.press('Shift+Tab'); // keyboard alternative to the map is in the start form
  await typeStart(lab, [-17, -14]);
  assert.match(await text('.g-text'), /^You said A ring ✓/);
  await next();
  await page.keyboard.press('Enter'); // focus is on Tower B
  await lab.locator('#tower-c').focus();
  await page.keyboard.press('Enter');
  assert.match(await text('.g-text'), /^Three rings, one peak/);
  await next();
  assert.equal(await page.evaluate(() => document.activeElement.closest('#start-form') !== null), true); // Next focuses the setup control
  await typeStart(lab, [-12, 0]);
  await lab.locator('[data-a=next]').focus();
  assert.equal(await lab.locator('#alpha').getAttribute('aria-describedby') === null, false);
  await lab.locator('#alpha').fill('5');
  await lab.locator('.g-chips [role=radio]').first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await lab.locator('[data-chip="No"]').getAttribute('aria-checked'), 'true');
  await lab.locator('#step').focus();
  await page.keyboard.press('Enter');
  assert.match(await text('.g-text'), /Log-likelihood fell: α = 5 jumped past the peak/);
  await next();
  await lab.locator('#alpha').fill('0.5');
  await lab.locator('#run').focus();
  await page.keyboard.press('Enter');
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);

  // α = 5 is part of the setup: a Step at another α doesn't finish step 3.
  await lab.locator('[data-a=replay]').click();
  await lab.locator('[data-a=next]').click(); await lab.locator('[data-a=next]').click();
  await lab.locator('#tower-b').click(); await lab.locator('#tower-c').click();
  await typeStart(lab, [-12, 0]);
  await setAlpha(lab, 4.5);
  assert.equal(await lab.locator('.g-chips').isHidden(), true);
  await lab.locator('#step').click();
  assert.doesNotMatch(await text('.g-text'), /Log-likelihood fell/);
  assert.equal(await text('[data-a=next]'), 'Skip step');
  // That Step lowered the log-likelihood, but the climber has moved, so the setup asks for the start again.
  assert.match(await text('#phone-row-steps'), /change [−-]/);
  await setAlpha(lab, 5);
  assert.equal(await lab.locator('.g-chips').isHidden(), true);
  assert.equal(await text('.g-text'), 'First, choose start x −12, y 0.');
  await typeStart(lab, [-12, 0]);
  assert.equal(await lab.locator('.g-chips').isHidden(), false);
  await lab.locator('#step').click();
  assert.match(await text('#phone-row-steps'), /change [−-]/);
  assert.match(await text('.g-text'), /Log-likelihood fell: α = 5 jumped past the peak/);

  // Skip guide; after a reload the guide never opens by itself again.
  await lab.locator('[data-a=skip]').click();
  await page.reload(); await page.waitForTimeout(200);
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await ctx.close();

  // ---------- Animated Run and Stop ----------
  ({ ctx, page, lab } = await open(1366, { motion: true, clock: true }));
  await lab.locator('[data-a=skip]').click();
  for (const t of ['b', 'c']) await lab.locator('#tower-' + t).click();
  // Pause the clock before Run so the 30 ms step interval cannot race the "Climbing…" read (#140).
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 10000);
  await lab.locator('#run').click();
  assert.equal(await text('#stop-line'), 'Climbing…');
  assert.equal(await lab.locator('#step').isDisabled(), true);
  await lab.locator('#stop').click();
  assert.equal(await text('#stop-line'), 'You stopped the climb.');
  await page.clock.resume();
  await lab.locator('#run').click();
  await page.waitForFunction(() => !Week3.state().running, null, { timeout: 5000 });
  assert.equal((await state(page)).reason, 'flat');
  await ctx.close();

  // ---------- Step 3's setup only counts a Step at α = 5 from an untouched start (animated Run) ----------
  ({ ctx, page, lab } = await open(1366, { motion: true, clock: true }));
  const guideText = () => lab.locator('.g-text').innerText();
  const chipsShown = async () => !(await lab.locator('.g-chips').isHidden());
  // Press Run, advance exactly one 30 ms tick, then Stop so load cannot sneak a second step in (#140).
  const runOneMove = async () => {
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 10000);
    await lab.locator('#run').click();
    await page.clock.runFor(30);
    await lab.locator('#stop').click();
    await page.clock.resume();
    return (await state(page)).trail.length;
  };
  await lab.locator('[data-a=next]').click(); await lab.locator('[data-a=next]').click();
  await lab.locator('#tower-b').click(); await lab.locator('#tower-c').click();
  // A Step at α = 5 elsewhere, then a Run at α = 4.5 from (−12, 0) stopped after one move.
  await typeStart(lab, [0, 0]);
  await setAlpha(lab, 5);
  await lab.locator('#step').click();
  await typeStart(lab, [-12, 0]);
  await setAlpha(lab, 4.5);
  assert.equal(await runOneMove(), 2);
  assert.equal((await state(page)).trail.length, 2);
  await setAlpha(lab, 5);
  assert.equal(await chipsShown(), false);
  assert.equal(await guideText(), 'First, choose start x −12, y 0.');
  await lab.locator('#step').click();
  assert.doesNotMatch(await guideText(), /Log-likelihood fell/);
  // A full Run at α = 5 from (−12, 0) is not the step's action and uses up the start.
  await typeStart(lab, [-12, 0]);
  assert.equal(await chipsShown(), true);
  await lab.locator('#run').click();
  await page.waitForFunction(() => !Week3.state().running, null, { timeout: 15000 });
  assert.doesNotMatch(await guideText(), /Log-likelihood fell/);
  assert.equal(await chipsShown(), false);
  assert.equal(await guideText(), 'First, choose start x −12, y 0.');
  // Restart climb after a Step at α = 5 gives a fresh start, and a Run move after it uses the start up.
  await typeStart(lab, [-12, 0]);
  await setAlpha(lab, 4.5);
  await lab.locator('#step').click();
  await setAlpha(lab, 5);
  await lab.locator('#step').click();
  assert.equal(await chipsShown(), false);
  await lab.locator('#phone-restart').click();
  assert.equal(await chipsShown(), true);
  assert.equal(await runOneMove(), 2);
  assert.equal(await chipsShown(), false);
  assert.equal(await guideText(), 'First, choose start x −12, y 0.');
  await lab.locator('#step').click();
  assert.doesNotMatch(await guideText(), /Log-likelihood fell/);
  // The real action still finishes the step.
  await typeStart(lab, [-12, 0]);
  assert.equal(await chipsShown(), true);
  await lab.locator('#step').click();
  assert.match(await guideText(), /Log-likelihood fell: α = 5 jumped past the peak/);
  await ctx.close();

  // ---------- No WebGL: the isometric fallback ----------
  ({ ctx, page, lab } = await open(1366, { noWebGL: true }));
  assert.equal((await state(page)).view, 'flat');
  await lab.locator('[data-chip="A ring"]').click();
  await clickMap(page, lab, [-17, -14]);
  assert.match(await lab.locator('.g-text').innerText(), /^You said A ring ✓/);
  await fit(page, lab);
  await page.screenshot({ path: path.join(output, 'phone-flat.png'), animations: 'disabled' });
  await ctx.close();

  // ---------- Narrow widths: stacked, sticky strip, no sideways scroll ----------
  for (const width of [1000, 768, 390, 320]) {
    ({ ctx, page, lab } = await open(width));
    assert.equal(await lab.evaluate(e => e.classList.contains('guided')), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await lab.locator('.guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    assert.equal(await lab.evaluate(e => e.querySelector('#phone-3d').getBoundingClientRect().bottom <= e.querySelector('#tower-group').getBoundingClientRect().top + 1), true);
    await lab.locator('[data-chip="A ring"]').click();
    await clickMap(page, lab, [-17, -14]);
    assert.match(await lab.locator('.g-text').innerText(), /^You said A ring ✓/);
    assert.equal(await lab.evaluate(e => [...e.querySelectorAll('#phone-readout .row, #stop-line')].every(r => r.scrollWidth <= r.clientWidth + 2)), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({ path: path.join(output, `phone-${width}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: phone guide by mouse and keyboard, fixed side column, spec numbers, layouts and counts, Run/Stop/limit/refused, 3D camera, no-WebGL fallback, Esc, replay, memory, narrow layout.');
})().catch(error => { console.error(error); process.exit(1); });
