/* PROTOTYPE, throw away. Question for issue #118: on a 390px phone under 150–200% text zoom, how should the wide
 * lab parts and formulas fit so that no lesson scrolls sideways?
 * Loaded in <head>, after the stylesheets, on the hub and every lesson. Three dials, in the URL and in the bar at the top:
 *   ?text=100|150|200|phone   root font size. 150/200 force html{font-size:150%|200%} (the #116 audit's method, which models
 *                             <meta name="text-scale">). "phone" really opts in: adds the meta tag and drops the 16px root,
 *                             so a browser that supports it follows the phone's own text-size setting.
 *   ?variant=now|A|B|C        how the wide lab parts fit (boat cards, means box, heatmap captions, p readout, claim cards,
 *                             threshold select, the Week 6 inline formula, the hub title and palette select)
 *     now  today
 *     A    stack and wrap: two-column parts drop to one column, labels go above their values, captions wrap
 *     B    swipe each part: the part keeps its layout and scrolls sideways inside its own box, with a fade at the edge
 *     C    shrink to fit: the part keeps its layout and shrinks until it fits, never below its size at normal text
 *   ?math=now|cue|fit|wrap    how display formulas (and Week 2's lab formulas) fit
 *     now  today: swipe inside the formula's box, no sign that there's more (Week 2's lab rows are cut off)
 *     cue  swipe, with a fade at the edge while there's more to see
 *     fit  shrink until it fits, never below its size at normal text, then swipe with the fade
 *     wrap render as running text so it breaks onto a new line after = or +; aligned formulas still swipe
 * The bar shows how far the page scrolls sideways, what sticks out, and how many formulas still need a swipe.
 * Every rule is written in em or as "shrink only when it doesn't fit", so at 100% text nothing changes.
 */
(function () {
  'use strict';
  var P = new URLSearchParams(location.search);
  var TEXT = { '100': '100%', '150': '150%', '200': '200%', phone: 'Phone setting' };
  var VAR = { now: 'Today', A: 'Stack and wrap', B: 'Swipe each part', C: 'Shrink to fit' };
  var MATH = { now: 'Today: swipe', cue: 'Swipe + edge fade', fit: 'Shrink, then swipe', wrap: 'Break onto lines' };
  var text = TEXT[P.get('text')] ? P.get('text') : '200';
  var variant = VAR[P.get('variant')] ? P.get('variant') : 'now';
  var math = MATH[P.get('math')] ? P.get('math') : 'now';
  var html = document.documentElement;
  html.dataset.zv = variant; html.dataset.zm = math;

  // ---- text size ----
  var css = document.createElement('style');
  if (text === '150' || text === '200') css.textContent = 'html{font-size:' + text + '% !important}';
  if (text === 'phone') {
    var m = document.createElement('meta'); m.name = 'text-scale'; m.content = 'scale'; document.head.appendChild(m);
    css.textContent = 'html{font-size:100% !important}';
  }

  // ---- variants (all scoped by html[data-zv] / html[data-zm]) ----
  css.textContent +=
    /* Small fixes every variant needs: a select can't be wider than its line, the hub title may break a long word. */
    'html:not([data-zv=now]) select{max-inline-size:100%}' +
    'html:not([data-zv=now]) h1{overflow-wrap:break-word}' +
    /* Week 6's "Crashes up to k =" row is kept on one line on phones. At 200% the label alone nearly fills the lab,
     * so in A and B the slider wraps onto its own line (a slider can't be swiped sideways); C shrinks the row. */
    '@media (max-width:63.99rem){[data-zv=A] #audit #cutoff,[data-zv=B] #audit #cutoff{flex-wrap:wrap}[data-zv=A] #cutoff-k,[data-zv=B] #cutoff-k{inline-size:auto;flex:1 1 8em}}' +

    /* A: stack and wrap. Columns are at least N em wide, so they drop to one column only when the text is big. */
    '[data-zv=A] #boat-options{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(9em,calc(50% - .35rem))),1fr))}' +
    '[data-zv=A] .boat-card{block-size:auto;min-block-size:3.3rem}' +
    '[data-zv=A] #rate-means{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(9em,calc(50% - .5rem))),1fr))}' +
    '[data-zv=A] #attack .heatmaps figcaption{max-inline-size:100%;white-space:normal;block-size:auto;min-block-size:1.4rem}' +
    '[data-zv=A] #score-card .score-row{flex-wrap:wrap;block-size:auto;min-block-size:2.3rem}' +
    '[data-zv=A] #claim-card,[data-zv=A] #claim-example{container-type:inline-size}' +
    '@container (max-width:16em){[data-zv=A] #claim-card dl,[data-zv=A] .claim-example{grid-template-columns:minmax(0,1fr);row-gap:0}' +
    '[data-zv=A] #claim-card dd,[data-zv=A] .claim-example dd{margin-block-end:.35rem}}' +

    /* B: swipe each part. Columns keep a minimum width; the part scrolls inside its own box. */
    '[data-zv=B] .zp-swipe{overflow-x:auto}' +
    '[data-zv=B] #claim-card dl,[data-zv=B] .claim-example{grid-template-columns:auto minmax(9em,1fr)}' +
    '.zp-iswipe{display:inline-block;max-inline-size:100%;overflow-x:auto;overflow-y:hidden;vertical-align:bottom}' +

    /* C: shrink to fit (zoom is set from JS). Claim rows keep a minimum width so they have something to shrink. */
    '[data-zv=C] #claim-card dl,[data-zv=C] .claim-example{grid-template-columns:auto minmax(9em,1fr)}' +

    /* Edge fade on anything that can still scroll sideways (B, cue, fit). */
    '.zp-more{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 2.2em),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 2.2em),transparent)}' +

    /* Week 2's lab formula rows are cut off today (overflow:hidden); every math option except "now" lets them swipe. */
    'html:not([data-zm=now]) #rate-model .row{overflow-x:auto;overflow-y:hidden}' +
    '[data-zm=wrap] #rate-model .row{white-space:normal}' +
    '.zp-wrapped{display:block;text-align:center;margin:.35rem 0;line-height:1.9}' +

    /* the bar */
    '.zp-bar{position:fixed;top:6px;left:0;right:0;margin:0 auto;width:fit-content;max-width:calc(100vw - 12px);box-sizing:border-box;z-index:9999;' +
    'background:#111;color:#fff;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.45);padding:5px 7px;font:600 12px/1.3 system-ui,sans-serif;text-align:center}' +
    '.zp-bar .r{display:flex;gap:4px;align-items:center;justify-content:center;flex-wrap:wrap;margin-block:2px}' +
    '.zp-bar button{font:inherit;background:#333;color:#fff;border:1px solid #666;border-radius:7px;padding:1px 7px;cursor:pointer;min-height:24px}' +
    '.zp-bar button[aria-pressed=true]{background:#ffd27a;color:#111;border-color:#ffd27a}' +
    '.zp-bar .k{color:#aaa;font-weight:400}.zp-bar .out{font-weight:400;color:#ffd27a;max-width:360px}' +
    'body{padding-top:96px !important}';
  document.head.appendChild(css);

  // ---- C and fit: shrink with CSS zoom, never below the size at normal text ----
  function floor() { return Math.min(1, 16 / parseFloat(getComputedStyle(html).fontSize)); }
  var B_PARTS = '#boat-options, #rate-means, #attack .heatmaps, #score-card .score-row, #claim-card, #claim-example';
  var C_PARTS = '#boat-options, #rate-means, #attack .heatmaps, #score-card .score-row, #claim-card dl, .claim-example, #rain-threshold, #audit #cutoff, h1';
  // The room a part has: its parent's content box, but never past the screen's right gutter
  // (a side column can be stretched by the very part that overflows it).
  function roomOf(el) {
    var p = el.parentElement, cs = getComputedStyle(p), r = p.getBoundingClientRect();
    var right = Math.min(r.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth), html.clientWidth - 12);
    return right - el.getBoundingClientRect().left;
  }
  // Each part is measured and shrunk once, while it's visible. (Resetting zoom and setting it again in the same task
  // sometimes left Chrome with the old computed zoom.) Changing the text size reloads the page anyway.
  function shrink(el) {
    if (el.dataset.zpDone || !el.getClientRects().length) return; el.dataset.zpDone = 1;
    el.style.zoom = ''; el.style.inlineSize = ''; el.style.overflowX = '';
    var need = el.scrollWidth, have = roomOf(el);
    if (need <= have + 1) return;
    var z = Math.max(floor(), have / need);
    el.style.zoom = z;
    el.style.inlineSize = (have / z) + 'px'; // pin the width, so an auto-sized column can't grow back
    if (el.scrollWidth > el.clientWidth + 1) el.style.overflowX = 'auto'; // still too wide at the floor: swipe the rest
  }
  // Inline formulas break across lines between their parts; .katex's own box doesn't show that, its parts do.
  function overhang(k) {
    var box = k.closest('p, li, dd'), right = Math.min(box.getBoundingClientRect().right, html.clientWidth - 12), worst = 0;
    k.querySelectorAll('.katex-html > *').forEach(function (b) { worst = Math.max(worst, b.getBoundingClientRect().right - right); });
    return worst;
  }
  function shrinkInline(k) {
    if (k.dataset.zpDone || !k.getClientRects().length) return; k.dataset.zpDone = 1;
    // zoom is ignored on inline boxes, so a formula too wide for its line becomes one block and shrinks as a whole
    k.style.zoom = ''; k.style.display = ''; k.style.whiteSpace = '';
    if (overhang(k) <= 1) return;
    k.style.display = 'inline-block'; k.style.whiteSpace = 'nowrap'; // one line, so it shrinks as a whole
    var box = k.closest('p, li, dd'), cs = getComputedStyle(box);
    var room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), w = k.getBoundingClientRect().width;
    k.style.zoom = Math.max(floor(), Math.min(1, room / w));
    if (w * k.style.zoom > room + 1) { k.style.display = ''; k.style.whiteSpace = ''; k.style.zoom = ''; k.classList.add('zp-iswipe'); } // at the floor and still too wide: swipe it
  }
  function applyShrink() {
    if (variant === 'C') {
      document.querySelectorAll(C_PARTS).forEach(function (el) {
        if (el.tagName === 'SELECT') { if (el.dataset.zpDone || !el.getClientRects().length) return; el.dataset.zpDone = 1; el.style.zoom = ''; var w = el.getBoundingClientRect().width, room = roomOf(el); el.style.zoom = w > room + 1 ? Math.max(floor(), room / w) : ''; }
        else shrink(el);
      });
      document.querySelectorAll('p .katex, li .katex').forEach(function (k) { if (!k.closest('.formula, .katex-display')) shrinkInline(k); });
    }
    if (variant === 'B') document.querySelectorAll(B_PARTS).forEach(function (el) {
      if (el.dataset.zpDone || !el.getClientRects().length) return; el.dataset.zpDone = 1;
      if (el.scrollWidth > el.clientWidth + 1) el.classList.add('zp-swipe');
    });
    if (variant === 'B') document.querySelectorAll('p .katex, li .katex').forEach(function (k) {
      if (k.closest('.formula, .katex-display') || !k.getClientRects().length) return;
      k.classList.remove('zp-iswipe');
      if (overhang(k) > 1) k.classList.add('zp-iswipe');
    });
    if (math === 'fit') document.querySelectorAll('.formula .katex-display, #rate-model .row').forEach(function (el) {
      var box = el.closest('.formula') || el;
      if (el.dataset.zpDone || !el.getClientRects().length) return; el.dataset.zpDone = 1;
      el.style.zoom = '';
      var need = box.scrollWidth, have = box.clientWidth; // a display formula's .katex is as wide as its box; the overflow shows in the box
      if (need > have + 1) {
        var z = Math.max(floor(), have / need); el.style.zoom = z;
        for (var i = 0; i < 4 && z > floor() && box.scrollWidth > box.clientWidth + 1; i++) { z = Math.max(floor(), z * box.clientWidth / box.scrollWidth - 0.01); el.style.zoom = z; } // margins also shrink; settle
      }
    });
  }

  // ---- edge fade on scrollers that still have more to the right ----
  function scrollers() {
    var s = [];
    s = s.concat([].slice.call(document.querySelectorAll('.zp-swipe')));
    s = s.concat([].slice.call(document.querySelectorAll('.zp-iswipe, [data-zp-done][style*="overflow-x"]'))); // B's inline formulas; C's parts still too wide at the floor
    if (math !== 'now') s = s.concat([].slice.call(document.querySelectorAll('.formula, #rate-model .row')));
    return s;
  }
  function fade(el) { el.classList.toggle('zp-more', el.scrollWidth - el.clientWidth - el.scrollLeft > 2); }
  function fades() { scrollers().forEach(function (el) { fade(el); if (!el.__zpf) { el.__zpf = 1; el.addEventListener('scroll', function () { fade(el); }, { passive: true }); } }); }

  // ---- readout: same rules as research/phone-fixes-audit/zoom-audit.cjs ----
  function scan() {
    var cw = html.clientWidth;
    var skip = function (el) { return el.closest('.katex-mathml, .sr-only, [hidden], .zp-bar') || getComputedStyle(el).visibility === 'hidden'; };
    var clips = function (el) { for (var a = el.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return a; return null; };
    var raw = [];
    document.body.querySelectorAll('*').forEach(function (el) {
      if (skip(el)) return; var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.right > cw + 0.5) raw.push(el);
    });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (var t; (t = w.nextNode());) {
      if (!t.textContent.trim() || !t.parentElement || skip(t.parentElement)) continue;
      var rg = document.createRange(); rg.selectNodeContents(t); var r = rg.getBoundingClientRect();
      if (r.width > 0 && r.right > cw + 0.5 && raw.indexOf(t.parentElement) < 0) raw.push(t.parentElement);
    }
    var up = function (el) { return el.closest('.katex') || el.closest('svg') || el; };
    var c = raw.map(up).filter(function (k, i, a) { return a.indexOf(k) === i && !clips(k); });
    var leaves = c.filter(function (k) { return !c.some(function (o) { return o !== k && k.contains(o); }); });
    var names = leaves.map(function (k) {
      if (k.classList.contains('katex')) { var a = k.querySelector('annotation'); return 'formula ' + (a ? a.textContent.slice(0, 24) : ''); }
      return k.id ? '#' + k.id : (k.textContent || k.tagName).trim().replace(/\s+/g, ' ').slice(0, 22);
    });
    var swipe = 0;
    document.querySelectorAll('.formula, #rate-model .row').forEach(function (b) { if (b.getClientRects().length && b.scrollWidth > b.clientWidth + 1) swipe++; });
    return { past: html.scrollWidth - cw, names: names.filter(function (n, i, a) { return a.indexOf(n) === i; }).slice(0, 4), swipe: swipe };
  }

  // ---- math=wrap: a display formula that doesn't fit its box is drawn again as running text, which KaTeX lets
  // break after = and +. Formulas that fit, and aligned ones, stay as they are. ----
  function applyWrap() {
    if (math !== 'wrap' || !window.katex) return;
    document.querySelectorAll('.formula .katex-display').forEach(function (d) {
      var box = d.closest('.formula');
      if (!d.getClientRects().length || box.scrollWidth <= box.clientWidth + 1) return;
      var a = d.querySelector('annotation'); if (!a || /\\begin\{/.test(a.textContent)) return;
      var span = document.createElement('span'); span.className = 'zp-wrapped';
      window.katex.render(a.textContent, span, { displayMode: false, throwOnError: false });
      d.replaceWith(span);
    });
  }
  // ---- A: an inline formula that sticks out past its line is drawn again so it may break after the "/" of a long
  // number like 57.876/271,300,000. Formulas that fit are left alone. ----
  function applyBreaks() {
    if (variant !== 'A' || !window.katex) return;
    document.querySelectorAll('p .katex, li .katex').forEach(function (k) {
      if (k.closest('.formula, .katex-display') || !k.getClientRects().length || overhang(k) <= 1) return;
      var a = k.querySelector('annotation'), tex = a && a.textContent.replace(/(\d[\d.,{}]{3,})\/(\d)/g, '$1/\\allowbreak $2');
      if (tex && tex !== a.textContent) window.katex.render(tex, k.parentElement, { throwOnError: false });
    });
  }
  function refresh() { applyWrap(); applyBreaks(); applyShrink(); fades(); readout(); }
  window.ZP_PROTO = { scan: scan, refresh: refresh };
  var timer;
  function soon() { clearTimeout(timer); timer = setTimeout(refresh, 150); }

  function readout() {
    var o = document.getElementById('zp-out'); if (!o) return;
    var s = scan();
    o.textContent = (s.past > 0 ? 'Page scrolls sideways by ' + s.past + 'px: ' + s.names.join(', ') : 'Page doesn\'t scroll sideways') +
      ' · formulas to swipe (open ones): ' + s.swipe + ' · root ' + getComputedStyle(html).fontSize;
  }

  function group(key, map, cur) {
    var h = '<span class="k">' + key + '</span>';
    Object.keys(map).forEach(function (v) { h += '<button type="button" data-k="' + key + '" data-v="' + v + '" aria-pressed="' + (v === cur) + '" title="' + map[v] + '">' + (key === 'Text' ? map[v].replace(' setting', '') : v) + '</button>'; });
    return '<div class="r">' + h + '</div>';
  }
  function bar() {
    var b = document.createElement('div');
    b.className = 'zp-bar';
    b.innerHTML = group('Text', TEXT, text) + group('Parts', VAR, variant) + group('Math', MATH, math) +
      '<div class="r"><span id="zp-name"></span><button type="button" id="zp-open">Open all</button></div><div class="out" id="zp-out"></div>';
    document.body.appendChild(b);
    document.getElementById('zp-name').textContent = 'Parts ' + variant + ': ' + VAR[variant] + ' · Math: ' + MATH[math];
    b.addEventListener('click', function (e) {
      var btn = e.target.closest('button'); if (!btn) return;
      if (btn.id === 'zp-open') { document.querySelectorAll('details').forEach(function (d) { d.open = true; }); document.querySelectorAll('.think-a').forEach(function (d) { d.classList.remove('is-hidden'); }); soon(); return; }
      var u = new URL(location.href);
      u.searchParams.set({ Text: 'text', Parts: 'variant', Math: 'math' }[btn.dataset.k], btn.dataset.v);
      location.replace(u); // reload: text size and math rendering are set before the page lays out
    });
    // Links to other lessons keep the dials.
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      var u = new URL(a.href, location.href); u.search = location.search; a.href = u.href;
    });
    refresh();
    setTimeout(refresh, 600);
    window.addEventListener('resize', soon);
    document.addEventListener('toggle', soon, true);
    document.addEventListener('click', soon);
    document.addEventListener('input', soon);
    if (document.fonts) document.fonts.ready.then(soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(bar, 0); }); else bar();
})();
