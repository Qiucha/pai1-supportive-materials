/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 1 polish text (PR 3) and the landing-page wide-screen note.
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

  await page.goto(url('lessons/week1.html'));
  const answer = page.locator('#sample-why');
  assert.equal(await answer.getAttribute('aria-hidden'), 'true', 'the sampling answer starts hidden');
  assert.equal(await answer.evaluate(e => e.inert && e.classList.contains('is-hidden')), true);
  assert.match(await page.locator('.think-q').innerText(), /Would you ever design a language model to choose a less likely token\?/);
  // Every think-first question is bold (#131).
  const thinkWeights = await page.locator('.think-q').evaluateAll(els => els.map(e => getComputedStyle(e).fontWeight));
  assert.ok(thinkWeights.length > 0, 'Week 1 has a think-first question');
  assert.deepEqual(thinkWeights, thinkWeights.map(() => '600'), 'every think-first question is bold');
  await page.locator('.think-reveal').focus();
  await page.keyboard.press('Enter');
  assert.equal(await answer.getAttribute('aria-hidden'), null, 'Reveal shows the answer');
  assert.equal(await answer.evaluate(e => !e.inert && !e.classList.contains('is-hidden')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'sample-why');
  assert.equal(await page.locator('.think-reveal').isHidden(), true);
  assert.match(await answer.innerText(), /^Yes\. Real chat assistants usually sample!/);
  assert.match(await page.locator('.why-sample h2').innerText(), /^Why would we want a model to choose less likely tokens\?$/);
  assert.equal(await page.locator('.why-sample li').count(), 4);
  assert.equal(await page.locator('.interactive-stack + .why-sample + .math').count(), 1, 'the section sits between the lantern lab and the math');
  const shown = await page.evaluate(() => ['.interactive-stack', '.why-sample', '.math', '.unlock'].map(s => document.querySelector(s).getBoundingClientRect().top));
  assert.ok(shown[0] < shown[1] && shown[1] < shown[2] && shown[2] < shown[3], 'the section shows between the lantern lab and the math, above the footer');
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  assert.equal(await page.locator('.katex-error').count(), 0, 'every formula renders');
  const firstScreen = await page.locator('.context, .hook, .model').allInnerTexts();
  for (const term of ['updated prefix', 'distribution', 'next-token']) assert.doesNotMatch(firstScreen.join(' '), new RegExp(term, 'i'));
  assert.match(await page.locator('.hook').innerText(), /A token is one unit of text/);
  assert.equal((await page.locator('main').innerText()).match(/greedy decoding/g).length, 1);
  assert.match(await page.locator('.math').innerText(), /Sharing no faces is not independence/);
  assert.match(await page.locator('.check').innerText(), /Does the probability of rolling a 1 or 2 change\?/);
  assert.doesNotMatch(await page.locator('.check-item').nth(2).locator('p').first().innerText(), /independent/);
  assert.doesNotMatch(await page.locator('.math').innerText(), /requires|sample space/);
  assert.doesNotMatch(await page.locator('.deeper').innerText(), /sampled continuation/i);

  for (const width of [1366, 320]) {
    await page.setViewportSize({ width, height: 650 });
    await page.goto(url('index.html'));
    const note = page.locator('.hub-intro p.muted');
    assert.equal(await note.innerText(), 'The labs work best on a laptop or desktop screen. On a phone or other narrow screen, each lab stacks into one column that you scroll. If you need larger text, use a laptop, desktop or tablet and zoom in with your browser. On a phone, large text can push parts of a lab past the edge of the screen.');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `no sideways scroll at ${width}px`);
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: Week 1 polish text, formulas render, and the landing-page wide-screen note.');
})().catch(error => { console.error(error); process.exit(1); });
