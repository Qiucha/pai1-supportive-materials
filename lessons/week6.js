// Week 6 audit lab: four tests behind tabs, one guide (spec #22, amended by #89).
// Layout and guide are shared (shared/lab.css, shared/guide.js).
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const lab = $('audit');
  const text = (x, y, value, anchor, cls) =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + value + '</text>';
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).replace(/[-0-9]/g, c => SUP[c]);

  // ---------- State (spec names): case, cutoff, dataset, stickers, prob, and seen for step 2 ----------
  const CASES = ['crash', 'misses', 'stop', 'calibration'];
  const START = { case: 'crash', cutoff: 57, dataset: 'bdd', stickers: 'off', prob: null };
  const S = Object.assign({ seen: new Set(), opened: null }, START);

  // ---------- Rare by chance? ----------
  const lambda = 57.876;
  const logMass = [-lambda];
  for (let j = 1; j <= 220; j++) logMass[j] = logMass[j - 1] + Math.log(lambda) - Math.log(j);
  function logSumRange(start, end) {
    let max = -Infinity, sum = 0;
    for (let i = start; i <= end; i++) if (logMass[i] > max) max = logMass[i];
    for (let i = start; i <= end; i++) sum += Math.exp(logMass[i] - max);
    return max + Math.log(sum);
  }
  const logTail = k => Math.min(0, logSumRange(0, k));
  // A probability as mantissa × 10^exponent, from its natural log, so a tiny tail never shows as 0.
  function sci(logValue, digits) {
    const log10 = logValue / Math.LN10;
    let exponent = Math.floor(log10), mantissa = Number(Math.pow(10, log10 - exponent).toFixed(digits));
    if (mantissa >= 10) { mantissa = 1; exponent += 1; }
    return { mantissa: mantissa.toFixed(digits), exponent };
  }
  function formatTail(k, lv) {
    const p = Math.exp(lv);
    if (p > 0.9999) { const u = sci(logSumRange(k + 1, 220), 2); return '1 &minus; ' + u.mantissa + ' &times; 10<sup>' + u.exponent + '</sup>'; }
    if (p >= 0.001) return p.toFixed(4);
    const s = sci(lv, 2);
    return s.mantissa + ' &times; 10<sup>' + s.exponent + '</sup>';
  }
  function crashReadout() {
    const k = S.cutoff, lv = logTail(k);
    return 'At the human rate, the chance of ' + (k === 0 ? 'zero crashes' : k + ' or fewer crashes') +
      ' is P(X &le; ' + k + ') &approx; ' + formatTail(k, lv) + '. The expected count stays at 57.876.';
  }
  function renderCrash() {
    const k = S.cutoff, lv = logTail(k), log10 = lv / Math.LN10;
    $('cutoff-k').value = k;
    $('cutoff-value').textContent = k;
    $('tail-result').innerHTML = crashReadout();
    // Counts 0-100 on a linear scale.
    const x0 = 56, bw = 5.76, yBase = 300, yScale = 4200; // 6% reaches y = 48
    let s = text(x0, 22, 'Chance of each crash count at the human rate') + '<path class="axis" d="M' + x0 + ' 36 V' + yBase + ' H636"/>';
    [0, 0.02, 0.04, 0.06].forEach(p => {
      const y = yBase - p * yScale;
      s += '<path class="grid" d="M' + x0 + ' ' + y + ' H636"/>' + text(x0 - 6, y + 5, (p * 100) + '%', 'end');
    });
    for (let i = 0; i <= 100; i++) {
      const h = Math.exp(logMass[i]) * yScale;
      s += '<rect class="' + (i <= k ? 'in' : 'out') + '" x="' + (x0 + 1 + i * bw).toFixed(2) + '" y="' + (yBase - h).toFixed(2) + '" width="4.6" height="' + h.toFixed(2) + '"/>';
    }
    [0, 20, 40, 60, 80, 100].forEach(n => { s += text(x0 + 3 + n * bw, yBase + 20, n, 'middle'); });
    const obs = x0 + 3 + 3 * bw, exp = x0 + 3 + lambda * bw;
    s += '<path class="mark" d="M' + obs + ' 70 V' + yBase + '"/>' + text(obs + 6, 66, 'Waymo: 3', 'start', 'mark-label');
    s += '<path class="expected" d="M' + exp + ' 40 V' + yBase + '"/>' + text(exp + 6, 50, 'Expected: 57.9');
    s += text((x0 + 636) / 2, 342, 'Number of crashes (filled: up to k = ' + k + ')', 'middle');
    $('crash-chart').innerHTML = s;
    // The same P(X ≤ k) on a log scale, ticks as powers of ten.
    const lx = v => x0 + (v + 26) / 26 * (620 - x0);
    s = text(x0, 18, 'P(X ≤ k) on a log scale') + '<path class="axis" d="M' + x0 + ' 44 H620"/>';
    [-25, -20, -15, -10, -5, 0].forEach(n => {
      s += '<path class="axis" d="M' + lx(n) + ' 39 V49"/>' + text(lx(n), 76, n === 0 ? '1' : '10' + sup(n), 'middle');
    });
    s += '<circle class="dot" cx="' + lx(Math.max(-26, log10)).toFixed(2) + '" cy="44" r="8"/>';
    $('tail-chart').innerHTML = s;
  }

  // ---------- Who gets missed? (Li et al., 2025, Fig. 3) ----------
  const DATASETS = {
    bdd: { name: 'BDD100K', adult: 5.2, child: 23.7, scene: 'BDD100K has road images from many drives, weathers and times of day. This drawing shows a road under clouds.', night: false, buildings: 2, cloud: true },
    city: { name: 'CityPersons', adult: 16.5, child: 48.9, scene: 'CityPersons has city street scenes with labeled pedestrians. This drawing shows pedestrians beside city buildings.', night: false, buildings: 5 },
    day: { name: 'EuroCity-Day', adult: 11.9, child: 55.0, scene: 'EuroCity-Day has daytime road scenes from European cities. This drawing shows a city street in daylight.', night: false, buildings: 3 },
    night: { name: 'EuroCity-Night', adult: 20.4, child: 54.4, scene: 'EuroCity-Night has nighttime road scenes from European cities. This drawing shows pedestrians under streetlights.', night: true, buildings: 4 }
  };
  const missReadout = d => 'Adults missed: ' + d.adult.toFixed(1) + '%. Children missed: ' + d.child.toFixed(1) + '%. Children minus adults: ' + (d.child - d.adult).toFixed(1) + ' points.';
  function renderMisses() {
    const d = DATASETS[S.dataset];
    lab.querySelectorAll('[name=dataset]').forEach(r => { r.checked = r.value === S.dataset; });
    $('miss-result').textContent = missReadout(d);
    $('scene-desc').textContent = 'Dataset: ' + d.name + '. ' + d.scene + ' Original drawing, not a study image.';
    const sky = d.night ? '#1b222c' : 'var(--card)', road = d.night ? '#333d4b' : 'var(--neutral)';
    const bldg = d.night ? '#2c3645' : 'var(--line)', person = d.night ? '#f3f6fa' : 'var(--ink)';
    let s = '<rect width="360" height="150" fill="' + sky + '"/><path d="M0 110 H360 V150 H0 Z" fill="' + road + '"/>';
    for (let b = 0; b < d.buildings; b++) s += '<rect x="' + (15 + b * 58) + '" y="' + (25 + b % 2 * 15) + '" width="40" height="80" fill="' + bldg + '"/>';
    s += '<circle cx="320" cy="24" r="14" fill="' + (d.night ? '#f4e3a3' : 'var(--chart-4)') + '"/>';
    if (d.cloud) s += '<path d="M200 36 Q210 5 230 20 Q255 5 262 36 Z" fill="var(--muted)"/>';
    if (d.night) s += '<path d="M290 110 V30 H267" stroke="#e2e8f0" stroke-width="3" fill="none"/><path d="M265 32 L244 106 H286 Z" fill="#f5d78e" opacity=".35"/>';
    s += '<g fill="' + person + '" stroke="' + person + '" stroke-width="4"><circle cx="140" cy="75" r="7"/><path d="M140 84 V105 M140 91 L128 98 M140 91 L151 98 M140 104 L132 119 M140 104 L148 119"/><circle cx="170" cy="91" r="5"/><path d="M170 97 V113 M170 103 L161 108 M170 103 L179 108 M170 112 L164 123 M170 112 L176 123"/></g>';
    s += '<rect x="6" y="122" width="' + (d.name.length * 8.6 + 14) + '" height="22" rx="4" class="scene-tag"/>' + text(13, 138, d.name, 'start', 'scene-tag-text');
    $('scene').querySelector('svg').innerHTML = s;
    const bx = 84, sc = 3.9;
    s = text(bx, 18, 'Labeled pedestrians YOLOX missed · ' + d.name) + '<path class="axis" d="M' + bx + ' 30 V164 H' + (bx + 100 * sc) + '"/>';
    [0, 25, 50, 75, 100].forEach(n => { s += '<path class="grid" d="M' + (bx + n * sc) + ' 30 V164"/>' + text(bx + n * sc, 186, n + '%', 'middle'); });
    [['Adults', d.adult, 'adult'], ['Children', d.child, 'child']].forEach(([label, v, cls], i) => {
      const y = 44 + i * 60;
      s += text(bx - 8, y + 26, label, 'end') + '<rect class="' + cls + '" x="' + bx + '" y="' + y + '" width="' + v * sc + '" height="40"/>' + text(bx + v * sc + 8, y + 26, v.toFixed(1) + '%');
    });
    $('miss-chart').innerHTML = s + text(bx + 50 * sc, 218, 'Share missed', 'middle');
  }

  // ---------- Can stickers fool it? (Eykholt et al., 2018, Tables 2 and 3) ----------
  const ATTACK = {
    off: 'Without stickers: all 15 lab photos and every drive-by frame read Stop.',
    on: 'With stickers: 15 of 15 lab photos (100%) and 84.8% of drive-by frames read Speed Limit 45.'
  };
  function renderStop() {
    const on = S.stickers === 'on';
    lab.querySelectorAll('[name=stickers]').forEach(r => { r.checked = r.value === S.stickers; });
    $('attack-result').textContent = ATTACK[S.stickers];
    let s = '<path d="M87 24 H157 L205 72 V142 L157 190 H87 L39 142 V72 Z" class="sign"/>' +
      '<text x="122" y="117" text-anchor="middle" class="sign-word">STOP</text>';
    if (on) s += '<path d="M58 59 l28 -6 7 14 -26 7 Z M163 133 l23 -7 -5 24 -21 -2 Z M96 146 l30 -3 2 12 -30 4 Z" class="sticker"/>';
    s += '<path class="axis" d="M222 80 H255 M222 150 H255"/>';
    s += text(265, 76, 'Human reading') + text(265, 102, 'Stop', 'start', 'reading');
    s += text(265, 146, 'Classifier') + text(265, 172, on ? 'Speed Limit 45' : 'Stop', 'start', 'reading' + (on ? ' fooled' : ''));
    s += text(122, 232, on ? 'Stickers on' : 'No stickers', 'middle', 'caption');
    $('sign-figure').innerHTML = s;
  }

  // ---------- Does 80% mean 80%? (made-up data: right 0.75 times as often as the model says) ----------
  const right = p => p * 0.75;
  function calReadout() {
    if (S.prob == null) return 'Choose a probability to see how often the model was right.';
    const r = right(S.prob);
    return 'Model said ' + S.prob + '%. Pedestrian ' + r + '% of the time (' + r + ' of 100). Overconfident by ' + (S.prob - r) + ' points.';
  }
  function renderCalibration() {
    lab.querySelectorAll('[name=prob]').forEach(r => { r.checked = S.prob != null && Number(r.value) === S.prob; });
    $('cal-result').textContent = calReadout();
    const x0 = 86, y0 = 408, sc = 3.5, X = v => x0 + v * sc, Y = v => y0 - v * sc;
    let s = text(x0 - 40, 26, 'How often it was a pedestrian') + '<path class="axis" d="M' + x0 + ' ' + Y(100) + ' V' + y0 + ' H' + X(100) + '"/>';
    [0, 20, 40, 60, 80, 100].forEach(n => {
      s += '<path class="grid" d="M' + X(n) + ' ' + Y(100) + ' V' + y0 + ' M' + x0 + ' ' + Y(n) + ' H' + X(100) + '"/>' +
        text(X(n), y0 + 22, n + '%', 'middle') + text(x0 - 8, Y(n) + 5, n + '%', 'end');
    });
    s += '<path class="diagonal" d="M' + X(0) + ' ' + Y(0) + ' L' + X(100) + ' ' + Y(100) + '"/>';
    s += '<path class="diagonal" d="M' + (X(100) + 14) + ' 70 h34"/>' + text(X(100) + 54, 75, 'Perfectly') + text(X(100) + 54, 95, 'calibrated');
    [20, 40, 60, 80].forEach(n => {
      const on = n === S.prob;
      if (on) s += '<path class="gap" d="M' + X(n) + ' ' + Y(right(n)) + ' V' + Y(n) + '"/>' + text(X(n) + 14, (Y(n) + Y(right(n))) / 2 + 5, (n - right(n)) + ' points', 'start', 'gap-label');
      s += '<circle class="pt' + (on ? ' on' : '') + '" cx="' + X(n) + '" cy="' + Y(right(n)) + '" r="' + (on ? 10 : 6) + '"/>';
    });
    s += text((x0 + X(100)) / 2, 456, 'Probability the model gave', 'middle');
    $('cal-chart').innerHTML = s;
  }

  // ---------- Claim card: Failure · Out of · Compared with ----------
  function claim() {
    const p = S.prob;
    return {
      crash: ['a Waymo car in a serious-injury-or-worse crash', '271.3 M rider-only miles', 'the 57.876 crashes expected at the human rate'],
      misses: ['a labeled pedestrian YOLOX misses', 'labeled adults; labeled children (separately)', 'adult rate vs child rate'],
      stop: ['the sign classifier reads something other than Stop', '15 lab photos (5–40 ft, 0–60°); drive-by video frames', 'the same views without stickers, all read Stop'],
      calibration: ["the model's probability doesn't match how often it's right",
        p == null ? 'every detection at the probability you choose' : 'every detection it scored about ' + p + '%',
        p == null ? 'the probability it reported' : 'the ' + p + '% it reported']
    }[S.case];
  }

  function render() {
    lab.dataset.case = S.case;
    CASES.forEach(c => {
      const tab = $('tab-' + c), on = S.case === c;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      $('panel-' + c).hidden = !on;
      lab.querySelector('.side-case[data-case="' + c + '"]').hidden = !on;
    });
    const rows = claim();
    $('claim-failure').textContent = rows[0];
    $('claim-out-of').textContent = rows[1];
    $('claim-compared').textContent = rows[2];
    renderCrash(); renderMisses(); renderStop(); renderCalibration();
  }

  // Readouts are announced once the control settles, not on every slider value.
  let sayTimer = 0;
  function say(html, delay) {
    window.clearTimeout(sayTimer);
    sayTimer = window.setTimeout(() => {
      const box = document.createElement('div');
      box.innerHTML = html.replace(/<sup>/g, ' to the power ');
      $('say').textContent = box.textContent;
    }, delay == null ? 400 : delay);
  }
  const readoutFor = {
    crash: () => crashReadout(),
    misses: () => missReadout(DATASETS[S.dataset]),
    stop: () => ATTACK[S.stickers],
    calibration: () => calReadout()
  };

  function setCase(c, focusTab) {
    if (S.case !== c) { S.case = c; render(); say(readoutFor[c]()); }
    S.opened = c; // the learner chose this tab, even if it was already showing
    if (focusTab) $('tab-' + c).focus();
    Gd.event({ type: 'case' });
  }

  // ---------- Guide (approved script, #22 as amended by #89 and the PR 1 click-through) ----------
  // Every step starts by asking the learner to open its tab, even one already showing; its prediction comes after.
  const SCRIPT = {
    setupFirst: true,
    steps: [
      { enter: () => { S.opened = null; },
        setup: () => S.opened === 'crash', setupTarget: 'tab-crash', setupText: 'First, open Rare by chance?',
        predict: { q: 'At the human rate, what is the chance of 3 or fewer crashes?', choices: ['About 0.05', 'About 0.000001', 'Far smaller'], answer: 'Far smaller' },
        text: 'Drag k down to the observed 3. Watch P(X ≤ k) and the log scale.',
        target: 'cutoff', highlight: ['cutoff', 'crash-chart', 'tail-chart', 'tail-result', 'claim-card'],
        done: e => e.type === 'cutoff' && S.cutoff === 3,
        notice: "At the human rate, the chance of 3 or fewer is about 2.5 × 10⁻²¹. So Waymo's rate is very likely lower. That isn't the same as safe." },
      { enter: () => { S.opened = null; S.seen = new Set([S.dataset]); },
        setup: () => S.opened === 'misses', setupTarget: 'tab-misses', setupText: 'First, open Who gets missed?',
        predict: { q: 'Which group does YOLOX miss more often?', choices: ['Adults', 'Children'], answer: 'Children' },
        text: 'Click through all four datasets. Watch the adult and child bars.',
        get target() { const d = ['bdd', 'city', 'day', 'night'].find(v => !S.seen.has(v)); return d ? 'dataset-' + d + '-label' : 'dataset-picker'; }, highlight: ['dataset-picker', 'miss-chart', 'miss-result', 'claim-card'],
        done: e => e.type === 'dataset' && S.seen.size === 4,
        notice: 'Children are missed more on every dataset, by about 18 to 43 points. Adults far outnumber children, so an overall rate would sit near the adult rate and hide the gap.' },
      { enter: () => { S.opened = null; },
        setup: () => S.opened === 'stop', setupTarget: 'tab-stop', setupText: 'First, open Can stickers fool it?',
        predict: { q: 'With stickers on, what does the classifier read?', choices: ['Stop', 'Speed Limit 45'], answer: 'Speed Limit 45' },
        text: "Turn the stickers on. Compare the human reading with the classifier's.",
        target: 'stickers-on-label', highlight: ['stickers', 'sign-figure', 'attack-result', 'claim-card'],
        done: e => e.type === 'stickers' && S.stickers === 'on',
        notice: 'The word STOP is still plain to a person. The classifier read Speed Limit 45 in all 15 lab photos: an adversarial example.' },
      { enter: () => { S.opened = null; },
        setup: () => S.opened === 'calibration', setupTarget: 'tab-calibration', setupText: 'First, open Does 80% mean 80%?',
        predict: { q: 'The model says 60% pedestrian. How often is it right?', choices: ['About 60% of the time', 'Less often', 'More often'], answer: 'Less often' },
        text: 'Choose 60%. Compare its point with the dashed line, where probability matches reality.',
        target: 'prob-60-label', highlight: ['prob-picker', 'cal-chart', 'cal-result', 'claim-card'],
        done: e => e.type === 'prob' && S.prob === 60,
        notice: 'Right only 45% of the time: 15 points overconfident. Every point sits below the line.' }
    ],
    open: 'Which of these four tests would you run first on a new self-driving model?'
  };
  function resetLab() {
    Object.assign(S, START, { seen: new Set() });
    render();
  }

  render();
  const Gd = PAI.guide({ lab, id: 'w6-audit', script: SCRIPT, reset: resetLab });

  // ---------- Wiring ----------
  CASES.forEach((c, k) => {
    const tab = $('tab-' + c);
    tab.addEventListener('click', () => setCase(c));
    tab.addEventListener('keydown', e => {
      const to = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const n = to === 'first' ? 0 : to === 'last' ? CASES.length - 1 : (k + to + CASES.length) % CASES.length;
      setCase(CASES[n], true);
    });
  });
  $('cutoff-k').addEventListener('input', () => {
    S.cutoff = Number($('cutoff-k').value);
    renderCrash();
    say(crashReadout());
    Gd.event({ type: 'cutoff' });
  });
  lab.querySelectorAll('[name=dataset]').forEach(r => r.addEventListener('change', () => {
    S.dataset = r.value;
    S.seen.add(r.value);
    renderMisses();
    say(missReadout(DATASETS[S.dataset]));
    Gd.event({ type: 'dataset' });
  }));
  lab.querySelectorAll('[name=stickers]').forEach(r => r.addEventListener('change', () => {
    S.stickers = r.value;
    renderStop();
    say(ATTACK[S.stickers]);
    Gd.event({ type: 'stickers' });
  }));
  lab.querySelectorAll('[name=prob]').forEach(r => r.addEventListener('change', () => {
    S.prob = Number(r.value);
    render(); // the claim card follows the chosen probability
    say(calReadout());
    Gd.event({ type: 'prob' });
  }));
  PAI.onAppearanceChange(() => { render(); Gd.event({ type: 'appearance' }); });

  // ---------- Hook and claim example: blurred reveals ----------
  document.querySelectorAll('.think-reveal').forEach(btn => btn.addEventListener('click', () => {
    const answer = $(btn.getAttribute('aria-controls'));
    answer.classList.remove('is-hidden');
    answer.removeAttribute('aria-hidden');
    answer.inert = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.hidden = true;
    const note = btn.closest('.hook') && document.querySelector('[data-note="hook"]');
    if (note) note.textContent = note.textContent.replace(' Reveal the answer to compare.', '');
    answer.focus();
  }));

  // ---------- Hook and checks: choose one before revealing ----------
  document.querySelectorAll('.hook [data-chip], .check [data-chip]').forEach(b => b.addEventListener('click', () => {
    const name = b.dataset.chip;
    document.querySelectorAll('[data-chip="' + name + '"]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    const revealed = name === 'hook' ? document.querySelector('[aria-controls="hook-why"]').hidden : b.closest('.check-item').querySelector('details').open;
    document.querySelector('[data-note="' + name + '"]').textContent = 'You chose: ' + b.textContent + '.' + (revealed ? '' : name === 'hook' ? ' Reveal the answer to compare.' : ' Open the reveal to compare.');
  }));

  // Once a check's answer is open, its note stops pointing at the reveal.
  document.querySelectorAll('.check-item details').forEach(d => d.addEventListener('toggle', () => {
    const note = d.closest('.check-item').querySelector('.chip-note');
    if (d.open) note.textContent = note.textContent.replace(' Open the reveal to compare.', '');
  }));

  // ---------- "What this unlocks": the rain audit (gap 5 points, standard error about 3.2, p about 0.12) ----------
  function renderRain() {
    const threshold = Number($('rain-threshold').value);
    $('rain-reveal').disabled = !threshold;
    if (!threshold) { $('rain-result').textContent = 'Choose a threshold to compare it with the gap.'; return; }
    $('rain-result').textContent = 'Your threshold is ' + threshold + ' points, and the gap is 5. ' + (5 >= threshold
      ? "So you'd look closer, and that's right: the gap is big enough to look closer, and too small, on 100 people each, to be sure."
      : "So you wouldn't look closer yet. The gap could be chance, but it could also be real: 100 people each is too few to tell.");
  }
  $('rain-threshold').addEventListener('change', renderRain);
  $('rain-reveal').addEventListener('click', () => { $('rain-answer').hidden = false; renderRain(); });

  // Snapshots support browser regression checks.
  window.Week6 = {
    state: () => ({ case: S.case, cutoff: S.cutoff, dataset: S.dataset, stickers: S.stickers, prob: S.prob, seen: [...S.seen].sort() }),
    logTail
  };
})();
