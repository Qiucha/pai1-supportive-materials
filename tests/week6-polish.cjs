/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 6 polish fixes (PR 2, ticket #91, decisions in #89):
 * "Where we are", the hook's chips and blurred reveal, the reading, the math, the three checks,
 * Going deeper, the rain audit and the claim box, and that the dropped terms are gone outside the lab.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const url = file => pathToFileURL(path.join(root, file)).href;

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1366, height: 650 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url('lessons/week6.html'));
  await page.waitForTimeout(300);
  const text = sel => page.locator(sel).innerText();

  // The lab still starts.
  assert.equal(await page.locator('#audit .guide-strip .g-text').count(), 1);

  // "Where we are" (#89 2).
  assert.match(await text('.context'), /In Week 5 we fooled a network that was ours\. This week we judge systems other people built, from the outside: is it ready for the road\?/);

  // Hook: one noun, plain numbers, chips, then a blurred answer that introduces "baseline" (#89 10).
  const hook = await text('.hook');
  assert.doesNotMatch(hook, /57\.876|kilometers|exposure|vehicles/);
  // Every think-first question is bold (#131).
  const thinkWeights = await page.locator('.think-q').evaluateAll(els => els.map(e => getComputedStyle(e).fontWeight));
  assert.ok(thinkWeights.length > 0, 'Week 6 has a think-first question');
  assert.deepEqual(thinkWeights, thinkWeights.map(() => '600'), 'every think-first question is bold');
  const hookAns = page.locator('#hook-why');
  assert.equal(await hookAns.evaluate(e => e.inert && e.classList.contains('is-hidden') && e.getAttribute('aria-hidden') === 'true'), true);
  await page.locator('.hook [data-chip="hook"]', { hasText: "I can't tell yet" }).click();
  assert.equal(await page.locator('.hook [data-chip="hook"]', { hasText: "I can't tell yet" }).getAttribute('aria-pressed'), 'true');
  assert.match(await text('[data-note="hook"]'), /You chose: I can't tell yet\./);
  await page.locator('.hook .think-reveal').focus();
  await page.keyboard.press('Enter');
  assert.equal(await hookAns.evaluate(e => !e.inert && !e.classList.contains('is-hidden') && !e.hasAttribute('aria-hidden')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'hook-why');
  assert.equal(await text('[data-note="hook"]'), "You chose: I can't tell yet.");
  assert.match(await hookAns.innerText(), /baseline.*about 58/s);
  await page.locator('.hook [data-chip="hook"]', { hasText: 'Yes' }).click();
  assert.equal(await text('[data-note="hook"]'), 'You chose: Yes.');

  // Reading: the central question, four tests, four systems, the card's rows, distribution shift, #22's line last (#89 2, 7).
  const reading = await text('section.model');
  assert.match(reading, /robust/);
  assert.equal(await page.locator('section.model ol li').count(), 4);
  assert.match(reading, /Waymo's fleet, a research pedestrian detector called YOLOX, a research stop-sign classifier, and a made-up detector/);
  assert.match(reading, /what counts as a failure, out of what .*compared with what/);
  assert.match(reading, /unlike the ones it was tested on/);
  assert.match(reading, /Each tab audits one\.$/);

  // Math: "Count models" comes first, r is gone, p-hat and standard error get words (#89 12).
  const summaries = await page.locator('section.math summary').allInnerTexts();
  assert.deepEqual(summaries, ['Count models', 'Crash counts', 'Miss rates and uncertainty', 'Calibration']);
  await page.locator('section.math details').evaluateAll(ds => ds.forEach(d => { d.open = true; }));
  const math = await text('section.math');
  assert.doesNotMatch(math, /0\.21333|different quantities/);
  assert.match(math, /p-hat/);
  assert.match(math, /how much a measured rate wobbles from sample to sample/);
  assert.match(math, /group nearby ones/);
  assert.match(math, /missed or not on their own.*separate samples/s);

  // Checks: chips, then reveals with the decided answers (#89 6, 8, 11).
  assert.equal(await page.locator('.check input[type=radio]').count(), 0);
  for (const [name, chip] of [['c1', 'Almost all'], ['c2', 'Maybe'], ['c3', 'Underconfident']]) {
    const b = page.locator(`.check [data-chip="${name}"]`, { hasText: chip });
    await b.click();
    assert.equal(await b.getAttribute('aria-pressed'), 'true');
    assert.equal(await text(`[data-note="${name}"]`), `You chose: ${chip}. Open the reveal to compare.`);
  }
  for (const id of ['#check-one', '#check-two', '#check-three']) {
    await page.locator(id + ' > summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(id).evaluate(d => d.open), true);
  }
  await page.waitForFunction(() => [...document.querySelectorAll('.check .chip-note')].every(n => !n.textContent.includes('Open the reveal'))); // the details toggle event is async
  for (const [name, chip] of [['c1', 'Almost all'], ['c2', 'Maybe'], ['c3', 'Underconfident']]) {
    assert.equal(await text(`[data-note="${name}"]`), `You chose: ${chip}.`);
  }
  await page.locator('.check [data-chip="c1"]', { hasText: 'About half' }).click();
  assert.equal(await text('[data-note="c1"]'), 'You chose: About half.');
  assert.match(await text('#check-one'), /Almost all.*2\.37 × 10.*95%.*3 or fewer.*baseline test/s);
  assert.match(await text('#check-two'), /Maybe.*14 points.*7\.5 points.*1\.9 standard errors.*"every group" test/s);
  assert.match(await text('#check-three'), /Underconfident, by 3 points.*just above the dashed line.*calibration test/s);

  // Going deeper (#89 12).
  await page.locator('section.deeper details').evaluateAll(ds => ds.forEach(d => { d.open = true; }));
  const deeper = await text('section.deeper');
  assert.match(deeper, /2\.49353\s*×\s*10.*2\.49354\s*×\s*10/s);
  assert.match(deeper, /Week 3 used logs for the same reason/);
  assert.doesNotMatch(deeper, /p-value|log-sum-exp|underflow|floating-point|Interactive/);
  assert.match(deeper, /fair baseline/);

  // What this unlocks: recap, distribution shift, one uncertainty method, threshold messages, claim box (#89 6, 7, 13).
  assert.equal(await page.locator('footer.unlock .eyebrow').textContent(), 'What this unlocks');
  assert.match(await text('footer.unlock'), /We started with one roll of a die and ended auditing a self-driving car/);
  assert.match(await text('footer.unlock'), /That change in the data is called distribution shift/);
  await page.locator('#rain-threshold').selectOption('5');
  await page.locator('#rain-reveal').click();
  const rain = await text('#rain-answer');
  assert.match(rain, /3\.2 points.*1\.6 standard errors.*p-value.*0\.12/s);
  assert.doesNotMatch(rain, /pool|null|two-proportion|z ?≈/);
  assert.match(await text('#rain-result'), /big enough to look closer, and too small, on 100 people each, to be sure/);
  await page.locator('#rain-threshold').selectOption('8');
  assert.match(await text('#rain-result'), /wouldn't look closer yet/);
  await page.locator('#rain-threshold').selectOption('2');
  assert.match(await text('#rain-result'), /threshold is 2 points.*big enough to look closer/s);
  await page.locator('#rain-threshold').selectOption('');
  assert.equal(await text('#rain-result'), 'Choose a threshold to compare it with the gap.');
  assert.match(rain, /at least this big, in either direction.*missed together/s);
  assert.match(await page.locator('#own-claim').getAttribute('placeholder'), /Failure: …\nOut of: …\nCompared with: …\nI'd look closer if: …/);
  const example = page.locator('#claim-example');
  assert.equal(await example.evaluate(e => e.inert && e.classList.contains('is-hidden')), true);
  await page.locator('[aria-controls="claim-example"]').click();
  assert.equal(await example.evaluate(e => !e.inert && !e.classList.contains('is-hidden')), true);
  assert.match(await example.innerText(), /Failure.*Out of.*Compared with.*I'd look closer if.*5 or more points/s);
  assert.match(await text('footer.unlock'), /Any one card can show a model isn't ready\. Being ready takes all four\./);

  // Dropped and renamed terms are gone from the text outside the lab (#89 4, 5).
  const outside = await page.evaluate(() => [...document.querySelectorAll('.context, .hook, section.model, section.math, section.check, section.deeper, footer.unlock')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach(m => m.remove()); return c.textContent; }).join(' '));
  for (const t of [/denominator/i, /exposure/i, /percentage points/i, /\bpp\b/, /confidence/i, /synthetic/i, /illustrative/i, /misclassif/i, /mislabel/i, /cutoff/i, /mileage-blended/i, /target label/i, /proposed detections/i, /reliability/i, /null comparison/i, /pooled/i, /two-proportion/i, /independent sampling/i, /\bInteractive\b/, /\bscore/i, /vehicles/i]) {
    assert.doesNotMatch(outside, t);
  }
  // KaTeX rendered every formula without errors.
  assert.equal(await page.locator('.katex-error').count(), 0);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: Week 6 polish: Where we are, hook chips and blurred reveal, reading, math order and words, checks 1–3, Going deeper, rain audit, claim box, dropped terms.');
})().catch(error => { console.error(error); process.exit(1); });
