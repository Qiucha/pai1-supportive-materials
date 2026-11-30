(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const N = 10, P = 1 / 2;
  const MODEL = (() => { const r = []; let c = 1; for (let k = 0; k <= N; k++) { r.push(c * P ** k * (1 - P) ** (N - k)); c = c * (N - k) / (k + 1); } return r; })();
  const S = { batches: 0, counts: Array(N + 1).fill(0), model: false };
  const freq = () => S.counts.map(c => S.batches ? c / S.batches : 0);
  const gap = () => freq().reduce((s, f, k) => s + Math.abs(f - MODEL[k]), 0) / (N + 1) * 100;
  const pct = v => (v * 100).toFixed(1) + '%';

  // ---------- Lab ----------
  function render() {
    const W = 660, H = 460, L = 56, R = W - 14, T = 18, B = H - 58, step = (R - L) / (N + 1);
    // The scale fits the tallest bar or outline, with a 40% floor.
    const f = freq(), top = Math.min(1, Math.max(0.4, Math.ceil(Math.max(...f, ...(S.model ? MODEL : [0])) * 10) / 10));
    const y = v => B - v / top * (B - T);
    let m = '<g class="axis">';
    for (let t = 0; t <= 4; t++) { const v = top * t / 4; m += `<path class="grid" d="M${L} ${y(v)}H${R}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${Math.round(v * 100)}%</text>`; }
    for (let k = 0; k <= N; k++) {
      const x = L + step * (k + 0.5), ow = step * 0.7, bw = step * 0.34;
      if (S.batches) m += `<rect class="bar" x="${x - bw / 2}" y="${y(f[k])}" width="${bw}" height="${B - y(f[k])}"/>`;
      if (S.model) m += `<rect class="outline" x="${x - ow / 2}" y="${y(MODEL[k])}" width="${ow}" height="${B - y(MODEL[k])}"/>`;
      m += `<text x="${x}" y="${B + 20}" text-anchor="middle">${k}</text>`;
    }
    m += `<text x="${(L + R) / 2}" y="${H - 10}" text-anchor="middle">Number of even rolls in a batch of 10</text></g>`;
    $('evens-chart').innerHTML = m;
    $('evens-values').tBodies[0].innerHTML = S.counts.map((c, k) => `<tr><th scope="row">${k}</th><td>${c}</td><td>${S.batches ? pct(f[k]) : 'none yet'}</td><td>${S.model ? pct(MODEL[k]) : 'hidden'}</td></tr>`).join('');
    $('evens-batches').textContent = S.batches ? `${S.batches} ${S.batches === 1 ? 'batch' : 'batches'} of 10 rolls` : 'No batches yet';
    $('evens-gap-text').innerHTML = !S.model ? 'Average gap between bars and outlines: show the model outlines to measure it.'
      : S.batches ? `Average gap between bars and outlines: <span class="num">${gap().toFixed(1)} points</span>`
      : 'Average gap between bars and outlines: roll a batch to measure it.';
    // While the outlines are hidden, the legend doesn't name the model, so step 1's answer stays hidden.
    $('legend-model').hidden = !S.model; $('legend-hidden').hidden = S.model;
    $('model-on').checked = S.model;
  }
  function announce(t) { $('evens-status').textContent = t; }
  function clear() { S.batches = 0; S.counts = Array(N + 1).fill(0); }
  function roll(n) {
    for (let b = 0; b < n; b++) { let s = 0; for (let r = 0; r < N; r++) if ((Math.floor(Math.random() * 6) + 1) % 2 === 0) s++; /* faces 2, 4, 6 */ S.counts[s]++; }
    S.batches += n; render();
    announce(`Rolled ${n} ${n === 1 ? 'batch' : 'batches'}. ${S.batches} in all.${S.model ? ' Average gap ' + gap().toFixed(1) + ' points.' : ''}`);
  }
  // The guide checks a step's setup when the learner acts. A step's own action can undo its setup
  // (Roll 1 batch ends "no batches yet"), so the check uses the state from just before the action,
  // then a second event repaints the strip with the state after it.
  let before = null;
  const B = () => before || S;
  function act(change, e) {
    const prev = { batches: S.batches, model: S.model };
    change();
    before = prev; Gd.event(Object.assign({ was: prev.batches }, e)); before = null;
    Gd.event({ type: 'sync' });
  }
  $('roll-one').onclick = () => act(() => roll(1), { type: 'roll', n: 1 });
  $('roll-hundred').onclick = () => act(() => roll(100), { type: 'roll', n: 100 });
  $('model-on').onchange = e => act(() => { S.model = e.target.checked; render(); announce(S.model ? 'Model outlines shown: they peak at 5.' : 'Model outlines hidden.'); }, { type: 'model' });
  $('reset-die').onclick = () => act(() => { clear(); render(); announce('Reset. No batches yet.'); }, { type: 'reset' });

  // ---------- Guide (approved script, ticket #18) ----------
  // A step with several setup conditions points at the first one not yet met, in the order listed.
  function setups(list) {
    const first = () => list.find(c => !c[0]()) || list[0];
    return { setup: () => list.every(c => c[0]()), get setupTarget() { return first()[1]; }, get setupText() { return first()[2]; } };
  }
  const MODEL_ON = [() => B().model, 'show-model', 'First, turn on Show model outlines.'];
  const NO_BATCHES = [() => B().batches === 0, 'reset-die', 'First, press Reset.'];
  const SCRIPT = {
    steps: [
      Object.assign(setups([[() => !B().model, 'show-model', 'First, turn off Show model outlines.']]), {
        predict: { q: 'Counting evens in 10 rolls: which model?', choices: ['Bernoulli', 'Binomial'], answer: 'Binomial' },
        text: 'Each roll is even with probability 1/2. Turn on Show model outlines.',
        target: 'show-model', highlight: ['show-model', 'evens-chart', 'evens-legend'],
        done: e => e.type === 'model' && S.model,
        notice: "A count over 10 rolls is Binomial; one roll's yes or no is Bernoulli. It peaks at 5, balanced." }),
      Object.assign(setups([MODEL_ON, NO_BATCHES]), {
        predict: { q: "After 1 batch, how tall is its count's bar?", choices: ['Near its outline', '100% of batches'], answer: '100% of batches' },
        text: 'Each batch rolls a die 10 times and counts the even rolls. Press Roll 1 batch.',
        target: 'roll-one', highlight: ['roll-one', 'evens-chart', 'evens-gap'],
        done: e => e.type === 'roll' && e.n === 1 && e.was === 0,
        notice: 'Your 1 batch landed on one count, so that bar holds 100% of your batches. The gap is large.' }),
      Object.assign(setups([MODEL_ON]), {
        predict: { q: 'After 100 more batches, do bars match outlines?', choices: ['Exactly', 'Close, not exactly'], answer: 'Close, not exactly' },
        text: 'Press Roll 100 batches.',
        target: 'roll-hundred', highlight: ['roll-hundred', 'evens-chart', 'evens-gap'],
        done: e => e.type === 'roll' && e.n === 100,
        notice: 'The bars sit close to the outlines, not on them. The gap falls to a few points.' }),
      Object.assign(setups([MODEL_ON, NO_BATCHES]), {
        predict: { q: 'Roll 100 batches again. Same bars as before?', choices: ['Same', 'Different'], answer: 'Different' },
        text: 'Press Roll 100 batches.',
        target: 'roll-hundred', highlight: ['roll-hundred', 'evens-chart', 'evens-gap'],
        done: e => e.type === 'roll' && e.n === 100 && e.was === 0,
        notice: 'New bars, same outlines: each sample varies, but the model stays fixed.' }),
    ],
    open: 'How many batches until the gap stays under 1 point? Does it ever reach 0?',
  };
  const Gd = PAI.guide({
    lab: $('evens'), id: 'w2-even-rolls', script: SCRIPT,
    reset: () => { clear(); S.model = false; render(); announce('No batches yet.'); },
    nextLab: { href: '#fit-title', label: 'Next lab: Fit the hidden yes rate', focus: $('fit-title') }
  });
  render();
})();
