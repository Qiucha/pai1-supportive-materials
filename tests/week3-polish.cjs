/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 3 polish text (PR 3, ticket #50): the fixed terms, the blurred grid question,
 * the section after the labs, the three text-only checks, and the page's generated numbers.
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
  await page.goto(url('lessons/week3.html'));
  await page.waitForTimeout(300);

  // Both labs still start (the old check wiring ran before them).
  assert.equal(await page.locator('#terrain .guide-strip .g-text').count(), 1);
  assert.equal(await page.locator('#phone .guide-strip .g-text').count(), 1);

  // The grid question starts blurred and reveals by keyboard.
  const answer = page.locator('#grid-why');
  assert.equal(await answer.evaluate(e => e.inert && e.classList.contains('is-hidden') && e.getAttribute('aria-hidden') === 'true'), true);
  assert.match(await page.locator('.think-q').innerText(), /Why climb step by step instead of checking every spot\?/);
  // Every think-first question is bold (#131).
  const thinkWeights = await page.locator('.think-q').evaluateAll(els => els.map(e => getComputedStyle(e).fontWeight));
  assert.ok(thinkWeights.length > 0, 'Week 3 has a think-first question');
  assert.deepEqual(thinkWeights, thinkWeights.map(() => '600'), 'every think-first question is bold');
  await page.locator('.think-reveal').focus();
  await page.keyboard.press('Enter');
  assert.equal(await answer.evaluate(e => !e.inert && !e.classList.contains('is-hidden') && !e.hasAttribute('aria-hidden')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'grid-why');
  assert.match(await answer.innerText(), /81 × 81 is 6,561 spots/);

  // The section after the labs sits between the phone lab and the math, and names gradient ascent once.
  const order = await page.evaluate(() => {
    const els = ['#phone', '.after-labs', '.math'].map(s => document.querySelector(s));
    return els[0].compareDocumentPosition(els[1]) & 4 && els[1].compareDocumentPosition(els[2]) & 4;
  });
  assert.ok(order, 'after-labs section follows the phone lab and precedes the math');
  assert.match(await page.locator('#flat-title').innerText(), /^What a flat arrow does and doesn't tell us$/);
  assert.equal((await page.locator('main').innerText()).match(/gradient ascent/gi).length, 1);

  // Three text-only checks in the Week 1/2 format.
  const checks = page.locator('.check .check-item');
  assert.equal(await checks.count(), 3);
  for (let i = 0; i < 3; i++) {
    const item = checks.nth(i);
    assert.match(await item.locator('h3').innerText(), new RegExp('^' + (i + 1) + '\\. '));
    assert.equal(await item.locator('details').count(), 1);
    assert.equal(await item.locator('canvas, select').count(), 0);
  }

  // Generated numbers are filled in.
  assert.match(await page.locator('#numeric-update').textContent(), /next guess is \(/);
  assert.match(await page.locator('#noise-results').textContent(), /Guess 1 at \(.*Guess 2 at \(/);
  assert.match(await page.locator('#axis-values').textContent(), /per unit east \(gx\).*per unit north \(gy\)/);

  // Open every disclosure, then check the old terms are gone from everything a reader sees or hears.
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  // The foundations list names the standard terms on purpose, as search aids, so it is left out.
  await page.evaluate(() => document.querySelector('.foundations').remove());
  const text = await page.evaluate(() => document.querySelector('main').innerText + ' ' +
    [...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' '));
  assert.doesNotMatch(text, /score|magnitude|candidate|estimate|synthetic|posterior|certify|interior point|partial derivative|conditionally|\bFit \d|count likelihood/i);
  // "Saddle" appears only in Going deeper.
  const outside = await page.evaluate(() => {
    const clone = document.querySelector('main').cloneNode(true);
    clone.querySelector('.deeper').remove();
    return clone.textContent;
  });
  assert.doesNotMatch(outside, /saddle/i);

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: Week 3 polish: fixed terms, blurred grid question, flat-arrow section, three text checks, generated numbers.');
})().catch(error => { console.error(error); process.exit(1); });
