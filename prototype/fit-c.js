// PROTOTYPE (throwaway): rearrange one existing lab into layout C, in place, for measuring.
// spec = {lab, tool:[sels], view:[sels], side:[sels], hide:[sels], tabs:[labels]}
window.fitC = (spec) => {
  const lab = document.querySelector(spec.lab);
  const q = s => [...lab.querySelectorAll(s)];
  const box = cls => { const d = document.createElement('div'); d.className = cls; return d; };
  const head = box('lc-head'), tool = box('lc-tool'), view = box('lc-view'), side = box('lc-side'), strip = box('lc-strip');
  head.append(lab.querySelector('h2'));
  if (spec.tabs) { const t = box('lc-tabs'); spec.tabs.forEach((n, i) => { const b = document.createElement('button'); b.textContent = n; if (i === spec.tab) b.className = 'on'; t.append(b); }); head.append(t); }
  strip.textContent = 'Guide strip placeholder (57px): step text · Back · Skip step · Skip guide';
  const moved = new Set([head, tool, view, side, strip]);
  lab.classList.add('lc'); lab.append(head, tool, view, side, strip);
  const put = (sels, into) => (sels || []).forEach(s => q(s).forEach(e => { if (!moved.has(e)) { into.append(e); moved.add(e); } }));
  if (spec.viewCol) view.classList.add('col');
  (spec.srOnly || []).forEach(s => q(s).forEach(e => e.classList.add('lc-sr')));
  put(spec.tool, tool); put(spec.view, view); put(spec.side, side);
  (spec.hide || []).forEach(s => q(s).forEach(e => { if (!moved.has(e)) e.classList.add('lc-hidden'); }));
  [...lab.children].forEach(e => { if (!moved.has(e)) e.classList.add('lc-hidden'); });
  document.body.classList.add('lc-on');
};
window.measureC = (pairs) => {
  const lab = document.querySelector('.lc'), L = lab.getBoundingClientRect();
  const rect = s => document.querySelector(s).getBoundingClientRect();
  const clipped = [...lab.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && e.offsetParent && !e.closest('.lc-hidden') && (r.bottom > L.bottom + 1 || r.right > L.right + 1); }).map(e => e.id || e.tagName.toLowerCase()).slice(0, 8);
  const over = ['.lc-tool', '.lc-view', '.lc-side'].filter(s => { const e = lab.querySelector(s); return e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2; })
    .map(s => { const e = lab.querySelector(s); return s + ' needs ' + e.scrollHeight + ' has ' + e.clientHeight; });
  // drawn size and scale of every SVG/canvas view (scale = drawn px per viewBox unit)
  const views = [...lab.querySelectorAll('.lc-view svg, .lc-view canvas')].filter(e => e.getBoundingClientRect().width > 40).map(e => {
    const r = e.getBoundingClientRect(); let vw = e.width, vh = e.height;
    if (e.viewBox && e.viewBox.baseVal && e.viewBox.baseVal.width) { vw = e.viewBox.baseVal.width; vh = e.viewBox.baseVal.height; }
    const s = Math.min(r.width / vw, r.height / vh);
    return (e.id || e.parentElement.id || 'svg') + ' ' + Math.round(vw * s) + 'x' + Math.round(vh * s) + ' scale ' + s.toFixed(2);
  });
  const gap = (a, b) => { const r1 = rect(a), r2 = rect(b); const dx = Math.max(0, r2.left - r1.right, r1.left - r2.right), dy = Math.max(0, r2.top - r1.bottom, r1.top - r2.bottom); return a + '→' + b + ' ' + Math.round(Math.hypot(dx, dy)); };
  const H = s => Math.round(lab.querySelector(s).getBoundingClientRect().height);
  return { lab: [Math.round(L.width), Math.round(L.height)], rows: {tool: H('.lc-tool'), view: H('.lc-view'), side: H('.lc-side')}, overflow: over, clipped, views, gaps: (pairs || []).map(([a, b]) => gap(a, b)) };
};
