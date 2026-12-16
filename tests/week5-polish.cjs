/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 5 polish fixes (PR 2, ticket #80, decisions in #78):
 * fixed terms, blurred hook reveal, reading bridge, math, Check 1 (chips, Score number line + h3 slider),
 * Check 2 (chips, Score-vs-pixels chart), Going deeper, and What this unlocks.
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
  await page.goto(url('lessons/week5.html'));
  await page.waitForTimeout(300);

  // The lab still starts.
  assert.equal(await page.locator('#attack .guide-strip .g-text').count(), 1);

  // Hook: blurred reveal starts hidden and reveals by keyboard; no old hook radios.
  assert.equal(await page.locator('.hook input[type=radio]').count(), 0);
  const hookAns = page.locator('#hook-why');
  assert.equal(await page.locator('.hook .think-first').count(), 1);
  // Every think-first question is bold (#131).
  const thinkWeights = await page.locator('.think-q').evaluateAll(els => els.map(e => getComputedStyle(e).fontWeight));
  assert.ok(thinkWeights.length > 0, 'Week 5 has a think-first question');
  assert.deepEqual(thinkWeights, thinkWeights.map(() => '600'), 'every think-first question is bold');
  assert.equal(await hookAns.evaluate(e => e.inert && e.classList.contains('is-hidden') && e.getAttribute('aria-hidden') === 'true'), true);
  await page.locator('.think-reveal').focus();
  await page.keyboard.press('Enter');
  assert.equal(await hookAns.evaluate(e => !e.inert && !e.classList.contains('is-hidden') && !e.hasAttribute('aria-hidden')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'hook-why');
  assert.match(await hookAns.innerText(), /adding 6 pixels is enough, under 1% of the image/);

  // Reading: corrected Week 4 bridge + training bridge sentence, picks up Week 4's "bend".
  const reading = await page.locator('section.model').innerText();
  assert.match(reading, /In Week 4 a person rated each boat's two features, mast and cabin, from 0 to 1, and we set the weights and bias by hand\./);
  assert.match(reading, /We didn't set these weights by hand\. A computer found them with Week 4's climb, using thousands of labeled digits\./);
  assert.match(reading, /That's the bend Week 4 promised\./);

  // Check 1: intro, Choose one chips, Score number line + live h3 slider.
  assert.equal(await page.locator('.check input[type=radio]').count(), 0);
  assert.match(await page.locator('#checks-intro').innerText(), /sample 2.*Score 6\.61.*p = 0\.999/);
  assert.match(await page.locator('#check1-q').innerText(), /h3's activation rises from 0\.16 to 0\.50/);
  await page.locator('.check [data-chip="c1"]').first().click();
  assert.equal(await page.locator('.check [data-chip="c1"]').first().getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('.check [data-note="c1"]').innerText(), /You chose: Still a 3\./);
  await page.locator('#check-one > summary').click();
  assert.equal(await page.locator('#check1-line svg').count(), 1);
  assert.match(await page.locator('#check1-live').innerText(), /h3 0\.50 → Score 5\.15, p = 0\.994: still a 3/);
  const cxBefore = await page.locator('#check1-dot').getAttribute('cx');
  await page.locator('#check1-h3').evaluate(el => { el.value = '1'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  const cxAfter = await page.locator('#check1-dot').getAttribute('cx');
  assert.notEqual(cxBefore, cxAfter);
  assert.match(await page.locator('#check1-live').innerText(), /h3 1\.00 → Score 2\.99, p = 0\.952: still a 3/);
  assert.match(await page.locator('#check1-a').innerText(), /−4\.33.*6\.61 to 5\.15.*cut-off.*fooled.*2\.99/);

  // Check 2: Choose one chips + side-by-side Score and Probability charts.
  assert.match(await page.locator('#check2-q').innerText(), /no passes to make its list.*Passes to make the list/);
  await page.locator('.check [data-chip="c2"]').nth(1).click();
  assert.equal(await page.locator('.check [data-chip="c2"]').nth(1).getAttribute('aria-pressed'), 'true');
  await page.locator('#check-two > summary').click();
  assert.equal(await page.locator('#check2-chart svg').count(), 2);
  assert.equal(await page.locator('#check2-chart svg polyline').count(), 6);
  assert.match(await page.locator('#check2-chart').innerText(), /Try every pixel: 6/);
  assert.match(await page.locator('#check2-chart').innerText(), /Wake a neuron: 24/);
  assert.match(await page.locator('#check2-chart').innerText(), /Gradient: 10/);
  assert.match(await page.locator('#check2-chart svg').nth(0).textContent(), /Score z.*0 cut-off/);
  assert.match(await page.locator('#check2-chart svg').nth(1).textContent(), /Probability p.*0\.5 cut-off/);
  assert.match(await page.locator('#check2-a').innerText(), /24–35 pixels.*fooled.*2\.63.*19 pixels/);

  // Real minus signs in the checks.
  assert.doesNotMatch(await page.locator('.check').evaluate(e => e.textContent), /(^|[\s(])-\d/);

  // Open every disclosure, then check Going deeper, Math, and dropped terms across main.
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  assert.equal(await page.locator('section.deeper > details > summary').innerText(), 'Training and attacking');
  const deeper = await page.locator('section.deeper').innerText();
  assert.match(deeper, /backward pass/);
  assert.match(deeper, /vanishing gradients/);
  assert.doesNotMatch(await page.locator('#combination').innerText(), /^C\(/);
  assert.match(await page.locator('#combination').innerText(), /^about \d\.\d\d × 10\d+$/);

  // The foundations list names the standard terms on purpose, as search aids, so it is left out.
  await page.evaluate(() => document.querySelector('.foundations').remove());
  const text = await page.evaluate(() => document.querySelector('main').innerText + ' ' +
    [...document.querySelectorAll('main [aria-label]')].map(e => e.getAttribute('aria-label')).join(' '));
  assert.doesNotMatch(text, /multilayer perceptron|\bmodel\b|parameters|optimize|output sum|verification pass|derivative|linear approximation|local approximation|calibrated|magnitude|\bcutoff\b|chasing a neuron|neuron strategy|loudest|disagreeing|overfitting|95\.69|95\.7/i);
  assert.doesNotMatch(text, /adversarial example/i, 'adversarial example is named only in the lab step 4 notice');

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: Week 5 polish: fixed terms, blurred hook reveal, reading bridge, math, Check 1 slider & number line, Check 2 chart, Going deeper, What this unlocks.');
})().catch(error => { console.error(error); process.exit(1); });
