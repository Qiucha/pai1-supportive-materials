/* Research script for https://github.com/Qiucha/pai1-supportive-materials/issues/116 (not a test).
 * Text zoom: at 390×844, sets the root font size to 150% / 200% before any page script runs
 * (html { font-size: 150% !important }, which overrides the site's own `:root { font: 16px/1.58 … }`),
 * opens every <details>, and lists what sticks out past the right edge of the screen.
 * Page zoom (for comparison only): the same page at 100% text in a 260px / 195px wide viewport,
 * which is what 150% / 200% browser zoom does to a 390px phone.
 *
 * Run: PLAYWRIGHT_MODULE=… CHROMIUM_EXECUTABLE=… node research/phone-fixes-audit/zoom-audit.cjs
 * Writes zoom-audit.json and screenshots/zoom-*.png next to this file.
 */
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../..');
const out = __dirname;
const shots = path.join(out, 'screenshots');
fs.mkdirSync(shots, { recursive: true });
const pages = ['index.html', ...[1, 2, 3, 4, 5, 6].map(n => `lessons/week${n}.html`)];
const modes = [
  { name: 'text100', width: 390, scale: 100 },
  { name: 'text150', width: 390, scale: 150 },
  { name: 'text200', width: 390, scale: 200 },
  { name: 'page150', width: 260, scale: 100 },
  { name: 'page200', width: 195, scale: 100 },
];

// In-page: everything whose box ends past the viewport's right edge.
function scan() {
  const cw = document.documentElement.clientWidth;
  const clips = el => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return a; } return null; };
  const label = el => {
    const k = el.closest('.katex');
    const tex = k && k.querySelector('annotation[encoding="application/x-tex"]');
    const sec = el.closest('section, .lab, details, main > *');
    const h = sec && sec.querySelector('h2, h3, summary');
    return {
      tag: el.tagName.toLowerCase(), id: el.id || null, cls: (el.getAttribute('class') || '').slice(0, 60) || null,
      tex: tex ? tex.textContent : null, display: !!(k && k.closest('.katex-display')),
      inFormulaBox: !!el.closest('.formula'),
      section: h ? h.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) : null,
      closedDetails: !!el.closest('details[data-was-closed]'),
      text: tex ? null : (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60),
    };
  };
  const skip = el => el.closest('.katex-mathml, .sr-only, [hidden]') || getComputedStyle(el).visibility === 'hidden';
  const textRight = new Map(); // element -> right edge of its own text, when the text runs past its box
  const raw = [...document.body.querySelectorAll('*')].filter(el => {
    if (skip(el)) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > cw + 0.5;
  });
  // Text can overflow a box that itself fits (e.g. nowrap text); element boxes miss that, so check text runs too.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walker.nextNode());) {
    if (!t.textContent.trim() || !t.parentElement || skip(t.parentElement)) continue;
    const rg = document.createRange(); rg.selectNodeContents(t);
    const r = rg.getBoundingClientRect();
    if (r.width > 0 && r.right > cw + 0.5) { const el = t.parentElement; textRight.set(el, Math.max(textRight.get(el) || 0, r.right)); if (!raw.includes(el)) raw.push(el); }
  }
  // KaTeX internals (which use overflow: hidden themselves) roll up to their .katex, SVG parts to their <svg>.
  const up = el => el.closest('.katex') || el.closest('svg') || el;
  const cands = [...new Set(raw.map(up))];
  // With no clipping or scrolling ancestor, an element past the edge widens the page itself.
  // Inside one (e.g. .formula { overflow-x: auto }), it only scrolls inside that box.
  const pageLevel = cands.filter(k => !clips(k));
  const outerOf = k => pageLevel.filter(o => o.contains(k)).find(o => !pageLevel.some(p => p !== o && p.contains(o))) || k;
  const box = k => { const r = k.getBoundingClientRect(), right = Math.max(r.right, textRight.get(k) || 0); return { width: Math.round(r.width), left: Math.round(r.left), right: Math.round(right), past: Math.round(right - cw), textRunsPastBox: textRight.has(k) && textRight.get(k) > r.right + 0.5 }; };
  const leaves = pageLevel.filter(k => !pageLevel.some(o => o !== k && k.contains(o)))
    .map((k, i) => { k.dataset.zoomLeaf = i; const o = outerOf(k); return { leaf: i, ...label(k), ...box(k), outer: o === k ? null : { ...label(o), ...box(o) } }; });
  const contained = cands.filter(k => clips(k) && k.matches('.katex')).map((k, i) => ({ box: (k.dataset.zoomBox = i, i), ...label(k), ...box(k), boxScrollWidth: clips(k).scrollWidth, boxWidth: clips(k).clientWidth }));
  return { clientWidth: cw, scrollWidth: document.documentElement.scrollWidth, pageLevel: leaves, contained };
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'], ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  const results = [];
  const sources = Object.fromEntries(pages.map(p => [p, fs.readFileSync(path.join(root, p), 'utf8').split('\n')]));
  const lineOf = (p, tex) => {
    if (!tex) return null;
    const lines = sources[p];
    const probes = [tex, tex.slice(0, 40), tex.slice(0, 20)];
    for (const probe of probes) {
      const enc = probe.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const i = lines.findIndex(l => l.includes(probe) || l.includes(enc));
      if (i >= 0) return i + 1;
    }
    return null;
  };
  for (const mode of modes) {
    const ctx = await browser.newContext({ viewport: { width: mode.width, height: 844 }, reducedMotion: 'reduce' });
    if (mode.scale !== 100) await ctx.addInitScript(s => {
      const add = () => { const st = document.createElement('style'); st.textContent = `html { font-size: ${s}% !important; }`; (document.head || document.documentElement).appendChild(st); };
      if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add);
    }, mode.scale);
    for (const p of pages) {
      const page = await ctx.newPage();
      await page.goto(pathToFileURL(path.join(root, p)).href);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const rootPx = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => { if (!d.open) { d.dataset.wasClosed = ''; d.open = true; } }));
      await page.waitForTimeout(400);
      const s = await page.evaluate(scan);
      for (const list of [s.pageLevel, s.contained]) for (const it of list) it.line = lineOf(p, it.tex);
      // Screenshot the widest page-level offender in the text-zoom modes.
      // A formula if one widens the page, else the widest offender.
      const worst = [...s.pageLevel].sort((a, b) => (!!b.tex - !!a.tex) || (b.past - a.past))[0];
      if (worst && mode.name.startsWith('text') && mode.scale > 100) {
        const y = await page.evaluate(i => {
          const t = document.querySelector(`[data-zoom-leaf="${i}"]`);
          t.scrollIntoView({ block: 'center' });
          window.scrollTo(0, window.scrollY); // keep the left edge in view, so the cut-off shows on the right
          return t.getBoundingClientRect().top;
        }, worst.leaf);
        const name = `zoom-${mode.name}-${path.basename(p, '.html')}.png`;
        await page.screenshot({ path: path.join(shots, name), clip: { x: 0, y: Math.max(0, y - 80), width: mode.width, height: 220 } });
        worst.screenshot = 'screenshots/' + name;
      }
      // At 200%, also show the formula that needs the most scrolling inside its own box.
      const boxed = [...s.contained].sort((a, b) => (b.boxScrollWidth - b.boxWidth) - (a.boxScrollWidth - a.boxWidth))[0];
      if (boxed && mode.name === 'text200') {
        const y = await page.evaluate(i => {
          const t = document.querySelector(`[data-zoom-box="${i}"]`);
          t.scrollIntoView({ block: 'center' });
          window.scrollTo(0, window.scrollY);
          return t.getBoundingClientRect().top;
        }, boxed.box);
        const name = `zoom-${mode.name}-${path.basename(p, '.html')}-formula-box.png`;
        await page.screenshot({ path: path.join(shots, name), clip: { x: 0, y: Math.max(0, y - 80), width: mode.width, height: 220 } });
        boxed.screenshot = 'screenshots/' + name;
      }
      results.push({ mode: mode.name, viewport: mode.width, rootFontSize: rootPx, file: p, overflowPx: s.scrollWidth - s.clientWidth, ...s });
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, 'zoom-audit.json'), JSON.stringify(results, null, 1));
  for (const r of results) {
    console.log(`${r.mode} ${r.file} root ${r.rootFontSize}: page scrolls sideways by ${r.overflowPx}px; ${r.pageLevel.length} page-level, ${r.contained.length} inside a scroll box`);
  }
})().catch(e => { console.error(e); process.exit(1); });
