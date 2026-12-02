// Week 5 faithfulness checks (#77). Run: node research/week5-verify.js [path/to/mnist-dir]
// Loads lessons/week5-weights.js and cuts the Attack module out of lessons/week5.js
// as text, then runs both unchanged. If a directory holding the MNIST test files
// (t10k-* and optionally train-* idx files, uncompressed, e.g. from
// https://ossci-datasets.s3.amazonaws.com/mnist/) is given, it also re-measures accuracy.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'lessons/week5-weights.js'), 'utf8'), { window: win });
const net = win.CENTERPIECE;
const src = fs.readFileSync(path.join(root, 'lessons/week5.js'), 'utf8');
const attackSrc = src.match(/const Attack = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const Attack = new Function(attackSrc + '\nreturn Attack;')();
const samples = net.samples.map(s => Uint8Array.from(s, Number));
const log = console.log;
const sig = z => 1 / (1 + Math.exp(-z));
const f = (n, d = 4) => n.toFixed(d);

log('== Network');
log('W1', net.W1.length, 'x', net.W1[0].length, '| b1', net.b1, '| w2', net.w2, '| b2', net.b2, '| testAccuracy', net.testAccuracy);
const flat = net.W1.flat();
log('input weights exactly 0:', flat.filter(v => v === 0).length, 'of', flat.length);
const loud = Attack.loudestDisagreer(net);
log('loudest disagreer: h' + (loud + 1), '| negative output weights:', net.w2.map((v, k) => v < 0 ? 'h' + (k + 1) : null).filter(Boolean).join(', '));

// Re-rank after every addition (greedy, not in the page) for comparison.
function rerank(rankFn, x0, cap = 784) {
  const y = x0.slice(); let n = 0;
  while (n < cap) {
    const j = rankFn(net, y).order[0];
    if (j === undefined) return Infinity;
    y[j] = 1; n++;
    if (Attack.forward(net, y).p < 0.5) return n;
  }
  return Infinity;
}
function combination(n, k) { let o = 1n; for (let i = 1; i <= k; i++) o = (o * BigInt(n - k + i)) / BigInt(i); return o; }

log('\n== Samples and strategies (ranked once at the start, as the page does)');
samples.forEach((x, i) => {
  const r = Attack.forward(net, x);
  const dark = x.filter(v => !v).length;
  const ev = Attack.tryEvery(net, x), ne = Attack.chaseNeuron(net, x), gr = Attack.gradient(net, x);
  const c = [ev, ne, gr].map(s => Attack.pixelsToFool(net, x, s.order));
  const rr = [Attack.tryEvery, Attack.gradient].map(fn => rerank(fn, x));
  log('Sample ' + (i + 1) + ': ink ' + (784 - dark) + ', dark ' + dark + ', p ' + f(r.p, 6) +
    ', h [' + r.h.map(v => f(v)).join(', ') + ']');
  log('  pixels to p<0.5: every ' + c[0] + ' (' + ev.passes + ' passes), neuron ' + c[1] + ', gradient ' + c[2] +
    ' | re-ranked each step: every ' + rr[0] + ', gradient ' + rr[1]);
  log('  C(' + dark + ',20) = ' + combination(dark, 20));
});

log('\n== Gradient check (sample 1): analytic d log p / dx_j vs central difference on a relaxed pixel');
{
  const x = Float64Array.from(samples[0]);
  const g = Attack.gradient(net, samples[0]).grad;
  const fw = y => { const h = net.W1.map((w, k) => sig(net.b1[k] + w.reduce((a, wj, j) => a + wj * y[j], 0))); return sig(net.b2 + h.reduce((a, v, k) => a + net.w2[k] * v, 0)); };
  let maxErr = 0; const eps = 1e-6;
  for (let j = 0; j < 784; j += 7) {
    const a = x.slice(), b = x.slice(); a[j] += eps; b[j] -= eps;
    maxErr = Math.max(maxErr, Math.abs((Math.log(fw(a)) - Math.log(fw(b))) / (2 * eps) - g[j]));
  }
  log('max |error| over 112 pixels:', maxErr.toExponential(2));
  // How well does the linear prediction match a real 0 -> 1 flip for the top gradient pixels?
  const p0 = fw(x); const ord = Attack.gradient(net, samples[0]).order.slice(0, 5);
  ord.forEach(j => { const y = x.slice(); y[j] = 1; log('  pixel ' + j + ': predicted d log p ' + g[j].toExponential(3) + ', actual ' + (Math.log(fw(y)) - Math.log(p0)).toExponential(3)); });
}

log('\n== Single-pixel reach: lowest p from adding any one pixel, per sample');
samples.forEach((x, i) => {
  const ev = Attack.tryEvery(net, x); const y = x.slice(); y[ev.order[0]] = 1;
  log('Sample ' + (i + 1) + ': best single pixel gives p ' + f(Attack.forward(net, y).p, 4));
});

const dir = process.argv[2];
if (dir) {
  // Same measure on the training set, if present, to compare train and test.
  for (const [name, pre] of [['test', 't10k'], ['train', 'train']]) {
    const ip = path.join(dir, pre + '-images-idx3-ubyte');
    if (!fs.existsSync(ip)) continue;
    log('\n== MNIST ' + name + ' set (binarised at > 127)');
    const img = fs.readFileSync(ip);
    const lab = fs.readFileSync(path.join(dir, pre + '-labels-idx1-ubyte'));
    const N = lab.readUInt32BE(4);
    let right = 0, tp = 0, fn = 0, fp = 0, threes = 0, ll = 0; const found = new Array(samples.length).fill(-1);
    for (let i = 0; i < N; i++) {
      const x = new Uint8Array(784);
      for (let j = 0; j < 784; j++) x[j] = img[16 + i * 784 + j] > 127 ? 1 : 0;
      const y = lab[8 + i] === 3, p = Attack.forward(net, x).p, yes = p >= 0.5;
      ll += Math.log(y ? p : 1 - p);
      if (y) threes++;
      if (yes === y) right++; if (y && yes) tp++; if (y && !yes) fn++; if (!y && yes) fp++;
      if (name === 'test') samples.forEach((s, k) => { if (found[k] < 0 && s.every((v, j) => v === x[j])) found[k] = i; });
    }
    log('N', N, '| accuracy', f(100 * right / N, 2) + '%', '| threes', threes, '| always-"no" baseline', f(100 * (N - threes) / N, 2) + '%', '| avg log-likelihood', f(ll / N));
    log('recall on 3s', f(tp / (tp + fn)), '| precision', f(tp / (tp + fp)));
    if (name === 'test') log('samples found in test set at index:', found.join(', '));
  }
}
