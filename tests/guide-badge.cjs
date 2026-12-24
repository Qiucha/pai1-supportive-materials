/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the guide's "here" mark on every step of every lab in Weeks 1–6 (#117, option C4).
 * Narrow labs (under 600px; checked at 390, 360 and 320px): a small "here" badge sits astride the active control's
 * top-left edge, covers little of any other control, and the lab's other controls fade while the guide waits.
 * 1366×650: the floating "▼ here" tag sits above the control as before, and nothing fades.
 * The walks follow research/phone-fixes-audit/tag-audit.cjs (branch research/phone-fixes-audit).
 */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const url = n => pathToFileURL(path.join(root, `lessons/week${n}.html`)).href;
const SIZES = [[390, 844], [360, 844], [320, 844], [1366, 650]];
const MAX_COVER = 25; // % of a neighbouring control's area; today's tag covers up to 77% at 320px

// Each width walks every lab, which takes about 30 s, so the widths run side by side, each in its own process.
const only = Number(process.argv[2]);
if (!only) {
  const run = ([width]) => new Promise(done => spawn(process.execPath, [__filename, width], { stdio: 'inherit' }).on('exit', done));
  Promise.all(SIZES.map(run)).then(codes => {
    if (codes.some(code => code !== 0)) process.exit(1);
    console.log('PASS: every guide step in Weeks 1–6 shows the "here" badge on its control under 600px (other controls fade), and the "▼ here" tag with no fade at 1366×650.');
  });
  return;
}
const sizes = SIZES.filter(([width]) => width === only);
assert.equal(sizes.length, 1, `no such width: ${process.argv[2]}`);

// In-page: the tag against its control, the share of each other control it covers, and which controls are faded.
function measure(labId) {
  const lab = document.getElementById(labId);
  const tag = lab.querySelector('.g-tag');
  const el = lab.querySelector('.act');
  const controls = 'button, input:not([type=hidden]), select, label, [role=radio], [role=tab], a[href], [tabindex="0"]';
  const faded = [...lab.querySelectorAll(controls)].filter(c => c.getClientRects().length && !c.closest('.guide-strip') &&
    [0.4, 0.4 / 0.88].some(f => Math.abs(+getComputedStyle(c).opacity - f) < 0.001)); // the badge fade, or its .piece.dim-compensated value
  // What the eye sees: the control's opacity times every ancestor's up to the lab (a .piece.dim is 0.88).
  const seen = c => { let o = 1; for (let e = c; e && e !== lab.parentElement; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const base = { step: (lab.querySelector('.g-count') || {}).textContent || '', badgeMode: lab.classList.contains('g-badge-mode'), faded: faded.length,
    // A control inside a faded control (a radio in its label) must not fade again: each fades once, to 0.4.
    doubled: faded.filter(c => faded.some(o => o !== c && o.contains(c))).map(c => c.id || c.tagName.toLowerCase()),
    // Each faded control must look exactly 0.4, also inside a mildly dimmed piece.
    notPoint4: faded.filter(c => Math.abs(seen(c) - 0.4) > 0.005).map(c => (c.id || c.tagName.toLowerCase()) + '=' + seen(c).toFixed(3)) };
  if (tag.hidden || !el) return { ...base, tag: false };
  const L = lab.getBoundingClientRect(), A = el.getBoundingClientRect(), T = tag.getBoundingClientRect();
  const name = c => c.id || c.getAttribute('data-chip') || c.getAttribute('aria-label') || (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) || c.tagName.toLowerCase();
  let hits = [...lab.querySelectorAll(controls)].filter(c => c !== tag && !el.contains(c) && !c.contains(el) && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden')
    .map(c => {
      const r = c.getBoundingClientRect();
      const ox = Math.min(r.right, T.right) - Math.max(r.left, T.left), oy = Math.min(r.bottom, T.bottom) - Math.max(r.top, T.top);
      return { c, area: ox > 0 && oy > 0 ? ox * oy : 0, pct: ox > 0 && oy > 0 ? Math.round(100 * ox * oy / Math.max(1, r.width * r.height)) : 0 };
    }).filter(h => h.area >= 20);
  hits = hits.filter(h => !hits.some(o => o !== h && o.c.contains(h.c))); // a label around its radio counts once
  const strip = lab.querySelector('.guide-strip');
  return {
    ...base, tag: true, offset: [T.left - A.left, T.top - A.top], target: el.id, text: tag.textContent, badge: tag.classList.contains('badge'),
    inLab: T.left >= L.left && T.right <= L.right,
    startsOver: T.left >= A.left && T.left < A.right,
    astride: T.top < A.top && T.bottom > A.top,
    above: T.bottom <= A.top + 1,
    covers: hits.map(h => ({ control: name(h.c), pct: h.pct })),
    actOpacity: getComputedStyle(el).opacity,
    stripFaded: [...strip.querySelectorAll('button:not(:disabled)')].filter(b => getComputedStyle(b).opacity !== '1').length,
  };
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];
  const worst = {};

  // The guide ignores scrolls until a frame and 100 ms after load, so wait the same way before scrolling to the lab.
  async function openGuide(page, week, labId) {
    await page.goto(url(week));
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 100))));
    const lab = page.locator('#' + labId);
    await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
    await page.waitForSelector(`#${labId}.guided`, { timeout: 3000 });
    return lab;
  }

  for (const [width, height] of sizes) {
    const narrow = width < 600;
    worst[width] = { pct: 0, where: 'nothing' };
    async function open(week, labId) {
      const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      page.on('pageerror', e => errors.push(`${width} ${labId}: ${e.message}`));
      const lab = await openGuide(page, week, labId);
      const seen = new Set();
      const check = async label => {
        await page.waitForTimeout(100);
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        // On a busy machine the layout can still be moving: measure until two readings 100 ms apart agree.
        let m = await page.evaluate(measure, labId);
        let same = false;
        for (let i = 0; i < 30 && !same; i++) {
          await page.waitForTimeout(100);
          const again = await page.evaluate(measure, labId);
          same = JSON.stringify(again) === JSON.stringify(m);
          m = again;
        }
        assert.ok(same, `${width}px ${labId} after ${label}: still moving after 3 s`);
        const where = `${width}px ${labId} ${m.step} after ${label}` + (m.tag ? ` (#${m.target})` : '');
        if (!m.tag) {
          // A finished step waits on Next: no control is named, so nothing fades.
          assert.equal(m.badgeMode, false, where + ': no badge mode without a target');
          assert.equal(m.faded, 0, where + ': nothing faded without a target');
          return;
        }
        seen.add(m.step + '|' + m.target);
        assert.equal(m.inLab, true, where + ': tag inside the lab');
        assert.equal(m.startsOver, true, where + ': tag starts over its control');
        assert.equal(m.stripFaded, 0, where + ': guide strip buttons keep full strength');
        assert.equal(m.actOpacity, '1', where + ': active control keeps full strength');
        if (narrow) {
          assert.equal(m.badge && m.badgeMode && m.text === 'here', true, where + ': "here" badge');
          assert.equal(m.astride, true, where + ': badge astride the control\'s top edge');
          for (const c of m.covers) {
            if (c.pct > worst[width].pct) worst[width] = { pct: c.pct, where: `${where} over ${c.control}` };
            assert.ok(c.pct <= MAX_COVER, `${where}: badge covers ${c.pct}% of ${c.control}`);
          }
          assert.ok(m.faded > 0, where + ': other controls fade');
          assert.deepEqual(m.doubled, [], where + ': controls faded twice');
          assert.deepEqual(m.notPoint4, [], where + ': faded controls must look exactly 0.4');
        } else {
          assert.equal(!m.badge && !m.badgeMode && m.text === '▼ here', true, where + ': "▼ here" tag');
          assert.equal(m.above, true, where + ': tag above its control');
          assert.equal(m.faded, 0, where + ': nothing fades on a wide lab');
        }
      };
      const step = async (label, fn) => { await fn(); await check(label); };
      await check('open');
      const finish = async () => {
        assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false, `${width} ${labId}: guide finished`);
        assert.ok(seen.size >= 3, `${width} ${labId}: walked the steps`);
        await ctx.close();
      };
      return { page, lab, step, finish, next: () => step('next', () => lab.locator('[data-a=next]').click()) };
    }
    const sliderSet = (page, id, v) => page.locator('#' + id).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));

    // ---------- Week 1 Faces ----------
    {
      const { page, lab, step, next, finish } = await open(1, 'faces');
      await step('chip', () => lab.locator('[data-chip="Stays 1/6"]').click());
      await step('given', () => page.selectOption('#given', 'even'));
      await next();
      await step('chip', () => lab.locator('[data-chip="Stays 1/3"]').click());
      await step('given odd', () => page.selectOption('#given', 'odd'));
      await step('given even', () => page.selectOption('#given', 'even'));
      await step('event', () => page.selectOption('#event', 'three'));
      await next();
      await step('chip', () => lab.locator('[data-chip="No"]').click());
      await step('event', () => page.selectOption('#event', 'odd'));
      await finish();
    }
    // ---------- Week 1 Lantern ----------
    {
      const { page, lab, step, next, finish } = await open(1, 'lantern');
      await page.evaluate(() => { Math.random = () => 0.7; });
      await step('run 1', () => lab.locator('#run-one').click());
      await next();
      await step('rule', () => page.selectOption('#rule', 'highest'));
      await step('chip', () => lab.locator('[data-chip="A mix"]').click());
      await step('run 20', () => lab.locator('#run-twenty').click());
      await next();
      await step('chip', () => lab.locator('[data-chip="Faint light"]').click());
      await step('tick', () => page.locator('#chances').check());
      await next();
      await step('rule', () => page.selectOption('#rule', 'sample'));
      await step('run 20', () => lab.locator('#run-twenty').click());
      await finish();
    }
    // ---------- Week 2 Evens and Fit ----------
    {
      const { page, lab, step, next, finish } = await open(2, 'evens');
      const chip = n => () => lab.locator(`[data-chip="${n}"]`).click();
      await step('chip', chip('Binomial'));
      await step('model', () => page.locator('#model-on').check());
      await next(); await step('chip', chip('100% of batches'));
      await step('roll', () => page.locator('#roll-one').click());
      await next(); await step('chip', chip('Close, not exactly'));
      await step('roll 100', () => page.locator('#roll-hundred').click());
      await next();
      await step('reset', () => page.locator('#reset-die').click());
      await step('chip', chip('Different'));
      await step('roll 100', () => page.locator('#roll-hundred').click());
      await finish();
    }
    {
      const { page, lab, step, next, finish } = await open(2, 'fit');
      const chip = n => () => lab.locator(`[data-chip="${n}"]`).click();
      await step('chip', chip('Outlines')); await step('rate', () => sliderSet(page, 'rate', 30));
      await next(); await step('chip', chip('About 20%')); await step('rate', () => sliderSet(page, 'rate', 19));
      await next(); await step('rate', () => sliderSet(page, 'rate', 50));
      await step('chip', chip('Yes')); await step('rate 0', () => sliderSet(page, 'rate', 0));
      await finish();
    }
    // ---------- Week 3 Terrain ----------
    {
      const { page, lab, step, next, finish } = await open(3, 'terrain');
      const text = () => lab.locator('.g-text').innerText();
      const clickAlong = async () => {
        const p = await page.evaluate(() => { const s = Week3.terrainState(), g = Week3.terrain(...s.point).grad, n = Math.hypot(...g); return [s.point[0] + 3 * g[0] / n, s.point[1] + 3 * g[1] / n]; });
        const box = await lab.locator('#map-canvas').boundingBox();
        await page.mouse.click(box.x + ((p[0] + 40) / 80) * box.width, box.y + ((40 - p[1]) / 80) * box.height);
      };
      await step('west', () => lab.locator('#start-west').click());
      await step('map', clickAlong);
      await next();
      for (let k = 0; k < 8 && !(await text()).startsWith('Steepness fell'); k++) await step('map', clickAlong);
      await next();
      await step('east', () => lab.locator('#start-east').click());
      await step('chip', () => lab.locator('[data-chip="Different peaks"]').click());
      for (let k = 0; k < 8 && !(await text()).includes('A different peak'); k++) await step('map', clickAlong);
      await next();
      await step('show', () => lab.locator('#show-whole').click());
      await finish();
    }
    // ---------- Week 3 Phone ----------
    {
      const { page, lab, step, next, finish } = await open(3, 'phone');
      const clickMap = async p => { const box = await lab.locator('#phone-map').boundingBox(); await page.mouse.click(box.x + ((p[0] + 40) / 80) * box.width, box.y + ((40 - p[1]) / 80) * box.height); };
      const setAlpha = async a => { await lab.locator('#alpha').fill(String(a)); await lab.locator('#alpha').dispatchEvent('change'); };
      await step('chip', () => lab.locator('[data-chip="A ring"]').click());
      await step('map', () => clickMap([-17, -14]));
      await next();
      await step('tower B', () => lab.locator('#tower-b').click());
      await step('tower C', () => lab.locator('#tower-c').click());
      await next();
      await step('start', async () => { await lab.locator('#phone-x').fill('-12'); await lab.locator('#phone-y').fill('0'); await lab.locator('#phone-y').press('Enter'); });
      await step('alpha 5', () => setAlpha(5));
      await step('chip', () => lab.locator('[data-chip="No"]').click());
      await step('step', () => lab.locator('#step').click());
      await next();
      await step('alpha 0.5', () => setAlpha(0.5));
      await step('run', async () => { await lab.locator('#run').click(); await page.waitForTimeout(300); });
      await finish();
    }
    // ---------- Week 4 Boat ----------
    {
      const { page, lab, step, next, finish } = await open(4, 'boat');
      await step('boat', () => lab.locator('.boat-card').nth(0).click());
      await step('chip', () => lab.locator('[data-chip=No]').click());
      await step('w2', () => sliderSet(page, 'w2', 1.5));
      await next();
      await step('reset', () => lab.locator('#reset').click());
      await step('chip', () => lab.locator('[data-chip="0.5"]').click());
      await step('w1', () => sliderSet(page, 'w1', 3.3));
      await next();
      await step('chip', () => lab.locator('[data-chip=Slide]').click());
      await step('bias', async () => { const b = await page.locator('#bias').inputValue(); await sliderSet(page, 'bias', Number(b) - 1); });
      await finish();
    }
    // ---------- Week 5 Attack ----------
    {
      const { page, lab, step, next, finish } = await open(5, 'attack');
      const pixelsFor = (k, sign) => page.evaluate(([k, sign]) => { const w = window.CENTERPIECE.W1[k], s = window.Week5.samples[window.Week5.state().sample]; return [...Array(784).keys()].filter(j => !s[j]).sort((a, b) => sign * (w[b] - w[a])); }, [k, sign]);
      const clickPixel = async j => { const box = await page.locator('#edited-digit').boundingBox(); await page.mouse.click(box.x + ((j % 28) + 0.5) * box.width / 28, box.y + (Math.floor(j / 28) + 0.5) * box.height / 28); };
      const st = () => page.evaluate(() => window.Week5.state());
      await step('chip', () => lab.locator('[data-chip=Falls]').click());
      const h3 = await pixelsFor(2, 1);
      for (let k = 0; k < 20 && (await st()).h[2] < 0.5; k++) await step('pixel', () => clickPixel(h3[k]));
      await next();
      const startH1 = (await st()).h[0];
      for (const j of (await pixelsFor(0, -1)).slice(0, 60)) { await step('pixel', () => clickPixel(j)); if ((await st()).h[0] <= startH1 - 0.2) break; }
      await next();
      await step('tab 2', () => lab.locator('#tab-2').click());
      await step('chip', () => lab.locator('[data-chip="Try every pixel"]').click());
      await step('run every', () => lab.locator('#run-every').click());
      await step('run neuron', () => lab.locator('#run-neuron').click());
      await step('run grad', () => lab.locator('#run-grad').click());
      await next();
      await step('row', () => lab.locator('#ways-body tr[data-way=every] td.pixels').click());
      await finish();
    }
    {
      // Step 1 asks for Edit by hand first when Three ways is open.
      const { lab, step } = await open(5, 'attack');
      await step('tab 2 first', () => lab.locator('#tab-2').click());
      assert.equal(await lab.locator('#tab-1').evaluate(e => e.classList.contains('act')), true, `${width} attack: setup asks for Edit by hand`);
      await lab.page().context().close();
    }
    // ---------- Week 6 Audit ----------
    {
      const { page, lab, step, next, finish } = await open(6, 'audit');
      const choose = n => async () => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await lab.locator(`[data-chip="${n}"]`).click(); };
      await step('tab', () => lab.locator('#tab-crash').click());
      await step('chip', choose('Far smaller'));
      await step('k', () => lab.locator('#cutoff-k').fill('3'));
      await next();
      await step('tab', () => lab.locator('#tab-misses').click());
      await step('chip', choose('Children'));
      for (const v of ['city', 'day', 'night']) await step(v, () => lab.locator(`[name=dataset][value=${v}]`).check());
      await next();
      await step('tab', () => lab.locator('#tab-stop').click());
      await step('chip', choose('Speed Limit 45'));
      await step('stickers', () => lab.locator('[name=stickers][value=on]').check());
      await next();
      await step('tab', () => lab.locator('#tab-calibration').click());
      await step('chip', choose('About 60%'));
      await step('60', () => lab.locator('[name=prob][value="60"]').check());
      await finish();
    }
  }

  // ---------- Forced colours: the badge stays, nothing fades ----------
  if (only === 390) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', forcedColors: 'active' });
    const page = await ctx.newPage();
    const lab = await openGuide(page, 5, 'attack');
    await lab.locator('[data-a=next]').click();
    await lab.locator('[data-a=next]').click();
    await lab.locator('#tab-2').click();
    await lab.locator('[data-chip="Try every pixel"]').click();
    const m = await page.evaluate(measure, 'attack');
    assert.equal(m.target, 'run-every');
    assert.equal(m.badge, true);
    assert.equal(m.faded, 0, 'forced colours: nothing fades');
    await ctx.close();
  }

  await browser.close();
  assert.deepEqual(errors, []);
  for (const w in worst) if (w < 600) console.log(`${w}px worst neighbour coverage: ${worst[w].pct}% (${worst[w].where})`);
})().catch(e => { console.error(e); process.exit(1); });
