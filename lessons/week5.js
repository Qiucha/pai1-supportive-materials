'use strict';
const Attack = (() => {
  const sig = z => 1 / (1 + Math.exp(-z));
  function forward(net, x) {
    const h = net.W1.map((w, k) => {
      let z = net.b1[k];
      for (let j = 0; j < 784; j++) if (x[j]) z += w[j] * x[j];
      return sig(z);
    });
    let z = net.b2;
    for (let k = 0; k < 4; k++) z += net.w2[k] * h[k];
    return { h, z, p: sig(z) };
  }
  const blackPixels = x => {
    const out = [];
    for (let j = 0; j < 784; j++) if (!x[j]) out.push(j);
    return out;
  };
  // Strategy 1: try every black pixel alone, rank by resulting probability (lowest first).
  function tryEvery(net, x) {
    const y = x.slice();
    const scored = [];
    for (const j of blackPixels(x)) {
      y[j] = 1;
      scored.push([j, forward(net, y).p]);
      y[j] = 0;
    }
    scored.sort((a, b) => a[1] - b[1]);
    return { order: scored.map(s => s[0]), passes: scored.length };
  }
  // Strategy 2: find the hidden neuron with the most negative vote, rank pixels by its weight. No passes.
  function loudestDisagreer(net) {
    let k = 0;
    for (let i = 1; i < 4; i++) if (net.w2[i] < net.w2[k]) k = i;
    return k;
  }
  function chaseNeuron(net, x) {
    const k = loudestDisagreer(net);
    const w = net.W1[k];
    return { order: blackPixels(x).sort((a, b) => w[b] - w[a]), passes: 0, neuron: k };
  }
  // Strategy 3: gradient of log P wrt every pixel (1 forward + 1 backward), rank most negative first.
  function gradient(net, x) {
    const { h, p } = forward(net, x);
    const g = new Float64Array(784);
    for (let k = 0; k < 4; k++) {
      const c = (1 - p) * net.w2[k] * h[k] * (1 - h[k]);
      const w = net.W1[k];
      for (let j = 0; j < 784; j++) g[j] += c * w[j];
    }
    return { order: blackPixels(x).sort((a, b) => g[a] - g[b]), passes: 2, grad: g };
  }
  // Add pixels in ranked order until P < 0.5. Returns how many were needed.
  function pixelsToFool(net, x, order) {
    const y = x.slice();
    for (let n = 0; n < order.length; n++) {
      y[order[n]] = 1;
      if (forward(net, y).p < 0.5) return n + 1;
    }
    return Infinity;
  }
  const fooled = p => p < 0.5;
  return { fooled, forward, tryEvery, chaseNeuron, gradient, pixelsToFool, loudestDisagreer };
})();


// ---------- The lab: two stages behind tabs, one guide (spec #21, amended by #78) ----------
(function () {
  const net = window.CENTERPIECE;
  const $ = id => document.getElementById(id);
  const lab = $('attack');
  const samples = net.samples.map(s => Uint8Array.from(s, Number));
  const START_SAMPLE = 1; // sample 2: 6 / 24 / 10 pixels
  const WAYS = [
    { id: 'every', name: 'Try every pixel', short: 'Try every pixel', rank: Attack.tryEvery,
      tip: 'Add each dark pixel on its own, run the network, and put the pixels in order of how far each one alone drops the score. That is one forward pass per dark pixel.' },
    { id: 'neuron', name: "Wake the strongest 'not a 3' neuron", short: 'Wake a neuron', rank: Attack.chaseNeuron,
      tip: "h3 has the most negative output weight, so raising its activation pulls the score down most. Add ink where h3's own weights are largest. This ignores the other three neurons." },
    { id: 'grad', name: 'Follow the gradient', short: 'Gradient', rank: Attack.gradient,
      tip: 'Put the pixels in order of how fast each one would lower log p, using the gradient at the starting image. That takes one forward pass and one backward pass.' }
  ];
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // State names from the spec: stage, sample, added, h1..h4, z, p, ways.{every, neuron, grad}, shown.
  const S = { stage: 1, sample: START_SAMPLE, ways: {}, shown: 'none' };
  let base, baseRes, x, res, last = null, probe = null;
  let cursor = 13 * 28 + 13, cursorOn = false;
  let tint = null; // index of the hidden neuron whose weight map tints the edited 3: the learner picks it, and guide steps 1-2 set it

  const minus = s => s.replace('-', '−');
  const fz = z => minus(z.toFixed(2));
  const signed = n => minus((n >= 0 ? '+' : '') + n.toFixed(2));
  const rc = j => 'row ' + (Math.floor(j / 28) + 1) + ', column ' + (j % 28 + 1);
  const addedCount = img => img.reduce((n, v, j) => n + (v && !base[j] ? 1 : 0), 0);

  let sayTimer = 0;
  function say(text, delay) {
    window.clearTimeout(sayTimer);
    sayTimer = window.setTimeout(() => { $('say').textContent = ''; window.setTimeout(() => { $('say').textContent = text; }, 30); }, delay || 0);
  }

  // Describe signed weight concentration across a 3x3 spatial grid so positive and negative regions stay distinct.
  function describeWeights(w) {
    const rows = ['upper', 'middle', 'lower'];
    const cols = ['left', 'center', 'right'];
    const pos = Array(9).fill(0);
    const neg = Array(9).fill(0);
    w.forEach((v, j) => {
      const r = Math.floor(j / 28);
      const c = j % 28;
      const idx = (r < 9 ? 0 : r < 19 ? 1 : 2) * 3 + (c < 9 ? 0 : c < 19 ? 1 : 2);
      if (v > 0) pos[idx] += v;
      else if (v < 0) neg[idx] += -v;
    });
    const order = arr => arr.map((val, idx) => [val, idx]).sort((a, b) => b[0] - a[0]);
    const topPos = order(pos);
    const topNeg = order(neg);
    const name = idx => rows[Math.floor(idx / 3)] + ' ' + cols[idx % 3];
    const p1 = topPos[0][1];
    let n1 = topNeg[0][1];
    if (n1 === p1 && topNeg[1][0] > topNeg[0][0] * 0.75) n1 = topNeg[1][1];
    if (p1 === n1) return 'Positive and negative weights mix heavily in the ' + name(p1) + ' region, with more positive weights in the ' + name(topPos[1][1]) + '.';
    return 'Its strongest positive weights sit in the ' + name(p1) + ', and its strongest negative weights in the ' + name(n1) + '.';
  }
  const side = k => (net.w2[k] > 0 ? 'for 3' : 'against 3');

  // ---------- Build the heatmaps and the ways table ----------
  const maps = net.W1.map((w, k) => {
    const n = k + 1;
    const figure = document.createElement('figure');
    figure.id = 'heatmap-h' + n;
    figure.className = 'piece';
    const about = "h" + n + "'s output weight is " + signed(net.w2[k]) + ', so when h' + n + ' wakes it pushes the score ' + (net.w2[k] > 0 ? 'up: it votes for 3. ' : 'down: it votes against 3. ') + describeWeights(w);
    figure.innerHTML =
      '<canvas width="28" height="28" role="img" aria-label="h' + n + "'s weight map\" aria-describedby=\"heat-desc-" + n + '"></canvas>' +
      '<button type="button" class="info" popovertarget="tip-h' + n + '" aria-label="About h' + n + '">i</button>' +
      '<div popover id="tip-h' + n + '" class="info-pop">' + about + '</div>' +
      '<figcaption aria-hidden="true"></figcaption><p class="sr-only" id="heat-desc-' + n + '"></p>';
    $('heatmaps').append(figure);
    const canvas = figure.querySelector('canvas');
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      const col = Math.floor(((e.clientX - r.left) / r.width) * 28);
      const row = Math.floor(((e.clientY - r.top) / r.height) * 28);
      if (col < 0 || col > 27 || row < 0 || row > 27) return;
      const v = w[row * 28 + col];
      probe = 'h' + n + "'s weight at row " + (row + 1) + ', column ' + (col + 1) + ' is ' + minus((v >= 0 ? '+' : '') + v.toFixed(3)) + '. Ink there ' + (v > 0 ? 'raises' : v < 0 ? 'lowers' : "doesn't change") + ' h' + n + '.';
      renderTrace();
    });
    canvas.addEventListener('pointerleave', () => { probe = null; renderTrace(); });
    canvas.addEventListener('click', () => setTint(tint === k ? null : k)); // clicking a map shows it on the 3
    return { canvas, caption: figure.querySelector('figcaption'), desc: figure.querySelector('.sr-only'), about };
  });

  WAYS.forEach(way => {
    const tr = document.createElement('tr');
    tr.dataset.way = way.id;
    tr.innerHTML =
      '<th scope="row"><div class="way-cell"><button type="button" class="way-name" id="show-' + way.id + '" data-show="' + way.id + '" aria-pressed="false">' + way.name + '</button>' +
      '<button type="button" class="info" popovertarget="tip-' + way.id + '" aria-label="About ' + way.short + '">i</button></div>' +
      '<div popover id="tip-' + way.id + '" class="info-pop">' + way.tip + '</div></th>' +
      '<td class="passes"></td><td class="pixels"></td>' +
      '<td class="acts"><button type="button" data-act="step" aria-label="Step: ' + way.name + '">Step</button>' +
      '<button type="button" data-act="run" id="run-' + way.id + '" aria-label="Run: ' + way.name + '">Run</button></td>';
    $('ways-body').append(tr);
  });
  samples.forEach((s, i) => $('sample').add(new Option('Sample ' + (i + 1), i)));

  // ---------- Drawing ----------
  function drawDigit(canvas, image, original, withCursor, tintK) {
    const ctx = canvas.getContext('2d');
    const cell = canvas.width / 28;
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const tokens = PAI.getTokens();
    // A faint copy of one neuron's weight map on the dark pixels: where to click to raise or lower it.
    if (tintK != null) {
      const w = net.W1[tintK], max = Math.max(...w.map(Math.abs));
      const rgba = (rgb, a) => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')';
      // The digit is always on black, so use the palette's bright (dark-theme) colours in both themes.
      const css = getComputedStyle(document.documentElement);
      const pos = parseCssColor(css.getPropertyValue('--dark-positive')), neg = parseCssColor(css.getPropertyValue('--dark-negative'));
      w.forEach((v, j) => {
        if (image[j] || !v) return;
        ctx.fillStyle = rgba(v > 0 ? pos : neg, 0.55 * Math.pow(Math.min(1, Math.abs(v) / max), 0.72));
        ctx.fillRect((j % 28) * cell, Math.floor(j / 28) * cell, cell, cell);
      });
    }
    image.forEach((v, j) => {
      if (!v) return;
      const left = (j % 28) * cell;
      const top = Math.floor(j / 28) * cell;
      const added = original && !original[j];
      ctx.fillStyle = added ? (tokens.isDark ? '#ffb07c' : '#f6bb76') : '#ffffff';
      ctx.fillRect(left, top, cell, cell);
      if (added) {
        ctx.fillStyle = '#141414';
        ctx.fillRect(left + cell * 0.375, top + cell * 0.375, cell * 0.25, cell * 0.25);
      }
    });
    if (withCursor) {
      ctx.strokeStyle = tokens.isDark ? '#7cc4fa' : '#2f8fd8';
      ctx.lineWidth = Math.max(2, cell / 6);
      ctx.strokeRect((cursor % 28) * cell + 1, Math.floor(cursor / 28) * cell + 1, cell - 2, cell - 2);
    }
  }

  function parseCssColor(hex) {
    const clean = (hex || '#ffffff').replace('#', '').trim();
    const full = clean.length === 3 ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2] : clean;
    const n = parseInt(full, 16);
    if (isNaN(n)) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // Diverging ramp from card surface (zero) to positive/negative so both luminance and hue encode |w|.
  function drawHeatmaps() {
    const t = PAI.getTokens();
    const zeroRgb = parseCssColor(t.card);
    maps.forEach(({ canvas }, k) => {
      const ctx = canvas.getContext('2d');
      const data = ctx.createImageData(28, 28);
      const weights = net.W1[k];
      const max = Math.max(...weights.map(Math.abs));
      weights.forEach((v, j) => {
        const to = v > 0 ? t.positiveRgb : t.negativeRgb;
        const mag = Math.pow(Math.min(1, Math.abs(v) / max), 0.72);
        const rgb = zeroRgb.map((c, i) => Math.round(c + (to[i] - c) * mag));
        data.data.set([rgb[0], rgb[1], rgb[2], 255], j * 4);
      });
      ctx.putImageData(data, 0, 0);
    });
  }

  // ---------- Render ----------
  function shownWay() { return S.shown !== 'none' && S.ways[S.shown] ? S.ways[S.shown] : null; }

  // The output neuron: h1..h4 on the left, each line labelled with its output weight; the bias sits under the output node.
  const ow = $('output-weights'), SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, text) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return ow.appendChild(e);
  }
  const OUT = { x: 286, y: 58 };
  const actText = net.w2.map((v, k) => {
    const y = 16 + k * 32;
    svgEl('line', { x1: 64, y1: y, x2: OUT.x, y2: OUT.y, class: v > 0 ? 'pos' : 'neg', 'stroke-width': (0.8 + 0.9 * Math.abs(v)).toFixed(2) });
    // The weight sits in a pill near the left end, where the lines are still apart.
    const lx = 112, ly = y + (OUT.y - y) * (lx - 64) / (OUT.x - 64);
    svgEl('rect', { x: lx - 24, y: ly - 9, width: 48, height: 18, rx: 9, class: 'ow-pill ' + (v > 0 ? 'pos' : 'neg') });
    svgEl('text', { x: lx, y: ly + 4, class: 'ow-w ' + (v > 0 ? 'pos' : 'neg'), 'text-anchor': 'middle' }, signed(v));
    svgEl('circle', { cx: 52, cy: y, r: 12 });
    svgEl('text', { x: 52, y: y + 4, 'text-anchor': 'middle' }, 'h' + (k + 1));
    return svgEl('text', { x: 34, y: y + 4, class: 'ow-act', 'text-anchor': 'end' });
  });
  svgEl('circle', { cx: OUT.x, cy: OUT.y, r: 20 });
  svgEl('text', { x: OUT.x, y: OUT.y + 4, 'text-anchor': 'middle' }, 'Score');
  svgEl('text', { x: OUT.x, y: OUT.y + 36, class: 'ow-bias', 'text-anchor': 'middle' }, 'bias ' + signed(net.b2));
  $('ow-title').textContent = 'The output weights: ' + net.w2.map((v, k) => 'h' + (k + 1) + ' ' + signed(v)).join(', ') +
    '. Score is the bias, ' + signed(net.b2) + ', plus each activation times its weight.';

  function renderTrace() {
    let text;
    if (probe) text = probe;
    else if (last) {
      text = 'Last pixel (' + rc(last.j) + ') changed ' +
        res.h.map((a, k) => 'h' + (k + 1) + ' ' + signed(a - last.before.h[k])).join(', ') +
        ', and Score ' + signed(res.z - last.before.z) + '.';
    } else text = 'Add a pixel to see how much it changes each neuron and the score.';
    $('trace').textContent = text;
  }

  function render() {
    lab.dataset.stage = String(S.stage);
    [1, 2].forEach(n => {
      const tab = $('tab-' + n), on = S.stage === n;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      $('stage-' + n).hidden = !on;
    });

    const n = +$('sample').value + 1;
    const tintOn = tint != null;
    document.querySelectorAll('#tint-picker [data-tint]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tint === (tint == null ? '' : String(tint)))));
    drawDigit($('edited-digit'), x, base, cursorOn && document.activeElement === $('edited-digit'), tintOn ? tint : null);
    drawDigit($('start-canvas'), base);
    const added = addedCount(x);
    $('edited-desc').textContent = 'Sample ' + n + ' with ' + added + ' added pixel' + (added === 1 ? '' : 's') + '. Added pixels have a dark center.' + (tintOn ? ' The dark pixels are tinted with h' + (tint + 1) + "'s weight map." : '');
    $('start-caption').textContent = 'Starting 3: sample ' + n + (S.stage === 1 ? ', before any edits.' : '.');
    $('start-canvas').setAttribute('aria-label', 'Starting 3, sample ' + n);

    const way = shownWay();
    drawDigit($('result-canvas'), way ? way.x : base, base);
    const w = WAYS.find(v => v.id === S.shown);
    $('result-caption').textContent = !w ? 'Run a way, then click its name to see its edited 3 here.'
      : w.short + ': ' + (way ? way.n : 0) + ' pixel' + (way && way.n === 1 ? '' : 's') + ' added.' +
        (way && way.state === 'fooled' ? ' One pixel earlier, Score was ' + fz(way.prevZ) + '.' : '');
    $('result-canvas').setAttribute('aria-label', w ? 'The edited 3 from ' + w.name : 'The untouched starting 3');

    const cur = S.stage === 1 ? res : (way ? way.res : baseRes);
    $('score').textContent = fz(cur.z);
    $('probability').textContent = cur.p.toFixed(3);
    $('status-line').textContent = Attack.fooled(cur.p) ? "Fooled: the network now says 'not a 3'." : 'Still a 3.';

    maps.forEach((m, k) => {
      m.caption.textContent = 'h' + (k + 1) + ' · ' + side(k) + ' · ' + res.h[k].toFixed(2);
      m.caption.classList.toggle('on-digit', tint === k);
      m.desc.textContent = 'Activation ' + res.h[k].toFixed(2) + '. ' + m.about;
    });
    renderTrace();
    actText.forEach((t, k) => { t.textContent = res.h[k].toFixed(2); });

    WAYS.forEach(v => {
      const row = $('ways-body').querySelector('[data-way="' + v.id + '"]');
      const st = S.ways[v.id];
      const passes = row.querySelector('.passes'), pixels = row.querySelector('.pixels');
      passes.textContent = !st ? 'not run yet' : v.id === 'every' ? String(st.passes) : v.id === 'neuron' ? '0' : '1 forward + 1 backward';
      pixels.textContent = !st ? 'not run yet' : st.state === 'fooled' ? String(st.n) : st.n + ' so far';
      passes.classList.toggle('wait', !st);
      pixels.classList.toggle('wait', !st);
      const finished = !!st && st.state === 'fooled';
      row.querySelector('[data-act=step]').disabled = finished || !!(st && st.timer);
      row.querySelector('[data-act=run]').disabled = finished || !!(st && st.timer);
      row.classList.toggle('shown', S.shown === v.id);
      row.querySelector('.way-name').setAttribute('aria-pressed', String(S.shown === v.id));
    });
  }

  // ---------- Actions ----------
  function stopRuns() {
    Object.values(S.ways).forEach(st => { if (st.timer) window.clearInterval(st.timer); st.timer = 0; });
  }
  function resetEdits() {
    x = base.slice();
    res = baseRes;
    last = null;
  }
  function combination(nn, k) {
    let out = 1n;
    for (let i = 1; i <= k; i++) out = (out * BigInt(nn - k + i)) / BigInt(i);
    return out;
  }
  function sciNotation(big) {
    const s = big.toString();
    const exp = s.length - 1;
    const lead = Math.round(Number(s.slice(0, 4)) / 10) / 100;
    if (lead >= 10) return 'about 1.00 × 10<sup>' + (exp + 1) + '</sup>';
    return 'about ' + lead.toFixed(2) + ' × 10<sup>' + exp + '</sup>';
  }
  // Changing the sample resets both stages. It doesn't touch the checks below the lab.
  function setSample(i) {
    stopRuns();
    S.sample = i;
    $('sample').value = String(i);
    base = samples[i];
    baseRes = Attack.forward(net, base);
    S.ways = {};
    S.shown = 'none';
    resetEdits();
    const dark = base.filter(v => !v).length;
    $('combination').innerHTML = sciNotation(combination(dark, 20));
    render();
  }

  function addPixel(j, quiet) {
    if (x[j]) { if (!quiet) say(rc(j) + ' already has ink.'); return; }
    last = { j, before: res };
    x[j] = 1;
    res = Attack.forward(net, x);
    render();
    say('Added ' + rc(j) + '. Score ' + fz(res.z) + '.', quiet ? 250 : 0);
    Gd.event({ type: 'add' });
  }

  function setStage(n, focusTab) {
    if (S.stage !== n) {
      S.stage = n;
      render();
    }
    if (focusTab) $('tab-' + n).focus();
    Gd.event({ type: 'stage' });
  }

  function plan(id) {
    if (!S.ways[id]) {
      const r = WAYS.find(v => v.id === id).rank(net, base);
      S.ways[id] = { order: r.order, passes: r.passes, x: base.slice(), n: 0, res: baseRes, state: 'none', timer: 0 };
    }
    return S.ways[id];
  }
  function addNext(st) {
    if (st.n >= st.order.length) return false;
    st.prevZ = st.res.z; // the score one pixel earlier, so the overshoot past 0 can be seen
    st.x[st.order[st.n++]] = 1;
    st.res = Attack.forward(net, st.x);
    st.state = Attack.fooled(st.res.p) ? 'fooled' : 'running';
    return st.state !== 'fooled' && st.n < st.order.length;
  }
  function stopped(st) {
    return 'Fooled after ' + st.n + ' pixel' + (st.n === 1 ? '' : 's') + '.';
  }
  function advance(id, run) {
    const st = plan(id);
    if (st.state === 'fooled' || st.timer) return;
    S.shown = id;
    if (!run) {
      addNext(st);
      render();
      say('Added ' + rc(st.order[st.n - 1]) + '. Score ' + fz(st.res.z) + '. ' + (st.state === 'fooled' ? stopped(st) : ''));
      Gd.event({ type: 'way' });
      return;
    }
    const finish = () => { st.timer = 0; render(); say(stopped(st)); Gd.event({ type: 'way' }); };
    if (reduceMotion.matches) {
      while (addNext(st));
      finish();
      return;
    }
    // Run adds one pixel at a time so the score can be watched falling; only the stop is announced.
    st.timer = window.setInterval(() => {
      const more = addNext(st);
      if (!more) { window.clearInterval(st.timer); finish(); } else render();
    }, 70);
    render();
  }
  function show(id) {
    S.shown = id;
    render();
    const w = WAYS.find(v => v.id === id), st = S.ways[id];
    say('Showing the edited 3 from ' + w.name + ': ' + (st ? st.n : 0) + ' pixels added. Score ' + fz((st ? st.res : baseRes).z) + '.');
    Gd.event({ type: 'show' });
  }

  // ---------- Guide (approved script, #21 as amended by #78) ----------
  const colour = sign => {
    const cb = document.documentElement.dataset.palette === 'cb';
    return sign > 0 ? (cb ? 'blue' : 'green') : (cb ? 'orange' : 'pink');
  };
  const stepStart = {};
  function winner() {
    return WAYS.reduce((best, v) => (S.ways[v.id] && (!best || S.ways[v.id].n < S.ways[best.id].n) ? v : best), null);
  }
  const SCRIPT = {
    steps: [
      { enter: () => { tint = 2; render(); },
        setup: () => S.stage === 1, setupTarget: 'tab-1', setupText: 'First, open Edit by hand.',
        predict: { q: 'h3 votes against 3. If it wakes, Score…', choices: ['Rises', 'Falls'], answer: 'Falls' },
        get text() { return "Click the edited 3 where h3's map is " + colour(1) + ". Watch h3's activation and Score."; },
        target: 'edited-digit', focus: 'edited-digit', highlight: ['edited-digit', 'heatmap-h3', 'score-card', 'output-weights'],
        done: e => {
          if (e.type !== 'add' || res.h[2] < 0.5) return false;
          stepStart.woke = { h3: res.h[2], z: res.z };
          return true;
        },
        get notice() {
          const v = stepStart.woke || { h3: res.h[2], z: res.z };
          return 'h3 woke to ' + v.h3.toFixed(2) + ' and Score fell to ' + fz(v.z) + '. A neuron that votes against 3 pulls the score down.';
        } },
      { enter: () => { stepStart.h1 = res.h[0]; tint = 0; render(); },
        setup: () => S.stage === 1, setupTarget: 'tab-1', setupText: 'First, open Edit by hand.',
        get text() { return "Now click where h1's map is " + colour(-1) + '. h1 votes for 3. Watch its activation and Score.'; },
        target: 'edited-digit', focus: 'edited-digit', highlight: ['edited-digit', 'heatmap-h1', 'score-card', 'output-weights'],
        done: e => e.type === 'add' && res.h[0] <= stepStart.h1 - 0.2,
        notice: "h1 fell and Score fell again. Two ways down: wake a 'not 3' neuron, or quiet an 'is 3' one." },
      { enter: () => { tint = null; render(); },
        setup: () => S.stage === 2, setupTarget: 'tab-2', setupText: 'First, open Three ways to pick pixels.',
        predict: { q: 'Which needs the fewest pixels?', choices: ['Try every pixel', 'Wake a neuron', 'Gradient'],
          get answer() { const w = winner(); return w ? w.short : 'Try every pixel'; } },
        text: 'Press Run on all three ways.',
        get target() { const w = WAYS.find(v => !(S.ways[v.id] && S.ways[v.id].state === 'fooled')); return w ? 'run-' + w.id : 'ways-table'; }, highlight: ['ways-table', 'result-digit'],
        done: e => e.type === 'way' && WAYS.every(v => S.ways[v.id] && S.ways[v.id].state === 'fooled'),
        get notice() {
          const w = winner(), n = id => (S.ways[id] ? S.ways[id].n : 0);
          return (w ? w.short : 'Try every pixel') + ' needed ' + n(w ? w.id : 'every') + ', the fewest here, but no way always wins. Wake a neuron needed ' + n('neuron') + '.';
        } },
      { enter: () => { tint = null; render(); },
        setup: () => S.stage === 2, setupTarget: 'tab-2', setupText: 'First, open Three ways to pick pixels.',
        text: 'Click the Try every pixel row to show its edited 3 beside the start. Does it still look like a 3?',
        target: 'show-every', highlight: ['ways-table', 'result-digit', 'start-thumb'],
        done: e => e.type === 'show' && S.shown === 'every',
        notice: 'If you still see a 3, this is an adversarial example: a person says 3, the network says no.' }
    ],
    open: 'Pick another 3. Does the same way win, and does its edit still look like a 3?'
  };
  function resetLab() {
    S.stage = 1;
    cursor = 13 * 28 + 13;
    setSample(START_SAMPLE);
  }

  setSample(START_SAMPLE);
  drawHeatmaps();
  const Gd = PAI.guide({ lab, id: 'w5-attack', script: SCRIPT, reset: resetLab });
  function setTint(k) {
    tint = k;
    render();
    say(k == null ? 'No weight map on the edited 3.' : "The edited 3 now shows h" + (k + 1) + "'s weight map on its dark pixels.");
  }
  $('tint-picker').addEventListener('click', e => {
    const b = e.target.closest('[data-tint]');
    if (b) setTint(b.dataset.tint === '' ? null : +b.dataset.tint);
  });

  // ---------- Wiring ----------
  const tabs = [$('tab-1'), $('tab-2')];
  tabs.forEach((tab, k) => {
    tab.addEventListener('click', () => setStage(k + 1));
    tab.addEventListener('keydown', e => {
      const to = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const n = to === 'first' ? 1 : to === 'last' ? 2 : ((k + to + 2) % 2) + 1;
      setStage(n, true);
    });
  });

  $('sample').addEventListener('change', () => { setSample(+$('sample').value); Gd.event({ type: 'sample' }); });
  $('reset').addEventListener('click', () => { resetEdits(); render(); say('Back to the starting image. Score ' + fz(res.z) + '.'); Gd.event({ type: 'reset' }); });

  const edited = $('edited-digit');
  let painting = false;
  function paint(e) {
    const r = edited.getBoundingClientRect();
    const col = Math.floor(((e.clientX - r.left) / r.width) * 28);
    const row = Math.floor(((e.clientY - r.top) / r.height) * 28);
    if (col >= 0 && col < 28 && row >= 0 && row < 28) { cursor = row * 28 + col; addPixel(cursor, true); }
  }
  edited.addEventListener('pointerdown', e => {
    // Focus first: if this opens the guide, its reset runs before the pixel is added, not after.
    cursorOn = false;
    edited.focus({ preventScroll: true });
    painting = true;
    edited.setPointerCapture(e.pointerId);
    paint(e);
  });
  edited.addEventListener('pointermove', e => { if (painting) paint(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => edited.addEventListener(type, () => { painting = false; }));
  edited.addEventListener('keydown', e => {
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -28, ArrowDown: 28 }[e.key];
    if (move) {
      e.preventDefault();
      const r = Math.floor(cursor / 28), c = cursor % 28;
      if ((move === -1 && c === 0) || (move === 1 && c === 27) || (move === -28 && r === 0) || (move === 28 && r === 27)) return;
      cursor += move;
      cursorOn = true;
      render();
      say(rc(cursor) + (x[cursor] ? ', ink.' : ', dark.'), 150);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cursorOn = true;
      addPixel(cursor);
    }
  });
  edited.addEventListener('focus', () => render());
  edited.addEventListener('blur', () => render());

  $('ways-body').addEventListener('click', e => {
    const act = e.target.closest('[data-act]');
    const row = e.target.closest('tr');
    if (!row) return;
    if (act) { advance(row.dataset.way, act.dataset.act === 'run'); return; }
    if (e.target.closest('.info, [popover]')) return;
    show(row.dataset.way);
  });

  // ---------- Hook blurred reveal ----------
  const thinkReveal = document.querySelector('.think-reveal');
  if (thinkReveal) {
    thinkReveal.addEventListener('click', e => {
      const answer = $('hook-why');
      answer.classList.remove('is-hidden');
      answer.removeAttribute('aria-hidden');
      answer.inert = false;
      e.currentTarget.setAttribute('aria-expanded', 'true');
      e.currentTarget.hidden = true;
      answer.focus();
    });
  }

  // ---------- Predict, then reveal checks (built from Attack + CENTERPIECE on sample 2) ----------
  (function buildChecks() {
    const sig = z => 1 / (1 + Math.exp(-z));
    const H3 = 2;
    const start = samples[START_SAMPLE];
    const h0 = Attack.forward(net, start).h;
    const zOf = h => h.reduce((a, hk, k) => a + net.w2[k] * hk, net.b2);
    const z0 = zOf(h0);
    const zWith = v => { const h = h0.slice(); h[H3] = v; return zOf(h); };
    const counts = samples.map(s => WAYS.map(w => Attack.pixelsToFool(net, s, w.rank(net, s).order)));
    const c2 = counts[START_SAMPLE];
    const neuronCounts = counts.map(c => c[1]);
    const nMin = Math.min(...neuronCounts), nMax = Math.max(...neuronCounts);
    const traces = WAYS.map(w => {
      const order = w.rank(net, start).order, y = start.slice(), out = [z0];
      for (let n = 0; n < 30; n++) { y[order[n]] = 1; out.push(Attack.forward(net, y).z); }
      return out;
    });

    $('hook-pixels').textContent = String(Math.min(...c2));
    $('checks-intro').textContent = "Both checks start from the lab's starting 3 (sample 2): Score " + fz(z0) + ', p = ' + sig(z0).toFixed(3) + ". Answering doesn't change your lab.";
    $('check1-q').textContent = "On the starting 3, h3's activation rises from " + fz(h0[H3]) + " to 0.50 and nothing else changes. Does the network still say 3?";
    $('check1-a').textContent = "Yes. h3's output weight is " + fz(net.w2[H3]) + ', so the Score falls by ' + fz(-net.w2[H3]) + ' × ' + fz(0.5 - h0[H3]) + ' ≈ ' + fz(z0 - zWith(0.5)) + ', from ' + fz(z0) + ' to ' + fz(zWith(0.5)) + ". That's still well above 0 (the cut-off), so the network isn't fooled. Even with h3 fully awake the Score is " + fz(zWith(1)) + ". Waking one neuron isn't enough; the others have to fall too.";
    $('check2-q').textContent = 'Wake a neuron needs no passes to make its list (0 in "Passes to make the list"). Is it also the way that adds the fewest pixels?';
    $('check2-a').textContent = 'No. It adds the most on every one of the six 3s (' + nMin + '–' + nMax + ' pixels) before the network is fooled. Its list follows h3 alone. On the starting 3, h3 is almost fully awake after 5 pixels, and the Score is ' + fz(traces[1][5]) + ". h3 can't wake any further, so the next " + (c2[1] - 5) + ' pixels help only when they happen to wake h4 (also against 3) or quiet h1 and h2.';

    // Chips: choose one before opening the reveal.
    document.querySelectorAll('.check [data-chip]').forEach(b => b.addEventListener('click', () => {
      const name = b.dataset.chip;
      document.querySelectorAll('.check [data-chip="' + name + '"]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      document.querySelector('.check [data-note="' + name + '"]').textContent = 'You chose: ' + b.textContent + '. Open the reveal to compare.';
    }));

    // Check 1: Score number line (-1 to 8) + live h3 slider (h0[2] to 1).
    const xLine = z => 30 + ((z + 1) / 9) * 520;
    const refs = [[z0, 'start'], [zWith(0.5), 'h3 = 0.50'], [zWith(1), 'h3 = 1']];
    let lineSvg = '<svg class="check-svg" viewBox="0 0 580 108" role="img" aria-label="Score number line from −1 to 8, with the cut-off at 0">';
    lineSvg += '<line x1="30" y1="62" x2="550" y2="62" stroke="currentColor"/>';
    lineSvg += '<line x1="' + xLine(0) + '" y1="36" x2="' + xLine(0) + '" y2="88" stroke="var(--negative)" stroke-width="2"/>';
    lineSvg += '<text x="' + (xLine(0) + 6) + '" y="102">0 is the cut-off: below it, fooled (not a 3)</text>';
    for (let t = -1; t <= 8; t++) {
      lineSvg += '<line x1="' + xLine(t) + '" y1="59" x2="' + xLine(t) + '" y2="65" stroke="currentColor"/>';
      lineSvg += '<text class="tick-label" x="' + xLine(t) + '" y="80" text-anchor="middle">' + minus(String(t)) + '</text>';
    }
    refs.forEach(([z, lab], i) => {
      lineSvg += '<circle cx="' + xLine(z) + '" cy="62" r="3.5" fill="var(--muted)"/>';
      lineSvg += '<text class="ref-label" x="' + xLine(z) + '" y="' + (14 + i * 13) + '" text-anchor="middle">' + lab + ' (' + fz(z) + ')</text>';
    });
    lineSvg += '<line id="check1-stem" x1="' + xLine(zWith(0.5)) + '" y1="48" x2="' + xLine(zWith(0.5)) + '" y2="62" stroke="var(--accent)" stroke-width="2"/>';
    lineSvg += '<circle id="check1-dot" cx="' + xLine(zWith(0.5)) + '" cy="62" r="6" fill="var(--accent)"/>';
    lineSvg += '<text id="check1-tag" class="live-label" x="' + xLine(zWith(0.5)) + '" y="44" text-anchor="middle"></text>';
    lineSvg += '</svg>';
    $('check1-line').innerHTML = lineSvg;

    const slider = $('check1-h3');
    slider.min = h0[H3].toFixed(2);
    slider.value = '0.50';
    const dot = $('check1-dot'), stem = $('check1-stem'), tag = $('check1-tag'), live = $('check1-live');
    function updateH3() {
      const v = +slider.value, z = zWith(v), p = sig(z), lx = xLine(z);
      dot.setAttribute('cx', lx);
      stem.setAttribute('x1', lx);
      stem.setAttribute('x2', lx);
      tag.setAttribute('x', lx);
      tag.textContent = 'Score ' + fz(z);
      live.textContent = 'h3 ' + v.toFixed(2) + ' → Score ' + fz(z) + ', p = ' + p.toFixed(3) + ': ' + (z >= 0 ? 'still a 3' : 'not a 3 (fooled)');
    }
    slider.addEventListener('input', updateH3);
    updateH3();

    // Check 2: side-by-side Score z and Probability p against pixels added on the starting 3.
    const col = ['var(--chart-1, #38522f)', 'var(--chart-3, #903e59)', 'var(--chart-2, #16665d)'];
    const pTraces = traces.map(tr => tr.map(sig));
    function renderWayChart(opts) {
      const W = 380, Hh = 248, L = 42, R = 14, T = 26, B = 36;
      const xC = n => L + (n / 30) * (W - L - R);
      const yC = v => T + ((opts.max - v) / (opts.max - opts.min)) * (Hh - T - B);
      let s = '<svg class="check-svg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + opts.aria + '">';
      s += '<text x="' + L + '" y="16" style="font-weight:700">' + opts.title + '</text>';
      opts.ticks.forEach(v => {
        s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yC(v) + '" y2="' + yC(v) + '" stroke="var(--line)"/>';
        s += '<text class="tick-label" x="' + (L - 7) + '" y="' + (yC(v) + 4) + '" text-anchor="end">' + opts.fmt(v) + '</text>';
      });
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yC(opts.cut) + '" y2="' + yC(opts.cut) + '" stroke="var(--negative)" stroke-width="2"/>';
      s += '<text x="' + xC(16.5).toFixed(1) + '" y="' + (yC(opts.cut) + 15) + '" text-anchor="middle" style="fill:var(--negative);font-size:11.5px">' + opts.cutLabel + '</text>';
      for (let n = 0; n <= 30; n += 5) {
        s += '<text class="tick-label" x="' + xC(n) + '" y="' + (Hh - 15) + '" text-anchor="middle">' + n + '</text>';
      }
      s += '<text x="' + ((W - R + L) / 2) + '" y="' + (Hh - 1) + '" text-anchor="middle">pixels added</text>';
      opts.series.forEach((tr, k) => {
        const stop = Math.min(c2[k], 30);
        const pts = tr.slice(0, stop + 1).map((v, n) => xC(n).toFixed(1) + ',' + yC(v).toFixed(1)).join(' ');
        s += '<polyline points="' + pts + '" fill="none" stroke="' + col[k] + '" stroke-width="2.5"/>';
        s += '<circle cx="' + xC(stop).toFixed(1) + '" cy="' + yC(tr[stop]).toFixed(1) + '" r="4" fill="' + col[k] + '"/>';
      });
      return s + '</svg>';
    }
    const legend = '<div class="check2-legend">' + WAYS.map((w, k) => '<span style="color:' + col[k] + '"><i aria-hidden="true"></i>' + w.short + ': ' + c2[k] + '</span>').join('') + '</div>';
    const scoreChart = renderWayChart({
      title: 'Score z', aria: 'Score against pixels added for the three ways on the starting 3',
      min: -2, max: 8, ticks: [-2, 0, 2, 4, 6, 8], fmt: v => minus(String(v)),
      cut: 0, cutLabel: '0 cut-off (fooled below)', series: traces
    });
    const probChart = renderWayChart({
      title: 'Probability p', aria: 'Probability against pixels added for the three ways on the starting 3',
      min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], fmt: v => v === 0 || v === 1 ? String(v) : v.toFixed(2).replace(/0$/, ''),
      cut: 0.5, cutLabel: '0.5 cut-off (fooled below)', series: pTraces
    });
    $('check2-chart').innerHTML = legend + '<div class="check2-charts">' + scoreChart + probChart + '</div>';
  })();

  PAI.onAppearanceChange(() => {
    drawHeatmaps();
    render();
    drawDigit($('hook-digit'), samples[START_SAMPLE]);
    Gd.event({ type: 'appearance' });
  });

  drawDigit($('hook-digit'), samples[START_SAMPLE]);

  // Snapshots support numerical and browser regression checks.
  window.Week5 = {
    Attack,
    samples,
    cursor: () => cursor,
    state: () => ({ stage: S.stage, sample: S.sample, added: addedCount(x), h: res.h.slice(), z: res.z, p: res.p, shown: S.shown,
      ways: Object.fromEntries(Object.entries(S.ways).map(([k, v]) => [k, { state: v.state, n: v.n, passes: v.passes }])) })
  };
})();
