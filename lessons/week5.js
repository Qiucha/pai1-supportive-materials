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
      '<th scope="row"><div class="way-cell"><button type="button" class="way-name" data-show="' + way.id + '" aria-pressed="false">' + way.name + '</button>' +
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
    $('combination').textContent = 'C(' + dark + ', 20) = ' + combination(dark, 20).toString();
    $('answer2').textContent =
      "Wake the strongest 'not a 3' neuron needs zero passes to make its list. The gradient needs one forward pass and one backward pass. Trying every pixel needs " +
      dark + ' forward passes for this sample\'s ' + dark + ' dark pixels. Passes to make the list and pixels added measure different things.';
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
        setup: () => S.stage === 1, setupTarget: 'stage-tabs', setupText: 'First, open Edit by hand.',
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
        setup: () => S.stage === 1, setupTarget: 'stage-tabs', setupText: 'First, open Edit by hand.',
        get text() { return "Now click where h1's map is " + colour(-1) + '. h1 votes for 3. Watch its activation and Score.'; },
        target: 'edited-digit', focus: 'edited-digit', highlight: ['edited-digit', 'heatmap-h1', 'score-card', 'output-weights'],
        done: e => e.type === 'add' && res.h[0] <= stepStart.h1 - 0.2,
        notice: "h1 fell and Score fell again. Two ways down: wake a 'not 3' neuron, or quiet an 'is 3' one." },
      { enter: () => { tint = null; render(); },
        setup: () => S.stage === 2, setupTarget: 'stage-tabs', setupText: 'First, open Three ways to pick pixels.',
        predict: { q: 'Which needs the fewest pixels?', choices: ['Try every pixel', 'Wake a neuron', 'Gradient'],
          get answer() { const w = winner(); return w ? w.short : 'Try every pixel'; } },
        text: 'Press Run on all three ways.',
        target: 'ways-table', focus: 'run-every', highlight: ['ways-table', 'result-digit'],
        done: e => e.type === 'way' && WAYS.every(v => S.ways[v.id] && S.ways[v.id].state === 'fooled'),
        get notice() {
          const w = winner(), n = id => (S.ways[id] ? S.ways[id].n : 0);
          return (w ? w.short : 'Try every pixel') + ' needed ' + n(w ? w.id : 'every') + ', the fewest here, but no way always wins. Wake a neuron needed ' + n('neuron') + '.';
        } },
      { enter: () => { tint = null; render(); },
        setup: () => S.stage === 2, setupTarget: 'stage-tabs', setupText: 'First, open Three ways to pick pixels.',
        text: 'Click the Try every pixel row to show its edited 3 beside the start. Does it still look like a 3?',
        target: 'ways-table', highlight: ['ways-table', 'result-digit', 'start-thumb'],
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

  ['1', '2'].forEach(i => {
    document.querySelectorAll('[name="check' + i + '"]').forEach(e => {
      e.addEventListener('change', () => { $('reveal' + i).disabled = false; });
    });
    $('reveal' + i).addEventListener('click', () => { $('answer' + i).hidden = false; });
  });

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
