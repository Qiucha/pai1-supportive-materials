/* Research script for https://github.com/Qiucha/pai1-supportive-materials/issues/116 (not a test).
 * Walks every guide step in Weeks 1–6 with each setup met, the same way the lab tests in tests/ do,
 * and records where placeTag() (shared/guide.js) put the "▼ here" tag each time the active target changed.
 *
 * Run: PLAYWRIGHT_MODULE=… CHROMIUM_EXECUTABLE=… node research/phone-fixes-audit/tag-audit.cjs [widths…]
 * Writes tag-audit.json and screenshots/ next to this file. Default widths: 390 360 320, height 844.
 */
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../..');
const out = __dirname;
const shots = path.join(out, 'screenshots');
fs.mkdirSync(shots, { recursive: true });
const widths = process.argv.slice(2).map(Number).filter(Boolean);
if (!widths.length) widths.push(390, 360, 320);
const url = n => pathToFileURL(path.join(root, `lessons/week${n}.html`)).href;

// In-page: measure the tag against its target, the position placeTag wanted, and the controls it overlaps.
function measure(labId) {
  const lab = document.getElementById(labId);
  const tag = lab.querySelector('.g-tag');
  const el = lab.querySelector('.act');
  if (!tag || tag.hidden || !el) return null;
  const L = lab.getBoundingClientRect(), A = el.getBoundingClientRect(), T = tag.getBoundingClientRect();
  const r1 = v => Math.round(v * 10) / 10;
  // placeTag: left = max(6, min(A.left - L.left + 10, L.width - T.width - 6)); top = max(4, A.top - L.top - T.height - 6)
  // style.left/top count from the lab's padding edge, so the drawn tag sits one border width further in.
  const wantLeft = lab.clientLeft + A.left - L.left + 10, wantTop = lab.clientTop + A.top - L.top - T.height - 6;
  const name = c => c.id || c.getAttribute('data-chip') || c.getAttribute('aria-label') || (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) || c.tagName.toLowerCase();
  const sel = 'button, input:not([type=hidden]), select, label, [role=radio], [role=tab], a[href], [tabindex="0"]';
  let hits = [...lab.querySelectorAll(sel)].filter(c => c !== tag && !el.contains(c) && !c.contains(el) && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden')
    .map(c => {
      const r = c.getBoundingClientRect();
      const ox = Math.min(r.right, T.right) - Math.max(r.left, T.left), oy = Math.min(r.bottom, T.bottom) - Math.max(r.top, T.top);
      return { c, area: ox > 0 && oy > 0 ? ox * oy : 0, frac: ox > 0 && oy > 0 ? (ox * oy) / Math.max(1, r.width * r.height) : 0 };
    }).filter(h => h.area >= 20);
  // Keep the outermost control (a label around its radio counts once).
  hits = hits.filter(h => !hits.some(o => o !== h && o.c.contains(h.c)));
  const chips = lab.querySelector('.g-chips');
  const text = (lab.querySelector('.g-text') || {}).textContent || '';
  return {
    step: (lab.querySelector('.g-count') || {}).textContent || '',
    phase: el === chips ? 'predict' : /^First,/.test(text) ? 'setup' : 'action',
    text: text.slice(0, 70),
    target: el.id,
    targetBox: [r1(A.left - L.left), r1(A.top - L.top), r1(A.width), r1(A.height)],
    labWidth: r1(L.width), tagWidth: r1(T.width),
    wantLeft: r1(wantLeft), left: r1(T.left - L.left), dx: r1(T.left - L.left - wantLeft),
    wantTop: r1(wantTop), top: r1(T.top - L.top), dy: r1(T.top - L.top - wantTop),
    startsOver: T.left >= A.left && T.left < A.right,
    above: T.bottom <= A.top + 1,
    covers: hits.map(h => ({ control: name(h.c), px: Math.round(h.area), pctOfControl: Math.round(h.frac * 100) })),
  };
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'], ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const results = [];
  const errors = [];

  for (const width of widths) {
    async function open(week, labId) {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      page.setDefaultTimeout(4000);
      page.on('pageerror', e => errors.push(`${width} ${labId}: ${e.message}`));
      await page.goto(url(week));
      await page.waitForTimeout(200);
      const lab = page.locator('#' + labId);
      await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      const seen = new Map();
      const rec = async () => {
        await page.waitForTimeout(150); // the tag can sit at a stale spot for a few frames after Next
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const m = await page.evaluate(measure, labId);
        if (!m) return;
        const key = `${m.step}|${m.phase}|${m.target}`;
        const first = !seen.has(key);
        seen.set(key, m);
        const bad = !m.startsOver || !m.above || m.covers.length;
        if (first && bad && width === 390) {
          // Small clip around the target and tag.
          const box = await lab.boundingBox();
          const y = Math.max(0, box.y + Math.min(m.top, m.targetBox[1]) - 40);
          const name = `tag-${width}-${labId}-${m.step.replace(/\D+/g, '') || 'x'}-${m.target}.png`;
          await page.screenshot({ path: path.join(shots, name), clip: { x: 0, y, width, height: Math.min(170, 844 - y) }, animations: 'disabled' });
          m.screenshot = 'screenshots/' + name;
        }
      };
      // Wrap an action: run it, tolerate failure, then record the tag.
      const step = async (label, fn) => {
        try { await fn(); } catch (e) { errors.push(`${width} ${labId} ${label}: ${e.message.split('\n')[0]}`); }
        await rec();
      };
      await rec();
      return { ctx, page, lab, step, rec, seen };
    }
    const finish = async (labId, o) => {
      const guided = await o.lab.evaluate(l => l.classList.contains('guided'));
      for (const m of o.seen.values()) results.push({ width, lab: labId, ...m });
      results.push({ width, lab: labId, finished: !guided });
      await o.ctx.close();
    };
    const sliderSet = (page, id, v) => page.locator('#' + id).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));

    // ---------- Week 1 Faces ----------
    {
      const o = await open(1, 'faces'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      await step('s1 chip', () => lab.locator('[data-chip="Stays 1/6"]').click());
      await step('s1 given', () => page.selectOption('#given', 'even'));
      await step('s2 next', next);
      await step('s2 chip', () => lab.locator('[data-chip="Stays 1/3"]').click());
      await step('s2 unmet', () => page.selectOption('#given', 'odd'));
      await step('s2 met', () => page.selectOption('#given', 'even'));
      await step('s2 event', () => page.selectOption('#event', 'three'));
      await step('s3 next', next);
      await step('s3 chip', () => lab.locator('[data-chip="No"]').click());
      await step('s3 event', () => page.selectOption('#event', 'odd'));
      await finish('faces', o);
    }
    // ---------- Week 1 Lantern ----------
    {
      const o = await open(1, 'lantern'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      await page.evaluate(() => { Math.random = () => 0.7; });
      await step('s1 run1', () => lab.locator('#run-one').click());
      await step('s2 next', next);
      await step('s2 rule', () => page.selectOption('#rule', 'highest'));
      await step('s2 chip', () => lab.locator('[data-chip="A mix"]').click());
      await step('s2 run20', () => lab.locator('#run-twenty').click());
      await step('s3 next', next);
      await step('s3 chip', () => lab.locator('[data-chip="Faint light"]').click());
      await step('s3 tick', () => page.locator('#chances').check());
      await step('s4 next', next);
      await step('s4 rule', () => page.selectOption('#rule', 'sample'));
      await step('s4 run20', () => lab.locator('#run-twenty').click());
      await finish('lantern', o);
    }
    // ---------- Week 2 Evens and Fit ----------
    {
      const o = await open(2, 'evens'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      const chip = n => () => lab.locator(`[data-chip="${n}"]`).click();
      await step('s1 chip', chip('Binomial'));
      await step('s1 model', () => page.locator('#model-on').check());
      await step('s2 next', next); await step('s2 chip', chip('100% of batches'));
      await step('s2 roll', () => page.locator('#roll-one').click());
      await step('s3 next', next); await step('s3 chip', chip('Close, not exactly'));
      await step('s3 roll', () => page.locator('#roll-hundred').click());
      await step('s4 next', next);
      await step('s4 reset', () => page.locator('#reset-die').click());
      await step('s4 chip', chip('Different'));
      await step('s4 roll', () => page.locator('#roll-hundred').click());
      await finish('evens', o);
    }
    {
      const o = await open(2, 'fit'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      const chip = n => () => lab.locator(`[data-chip="${n}"]`).click();
      await step('s1 chip', chip('Outlines')); await step('s1 rate', () => sliderSet(page, 'rate', 30));
      await step('s2 next', next); await step('s2 chip', chip('About 20%')); await step('s2 rate', () => sliderSet(page, 'rate', 19));
      await step('s3 next', next); await step('s3 rate', () => sliderSet(page, 'rate', 50));
      await step('s3 chip', chip('Yes')); await step('s3 rate0', () => sliderSet(page, 'rate', 0));
      await finish('fit', o);
    }
    // ---------- Week 3 Terrain ----------
    {
      const o = await open(3, 'terrain'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      const text = () => lab.locator('.g-text').innerText();
      const clickAlong = async () => {
        const p = await page.evaluate(() => { const s = Week3.terrainState(), g = Week3.terrain(...s.point).grad, n = Math.hypot(...g); return [s.point[0] + 3 * g[0] / n, s.point[1] + 3 * g[1] / n]; });
        const box = await lab.locator('#map-canvas').boundingBox();
        await page.mouse.click(box.x + ((p[0] + 40) / 80) * box.width, box.y + ((40 - p[1]) / 80) * box.height);
      };
      await step('s1 west', () => lab.locator('#start-west').click());
      await step('s1 map', clickAlong);
      await step('s2 next', next);
      for (let k = 0; k < 8 && !(await text()).startsWith('Steepness fell'); k++) await step('s2 map', clickAlong);
      await step('s3 next', next);
      await step('s3 east', () => lab.locator('#start-east').click());
      await step('s3 chip', () => lab.locator('[data-chip="Different peaks"]').click());
      for (let k = 0; k < 8 && !(await text()).includes('A different peak'); k++) await step('s3 map', clickAlong);
      await step('s4 next', next);
      await step('s4 show', () => lab.locator('#show-whole').click());
      await finish('terrain', o);
    }
    // ---------- Week 3 Phone ----------
    {
      const o = await open(3, 'phone'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      const clickMap = async p => { const box = await lab.locator('#phone-map').boundingBox(); await page.mouse.click(box.x + ((p[0] + 40) / 80) * box.width, box.y + ((40 - p[1]) / 80) * box.height); };
      const setAlpha = async a => { await lab.locator('#alpha').fill(String(a)); await lab.locator('#alpha').dispatchEvent('change'); };
      await step('s1 chip', () => lab.locator('[data-chip="A ring"]').click());
      await step('s1 map', () => clickMap([-17, -14]));
      await step('s2 next', next);
      await step('s2 b', () => lab.locator('#tower-b').click());
      await step('s2 c', () => lab.locator('#tower-c').click());
      await step('s3 next', next);
      await step('s3 start', async () => { await lab.locator('#phone-x').fill('-12'); await lab.locator('#phone-y').fill('0'); await lab.locator('#phone-y').press('Enter'); });
      await step('s3 alpha', () => setAlpha(5));
      await step('s3 chip', () => lab.locator('[data-chip="No"]').click());
      await step('s3 step', () => lab.locator('#step').click());
      await step('s4 next', next);
      await step('s4 alpha', () => setAlpha(0.5));
      await step('s4 run', () => lab.locator('#run').click());
      await page.waitForTimeout(300);
      await finish('phone', o);
    }
    // ---------- Week 4 Boat ----------
    {
      const o = await open(4, 'boat'); const { page, lab, step } = o;
      const next = () => lab.locator('[data-a=next]').click();
      await step('s1 boat', () => lab.locator('.boat-card').nth(0).click());
      await step('s1 chip', () => lab.locator('[data-chip=No]').click());
      await step('s1 w2', () => sliderSet(page, 'w2', 1.5));
      await step('s2 next', next);
      await step('s2 reset', () => lab.locator('#reset').click());
      await step('s2 chip', () => lab.locator('[data-chip="0.5"]').click());
      await step('s2 w1', () => sliderSet(page, 'w1', 3.3));
      await step('s3 next', next);
      await step('s3 chip', () => lab.locator('[data-chip=Slide]').click());
      await step('s3 bias', async () => { const b = await page.locator('#bias').inputValue(); await sliderSet(page, 'bias', Number(b) - 1); });
      await finish('boat', o);
    }
    // ---------- Week 5 Attack ----------
    {
      const o = await open(5, 'attack'); const { page, lab, step } = o;
      const next = async () => { await lab.locator('[data-a=next]').click(); await page.waitForTimeout(100); };
      const pixelsFor = (k, sign) => page.evaluate(([k, sign]) => { const w = window.CENTERPIECE.W1[k], s = window.Week5.samples[window.Week5.state().sample]; return [...Array(784).keys()].filter(j => !s[j]).sort((a, b) => sign * (w[b] - w[a])); }, [k, sign]);
      const clickPixel = async j => { const box = await page.locator('#edited-digit').boundingBox(); await page.mouse.click(box.x + ((j % 28) + 0.5) * box.width / 28, box.y + (Math.floor(j / 28) + 0.5) * box.height / 28); };
      const st = () => page.evaluate(() => window.Week5.state());
      await step('s1 chip', () => lab.locator('[data-chip=Falls]').click());
      const h3 = await pixelsFor(2, 1);
      for (let k = 0; k < 20 && (await st()).h[2] < 0.5; k++) await step('s1 px', () => clickPixel(h3[k]));
      await step('s2 next', next);
      const startH1 = (await st()).h[0];
      for (const j of (await pixelsFor(0, -1)).slice(0, 60)) { await step('s2 px', () => clickPixel(j)); if ((await st()).h[0] <= startH1 - 0.2) break; }
      await step('s3 next', next);
      await step('s3 tab', () => lab.locator('#tab-2').click());
      await step('s3 chip', () => lab.locator('[data-chip="Try every pixel"]').click());
      await step('s3 every', () => lab.locator('#run-every').click());
      await step('s3 neuron', () => lab.locator('#run-neuron').click());
      await step('s3 grad', () => lab.locator('#run-grad').click());
      await step('s4 next', next);
      await step('s4 row', () => lab.locator('#ways-body tr[data-way=every] td.pixels').click());
      await finish('attack', o);
      // Steps 1–2 setup (open Edit by hand) only shows when stage 2 is open: record it separately.
      const o2 = await open(5, 'attack');
      await o2.step('s1 open stage 2 first', () => o2.lab.locator('#tab-2').click());
      for (const m of o2.seen.values()) if (m.target === 'tab-1') results.push({ width, lab: 'attack', ...m, note: 'opened Three ways first so step 1 asks for Edit by hand' });
      await o2.ctx.close();
    }
    // ---------- Week 6 Audit ----------
    {
      const o = await open(6, 'audit'); const { page, lab, step } = o;
      const next = async () => { await lab.locator('[data-a=next]').click(); await page.waitForTimeout(100); };
      const choose = n => async () => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await lab.locator(`[data-chip="${n}"]`).click(); };
      await step('s1 tab', () => lab.locator('#tab-crash').click());
      await step('s1 chip', choose('Far smaller'));
      await step('s1 k', () => lab.locator('#cutoff-k').fill('3'));
      await step('s2 next', next);
      await step('s2 tab', () => lab.locator('#tab-misses').click());
      await step('s2 chip', choose('Children'));
      for (const v of ['city', 'day', 'night']) await step('s2 ' + v, () => lab.locator(`[name=dataset][value=${v}]`).check());
      await step('s3 next', next);
      await step('s3 tab', () => lab.locator('#tab-stop').click());
      await step('s3 chip', choose('Speed Limit 45'));
      await step('s3 on', () => lab.locator('[name=stickers][value=on]').check());
      await step('s4 next', next);
      await step('s4 tab', () => lab.locator('#tab-calibration').click());
      await step('s4 chip', choose('About 60%'));
      await step('s4 60', () => lab.locator('[name=prob][value="60"]').check());
      await finish('audit', o);
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(out, 'tag-audit.json'), JSON.stringify({ widths, results, errors }, null, 1));
  // Short console table: problem placements only.
  for (const r of results) {
    if (r.finished !== undefined) { if (!r.finished) console.log(`${r.width} ${r.lab}: guide NOT finished`); continue; }
    if (r.startsOver && r.above && !r.covers.length) continue;
    console.log(`${r.width} ${r.lab} ${r.step} ${r.phase} #${r.target} dx=${r.dx} dy=${r.dy} over=${r.startsOver} above=${r.above} covers=${r.covers.map(c => c.control + ':' + c.px).join(',')}`);
  }
  console.log('errors:', errors.length); for (const e of errors) console.log('  ' + e);
})().catch(e => { console.error(e); process.exit(1); });
