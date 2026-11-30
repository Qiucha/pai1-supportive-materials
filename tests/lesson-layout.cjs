/* Run with Node and Playwright installed (or PLAYWRIGHT_MODULE pointing to it).
 * Every lesson lays out its top-level sections with named grid areas. A section
 * with no area is auto-placed after the footer, so each one must have an area,
 * and every other section must end above the footer, on phones and wide screens.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const lessons = fs.readdirSync(path.join(root, 'lessons')).filter(f => /^week\d+\.html$/.test(f)).sort();

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const file of lessons) {
      await page.goto(pathToFileURL(path.join(root, 'lessons', file)).href);
      const parts = await page.evaluate(() => [...document.querySelectorAll('main.lesson > *')].map(e => ({
        name: e.tagName.toLowerCase() + (e.className ? '.' + e.className.split(' ')[0] : ''),
        area: getComputedStyle(e).gridRowStart,
        top: e.getBoundingClientRect().top,
        bottom: e.getBoundingClientRect().bottom,
        unlock: e.classList.contains('unlock'),
      })));
      for (const p of parts) assert.notEqual(p.area, 'auto', `${file} at ${width}px: ${p.name} has no grid area, so it is placed after the footer`);
      const footer = parts.find(p => p.unlock);
      assert.ok(footer, `${file} has a "What this unlocks" footer`);
      for (const p of parts) if (!p.unlock) assert.ok(p.bottom <= footer.top, `${file} at ${width}px: ${p.name} overlaps or shows below the footer`);
    }
    await page.close();
  }
  await browser.close();
  console.log(`PASS: ${lessons.length} lessons place every section in a grid area, ending above the footer, at 390px and 1440px.`);
})().catch(error => { console.error(error); process.exit(1); });
