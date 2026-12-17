/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Checks that sideways-scrolling boxes get a tab stop in WebKit only while they overflow (#126):
 * Tab reaches them, the arrow keys scroll them, they show a focus ring, and boxes that fit stay out of the Tab order.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const url = name => pathToFileURL(path.join(root, 'lessons', name)).href;
const boxes = '.formula, .foundations-scroll, #rate-model .row, #rates, .table-scroll';

(async () => {
  const browser = await webkit.launch({ headless: true });
  const errors = [];
  const open = async (width, name) => {
    const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(name + ': ' + error.message));
    await page.goto(url(name));
    await page.waitForTimeout(300);
    return page;
  };
  // Focus a throwaway spot just before the box, press Tab, and check the box gets focus, a ring, and scrolls with ArrowRight.
  const tabIntoAndScroll = async (page, box, label) => {
    await box.scrollIntoViewIfNeeded();
    await box.evaluate(e => { const s = document.createElement('span'); s.tabIndex = -1; s.className = 'test-before'; e.before(s); s.focus(); });
    await page.keyboard.press('Tab');
    assert.equal(await box.evaluate(e => e === document.activeElement), true, `${label}: Tab reaches the box`);
    const ring = await box.evaluate(e => { const s = getComputedStyle(e); return [s.outlineStyle, parseFloat(s.outlineWidth)]; });
    assert.notEqual(ring[0], 'none', `${label}: focus ring shows`);
    assert.ok(ring[1] > 0, `${label}: focus ring has width`);
    const before = await box.evaluate(e => e.scrollLeft);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    assert.ok(await box.evaluate(e => e.scrollLeft) > before, `${label}: ArrowRight scrolls the box`);
  };

  // Week 2 at 320px: the model's mean row is wider than its box.
  const week2 = await open(320, 'week2.html');
  const mean = week2.locator('#model-mean');
  assert.ok(await mean.evaluate(e => e.scrollWidth > e.clientWidth + 1), '320px week2: #model-mean overflows');
  assert.deepEqual(await mean.evaluate(e => [e.getAttribute('tabindex'), e.getAttribute('role'), e.getAttribute('aria-label')]),
    ['0', 'group', 'Formula, scrolls sideways']);
  await tabIntoAndScroll(week2, mean, '320px week2 #model-mean');
  // While the row has focus, widening the page keeps its tab stop, so focus isn't lost.
  await week2.setViewportSize({ width: 1440, height: 800 });
  await week2.waitForTimeout(300);
  assert.equal(await mean.evaluate(e => e === document.activeElement && e.getAttribute('tabindex')), '0', '1440px week2: focused #model-mean keeps focus');
  // Once focus moves on, the row fits, so it loses the tab stop.
  await mean.evaluate(e => e.blur());
  await week2.waitForTimeout(300);
  assert.deepEqual(await mean.evaluate(e => [e.getAttribute('tabindex'), e.getAttribute('role'), e.getAttribute('aria-label')]),
    [null, null, null], '1440px week2: #model-mean has no tab stop');
  // A box that overflows by just 1px gains a tab stop: WebKit won't Tab to it otherwise.
  await mean.evaluate(e => { e.style.inlineSize = '0px'; const content = e.scrollWidth; e.style.inlineSize = (content - 1) + 'px'; });
  await week2.waitForTimeout(300);
  assert.deepEqual(await mean.evaluate(e => [e.scrollWidth - e.clientWidth, e.getAttribute('tabindex')]), [1, '0'], '1px overflow: #model-mean has a tab stop');
  await week2.context().close();

  // Week 4 at 320px: the boat table, once opened, overflows and scrolls with the keyboard.
  const week4 = await open(320, 'week4.html');
  await week4.locator('.boat-table summary').click();
  await week4.waitForTimeout(300);
  const table = week4.locator('.boat-table .table-scroll');
  assert.ok(await table.evaluate(e => e.scrollWidth > e.clientWidth + 1), '320px week4: boat table overflows');
  assert.equal(await table.getAttribute('aria-label'), 'Table, scrolls sideways');
  await tabIntoAndScroll(week4, table, '320px week4 boat table');
  await week4.context().close();

  // Week 3 at 320px, while the guide spotlights #rates: focus must look different from the spotlight alone (#137).
  const week3 = await open(320, 'week3.html');
  const rates = week3.locator('#rates');
  await rates.evaluate(e => { e.closest('.lab').classList.add('guided'); e.classList.add('spot'); });
  await week3.waitForTimeout(300);
  assert.ok(await rates.evaluate(e => e.scrollWidth > e.clientWidth + 1), '320px week3: #rates overflows');
  const outline = () => rates.evaluate(e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineOffset].join(' '); });
  const spotOnly = await outline();
  await tabIntoAndScroll(week3, rates, '320px week3 #rates (spotlit)');
  assert.notEqual(await outline(), spotOnly, '320px week3: focused spotlit #rates has a different outline from the spotlight');
  await week3.context().close();

  // Week 5 with every <details> open, desktop -> phone -> desktop: after each resize settles,
  // a box has a tab stop exactly when it overflows (WebKit's overflow settles a few frames late).
  const week5 = await open(1440, 'week5.html');
  await week5.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  await week5.evaluate(() => document.fonts.ready);
  await week5.waitForTimeout(1000);
  const stale = () => week5.evaluate(sel => [...document.querySelectorAll(sel)]
    .filter(e => (e.getAttribute('tabindex') === '0') !== (e.scrollWidth > e.clientWidth))
    .map(e => `${e.id || e.className} ${e.scrollWidth}/${e.clientWidth} tabindex=${e.getAttribute('tabindex')}`), boxes);
  for (const width of [320, 1440]) {
    await week5.setViewportSize({ width, height: 800 });
    await week5.waitForTimeout(1500);
    assert.deepEqual(await stale(), [], `${width}px week5 (details open): tab stops match overflow`);
  }
  await week5.context().close();

  // Week 5, desktop -> phone, with a tab stop already on every formula, so no check after the resize changes anything (#138).
  // WebKit reports the third formula as overflowing for a few frames, then it fits, so it must end with no tab stop.
  // Let the load-time checks finish first, so they can't clear the preset before the resize.
  const week5b = await open(1440, 'week5.html');
  await week5b.evaluate(() => document.fonts.ready);
  await week5b.waitForTimeout(1000);
  await week5b.evaluate(() => document.querySelectorAll('.formula').forEach(e => {
    e.setAttribute('tabindex', '0'); e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Formula, scrolls sideways');
  }));
  await week5b.setViewportSize({ width: 320, height: 800 });
  await week5b.waitForTimeout(1200);
  assert.deepEqual(await week5b.locator('.formula').nth(2).evaluate(e => [e.scrollWidth > e.clientWidth, e.getAttribute('tabindex'), e.getAttribute('role'), e.getAttribute('aria-label')]),
    [false, null, null, null], '320px week5: .formula[2] that fits has no tab stop after a resize');
  await week5b.context().close();

  // At 1440px nothing overflows, so no box gains a tab stop on any lesson.
  for (let week = 1; week <= 6; week++) {
    const page = await open(1440, `week${week}.html`);
    const marked = await page.evaluate(sel => [...document.querySelectorAll(sel)]
      .filter(e => e.hasAttribute('tabindex') || e.hasAttribute('role') || e.hasAttribute('aria-label'))
      .map(e => e.id || e.className), boxes);
    assert.deepEqual(marked, [], `1440px week${week}: no scroll box has a tab stop`);
    await page.context().close();
  }

  await browser.close();
  assert.deepEqual(errors, []);
  console.log('scroll-boxes: ok');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
