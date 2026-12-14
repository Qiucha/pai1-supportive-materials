/* PROTOTYPE, throw away. Question for issue #117: how should the "▼ here" tag sit on a phone so it points at
 * its control and never hides a neighbouring control?
 * Open any lesson with ?variant=now|C|C2|C3|C4|A|B, or switch with the bar at the top (or the ← → keys).
 *   now  today's placement (shared/guide.js placeTag)
 *   A    above the control, follows it: flips to "here ▼" near the right edge, drops below if the row above is busy;
 *        if every spot covers another control, it shrinks to C's badge
 *   B    beside the control on the same row ("◄ here" / "here ►"; not ◀ ▶, which can turn into emoji and load a font late), else A's spots, else C's badge
 *   C    no floating tag: a small "here" badge sits on the control's own top edge
 *   C2   C, bigger: "▼ here" in a larger badge that pulses in place (no movement, so it never swings over a neighbour)
 *   C3   C's badge, and the control itself is filled with a light amber tint and a thicker ring
 *   C4   C's badge, and the lab's other controls fade while the guide waits for this one
 * Variants A–C4 only switch on when the lab is narrower than 600px, so desktop and tablet keep today's tag.
 * The bar shows, for the tag on screen: does its arrow sit over its control, and which other control it covers (% of that control's area).
 */
(function () {
  'use strict';
  var NARROW = 600, GAP = 6, BOB = 6;
  var names = { now: 'Today', C: 'Badge on the control', C2: 'Bigger pulsing badge', C3: 'Badge + filled control', C4: 'Badge + other controls fade', A: 'Above or below', B: 'Beside' };
  var keys = Object.keys(names);
  var cur = new URLSearchParams(location.search).get('variant');
  if (!names[cur]) cur = 'C';
  var labs = [], replacing = false;
  var CONTROLS = 'button, input:not([type=hidden]), select, label, [role=radio], [role=tab], a[href], [tabindex="0"]';

  function name(c) { return c.id || c.getAttribute('data-chip') || c.getAttribute('aria-label') || (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24) || c.tagName.toLowerCase(); }
  function neighbours(lab, tag, el) {
    var list = [].slice.call(lab.querySelectorAll(CONTROLS)).filter(function (c) {
      return c !== tag && !el.contains(c) && !c.contains(el) && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden';
    });
    return list.filter(function (c) { return !list.some(function (o) { return o !== c && o.contains(c); }); });
  }
  // Box in viewport coords; covers = [{control, pct}] for neighbours whose area it overlaps by >= 20px².
  function covers(box, nb) {
    var out = [];
    nb.forEach(function (c) {
      var r = c.getBoundingClientRect();
      var ox = Math.min(r.right, box.right) - Math.max(r.left, box.left), oy = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top);
      if (ox > 0 && oy > 0 && ox * oy >= 20) out.push({ control: name(c), area: ox * oy, pct: Math.round(100 * ox * oy / Math.max(1, r.width * r.height)) });
    });
    return out;
  }

  function setLook(tag, text, cls) {
    if (tag.textContent !== text) tag.textContent = text;
    tag.className = 'g-tag' + (cls ? ' ' + cls : '');
  }
  // Measure a look on an invisible copy at the lab's left edge, so the live tag never changes while we measure.
  function size(lab, tag, text, cls) {
    var m = lab.querySelector('.proto-measure');
    if (!m) { m = tag.cloneNode(); m.hidden = false; m.style.cssText = 'visibility:hidden;left:0;top:0;animation:none'; lab.appendChild(m); }
    m.textContent = text;
    m.className = 'g-tag proto-measure' + (cls ? ' ' + cls : '');
    var r = m.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }
  function put(lab, tag, x, y) { // x, y relative to the lab's border box, like guide.js
    tag.style.left = (x - lab.clientLeft) + 'px';
    tag.style.top = (y - lab.clientTop) + 'px';
  }

  // Try candidate spots in order; take the first inside the lab that covers nothing, else the one covering least.
  function choose(lab, tag, el, cands) {
    var L = lab.getBoundingClientRect(), nb = neighbours(lab, tag, el), best = null;
    for (var k = 0; k < cands.length; k++) {
      var c = cands[k];
      var T = size(lab, tag, c.text, c.cls), w = T.w, h = T.h;
      var x = c.x(w, h), y = c.y(w, h);
      if (x < GAP || x + w > L.width - GAP || y < 2) continue;
      var box = { left: L.left + x - (c.bobX || 0), right: L.left + x + w + (c.bobX || 0), top: L.top + y - Math.max(0, c.bobY || 0), bottom: L.top + y + h + Math.max(0, -(c.bobY || 0)) };
      var hit = covers(box, nb), area = hit.reduce(function (s, o) { return s + o.area; }, 0);
      if (!best || area < best.area) best = { c: c, x: x, y: y, area: area };
      if (!area) break;
    }
    if (!best || best.area) return badge(lab, tag, el); // every spot covers something: fall back to the badge
    setLook(tag, best.c.text, best.c.cls);
    put(lab, tag, best.x, best.y);
    return true;
  }

  // The badge sits astride the control's top-left edge: 4px on the control, the rest inside the amber ring.
  function badge(lab, tag, el, big) {
    var L = lab.getBoundingClientRect(), A = el.getBoundingClientRect();
    var text = big ? '▼ here' : 'here', cls = big ? 'badge big' : 'badge';
    var T = size(lab, tag, text, cls);
    setLook(tag, text, cls);
    // The big badge reaches 6px onto the control, so it sticks out above about as far as the ring does.
    put(lab, tag, A.left - L.left + 4, A.top - L.top - T.h + (big ? 6 : 4));
    return true;
  }
  function aboveBelow(A, L) {
    var ax = A.left - L.left, ay = A.top - L.top;
    return [
      { text: '▼ here', x: function () { return ax + 10; }, y: function (w, h) { return ay - h - GAP; }, bobY: BOB },
      { text: 'here ▼', x: function (w) { return ax + A.width - 10 - w; }, y: function (w, h) { return ay - h - GAP; }, bobY: BOB },
      { text: '▲ here', cls: 'up', x: function () { return ax + 10; }, y: function () { return ay + A.height + GAP; }, bobY: -BOB },
      { text: 'here ▲', cls: 'up', x: function (w) { return ax + A.width - 10 - w; }, y: function () { return ay + A.height + GAP; }, bobY: -BOB },
    ];
  }
  function beside(A, L) {
    var ax = A.left - L.left, ay = A.top - L.top, mid = function (w, h) { return ay + (A.height - h) / 2; };
    return [
      { text: '◄ here', cls: 'side', x: function () { return ax + A.width + GAP + 3; }, y: mid, bobX: BOB },
      { text: 'here ►', cls: 'side', x: function (w) { return ax - GAP - 3 - w; }, y: mid, bobX: BOB },
    ];
  }

  function place(lab, tag, el) {
    if (labs.indexOf(lab) < 0) { labs.push(lab); if (watch) watch.observe(tag); }
    var L = lab.getBoundingClientRect(), A = el.getBoundingClientRect();
    var handled = false, narrow = cur !== 'now' && L.width < NARROW;
    lab.classList.toggle('proto-fill', narrow && cur === 'C3');
    lab.classList.toggle('proto-dim', narrow && cur === 'C4');
    if (narrow) {
      if (cur === 'A') handled = choose(lab, tag, el, aboveBelow(A, L));
      if (cur === 'B') handled = choose(lab, tag, el, beside(A, L).concat(aboveBelow(A, L)));
      if (cur === 'C' || cur === 'C3' || cur === 'C4') handled = badge(lab, tag, el);
      if (cur === 'C2') handled = badge(lab, tag, el, true);
    }
    if (!handled) setLook(tag, '▼ here', '');
    // The lab may still reflow after a click (readouts change width): place once more on the next frame.
    if (!replacing) { replacing = true; requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); replacing = false; }); }
    window.setTimeout(readout, 0);
    return handled;
  }

  function readout() {
    var out = document.getElementById('proto-readout');
    if (!out) return;
    var lab = labs.filter(function (l) {
      var t = l.querySelector('.g-tag'), r = t && t.getBoundingClientRect();
      return t && !t.hidden && l.querySelector('.act') && r.bottom > 0 && r.top < innerHeight;
    })[0];
    if (!lab) { out.textContent = 'No tag on screen. Scroll to a lab with its guide open.'; return; }
    var tag = lab.querySelector('.g-tag'), el = lab.querySelector('.act'), T = tag.getBoundingClientRect(), A = el.getBoundingClientRect();
    var t = tag.textContent, arrowX;
    if (/^▼|^▲/.test(t)) arrowX = T.left + 14; else if (/[▼▲]$/.test(t)) arrowX = T.right - 14; else arrowX = null;
    var points = tag.classList.contains('badge') ? T.left >= A.left && T.left < A.right
      : tag.classList.contains('side') ? T.top < A.bottom && T.bottom > A.top && (Math.abs(T.left - A.right) < 14 || Math.abs(T.right - A.left) < 14)
      : arrowX >= A.left && arrowX <= A.right;
    var hit = covers(T, neighbours(lab, tag, el));
    out.textContent = '#' + el.id + ': points at it ' + (points ? '✓' : '✗') + ' · covers ' +
      (hit.length ? hit.map(function (h) { return h.control + ' ' + h.pct + '%'; }).join(', ') : 'nothing ✓');
  }

  function bar() {
    var css = document.createElement('style');
    css.textContent =
      '.proto-bar{position:fixed;top:6px;left:0;right:0;margin:0 auto;width:fit-content;z-index:9999;max-width:calc(100vw - 12px);box-sizing:border-box;' +
      'background:#111;color:#fff;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.45);padding:.35rem .5rem;font:600 13px/1.3 system-ui,sans-serif;text-align:center}' +
      '.proto-bar button{font:inherit;background:#333;color:#fff;border:1px solid #666;border-radius:8px;padding:.15rem .6rem;cursor:pointer}' +
      '.proto-bar .row{display:flex;gap:.4rem;align-items:center;justify-content:center}' +
      '.proto-bar #proto-readout{font-weight:400;font-size:12px;margin-top:.2rem;color:#ffd27a}' +
      'body{padding-top:62px}' +
      '.lab .g-tag.up{animation-name:proto-bob-up}.lab .g-tag.side{animation-name:proto-bob-x}' +
      '.lab .g-tag.badge{animation:none;font-size:.62rem;padding:0 .3rem;line-height:1.25;border-radius:.6rem;box-shadow:0 1px 3px rgba(0,0,0,.35)}' +
      '.lab .g-tag.badge.big{font-size:.78rem;padding:.05rem .4rem;line-height:1.2;border-radius:.4rem;transform-origin:0 100%;animation:proto-pulse 1.4s ease-in-out infinite;box-shadow:0 2px 6px rgba(0,0,0,.4)}' +
      '@keyframes proto-pulse{50%{transform:scale(1.1)}}' +
      '.lab.guided.proto-fill .act{background:color-mix(in srgb,var(--chart-4) 22%,var(--card)) !important;outline-width:4px}' +
      '.lab.guided.proto-dim :is(button,select,input,label,[role=tab],[role=radio],a[href]):not(.act):not(.act *):not(:has(.act)):not(.guide-strip *){opacity:.4;transition:opacity .2s}' +
      '@media (prefers-reduced-motion: reduce){.lab .g-tag.badge.big{animation:none !important}}' +
      '@keyframes proto-bob-up{50%{transform:translateY(6px)}}@keyframes proto-bob-x{50%{transform:translateX(6px)}}';
    document.head.appendChild(css);
    var b = document.createElement('div');
    b.className = 'proto-bar';
    b.innerHTML = '<div class="row"><button type="button" aria-label="Previous variant">←</button><span id="proto-label"></span>' +
      '<button type="button" aria-label="Next variant">→</button></div><div id="proto-readout"></div>';
    document.body.appendChild(b);
    var btns = b.querySelectorAll('button');
    btns[0].onclick = function () { go(-1); };
    btns[1].onclick = function () { go(1); };
    document.addEventListener('keydown', function (e) {
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });
    label();
    window.addEventListener('scroll', function () { readout(); }, { passive: true });
  }
  function label() { document.getElementById('proto-label').textContent = 'Tag ' + cur + ': ' + names[cur]; }
  function go(d) {
    cur = keys[(keys.indexOf(cur) + d + keys.length) % keys.length];
    var u = new URL(location.href); u.searchParams.set('variant', cur); history.replaceState(null, '', u);
    label();
    window.dispatchEvent(new Event('resize')); // guide.js re-places the tag on resize
  }

  window.PAI_TAG_PROTO = { place: place };
  // The tag's width can settle a few frames after it is placed (seen on Week 4 Boat step 2), which would push a
  // right-anchored tag onto its control: place again whenever the live tag's width changes.
  var widths = new WeakMap();
  var watch = window.ResizeObserver && new ResizeObserver(function (es) {
    es.forEach(function (e) {
      var w = Math.round(e.contentRect.width);
      if (widths.get(e.target) !== w) { widths.set(e.target, w); window.dispatchEvent(new Event('resize')); }
    });
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
