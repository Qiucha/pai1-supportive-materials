(function () {
  'use strict';
  const $ = id => document.getElementById(id);

  // ---------- Data: one reproducible survey (LCG seed 20261103, a fresh shared count for each person) ----------
  let seed = 20261103;
  const rand = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  const shared = () => { let t = 0; for (let i = 0; i < 4; i++) if (rand() < 0.45) t++; return t; };
  const control = [0, 0, 0, 0, 0, 0], treatment = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 457; i++) control[shared()]++;
  for (let j = 0; j < 467; j++) { const h = shared(); treatment[h + (rand() < 0.237 ? 1 : 0)]++; }
  const sum = counts => counts.reduce((s, c, k) => s + c * k, 0);
  const controlMean = sum(control) / 457, treatmentMean = sum(treatment) / 467, difference = treatmentMean - controlMean;
  const share = treatment.map(c => c / 467);

  // ---------- Model: A = H + S, H ~ Bin(4, 0.45), S ~ Ber(p_s) ----------
  const H = (() => { const r = []; let c = 1; for (let k = 0; k <= 4; k++) { r.push(c * 0.45 ** k * 0.55 ** (4 - k)); c = c * (4 - k) / (k + 1); } return r; })();
  const model = ps => [0, 1, 2, 3, 4, 5].map(k => (1 - ps) * (H[k] || 0) + ps * (H[k - 1] || 0));
  const S = { rate: 50 };
  const ps = () => S.rate / 100;
  const gapAt = rate => model(rate / 100).reduce((s, p, k) => s + Math.abs(p - share[k]), 0) / 6 * 100;
  const signed = v => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1);
  const tex = (el, s) => { if (window.katex) window.katex.render(s, el, { throwOnError: false }); else el.textContent = s; };

  // ---------- Lab ----------
  function render() {
    const m = model(ps()), W = 660, Ht = 440, L = 56, R = W - 14, T = 30, B = Ht - 58, step = (R - L) / 6;
    const top = 0.4, y = v => B - v / top * (B - T); // fixed 0–40% scale: the tallest bar or outline is under 37%
    let s = '<g class="axis">';
    for (let t = 0; t <= 4; t++) { const v = top * t / 4; s += `<path class="grid" d="M${L} ${y(v)}H${R}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${Math.round(v * 100)}%</text>`; }
    for (let k = 0; k <= 5; k++) {
      const x = L + step * (k + 0.5), ow = step * 0.66, bw = step * 0.32, a = y(share[k]), b = y(m[k]), gx = x + step * 0.4;
      s += `<rect class="bar" x="${x - bw / 2}" y="${a}" width="${bw}" height="${B - a}"/>`;
      s += `<rect class="outline" x="${x - ow / 2}" y="${b}" width="${ow}" height="${B - b}"/>`;
      s += `<path class="bracket" d="M${gx - 4} ${a}H${gx}V${b}H${gx - 4}"/>`;
      s += `<text class="glabel" x="${x}" y="${Math.min(a, b) - 9}" text-anchor="middle">${signed(m[k] - share[k])}</text>`;
      s += `<text x="${x}" y="${B + 20}" text-anchor="middle">${k}</text>`;
    }
    s += `<text x="${(L + R) / 2}" y="${Ht - 12}" text-anchor="middle">Total a treatment person reported (0–5)</text></g>`;
    $('rate-chart').innerHTML = s;
    $('rate-out').textContent = S.rate + '%';
    $('rate-target').textContent = treatmentMean.toFixed(3);
    $('rate-predicted').textContent = (1.8 + ps()).toFixed(3);
    tex($('model-mean'), 'E[A] = 1.80 + p_s = 1.80 + ' + ps().toFixed(2) + ' = ' + (1.8 + ps()).toFixed(2));
    $('rate-gap-text').innerHTML = `Average gap between bars and outlines: <span class="num">${gapAt(S.rate).toFixed(1)} points</span>`;
    $('rate-values').tBodies[0].innerHTML = treatment.map((c, k) => `<tr><th scope="row">${k}</th><td>${c}</td><td>${(share[k] * 100).toFixed(1)}%</td><td>${(m[k] * 100).toFixed(1)}%</td><td>${signed(m[k] - share[k])} points</td></tr>`).join('');
    $('rate').value = S.rate;
  }
  let sayTimer = 0;
  function announceSoon() {
    window.clearTimeout(sayTimer);
    sayTimer = window.setTimeout(() => { $('rate-status').textContent = `Rate ${S.rate}%. Your mean ${(1.8 + ps()).toFixed(3)}, target ${treatmentMean.toFixed(3)}. Average gap ${gapAt(S.rate).toFixed(1)} points.`; }, 400);
  }
  // Step 3 counts the drag down only after the rate has been 40% or more during that step.
  let armed = false;
  $('rate').addEventListener('input', e => {
    const was = S.rate;
    S.rate = Number(e.target.value);
    if (was >= 40) armed = true;
    render(); announceSoon();
    Gd.event({ type: 'rate', was });
  });

  // ---------- Guide (approved script, ticket #19) ----------
  // The displayed means (three decimals) agree to within 0.005 at 18% and 19%.
  const meansAgree = () => Math.abs(Number((1.8 + ps()).toFixed(3)) - Number(treatmentMean.toFixed(3))) <= 0.0051;
  const SCRIPT = {
    steps: [
      { predict: { q: 'Drag the slider. What moves?', choices: ['Bars', 'Outlines'], answer: 'Outlines' },
        text: 'In Count even rolls, the model stayed fixed and the batches piled up. Here the survey stays fixed. Drag the slider.',
        target: 'rate-ctl', highlight: ['rate-ctl', 'rate-chart', 'rate-means'],
        done: e => e.type === 'rate' && e.was !== S.rate,
        notice: "Only the outlines and your model's mean move. The survey's bars and the target mean stay fixed." },
      { predict: { q: 'Which rate makes the two means match?', choices: ['About 20%', 'About 50%'], answer: 'About 20%' },
        text: "Drag the slider until your model's mean is as close as you can get to the target.",
        target: 'rate-ctl', highlight: ['rate-ctl', 'rate-means', 'rate-model'],
        done: e => e.type === 'rate' && meansAgree(),
        notice: 'At 18% or 19%, the two means agree to within 0.005. That is the rate our model fits best.' },
      { enter: () => { armed = false; },
        setup: () => armed || S.rate >= 40, setupTarget: 'rate-ctl', setupText: 'First, drag the slider up to 40% or more.',
        predict: { q: 'Is the average gap smallest near the same rate?', choices: ['Yes', 'No'], answer: 'Yes' },
        text: 'Now drag the slider slowly down to 0% and watch the average gap.',
        target: 'rate-ctl', highlight: ['rate-ctl', 'rate-chart', 'rate-gap'],
        done: e => e.type === 'rate' && armed && S.rate <= 5,
        notice: 'The gap fell, bottomed out near 18%, then rose again. Matching the means also fits the bars best.' },
    ],
    open: 'Can any rate bring the average gap down to 0? Why not?',
  };
  const Gd = PAI.guide({
    lab: $('fit'), id: 'w2-hidden-yes-rate', script: SCRIPT,
    reset: () => { S.rate = 50; armed = false; render(); $('rate-status').textContent = 'Rate 50%.'; }
  });

  // ---------- Fixed pieces of the lab and check 3 ----------
  tex($('ps-label'), 'p_s');
  tex($('model-sum'), 'A = H + S');
  tex($('model-parts'), 'H \\sim \\mathrm{Bin}(4,\\,0.45),\\quad S \\sim \\mathrm{Ber}(p_s)');
  $('control-mean').textContent = controlMean.toFixed(3);
  $('sample-estimate').textContent = 'The simulated sample estimate is ' + (difference * 100).toFixed(1) + '%. We subtract the control sample mean of ' + controlMean.toFixed(3) + ' from the treatment sample mean of ' + treatmentMean.toFixed(3) + '.';
  $('exact-estimate').textContent = 'Using the exact totals, ' + sum(treatment) + '/467 minus ' + sum(control) + '/457 equals ' + difference.toFixed(4) + ', or ' + (difference * 100).toFixed(2) + '%. With about 460 people per list, this difference-in-means estimate typically misses the true rate by about 7 percentage points.';
  render();
})();
