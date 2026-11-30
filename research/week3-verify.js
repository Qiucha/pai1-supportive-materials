// Recomputes the Week 3 numbers from lessons/week3.js (#46).
// Run from the repo root: node research/week3-verify.js
// It loads the page's own terrain, towerModel, model and computedPath source
// text, so the numbers come from the shipped code, not a re-typed copy.
'use strict';
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'lessons', 'week3.js'), 'utf8');
const cut = (from, to) => src.slice(src.indexOf(from), src.indexOf(to));
const body =
  "const towers = [[-24, -18], [24, -18], [0, 24]];\n" +
  "const counts = [16, 32, 43];\nlet enabled = 3;\n" +
  cut('  function terrain', '  const fmt') +
  cut('  function computedPath', '  function coordinateForm') +
  'return { terrain, towerModel, model, computedPath, setTowers: t => { towers.splice(0, 3, ...t); } };';
const { terrain, towerModel, model, computedPath, setTowers } = new Function(body)();

const f = (v, n = 2) => v.toFixed(n);
const pt = p => '(' + p.map(v => f(v)).join(', ') + ')';
const log = (...a) => console.log(...a);

// Check the analytic gradients against central differences.
function fdCheck(fn, pts) {
  let worst = 0;
  for (const [x, y] of pts) {
    const h = 1e-5;
    const g = fn(x, y).grad;
    const gx = (fn(x + h, y).score - fn(x - h, y).score) / (2 * h);
    const gy = (fn(x, y + h).score - fn(x, y - h).score) / (2 * h);
    worst = Math.max(worst, Math.abs(g[0] - gx), Math.abs(g[1] - gy));
  }
  return worst;
}
const probe = [];
for (let x = -36; x <= 36; x += 9) for (let y = -36; y <= 36; y += 9) probe.push([x + 0.3, y - 0.7]);
log('== Gradient check (max |analytic - finite difference|)');
log('terrain', fdCheck(terrain, probe).toExponential(1), ' phone (3 towers)', fdCheck((x, y) => model(x, y, 3), probe).toExponential(1));

// Score check: the displayed score equals k log p + (n-k) log(1-p).
let worstScore = 0;
for (const [x, y] of probe) for (let i = 0; i < 3; i++) {
  const t = towerModel(x, y, i);
  const k = [16, 32, 43][i];
  worstScore = Math.max(worstScore, Math.abs(t.score - (k * Math.log(t.p) + (50 - k) * Math.log(1 - t.p))));
}
log('score vs k log p + (50-k) log(1-p):', worstScore.toExponential(1));

// Hessian by finite differences of the analytic gradient.
function hess(fn, [x, y]) {
  const h = 1e-4;
  const gxp = fn(x + h, y).grad, gxm = fn(x - h, y).grad, gyp = fn(x, y + h).grad, gym = fn(x, y - h).grad;
  const a = (gxp[0] - gxm[0]) / (2 * h), b = (gxp[1] - gxm[1] + gyp[0] - gym[0]) / (4 * h), d = (gyp[1] - gym[1]) / (2 * h);
  const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b);
  return [m - r, m + r]; // eigenvalues
}
// Plain gradient ascent with a tiny step to find stationary points precisely.
function climb(fn, p, a = 0.05, n = 200000) {
  for (let j = 0; j < n; j++) {
    const g = fn(...p).grad;
    if (Math.hypot(...g) < 1e-12) break;
    p = [p[0] + a * g[0], p[1] + a * g[1]];
  }
  return p;
}

log('\n== Terrain');
for (const [name, s] of [['west', [-18, 3]], ['east', [18, 1]]]) {
  const p = climb(terrain, s);
  log(name, 'peak at', pt(p), 'height', f(terrain(...p).score, 3), 'Hessian eig', hess(terrain, p).map(v => f(v, 3)).join(', '));
}
// Saddle between the peaks: maximise along x on the ridge line, i.e. find where grad = 0 with mixed-sign Hessian.
{
  let best = null;
  for (let x = -10; x <= 10; x += 0.01) {
    const y = 2; // refine with Newton-free scan on y too
    for (let yy = -2; yy <= 6; yy += 0.05) {
      const g = Math.hypot(...terrain(x, yy).grad);
      if (!best || g < best[0]) best = [g, x, yy];
    }
  }
  const p = [best[1], best[2]];
  log('saddle near', pt(p), 'height', f(terrain(...p).score, 3), '|grad|', best[0].toExponential(1), 'Hessian eig', hess(terrain, p).map(v => f(v, 4)).join(', '));
}
// "At a peak" region: steepness < 0.5 and height > 10.
{
  const reg = { west: [0, 0], east: [0, 0] };
  let other = 0, cells = 0;
  for (let x = -40; x <= 40; x += 0.1) for (let y = -40; y <= 40; y += 0.1) {
    const v = terrain(x, y);
    if (Math.hypot(...v.grad) < 0.5 && v.score > 10) {
      cells++;
      const dw = Math.hypot(x + 18, y - 3), de = Math.hypot(x - 18, y - 1);
      if (dw < de) reg.west[0] = Math.max(reg.west[0], dw);
      else reg.east[0] = Math.max(reg.east[0], de);
    }
  }
  log('"at a peak" region: farthest point from west peak', f(reg.west[0]), 'units, from east peak', f(reg.east[0]), 'units');
  // Radius along x that is fully inside the region (a learner's click a few units off still counts).
  for (const [name, c] of [['west', [-18, 3]], ['east', [18, 1]]]) {
    let r = 0;
    while (true) {
      let ok = true;
      for (let t = 0; t < 360; t += 5) {
        const x = c[0] + (r + 0.05) * Math.cos(t * Math.PI / 180), y = c[1] + (r + 0.05) * Math.sin(t * Math.PI / 180);
        const v = terrain(x, y);
        if (!(Math.hypot(...v.grad) < 0.5 && v.score > 10)) ok = false;
      }
      if (!ok) break;
      r += 0.05;
    }
    log(' ', name, 'region contains the whole disc of radius', f(r), 'around the nominal peak');
  }
}
// Page's comparison paths (Predict, then reveal) and hand-like moves.
{
  const a = computedPath([-20, -12], terrain, 1), b = computedPath([20, -12], terrain, 1);
  log('page path west (-20,-12) α=1 ends', pt(a.at(-1)), 'h', f(terrain(...a.at(-1)).score), 'steps', a.length - 1);
  log('page path east (20,-12) α=1 ends', pt(b.at(-1)), 'h', f(terrain(...b.at(-1)).score), 'steps', b.length - 1);
  // A learner's hand climb: from each start, move 3 units along the arrow until "at a peak".
  for (const [name, s] of [['west', [-20, -12]], ['east', [20, -12]]]) {
    let p = s, n = 0;
    while (n < 100) {
      const v = terrain(...p);
      if (Math.hypot(...v.grad) < 0.5 && v.score > 10) break;
      const g = Math.hypot(...v.grad);
      p = [p[0] + 3 * v.grad[0] / g, p[1] + 3 * v.grad[1] / g];
      n++;
    }
    log(' hand climb', name, '3-unit clicks along the arrow:', n, 'clicks, done at', pt(p), 'h', f(terrain(...p).score), '|grad|', f(Math.hypot(...terrain(...p).grad)));
  }
  log(' valley x=0: height at (0,2)', f(terrain(0, 2).score), '|grad|', f(Math.hypot(...terrain(0, 2).grad)));
}

log('\n== Phone (Tri, three towers)');
const M = (x, y) => model(x, y, 3);
{
  const ps = [0, 1, 2].map(i => towerModel(4, 2, i).p);
  log('p_i at phone (4,2):', ps.map(v => f(v, 4)).join(', '), ' 50 p_i:', ps.map(v => f(50 * v, 2)).join(', '), ' rounded:', ps.map(v => Math.round(50 * v)).join(', '));
  const mle = climb(M, [4, 2], 0.2);
  log('MLE for expected counts', pt(mle), 'dist to phone', f(Math.hypot(mle[0] - 4, mle[1] - 2), 3), 'Hessian eig', hess(M, mle).map(v => f(v, 3)).join(', '));
  log('  => fixed step converges locally only if α < 2/|λmax| =', f(2 / Math.max(...hess(M, mle).map(Math.abs)), 3));
  const p0 = [-12, 0], v0 = M(...p0);
  const g = v0.grad;
  const big = [p0[0] + 5 * g[0], p0[1] + 5 * g[1]], small = [p0[0] + 0.5 * g[0], p0[1] + 0.5 * g[1]];
  log('at (-12,0): score', f(v0.score, 1), 'grad', pt(g));
  log('  α=5   ->', pt(big), 'score', f(M(...big).score, 1), Math.max(...big.map(Math.abs)) > 40 ? '(off map: refused)' : '(on map)');
  log('  α=0.5 ->', pt(small), 'score', f(M(...small).score, 1));
  for (const [name, start] of [['from (-12,0)', p0], ['from α=5 endpoint', big]]) {
    for (const a of [0.5, 1, 2, 2.5, 3]) {
      const path = computedPath(start, M, a);
      const end = path.at(-1);
      const flat = Math.hypot(...M(...end).grad) < 0.001;
      log(`  Run ${name} α=${a}: ${path.length - 1} steps, ends ${pt(end)}, ${flat ? 'flat' : 'NOT flat (limit or refused)'}, dist ${f(Math.hypot(end[0] - 4, end[1] - 2), 3)}`);
    }
  }
  // Seed 2026 noisy counts, exactly as comparisonDraw does.
  let seed = 2026;
  const noisy = [0, 1, 2].map(i => {
    let k = 0; const prob = towerModel(4, 2, i).p;
    for (let j = 0; j < 50; j++) { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; if (seed / 4294967296 < prob) k++; }
    return k;
  });
  const fits = [[16, 32, 43], noisy].map(ks => computedPath([-12, 0], (x, y) => model(x, y, 3, ks), 0.5));
  log('seed 2026 counts', noisy.join(', '));
  fits.forEach((pth, i) => {
    const e = pth.at(-1);
    log(`  Fit ${i + 1}: ${pt(e)} after ${pth.length - 1} steps, dist to phone ${f(Math.hypot(e[0] - 4, e[1] - 2), 3)}`);
  });
  // Rings: radius where 50 p = k, as the page draws them.
  log('ring radii (horizontal):', [16, 32, 43].map(k => { const d = 32 + 4.5 * Math.log(50 / k - 1); return f(Math.sqrt(d * d - 64)); }).join(', '));
  log('phone horizontal distance to towers:', [[-24, -18], [24, -18], [0, 24]].map(t => f(Math.hypot(4 - t[0], 2 - t[1]))).join(', '));
  // Step 1 notice: near Tower A, expected rate.
  log('Tower A expected rate at 12 units:', f(towerModel(-12, -18, 0).p, 3), 'at the tower:', f(towerModel(-24, -18, 0).p, 3));
  // Search for other local maxima / stationary points on the map (Tri).
  const ends = new Map();
  for (let x = -38; x <= 38; x += 4) for (let y = -38; y <= 38; y += 4) {
    const e = climb(M, [x, y], 0.2, 20000);
    if (Math.max(...e.map(Math.abs)) > 60) continue;
    ends.set(e.map(v => v.toFixed(1)).join(','), (ends.get(e.map(v => v.toFixed(1)).join(',')) || 0) + 1);
  }
  log('Tri: endpoints of small-step ascent from a 20x20 grid of starts:', [...ends].map(([k, n]) => `(${k})×${n}`).join(' '));
}

log('\n== Phone (Collinear towers (-26,0), (0,0), (26,0), counts from phone (4,2))');
{
  setTowers([[-26, 0], [0, 0], [26, 0]]);
  const ks = [0, 1, 2].map(i => Math.round(50 * towerModel(4, 2, i, 0).p));
  const C = (x, y) => model(x, y, 3, ks);
  log('rounded expected counts', ks.join(', '));
  const up = climb(C, [4, 2], 0.2), down = climb(C, [4, -2], 0.2);
  log('two peaks:', pt(up), f(C(...up).score, 3), 'and', pt(down), f(C(...down).score, 3));
  const path = computedPath([-12, 0], C, 0.5);
  const e = path.at(-1);
  log('Run α=0.5 from (-12,0):', path.length - 1, 'steps, ends', pt(e), '|grad|', Math.hypot(...C(...e).grad).toExponential(1), 'Hessian eig', hess(C, e).map(v => f(v, 3)).join(', '));
}
