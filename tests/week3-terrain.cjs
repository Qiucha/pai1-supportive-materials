/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * BASELINE_DIR compares full-page screenshots of unchanged Weeks 1, 2, 4, 5 and 6.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.ARTIFACT_DIR || '/tmp/pai1-terrain-verification';
fs.mkdirSync(output, { recursive: true });
const url = (dir, week) => pathToFileURL(path.join(dir, `lessons/week${week}.html`)).href;
const noWebGL = () => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : get.call(this, type, ...rest); };
};

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'], ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];

  async function open(width, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 650 }, reducedMotion: 'reduce' });
    if (opts.noWebGL) await ctx.addInitScript(noWebGL);
    const page = await ctx.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(root, 3));
    await page.waitForTimeout(200);
    const lab = page.locator('#terrain');
    await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(450);
    return { ctx, page, lab };
  }
  const state = page => page.evaluate(() => Week3.terrainState());
  // The Show whole terrain on 2D map button keeps its label on one line.
  const showOneLine = lab => lab.locator('#show-whole').evaluate(b => {
    const r = document.createRange(); r.selectNodeContents(b);
    return b.textContent === 'Show whole terrain on 2D map' && new Set([...r.getClientRects()].map(x => Math.round(x.top))).size === 1;
  });
  // One click on the map a given distance along the arrow, at real canvas pixels.
  async function clickAlong(page, lab, units = 3) {
    const p = await page.evaluate(u => {
      const s = Week3.terrainState(), g = Week3.terrain(...s.point).grad, n = Math.hypot(...g);
      return [s.point[0] + (u * g[0]) / n, s.point[1] + (u * g[1]) / n];
    }, units);
    const box = await lab.locator('#map-canvas').boundingBox();
    await page.mouse.click(box.x + ((p[0] + 40) / 80) * box.width, box.y + ((40 - p[1]) / 80) * box.height);
  }
  // The same move typed into the x, y boxes and submitted with Enter.
  async function typeAlong(page, lab, units = 3) {
    const p = await page.evaluate(u => {
      const s = Week3.terrainState(), g = Week3.terrain(...s.point).grad, n = Math.hypot(...g);
      return [s.point[0] + (u * g[0]) / n, s.point[1] + (u * g[1]) / n].map(v => v.toFixed(2));
    }, units);
    await lab.locator('#move-x').fill(p[0]);
    await lab.locator('#move-y').fill(p[1]);
    await lab.locator('#move-y').press('Enter');
  }
  const readout = async lab => (await lab.locator('#readout').innerText()).replace(/\s*\n\s*/g, ' | ');
  const height = async lab => Number((await lab.locator('#row-position').innerText()).match(/Height (\S+)/)[1].replace('−', '-'));

  async function fit(page, lab) {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const problems = await lab.evaluate(l => {
      const bad = [], bounds = l.getBoundingClientRect();
      if (bounds.height > innerHeight || bounds.top < -1 || bounds.bottom > innerHeight + 1) bad.push('lab outside viewport');
      for (const selector of ['.stage', '.side', '#terrain-3d', '#start-buttons', '#camera-presets', '#terrain-map', '#move-form', '#readout', '#readout .row', '#show-terrain', '.guide-strip', '.g-text', '.g-btns', '.g-chips:not([hidden])']) {
        for (const el of l.querySelectorAll(selector)) {
          if (!el.getClientRects().length) continue;
          const r = el.getBoundingClientRect();
          if (r.left < bounds.left || r.right > bounds.right || r.bottom > bounds.bottom || el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) bad.push(selector);
        }
      }
      const map = l.querySelector('#map-canvas').getBoundingClientRect();
      if (Math.round(map.width) !== 266 || Math.round(map.height) !== 266) bad.push('map not 266px');
      return bad;
    });
    assert.deepEqual(problems, []);
  }

  // ---------- Wide, by mouse ----------
  let { ctx, page, lab } = await open(1366);
  const text = selector => lab.locator(selector).innerText();
  const next = () => lab.locator('[data-a=next]').click();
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
  assert.equal(await page.evaluate(() => document.activeElement.id), '');
  assert.equal((await state(page)).view, '3d');
  assert.equal(await text('#row-position'), 'Press a start button or click the map.');
  assert.equal(await text('.g-text'), 'First, press Start on the west side.');
  assert.equal(await act('start-west'), true); // the button the step names, not the row
  assert.equal(await tagOn('start-west'), true);
  assert.equal(await lab.locator('[disabled], [inert]').count(), 1); // Only Back is unavailable.
  assert.equal(await page.locator('#warm-predict, #warm-reveal, #guide-open').count(), 0); // Old menu and 8-step guide are gone.
  assert.doesNotMatch(await lab.evaluate(l => l.querySelector('.stage').textContent + l.querySelector('.side').textContent), /lower|higher peak|valley/i);
  await fit(page, lab); await snapshot('terrain-step1-setup');

  // A map click before a start places a free climber; the step still asks for the west start.
  await lab.locator('#map-canvas').click({ position: { x: 40, y: 40 } });
  assert.equal((await state(page)).trails[0].tag, 'custom');
  assert.equal(await text('.g-text'), 'First, press Start on the west side.');
  await lab.locator('#start-west').click();
  assert.match(await text('.g-text'), /On the climber's map, click a spot a few units along the arrow/);
  assert.equal(await act('terrain-map'), true);
  assert.match(await readout(lab), /^Position \(−20\.00, −12\.00\) · Height 2\.86 \| Last move none yet \| Gradient \(0\.07, 0\.50\) · Steepness 0\.51$/);
  await clickAlong(page, lab);
  assert.match(await text('.g-text'), /Height rose\. The arrow points uphill/);
  assert.match(await text('#row-move'), /Last move 3\.\d\d · Height change \+/);
  await fit(page, lab); await snapshot('terrain-step1-done');

  await next();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'move-x'); // keyboard alternative to the map
  assert.match(await lab.locator('#move-x').getAttribute('aria-describedby'), /terrain-g-text/);
  const steeps = [];
  for (let k = 0; k < 8 && !(await text('.g-text')).startsWith('Steepness fell'); k++) {
    await clickAlong(page, lab);
    steeps.push(Number((await text('#row-gradient')).match(/Steepness (\S+)/)[1]));
  }
  assert.match(await text('.g-text'), /^Steepness fell below 0\.3, a cue to stop/);
  assert.ok(steeps.at(-1) < 0.3 && steeps.slice(0, -1).every(s => s >= 0.3), String(steeps));
  const westTop = await height(lab);
  assert.ok(westTop >= 10.63 && westTop <= 11.0, String(westTop));
  await fit(page, lab); await snapshot('terrain-step2-done');

  // Step 3: the east start is the setup, so its prediction appears only after it.
  await next();
  assert.equal(await lab.locator('.g-chips').isHidden(), true);
  assert.equal(await text('.g-text'), 'First, press Start on the east side.');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'start-east');
  assert.equal(await act('start-east'), true);
  assert.equal(await tagOn('start-east'), true);
  await fit(page, lab); await snapshot('terrain-step3-setup');
  await lab.locator('#start-east').click();
  assert.match(await text('.g-chips'), /Choose one:\s*Will the east start reach the same peak\?/);
  assert.equal(await text('.g-text'), 'Now climb the same way you did from the west.');
  assert.equal(await lab.locator('.g-chips').evaluate(e => e.classList.contains('act')), true);
  await fit(page, lab); await snapshot('terrain-step3');
  await lab.locator('[data-chip="Different peaks"]').click();
  assert.equal(await act('terrain-map'), true);
  assert.equal((await state(page)).trails.length, 3); // earlier trails stay
  for (let k = 0; k < 8 && !(await text('.g-text')).includes('A different peak'); k++) await clickAlong(page, lab);
  assert.match(await text('.g-text'), /You said Different peaks ✓\. A different peak: Height is about 16 here/);
  const eastTop = await height(lab);
  assert.ok(eastTop >= 15.42 && eastTop <= 16.01, String(eastTop));
  await fit(page, lab); await snapshot('terrain-step3-done');

  await next();
  assert.equal(await text('.g-text'), 'Press Show whole terrain on 2D map. Compare where your two climbs stopped.');
  assert.equal(await showOneLine(lab), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'show-whole');
  assert.equal(await tagOn('show-whole'), true);
  await fit(page, lab); await snapshot('terrain-step4');
  await lab.locator('#show-whole').click();
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.equal((await state(page)).shown, true);
  assert.match(await text('.g-notice'), /The west climb stopped on the lower peak\. A flat gradient says stop, not highest\./);
  assert.equal(await text('.g-open'), 'Is there a start where one small move decides which peak you reach?');
  assert.equal(await lab.locator('[data-a=next-lab]').innerText(), 'Next lab: Find the phone by climbing the log-likelihood mountain');
  assert.equal(await lab.locator('[data-a=next-lab]').getAttribute('href'), '#phone-title');
  await fit(page, lab); await snapshot('terrain-explore');

  // Arrow length follows steepness, capped at the west climb's largest.
  assert.deepEqual(await page.evaluate(() => [0, 0.36, 0.72, 1.13].map(s => Week3.arrowUnits(s))), [0, 4, 8, 8]);

  // The 3D view: focusable, arrow keys turn it without scrolling the page, presets work.
  const y0 = await page.evaluate(() => scrollY);
  await lab.locator('#terrain-canvas').focus();
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(() => scrollY), y0);
  for (const v of ['top', 'side', 'perspective']) await lab.locator(`[data-view=${v}]`).click();
  await page.mouse.move(400, 300); await page.mouse.down(); await page.mouse.move(460, 320); await page.mouse.up();

  // Esc only closes the topmost tip; Restart clears everything.
  await lab.locator('[popovertarget=tip-show]').click();
  assert.equal(await lab.locator('#tip-show').innerText(), 'The climber knows only the slope where they stand.');
  await page.keyboard.press('Escape');
  assert.equal(await lab.locator('#tip-show').evaluate(e => e.matches(':popover-open')), false);
  await lab.locator('#terrain-restart').click();
  assert.deepEqual(await state(page), { point: null, trails: [], shown: false, view: '3d' });

  await lab.locator('[data-a=next-lab]').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'phone-title');

  // ---------- Replay, keyboard only ----------
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await lab.locator('[data-a=replay]').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'start-west');
  assert.equal(await lab.locator('.g-tag').evaluate(e => getComputedStyle(e).animationName), 'none');
  await page.keyboard.press('Enter');
  await typeAlong(page, lab);
  assert.match(await text('.g-text'), /Height rose/);
  await next();
  for (let k = 0; k < 8 && !(await text('.g-text')).startsWith('Steepness fell'); k++) await typeAlong(page, lab);
  assert.match(await text('.g-text'), /^Steepness fell/);
  await next();
  await page.keyboard.press('Enter'); // focus is on Start on the east side
  await lab.locator('.g-chips [role=radio]').first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await lab.locator('[data-chip="Different peaks"]').getAttribute('aria-checked'), 'true');
  for (let k = 0; k < 8 && !(await text('.g-text')).includes('A different peak'); k++) await typeAlong(page, lab);
  assert.match(await text('.g-text'), /A different peak/);
  await next();
  await page.keyboard.press('Enter'); // focus is on Show whole terrain on 2D map
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'show-whole');

  // Skip guide; after a reload the guide never opens by itself again.
  await lab.locator('[data-a=replay]').click();
  await lab.locator('[data-a=skip]').click();
  await page.reload(); await page.waitForTimeout(200);
  await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(450);
  assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false);
  await ctx.close();

  // ---------- No WebGL: the isometric fallback with the same arrow rule ----------
  ({ ctx, page, lab } = await open(1366, { noWebGL: true }));
  assert.equal((await state(page)).view, 'flat');
  await lab.locator('#start-west').click();
  await clickAlong(page, lab);
  assert.match(await lab.locator('.g-text').innerText(), /Height rose/);
  await fit(page, lab);
  await page.screenshot({ path: path.join(output, 'terrain-flat.png'), animations: 'disabled' });
  await ctx.close();

  // ---------- Narrow widths: stacked, sticky strip, no sideways scroll ----------
  for (const width of [1000, 768, 390, 320]) {
    ({ ctx, page, lab } = await open(width));
    assert.equal(await lab.evaluate(e => e.classList.contains('guided')), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await lab.locator('.guide-strip').evaluate(e => getComputedStyle(e).position), 'sticky');
    assert.equal(await lab.evaluate(e => e.querySelector('#terrain-3d').getBoundingClientRect().bottom <= e.querySelector('#start-buttons').getBoundingClientRect().top + 1), true);
    await lab.locator('#start-west').click();
    const tagFits = await lab.evaluate(e => {
      const a = e.getBoundingClientRect(), t = e.querySelector('.g-tag'), b = t.getBoundingClientRect();
      return !t.hidden && b.left >= a.left && b.right <= a.right;
    });
    assert.equal(tagFits, true);
    assert.equal(await showOneLine(lab), true, `${width}px: Show whole terrain on 2D map on one line`);
    await clickAlong(page, lab);
    assert.match(await lab.locator('.g-text').innerText(), /Height rose/);
    assert.equal(await lab.evaluate(e => [...e.querySelectorAll('#readout .row')].every(r => r.scrollWidth <= r.clientWidth + 2)), true);
    await page.screenshot({ path: path.join(output, `terrain-${width}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }

  if (process.env.BASELINE_DIR) {
    for (const week of [1, 2, 4, 5, 6]) {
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
  console.log('PASS: terrain guide by mouse and keyboard, fixed readout, arrow rule, 3D camera, no-WebGL fallback, Esc, replay, memory, narrow layout.');
})().catch(error => { console.error(error); process.exit(1); });
