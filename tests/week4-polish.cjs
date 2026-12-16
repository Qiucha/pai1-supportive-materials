/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks the Week 4 polish text (PR 2, ticket #67, fixes from #65): the fixed terms, the blurred question,
 * the section after the lab, the checks' generated text, the bias sketch, Going deeper, and Week 3's last line.
 * Also checks Going deeper's blurred test-boats question reveals and stays inside its disclosure on phones and wide screens.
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
  await page.goto(url('lessons/week4.html'));
  await page.waitForTimeout(300);

  // The lab still starts.
  assert.equal(await page.locator('#boat .guide-strip .g-text').count(), 1);

  // The h1 no longer points at "this".
  assert.doesNotMatch(await page.locator('h1').innerText(), /\bthis\b/i);

  // The push question starts blurred and reveals by keyboard.
  const answer = page.locator('#push-why');
  assert.equal(await page.locator('.model .think-first').count(), 1);
  assert.equal(await answer.evaluate(e => e.inert && e.classList.contains('is-hidden') && e.getAttribute('aria-hidden') === 'true'), true);
  assert.match(await page.locator('.model .think-q').innerText(), /Which push wins\?/);
  assert.equal(await page.locator('.model .think-q').evaluate(e => getComputedStyle(e).fontWeight), '600', 'the push question is bold');
  await page.locator('.model .think-reveal').focus();
  await page.keyboard.press('Enter');
  assert.equal(await answer.evaluate(e => !e.inert && !e.classList.contains('is-hidden') && !e.hasAttribute('aria-hidden')), true);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'push-why');
  assert.match(await answer.innerText(), /p\s*=\s*0\.463/);

  // The after-lab section follows the lab and precedes the bridge and the math.
  const order = await page.evaluate(() => {
    const els = ['#boat', '.after-lab', '.bridge', '.math'].map(s => document.querySelector(s));
    return els.every((e, i) => i === 0 || els[i - 1].compareDocumentPosition(e) & 4);
  });
  assert.ok(order, 'after-lab section sits between the lab and the bridge, above the math');
  const after = await page.locator('.after-lab').innerText();
  assert.match(after, /best is 9 of 12/);
  assert.match(after, /adds 0\.12 .* only 0\.04/);

  // The bias paragraph and sketch sit below the checks, as a static inline SVG.
  assert.equal(await page.locator('img[src*="mental-image-for-bias"]').count(), 0);
  assert.equal(await page.locator('.check .bias-more svg.bias-sketch').count(), 1);
  assert.equal(await page.locator('.math .bias, .math svg').count(), 0);

  // Check 2 names the boats that change, and that one change is a mistake.
  assert.match(await page.locator('#flip-list').textContent(),
    /^Boat 2 \(Sailboat with a cabin\) and Boat 7 are known sailboats, so they become right\. Boat 12 is not a sailboat, so it becomes wrong\. Matches go from 7 to 8 of 12\.$/);
  // Real minus signs in the checks.
  assert.doesNotMatch(await page.locator('.check').evaluate(e => e.textContent), /(^|[\s(])-\d/);

  // Going deeper: α not η, MLE named once by its long name.
  const deeper = await page.locator('.deeper').evaluate(e => e.textContent);
  assert.match(deeper, /\\alpha|α/);
  assert.doesNotMatch(deeper, /\\eta|η/);
  assert.equal(deeper.match(/maximum likelihood estimation/gi).length, 1);
  assert.match(deeper, /the loss/);
  assert.match(deeper, /learning rate/);

  // Open every disclosure, then check the old terms are gone from everything a reader sees or hears.
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  // The foundations list names the standard terms on purpose, as search aids, so it is left out.
  await page.evaluate(() => document.querySelector('.foundations').remove());
  const text = await page.evaluate(() => document.querySelector('main').innerText + ' ' +
    [...document.querySelectorAll('main [aria-label]')].map(e => e.getAttribute('aria-label')).join(' '));
  assert.doesNotMatch(text, /parameters|class probability|linear score|log-odds|score offset|scoring|clues?\b|input features?|\binputs?\b|\bthe Interactive|threshold|decision rule|cabin sailboat|sensitivity|recall|specificity|precision|training set|test set|held-out|\bsplit|generaliz|validation|weight decay|non-positive|geometric mean|strictly|finite/i);
  assert.equal(text.match(/decision boundary/g).length, 2, 'named once above the lab and once in the checks');

  // Going deeper's test-boats question: blurred until asked, then two paragraphs that stay inside the disclosure.
  for (const width of [390, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    p.on('pageerror', error => errors.push(error.message));
    await p.goto(url('lessons/week4.html'));
    const outer = p.locator('.deeper > details.disclosure');
    const answer = outer.locator('#test-why');
    assert.equal(await answer.count(), 1, `${width}px: one test-boats answer inside Going deeper`);
    await outer.locator(':scope > summary').click();
    assert.equal(await answer.evaluate(e => e.inert && e.classList.contains('is-hidden') && e.getAttribute('aria-hidden') === 'true'), true,
      `${width}px: the answer starts blurred`);
    assert.equal(await outer.locator('.think-q').evaluate(e => getComputedStyle(e).fontWeight), '600', `${width}px: the question is bold`);
    const button = outer.locator('.think-reveal[aria-controls="test-why"]');
    // Keyboard on the wide screen, a tap on the phone.
    if (width === 1440) { await button.focus(); await p.keyboard.press('Enter'); } else await button.click();
    assert.equal(await answer.evaluate(e => !e.inert && !e.classList.contains('is-hidden') && !e.hasAttribute('aria-hidden')), true,
      `${width}px: the answer is revealed`);
    assert.equal(await button.isVisible(), false, `${width}px: the button hides`);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'test-why');
    const paras = answer.locator(':scope > p');
    assert.equal(await paras.count(), 2);
    assert.match(await paras.nth(0).innerText(), /training boats/);
    assert.match(await paras.nth(1).innerText(), /overfitting/);
    const spill = await answer.evaluate(d => {
      const box = d.closest('.disclosure-body').getBoundingClientRect();
      return [d, ...d.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > box.right + 0.5)
        .map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''));
    });
    assert.deepEqual(spill, [], `${width}px: the answer spills past its disclosure`);
    await p.close();
  }

  // Week 3's last paragraph matches what Week 4 does.
  await page.goto(url('lessons/week3.html'));
  const unlock = await page.locator('footer.unlock').innerText();
  assert.match(unlock, /Week 4 climbs the same kind of number over a neuron's weights and bias, and shows the name software uses for it: the loss\./);
  assert.doesNotMatch(unlock, /walks downhill|learning rate/);

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS: Week 4 polish: fixed terms, blurred push question, after-lab section, check 2 text, bias sketch, Going deeper, Week 3 link.');
})().catch(error => { console.error(error); process.exit(1); });
