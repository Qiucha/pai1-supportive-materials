// Week 4 faithfulness checks (#64). Run: node research/week4-verify.js
// Cuts the boat data and score/sigmoid functions out of lessons/week4.js and
// prototype/week4-boat.js (via git show) as text and runs them unchanged.
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const live = fs.readFileSync(path.join(root, 'lessons/week4.js'), 'utf8');
let proto = null;
try { proto = execSync('git show origin/prototype/week4-boat:prototype/week4-boat.js', { cwd: root, encoding: 'utf8' }); } catch (e) { /* branch not fetched */ }

function cut(src) {
  const boats = src.match(/var boats = (\[[\s\S]*?\n  \]);/)[1];
  const fns = ['sigmoid', 'score', 'signed'].map(n => src.match(new RegExp('function ' + n + '\\([^)]*\\) \\{.*\\}'))[0]).join('\n');
  return new Function(fns + '\nreturn { boats: ' + boats + ', sigmoid, score, signed };')();
}
const L = cut(live);
const { boats, sigmoid, score } = L;
const S = [3, -2, -0.5];
const f3 = n => n.toFixed(3), f4 = n => n.toFixed(4);
const match = w => boats.filter(b => (score(b, w) >= 0) === b.label).length;
const log = console.log;

log('== Data');
if (proto) {
  const P = cut(proto);
  log('prototype boats identical to week4.js:', JSON.stringify(P.boats) === JSON.stringify(boats));
}
log('known sailboats:', boats.filter(b => b.label).length, 'of', boats.length);

log('\n== Matches (spec #20 facts)');
log('matches at start (3, -2, -0.5):', match(S));
let best = 0, bestCount = 0, bestEx = null;
const grid = []; for (let i = -50; i <= 50; i++) grid.push(i / 10);
for (const a of grid) for (const c of grid) for (const d of grid) {
  const m = match([a, c, d]);
  if (m > best) { best = m; bestCount = 0; bestEx = [a, c, d]; }
  if (m === best) bestCount++;
}
log('best on the slider grid (step 0.1, -5..5):', best, 'reached by', bestCount, 'settings, e.g.', bestEx);
// Any line at all (no slider limits): sweep directions, best threshold per direction.
let bestAny = 0;
for (let k = 0; k < 200000; k++) {
  const t = 2 * Math.PI * k / 200000, u = [Math.cos(t), Math.sin(t)];
  const proj = boats.map(b => ({ s: u[0] * b.x + u[1] * b.y, y: b.label })).sort((a, b) => a.s - b.s);
  // predict sailboat for s >= threshold; try thresholds between points and at ends
  for (let j = 0; j <= proj.length; j++) {
    let m = 0;
    proj.forEach((p, i) => { if ((i >= j) === p.y) m++; });
    if (m > bestAny) bestAny = m;
  }
}
log('best over every line in the plane (200k directions):', bestAny);

log('\n== Sailboat with a cabin (boat 2)');
const sc = boats[1];
log('z at start:', score(sc, S).toFixed(4), 'p:', f3(sigmoid(score(sc, S))));
for (const w1 of [3.1, 3.2, 3.3]) {
  const w = [Number(String(w1)), -2, -0.5], z = score(sc, w);
  log('  w1 =', w1, 'z =', z, 'shown', L.signed(z), 'sailboat?', z >= 0);
}
log('flip without Reset: at w1 3, b -0.5, sailboat once w2 >=', ((0.5 - 3 * 0.55) / 0.65).toFixed(3));

log('\n== Step 1 (zero-rating) and pivot');
log('open sailboat z = w1*0.9 + b, independent of w2; start z =', score(boats[0], S), 'p =', f3(sigmoid(score(boats[0], S))));
log('line meets cabin 0 at mast -b/w1 =', f4(0.5 / 3));
let side = true;
for (const w2 of grid) if (score(boats[0], [3, w2, -0.5]) < 0) side = false;
log('open sailboat stays a sailboat for every w2 at w1 3, b -0.5:', side);

log('\n== Check 1 (w2 -2 -> -3)');
[1, 0].forEach(i => log(' ', boats[i].name, 'p', f3(sigmoid(score(boats[i], S))), '->', f3(sigmoid(score(boats[i], [3, -3, -0.5])))));

log('\n== Check 2 / step 3 (bias -0.5 -> 0)');
const flips = boats.filter(b => (score(b, S) >= 0) !== (score(b, [3, -2, 0]) >= 0)).map(b => b.name);
log('  flips:', flips.join(', '));
log('  every probability rises:', boats.every(b => sigmoid(score(b, [3, -2, 0])) > sigmoid(score(b, S))));
log('  matches before/after:', match(S), match([3, -2, 0]));

log('\n== Math section and Going deeper');
log('sigma(-0.15) =', f4(sigmoid(-0.15)), ' logit(p) == z:', Math.abs(Math.log(sigmoid(-0.15) / (1 - sigmoid(-0.15))) + 0.15) < 1e-12);
const pOpen = sigmoid(score(boats[0], S)), pMotor = sigmoid(score(boats[2], S));
log('open sailboat p =', f3(pOpen), ' cabin motorboat p =', f3(pMotor), ' 1-p =', f3(1 - pMotor));
const avg = (Math.log(pOpen) + Math.log(1 - pMotor)) / 2;
log('two-boat average log =', f4(avg), ' exp =', f4(Math.exp(avg)), ' sqrt(product) =', f4(Math.sqrt(pOpen * (1 - pMotor))));
log('sigma(-0.5) =', f3(sigmoid(-0.5)), ' sigma(0.35) =', f3(sigmoid(0.35)), ' logit(0.6) =', f4(Math.log(0.6 / 0.4)));
// Adding 0.5 to bias at threshold 0.5 vs threshold sigma(-0.5): count disagreements on the slider grid.
let tie = 0, real = 0;
for (const a of grid) for (const c of grid) for (const b of boats) {
  const z0 = score(b, [a, c, -0.5]);
  if ((z0 + 0.5 >= 0) !== (sigmoid(z0) >= sigmoid(-0.5))) { if (Math.abs(z0 + 0.5) < 1e-12) tie++; else real++; }
}
log('bias +0.5 at t 0.5 vs t sigma(-0.5): disagreements', real, '(plus', tie, 'float ties at z = 0 exactly)');

// Average log-likelihood, its gradient (page formula) vs finite differences.
function avgLL(w) {
  return boats.reduce((s, b) => { const p = sigmoid(score(b, w)); return s + (b.label ? Math.log(p) : Math.log(1 - p)); }, 0) / boats.length;
}
function grad(w) {
  const g = [0, 0, 0];
  boats.forEach(b => { const r = (b.label ? 1 : 0) - sigmoid(score(b, w)); g[0] += r * b.x; g[1] += r * b.y; g[2] += r; });
  return g.map(v => v / boats.length);
}
let maxErr = 0;
for (const w of [S, [0, 0, 0], [1, -4, 2], [-3, 2.5, 0.7]]) {
  const g = grad(w);
  for (let j = 0; j < 3; j++) {
    const h = 1e-6, wp = w.slice(), wm = w.slice(); wp[j] += h; wm[j] -= h;
    maxErr = Math.max(maxErr, Math.abs((avgLL(wp) - avgLL(wm)) / (2 * h) - g[j]));
  }
}
log('page update-rule gradient vs finite differences, max error:', maxErr.toExponential(1));
log('average log-likelihood at start:', f4(avgLL(S)));

// Fit by the page's own gradient ascent, then polish with Newton steps.
let w = [0, 0, 0];
for (let it = 0; it < 200000; it++) { const g = grad(w); w = w.map((v, j) => v + 2 * g[j]); }
for (let it = 0; it < 50; it++) {
  const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], g = grad(w);
  boats.forEach(b => { const p = sigmoid(score(b, w)), v = [b.x, b.y, 1]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) H[i][j] -= p * (1 - p) * v[i] * v[j] / boats.length; });
  // solve H d = -g (3x3, Cramer)
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(H), d = [0, 1, 2].map(k => det(H.map((row, i) => row.map((v, j) => j === k ? -g[i] : v))) / D);
  w = w.map((v, j) => v + d[j]);
}
log('maximum-likelihood fit (w1, w2, b):', w.map(f3).join(', '), ' |grad| =', Math.hypot(...grad(w)).toExponential(1));
log('  average log-likelihood at the fit:', f4(avgLL(w)), ' matches at the fit:', match(w));
log('  inside the -5..5 sliders:', w.every(v => Math.abs(v) <= 5));
const wr = w.map(v => Math.round(v * 10) / 10);
log('  nearest slider setting', wr.join(', '), 'matches', match(wr));
// One peak: the Hessian of the average log-likelihood is -(1/n) sum p(1-p) v v^T, negative definite here.
{
  const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  boats.forEach(b => { const p = sigmoid(score(b, w)), v = [b.x, b.y, 1]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) H[i][j] -= p * (1 - p) * v[i] * v[j] / boats.length; });
  const m1 = H[0][0], m2 = H[0][0] * H[1][1] - H[0][1] * H[1][0];
  const m3 = H[0][0] * (H[1][1] * H[2][2] - H[1][2] * H[2][1]) - H[0][1] * (H[1][0] * H[2][2] - H[1][2] * H[2][0]) + H[0][2] * (H[1][0] * H[2][1] - H[1][1] * H[2][0]);
  log('  Hessian leading minors at the fit (negative definite needs -, +, -):', [m1, m2, m3].map(v => v.toExponential(2)).join(', '));
}
let far = 0;
for (const w0 of [[5, 5, 5], [-5, -5, -5], [-5, 5, 0], [5, -5, 2], [0, 0, 0]]) {
  let v = w0.slice();
  for (let it = 0; it < 300000; it++) { const g = grad(v); v = v.map((x, j) => x + 2 * g[j]); }
  far = Math.max(far, Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]));
}
log('  gradient ascent from 5 different starts: farthest end point from the fit', far.toExponential(1));
log('dataset log-odds log(6/6) =', Math.log(6 / 6), ' but fitted b =', f3(w[2]), '(bias need not equal marginal log-odds)');
log('\n== Recall, specificity, precision (threshold 0.5)');
function rates(w) {
  let tp = 0, fn = 0, tn = 0, fp = 0;
  boats.forEach(b => { const yes = score(b, w) >= 0; if (b.label) yes ? tp++ : fn++; else yes ? fp++ : tn++; });
  return 'recall ' + tp + '/' + (tp + fn) + ', specificity ' + tn + '/' + (tn + fp) + ', precision ' + tp + '/' + (tp + fp);
}
log('  start (b -0.5):', rates(S));
log('  bias 0        :', rates([3, -2, 0]));
log('  bias 0.5      :', rates([3, -2, 0.5]));

// Cross-check (not run here): uv run --no-project --with scikit-learn python, sklearn 1.9.1,
// LogisticRegression(C=1.0) -> coef [0.513, -0.294], intercept -0.111, 7 matches;
// LogisticRegression(C=np.inf) -> coef [3.252, -0.580], intercept -1.324, 8 matches.
// scikit-learn's default LogisticRegression (L2, C = 1, intercept not penalised) minimises
// mean NLL + (1/2)||w||^2 / (n C). Plain gradient descent on that cost.
let r = [0, 0, 0];
for (let it = 0; it < 400000; it++) {
  const g = grad(r); // ascent direction of mean log-likelihood
  r = [r[0] + 1 * (g[0] - r[0] / boats.length), r[1] + 1 * (g[1] - r[1] / boats.length), r[2] + 1 * g[2]];
}
log('\n== scikit-learn default (L2, C = 1) fit:', r.map(f3).join(', '), ' matches', match(r));
