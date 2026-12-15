/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks that each Week 2 guide step puts its "▼ here" tag and ring on the control it names (#94),
 * at 1366×650 and at 390px wide.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const errors = [];
  for (const [width, height] of [[1366, 650], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(root, 'lessons/week2.html')).href);
    await page.waitForTimeout(200);

    for (const id of ['evens', 'fit']) {
      const lab = page.locator('#' + id);
      const text = () => lab.locator('.g-text').innerText();
      const chip = name => lab.locator(`[data-chip="${name}"]`).click();
      const next = () => lab.locator('[data-a=next]').click();
      const setRate = v => page.locator('#rate').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
      // The ring is on this control, and the tag sits just above it, starting over it.
      // Under 600px it is a small "here" badge astride the control's top-left edge instead (#117).
      // Wait two frames first: reduced motion still gives the tag a 0.01ms move.
      const tagOn = target => lab.evaluate((l, target) => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
        const t = l.querySelector('.g-tag'), r = t.getBoundingClientRect(), el = l.querySelector('#' + target), b = el.getBoundingClientRect();
        const badge = l.getBoundingClientRect().width < 600;
        done(el.classList.contains('act') && !t.hidden && t.classList.contains('badge') === badge && r.left >= b.left && r.left < b.right && (badge ? r.top < b.top && r.bottom > b.top : r.bottom <= b.top + 1));
      }))), target);
      const expectTag = async target => assert.equal(await tagOn(target), true, `${width}px ${id}: tag on #${target} for "${await text()}"`);

      await lab.evaluate(l => l.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      assert.equal(await lab.evaluate(l => l.classList.contains('guided')), true);

      if (id === 'evens') {
        await chip('Binomial');
        await expectTag('show-model');
        await page.locator('#model-on').check();
        await next();
        await chip('100% of batches');
        await expectTag('roll-one');
        await page.locator('#roll-one').click();
        await next();
        await chip('Close, not exactly');
        await expectTag('roll-hundred');
        await page.locator('#roll-hundred').click();
        await next();
        // The prediction waits until the setup is met.
        assert.equal(await text(), 'First, press Reset.');
        assert.equal(await lab.locator('.g-chips').isHidden(), true, `${width}px evens: no prediction before Reset`);
        await expectTag('reset-die');
        await page.locator('#reset-die').click();
        await expectTag(id + '-g-chips');
        await chip('Different');
        await expectTag('roll-hundred');
        await page.locator('#roll-hundred').click();
      } else {
        await chip('Outlines');
        await expectTag('rate-ctl');
        await setRate(30);
        await next();
        await chip('About 20%');
        await expectTag('rate-ctl');
        await setRate(19);
        await next();
        // The prediction waits until the setup is met.
        assert.equal(await text(), 'First, drag the slider up to 40% or more.');
        assert.equal(await lab.locator('.g-chips').isHidden(), true, `${width}px fit: no prediction before the setup`);
        await expectTag('rate-ctl');
        await setRate(50);
        await expectTag(id + '-g-chips');
        await chip('Yes');
        await expectTag('rate-ctl');
        await setRate(0);
      }
      assert.equal(await lab.evaluate(l => l.classList.contains('guided')), false, `${width}px ${id}: guide finished`);
    }
    await context.close();
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('Week 2 guide tag checks passed.');
})().catch(error => { console.error(error); process.exit(1); });
