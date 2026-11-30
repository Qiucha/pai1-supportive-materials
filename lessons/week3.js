/* Week 3. Classic scripts and procedural geometry keep disk loading offline. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const towers = [[-24, -18], [24, -18], [0, 24]];
  const counts = [16, 32, 43];

  let tokens;

  function terrain(x, y) {
    const a = 11 * Math.exp(-((x + 18) ** 2 + (y - 3) ** 2) / 170);
    const b = 16 * Math.exp(-((x - 18) ** 2 + (y - 1) ** 2) / 140);
    return {
      score: a + b,
      grad: [
        (-2 * (x + 18) * a) / 170 - (2 * (x - 18) * b) / 140,
        (-2 * (y - 3) * a) / 170 - (2 * (y - 1) * b) / 140
      ]
    };
  }

  // Same height-inclusive decreasing logistic reception model as the author's asset.
  function towerModel(x, y, i, k = counts[i], t = towers[i]) {
    const [tx, ty] = t;
    const d = Math.hypot(x - tx, y - ty, 8);
    const z = (d - 32) / 4.5;
    const p = 1 / (1 + Math.exp(z));
    const softplus = v => Math.max(v, 0) + Math.log1p(Math.exp(-Math.abs(v)));
    const f = (50 * p - k) / (4.5 * d);
    return {
      p,
      score: -k * softplus(z) - (50 - k) * softplus(-z),
      grad: [f * (x - tx), f * (y - ty)]
    };
  }

  function model(x, y, n = 3, ks = counts) {
    let score = 0;
    const grad = [0, 0];
    for (let i = 0; i < n; i++) {
      const t = towerModel(x, y, i, ks[i]);
      score += t.score;
      grad[0] += t.grad[0];
      grad[1] += t.grad[1];
    }
    return { score, grad };
  }

  const fmt = (v, n = 3) => v.toFixed(n);
  const pair = p => '(' + p.map(v => fmt(v)).join(', ') + ')';

  function computedPath(start, fn, alpha, limit = 300) {
    let p = start.slice();
    const path = [p];
    for (let j = 0; j < limit; j++) {
      const g = fn(...p).grad;
      if (Math.hypot(...g) < 0.001) break;
      p = [p[0] + alpha * g[0], p[1] + alpha * g[1]];
      if (p.some(v => Math.abs(v) > 40)) break;
      path.push(p);
    }
    return path;
  }

  function arrow(ctx, a, b, color, head = 10) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();

    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.beginPath();
    ctx.moveTo(...b);
    ctx.lineTo(b[0] - head * Math.cos(t - 0.4), b[1] - head * Math.sin(t - 0.4));
    ctx.lineTo(b[0] - head * Math.cos(t + 0.4), b[1] - head * Math.sin(t + 0.4));
    ctx.fill();
  }

  function dot(c, p, label, color, square = false) {
    c.fillStyle = color;
    c.strokeStyle = tokens.card;
    c.lineWidth = 2;
    c.beginPath();
    if (square) {
      c.rect(p[0] - 5, p[1] - 5, 10, 10);
    } else {
      c.arc(...p, 5, 0, Math.PI * 2);
    }
    c.fill();
    c.stroke();

    if (label) {
      c.font = 'bold 13px system-ui';
      c.fillStyle = tokens.ink;
      c.fillText(label, p[0] + 8, p[1] - 7);
    }
  }

  function mapDraw(id, fn, paths = [], point = null, gradient = null, n = 0, truth = false, ks = counts) {
    const cv = $(id);
    const c = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;
    const xy = p => [((p[0] + 40) / 80) * w, ((40 - p[1]) / 80) * h];

    c.fillStyle = tokens.card;
    c.fillRect(0, 0, w, h);

    let max = -Infinity;
    let min = Infinity;
    const vals = [];
    for (let j = 0; j < 60; j++) {
      for (let i = 0; i < 60; i++) {
        const v = fn(-40 + ((i + 0.5) * 80) / 60, 40 - ((j + 0.5) * 80) / 60).score;
        vals.push(v);
        max = Math.max(max, v);
        min = Math.min(min, v);
      }
    }

    // Use unsigned chart accent color for terrain/score intensity rather than signed-weight teal.
    vals.forEach((v, k) => {
      const t = (v - min) / (max - min || 1);
      c.globalAlpha = 0.06 + 0.64 * t;
      c.fillStyle = tokens.chart1;
      const i = k % 60;
      const j = Math.floor(k / 60);
      c.fillRect(
        Math.round((i * w) / 60),
        Math.round((j * h) / 60),
        Math.round(((i + 1) * w) / 60) - Math.round((i * w) / 60),
        Math.round(((j + 1) * h) / 60) - Math.round((j * h) / 60)
      );
    });
    c.globalAlpha = 1;

    c.strokeStyle = tokens.line;
    c.lineWidth = 1;
    for (let q = -20; q <= 20; q += 20) {
      c.beginPath();
      c.moveTo(...xy([q, -40]));
      c.lineTo(...xy([q, 40]));
      c.moveTo(...xy([-40, q]));
      c.lineTo(...xy([40, q]));
      c.stroke();
    }

    for (let i = 0; i < n; i++) {
      const pos = xy(towers[i]);
      const d = 32 + 4.5 * Math.log(50 / ks[i] - 1);
      const r = Math.sqrt(d * d - 64);
      c.save();
      c.strokeStyle = [tokens.chart1, tokens.chart2, tokens.chart3][i];
      c.lineWidth = 2;
      c.setLineDash([7, 4]);
      c.beginPath();
      c.ellipse(...pos, (r * w) / 80, (r * h) / 80, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();

      c.fillStyle = tokens.ink;
      c.beginPath();
      c.moveTo(pos[0], pos[1] - 7);
      c.lineTo(pos[0] - 6, pos[1] + 5);
      c.lineTo(pos[0] + 6, pos[1] + 5);
      c.closePath();
      c.fill();
      c.font = 'bold 14px system-ui';
      c.fillText('ABC'[i], pos[0] + 9, pos[1] + 5);
    }

    paths.forEach((path, i) => {
      c.strokeStyle = i ? tokens.negative : tokens.ink;
      c.lineWidth = 2.5;
      c.beginPath();
      path.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...xy(p)));
      c.stroke();
      if (path.length) {
        dot(c, xy(path[path.length - 1]), paths.length > 1 ? 'Fit ' + (i + 1) : '', c.strokeStyle);
      }
    });

    if (point) {
      dot(c, xy(point), '', tokens.negative);
      if (gradient && Math.hypot(...gradient) > 0.00001) {
        const g = Math.hypot(...gradient);
        arrow(
          c,
          xy(point),
          xy([point[0] + (gradient[0] / g) * 8, point[1] + (gradient[1] / g) * 8]),
          tokens.negative
        );
      }
    }

    if (truth) {
      dot(c, xy([4, 2]), 'Phone', tokens.chart4, true);
    }

    c.fillStyle = tokens.ink;
    c.font = '12px system-ui';
    c.fillText('x increases right', 8, h - 9);
    c.fillText('y increases up', 8, 17);
  }

  // opts.label replaces the point label; opts.arrowUnits replaces the fixed arrow length; opts.towers lists [x, y, name].
  function isoDraw(id, heightFn, paths = [], point = null, gradient = null, n = 0, truth = false, span = 40, opts = {}) {
    const cv = $(id);
    const c = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;
    const proj = (x, y, z) => [
      w / 2 + ((x - y) * w) / (span * 4.5),
      h * 0.62 + ((x + y) * h) / (span * 6.4) - (z * h) / 62
    ];

    c.fillStyle = tokens.card;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = tokens.chart1;
    c.lineWidth = 1;

    for (let j = 0; j <= 28; j++) {
      const y = -span + (j * span) / 14;
      c.beginPath();
      for (let i = 0; i <= 28; i++) {
        const x = -span + (i * span) / 14;
        c[i ? 'lineTo' : 'moveTo'](...proj(x, y, heightFn(x, y)));
      }
      c.stroke();
    }

    for (let i = 0; i <= 28; i++) {
      const x = -span + (i * span) / 14;
      c.beginPath();
      for (let j = 0; j <= 28; j++) {
        const y = -span + (j * span) / 14;
        c[j ? 'lineTo' : 'moveTo'](...proj(x, y, heightFn(x, y)));
      }
      c.stroke();
    }

    paths.forEach(path => {
      c.strokeStyle = tokens.negative;
      c.lineWidth = 3;
      c.beginPath();
      path.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...proj(...p, heightFn(...p) + 0.3)));
      c.stroke();
    });

    (opts.towers || towers.slice(0, n).map((t, i) => [...t, 'ABC'[i]])).forEach(([x, y, name]) => {
      arrow(c, proj(x, y, 0), proj(x, y, 8), tokens.ink);
      dot(c, proj(x, y, 8), name, tokens.ink);
    });

    if (point) {
      const label = 'label' in opts ? opts.label : paths.length && paths[0].length > 1 ? 'Estimate' : 'Candidate';
      dot(c, proj(...point, heightFn(...point) + 0.5), label, tokens.negative);
      if (gradient && Math.hypot(...gradient) > 0.00001) {
        const len = Math.hypot(...gradient);
        const units = opts.arrowUnits === undefined ? 7 : opts.arrowUnits;
        const nextPt = [point[0] + (gradient[0] / len) * units, point[1] + (gradient[1] / len) * units];
        const a = proj(...point, heightFn(...point) + 1);
        const b = proj(...nextPt, heightFn(...nextPt) + 1);
        arrow(c, a, b, tokens.negative, Math.min(10, 0.45 * Math.hypot(b[0] - a[0], b[1] - a[1])));
      }
    }

    if (truth) {
      dot(c, proj(4, 2, heightFn(4, 2) + 1), 'Phone', tokens.chart4, true);
    }
  }

  function drawAxes(g) {
    const c = $('axis-map').getContext('2d');
    c.fillStyle = tokens.card;
    c.fillRect(0, 0, 420, 260);
    c.strokeStyle = tokens.line;
    c.beginPath();
    c.moveTo(10, 130);
    c.lineTo(410, 130);
    c.moveTo(210, 10);
    c.lineTo(210, 250);
    c.stroke();

    const s = 90 / Math.max(1, ...g.map(Math.abs));
    arrow(c, [210, 130], [210 + g[0] * s, 130], tokens.positive);
    arrow(c, [210, 130], [210, 130 - g[1] * s], tokens.negative);

    c.fillStyle = tokens.ink;
    c.font = '15px system-ui';
    c.fillText('x', 395, 150);
    c.fillText('y', 225, 20);

    $('axis-values').textContent =
      'At ' + pair(cur()) + ', the x partial derivative is ' + fmt(g[0]) +
      '. The y partial derivative is ' + fmt(g[1]) + '.';
  }

  function comparisonDraw() {
    const a = computedPath([-20, -12], terrain, 1);
    const b = computedPath([20, -12], terrain, 1);
    mapDraw('paths-map', terrain, [a, b]);
    $('paths-answer').textContent =
      'The west start ends at ' + pair(a.at(-1)) + ', height ' + fmt(terrain(...a.at(-1)).score) +
      '. The east start ends at ' + pair(b.at(-1)) + ', height ' + fmt(terrain(...b.at(-1)).score) +
      '. The low ground between the peaks separates their uphill paths.';

    const p = [-12, 0];
    const v = model(...p, 3);
    const small = p.map((coord, i) => coord + 0.5 * v.grad[i]);
    const big = p.map((coord, i) => coord + 5 * v.grad[i]);
    $('numeric-update').textContent =
      'With all towers enabled at (-12, 0), the gradient is ' + pair(v.grad) +
      '. With step size 0.5, the next point is ' + pair(small) + '.';
    $('step-answer').textContent =
      'At (-12, 0), the score is ' + fmt(v.score) +
      '. Step size 0.5 moves to ' + pair(small) + ' and scores ' + fmt(model(...small, 3).score) +
      '. Step size 5 moves to ' + pair(big) + ' and scores ' + fmt(model(...big, 3).score) +
      '. The larger step overshoots and lands lower.';

    mapDraw('rings-map', (x, y) => model(x, y, 3), [], null, null, 3);

    let seed = 2026;
    const noisy = towers.map((_, i) => {
      let k = 0;
      const prob = towerModel(4, 2, i).p;
      for (let j = 0; j < 50; j++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        if (seed / 4294967296 < prob) k++;
      }
      return k;
    });

    const fits = [counts, noisy].map(ks => computedPath([-12, 0], (x, y) => model(x, y, 3, ks), 0.5));
    mapDraw('noise-map', (x, y) => model(x, y, 3), fits.map(pt => [pt.at(-1)]), null, null, 0, true);
    $('noise-results').textContent =
      'Synthetic rounded expected counts 16, 32, 43 give Fit 1 ' + pair(fits[0].at(-1)) +
      '. Synthetic noisy counts ' + noisy.join(', ') + ' give Fit 2 ' + pair(fits[1].at(-1)) +
      '. The square is the simulated phone at (4, 2).';

    ['peak', 'valley', 'saddle'].forEach(name => {
      const fn = (x, y) => (
        name === 'peak' ? -x * x - y * y : name === 'valley' ? x * x + y * y : x * x - y * y
      ) * 4;
      isoDraw('mini-' + name, fn, [], [0, 0], null, 0, false, 2);
    });
  }

  // ---------- Terrain lab (spec: ticket #9 with the amendments from #47 and #51) ----------
  // The outside 3D view shows everything; the climber's map shows only discs around spots stood on.
  const START = { west: [-20, -12], east: [20, -12] };
  const T = { point: null, trails: [], shown: false, last: null, view: null };
  const DISC = 2; // disc radius in map units (about 4 across)
  const HMAX = 16; // fixed height scale, so a disc's shading means the same before and after the reveal
  const ARROW_UNITS = 8;
  const ARROW_CAP = 0.72; // the west climb's largest steepness; steeper ground keeps the longest arrow
  const arrowUnits = s => (ARROW_UNITS * Math.min(s, ARROW_CAP)) / ARROW_CAP;
  const Z = 1.25; // vertical stretch of the 3D surface
  const round2 = v => Math.round(v * 100) / 100;
  const num = v => (round2(v) < 0 ? '−' : '') + Math.abs(round2(v)).toFixed(2);
  const signed = v => (round2(v) > 0 ? '+' : round2(v) < 0 ? '−' : '') + Math.abs(round2(v)).toFixed(2);
  const xyText = p => '(' + num(p[0]) + ', ' + num(p[1]) + ')';
  const current = () => T.trails[T.trails.length - 1];
  const onTrail = tag => !!T.point && current().tag === tag;
  // The guide's done rules use the readout's rounded values, so "below 0.3" never fires while it shows 0.30.
  function reading() {
    if (!T.point) return null;
    const v = terrain(...T.point);
    return { h: round2(v.score), s: round2(Math.hypot(...v.grad)), steep: Math.hypot(...v.grad), grad: v.grad };
  }
  const atPeak = limit => { const r = reading(); return !!r && r.s < limit && r.h > 10; };

  function colorRgb(color) {
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = color;
    c.fillRect(0, 0, 1, 1);
    return c.getImageData(0, 0, 1, 1).data;
  }

  // Whole-terrain image: shading on the fixed 0–16 scale plus equal-height lines every 1 unit.
  let mapImage = null;
  function terrainImage(px) {
    const off = document.createElement('canvas');
    off.width = off.height = px;
    const c = off.getContext('2d');
    const img = c.createImageData(px, px);
    const hs = new Float32Array(px * px);
    for (let j = 0; j < px; j++) {
      for (let i = 0; i < px; i++) hs[j * px + i] = terrain(-40 + ((i + 0.5) * 80) / px, 40 - ((j + 0.5) * 80) / px).score;
    }
    const bg = colorRgb(tokens.card), fill = colorRgb(tokens.chart1), ink = colorRgb(tokens.ink);
    for (let j = 0; j < px; j++) {
      for (let i = 0; i < px; i++) {
        const k = j * px + i, h = hs[k];
        const level = Math.floor(h);
        const edge = (i + 1 < px && Math.floor(hs[k + 1]) !== level) || (j + 1 < px && Math.floor(hs[k + px]) !== level);
        const a = 0.06 + 0.6 * Math.min(1, h / HMAX);
        for (let ch = 0; ch < 3; ch++) {
          let v = bg[ch] * (1 - a) + fill[ch] * a;
          if (edge) v = v * 0.45 + ink[ch] * 0.55;
          img.data[4 * k + ch] = v;
        }
        img.data[4 * k + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    return off;
  }

  function drawMap() {
    const cv = $('map-canvas');
    const size = cv.getBoundingClientRect().width || 266;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(size * dpr);
    if (cv.width !== px) {
      cv.width = cv.height = px;
      mapImage = null;
    }
    if (!mapImage) mapImage = terrainImage(px);
    const c = cv.getContext('2d');
    c.setTransform(px / size, 0, 0, px / size, 0, 0);
    const k = size / 80;
    const xy = p => [(p[0] + 40) * k, (40 - p[1]) * k];

    // Unseen ground is tinted like fog, so the discs the climber has seen stand out.
    c.fillStyle = tokens.panel;
    c.fillRect(0, 0, size, size);
    c.save();
    if (!T.shown) {
      c.beginPath();
      T.trails.forEach(t => t.pts.forEach(p => {
        const [x, y] = xy(p);
        c.moveTo(x + DISC * k, y);
        c.arc(x, y, DISC * k, 0, Math.PI * 2);
      }));
      c.clip();
    }
    c.drawImage(mapImage, 0, 0, size, size);
    c.restore();

    c.strokeStyle = tokens.line;
    c.lineWidth = 1;
    c.beginPath();
    for (let q = -20; q <= 20; q += 20) {
      c.moveTo(...xy([q, -40])); c.lineTo(...xy([q, 40]));
      c.moveTo(...xy([-40, q])); c.lineTo(...xy([40, q]));
    }
    c.stroke();

    T.trails.forEach((t, n) => {
      c.strokeStyle = n === T.trails.length - 1 ? tokens.negative : tokens.ink;
      c.lineWidth = 2;
      c.beginPath();
      t.pts.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...xy(p)));
      c.stroke();
    });
    const r = reading();
    if (r) {
      const a = xy(T.point);
      if (r.steep > 1e-6) {
        const len = arrowUnits(r.steep);
        const b = xy([T.point[0] + (r.grad[0] / r.steep) * len, T.point[1] + (r.grad[1] / r.steep) * len]);
        arrow(c, a, b, tokens.negative, Math.min(9, 0.45 * len * k));
      }
      dot(c, a, '', tokens.negative);
    }
  }

  function drawReadout() {
    const r = reading();
    const k = s => '<span class="k">' + s + '</span>';
    const sep = ' <span class="sep">·</span> ';
    if (!r) {
      $('row-position').textContent = 'Press a start button or click the map.';
      $('row-move').innerHTML = '&nbsp;';
      $('row-gradient').innerHTML = '&nbsp;';
      return;
    }
    $('row-position').innerHTML = k('Position') + ' ' + xyText(T.point) + sep + k('Height') + ' ' + num(r.h);
    $('row-move').innerHTML = T.last
      ? k('Last move') + ' ' + num(T.last.d) + sep + k('Height change') + ' ' + signed(T.last.dh)
      : k('Last move') + ' none yet';
    $('row-gradient').innerHTML = k('Gradient') + ' ' + xyText(r.grad) + sep + k('Steepness') + ' ' + num(r.s);
  }

  function drawTerrain() {
    drawMap();
    drawReadout();
    if (T.view) T.view.draw();
  }

  // ---------- Outside 3D view ----------
  // A camera that turns by dragging, touch and the arrow keys, with main's 3D / Top / Side presets
  // (radius scaled from main's ±35 map to this ±40 one).
  // Map (x, y) sits at three.js (x, height, −y), so the Top view matches the overhead map.
  const CAMERA_PRESETS = {
    perspective: { radius: 118, theta: 0.65, phi: 0.85, y: 0 },
    top: { radius: 108, theta: 0, phi: 0.05, y: 0 },
    side: { radius: 118, theta: 0, phi: Math.PI / 2 - 0.05, y: 8 }
  };
  function orbitCamera(canvas, camera, render) {
    const o = { radius: 105, theta: 0.65, phi: 0.85, target: new THREE.Vector3() };
    function update() {
      camera.position.set(
        o.target.x + o.radius * Math.sin(o.phi) * Math.sin(o.theta),
        o.target.y + o.radius * Math.cos(o.phi),
        o.target.z + o.radius * Math.sin(o.phi) * Math.cos(o.theta)
      );
      camera.lookAt(o.target);
      render();
    }
    function turn(dTheta, dPhi) {
      o.theta -= dTheta;
      o.phi = Math.max(0.05, Math.min(Math.PI / 2 - 0.04, o.phi - dPhi));
      update();
    }
    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      drag = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      turn((e.clientX - drag[0]) * 0.008, (e.clientY - drag[1]) * 0.008);
      drag = [e.clientX, e.clientY];
    });
    const end = () => { drag = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('keydown', e => {
      const keys = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] };
      if (!keys[e.key]) return;
      e.preventDefault();
      turn(...keys[e.key]);
    });
    return {
      preset(name) {
        const p = CAMERA_PRESETS[name];
        o.radius = p.radius; o.theta = p.theta; o.phi = p.phi; o.target.set(0, p.y, 0);
        update();
      },
      update
    };
  }

  function sizeTo(el, fn) {
    const go = () => { const r = el.getBoundingClientRect(); if (r.width && r.height) fn(r.width, r.height); };
    if (window.ResizeObserver) new ResizeObserver(go).observe(el);
    else window.addEventListener('resize', go);
    go();
  }

  // Trails follow the surface: each move is cut into short pieces lifted just above the ground.
  function surfacePath(pts) {
    const out = [];
    pts.forEach((p, j) => {
      if (!j) { out.push(p); return; }
      const q = pts[j - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.5));
      for (let m = 1; m <= n; m++) out.push([q[0] + ((p[0] - q[0]) * m) / n, q[1] + ((p[1] - q[1]) * m) / n]);
    });
    return out;
  }

  function initTerrainView() {
    const box = $('terrain-3d');
    let canvas = $('terrain-canvas');
    let gl = null;
    try {
      gl = window.THREE && (canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch (e) {
      // The isometric canvas below is the fallback.
    }
    if (!gl) {
      const flat = canvas.cloneNode();
      canvas.replaceWith(flat);
      canvas = flat;
      canvas.setAttribute('aria-label', 'Outside view of the whole terrain, the trails and the climber, drawn flat because 3D is unavailable. The climber can\'t see this.');
      const draw = () => {
        const r = reading();
        isoDraw('terrain-canvas', (x, y) => terrain(x, y).score, T.trails.map(t => t.pts), T.point, r && r.grad, 0, false, 40,
          { label: '', arrowUnits: r ? arrowUnits(r.steep) : 0 });
      };
      sizeTo(box, (w, h) => { canvas.width = Math.round(w); canvas.height = Math.round(h); if (tokens) draw(); });
      T.view = { mode: 'flat', draw, preset() {} };
      return;
    }

    const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 664 / 466, 0.5, 1000);
    const render = () => renderer.render(scene, camera);

    const geometry = new THREE.PlaneGeometry(80, 80, 40, 40);
    geometry.rotateX(-Math.PI / 2);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, terrain(pos.getX(i), -pos.getZ(i)).score * Z);
    pos.needsUpdate = true;
    geometry.computeBoundingSphere();
    const material = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.55 });
    scene.add(new THREE.Mesh(geometry, material));

    const marker = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10), new THREE.MeshBasicMaterial({ depthTest: false }));
    marker.renderOrder = 3;
    scene.add(marker);
    const gradArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 6);
    gradArrow.line.material.depthTest = false;
    gradArrow.cone.material.depthTest = false;
    gradArrow.renderOrder = 4;
    scene.add(gradArrow);
    let lines = [];

    const orbit = orbitCamera(canvas, camera, render);
    sizeTo(box, (w, h) => {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    });

    T.view = {
      mode: '3d',
      preset: orbit.preset,
      draw() {
        scene.background = new THREE.Color(tokens.card);
        material.color.set(tokens.chart1);
        marker.material.color.set(tokens.negative);
        lines.forEach(l => { scene.remove(l); l.geometry.dispose(); l.material.dispose(); });
        lines = T.trails.map((t, n) => {
          const g = new THREE.BufferGeometry().setFromPoints(
            surfacePath(t.pts).map(p => new THREE.Vector3(p[0], terrain(...p).score * Z + 0.35, -p[1])));
          const l = new THREE.Line(g, new THREE.LineBasicMaterial({
            color: n === T.trails.length - 1 ? tokens.negative : tokens.ink, depthTest: false }));
          l.renderOrder = 2;
          scene.add(l);
          return l;
        });
        const r = reading();
        marker.visible = !!r;
        gradArrow.visible = !!r && r.steep > 1e-6;
        if (r) {
          marker.position.set(T.point[0], r.h * Z + 1, -T.point[1]);
          if (gradArrow.visible) {
            const len = arrowUnits(r.steep);
            gradArrow.position.copy(marker.position);
            gradArrow.setDirection(new THREE.Vector3(r.grad[0] / r.steep, 0, -r.grad[1] / r.steep));
            gradArrow.setColor(tokens.negative);
            gradArrow.setLength(Math.max(len, 0.01), Math.min(2, 0.4 * len), Math.min(1.2, 0.3 * len));
          }
        }
        render();
      }
    };
    orbit.preset('perspective');
  }

  // ---------- Terrain actions ----------
  function setForm(p) {
    $('move-x').value = round2(p[0]);
    $('move-y').value = round2(p[1]);
  }
  function say(extra) {
    const r = reading();
    $('terrain-status').textContent = (extra ? extra + ' ' : '') + 'Climber at ' + xyText(T.point) + '. Height ' + num(r.h) + '. Steepness ' + num(r.s) + '.';
  }
  function startAt(tag) {
    const p = START[tag].slice();
    T.trails.push({ tag, pts: [p] });
    T.point = p;
    T.last = null;
    setForm(p);
    drawTerrain();
    say('New climb from the ' + tag + ' side.');
    G.event({ type: 'start', tag });
  }
  function moveTo(q) {
    const p = q.map(v => Math.max(-40, Math.min(40, v)));
    if (!T.point) {
      T.trails.push({ tag: 'custom', pts: [p] });
      T.point = p;
      T.last = null;
      setForm(p);
      drawTerrain();
      say('Climber placed.');
      G.event({ type: 'place' });
      return;
    }
    const old = T.point, dh = terrain(...p).score - terrain(...old).score;
    T.last = { d: Math.hypot(p[0] - old[0], p[1] - old[1]), dh };
    current().pts.push(p);
    T.point = p;
    setForm(p);
    drawTerrain();
    say('Height change ' + signed(dh) + '.');
    G.event({ type: 'move', rise: round2(dh) });
  }
  function restartTerrain() {
    T.point = null;
    T.trails = [];
    T.shown = false;
    T.last = null;
    setForm(START.west);
    drawTerrain();
  }

  $('start-west').onclick = () => startAt('west');
  $('start-east').onclick = () => startAt('east');
  $('terrain-restart').onclick = () => {
    restartTerrain();
    $('terrain-status').textContent = 'Terrain restarted. Every trail is cleared.';
    G.event({ type: 'restart' });
  };
  $('show-whole').onclick = () => {
    T.shown = true;
    drawTerrain();
    $('terrain-status').textContent = 'The whole terrain is now shown on the map.';
    G.event({ type: 'show' });
  };
  $('move-form').onsubmit = e => {
    e.preventDefault();
    moveTo([Number($('move-x').value), Number($('move-y').value)]);
  };
  $('map-canvas').onclick = e => {
    const r = e.currentTarget.getBoundingClientRect();
    moveTo([((e.clientX - r.left) / r.width) * 80 - 40, 40 - ((e.clientY - r.top) / r.height) * 80]);
  };
  document.querySelectorAll('#camera-presets [data-view]').forEach(b => {
    b.onclick = () => T.view.preset(b.dataset.view);
  });

  // ---------- Terrain guide (approved script, ticket #9) ----------
  // Steps 1 and 2 ask for a climb from the west start, so step 4's "the west climb" stays true.
  const westSetup = {
    setup: () => onTrail('west'),
    setupTarget: 'start-buttons',
    setupText: 'First, press Start on the west side.'
  };
  const TERRAIN_SCRIPT = {
    steps: [
      Object.assign({}, westSetup, {
        text: "On the climber's map, click a spot a few units along the arrow. Watch Height in the readout.",
        target: 'terrain-map', focus: 'move-form', highlight: ['terrain-map', 'readout'],
        done: e => e.type === 'move' && e.rise > 0,
        notice: "Height rose. The arrow points uphill, and the map shows only where you've stood."
      }),
      Object.assign({}, westSetup, {
        text: 'Keep clicking along the arrow until Steepness in the readout falls below 0.3. Watch the arrow shrink.',
        target: 'terrain-map', focus: 'move-form', highlight: ['terrain-map', 'readout', 'terrain-3d'],
        done: () => atPeak(0.3),
        notice: 'Steepness fell below 0.3, a cue to stop. From the map alone, this looks like the top.'
      }),
      {
        predict: { q: 'Will the east start reach the same peak?', choices: ['Same peak', 'Different peaks'], answer: 'Different peaks' },
        text: 'Press Start on the east side, then climb the same way.',
        // After the east start, the tag and keyboard focus move on to the map and its x, y boxes.
        get target() { return onTrail('east') ? 'terrain-map' : 'start-buttons'; },
        get focus() { return onTrail('east') ? 'move-form' : 'start-east'; },
        highlight: ['start-buttons', 'terrain-map', 'readout'],
        done: () => onTrail('east') && atPeak(0.5),
        notice: 'A different peak: Height is about 16 here, against about 11 in the west.'
      },
      {
        text: 'Press Show whole terrain. Compare where your two climbs stopped.',
        target: 'show-terrain', highlight: ['show-terrain', 'terrain-map'],
        done: e => e.type === 'show',
        notice: 'The west climb stopped on the lower peak. A flat gradient says stop, not highest.'
      }
    ],
    open: 'Is there a start where one small move decides which peak you reach?'
  };
  let G = { event() {} };

  // ---------- Phone lab (spec: ticket #15 with the amendments from #47 and #51) ----------
  // The candidate map shows the whole log-likelihood: the rings and equal-value lines come from the data.
  const LAYOUTS = { tri: [[-24, -18], [24, -18], [0, 24]], line: [[-26, 0], [0, 0], [26, 0]] };
  const PHONE = [4, 2];
  const START0 = [-12, 0];
  const LIMIT = 300;
  const FLAT = 0.001;
  const PHONE_ARROW_CAP = 2; // steeper ground keeps the longest arrow
  const phoneArrow = s => (ARROW_UNITS * Math.min(s, PHONE_ARROW_CAP)) / PHONE_ARROW_CAP;
  const expectedCounts = tw => tw.map((t, i) => Math.round(50 * towerModel(...PHONE, i, 0, t).p));
  const randomCounts = tw => tw.map((t, i) => {
    const prob = towerModel(...PHONE, i, 0, t).p;
    let k = 0;
    for (let j = 0; j < 50; j++) if (Math.random() < prob) k++;
    return k;
  });
  const P = {
    on: [true, false, false], layout: 'tri', tw: LAYOUTS.tri, k: expectedCounts(LAYOUTS.tri), sampled: false,
    start: START0.slice(), trail: [START0.slice()], last: null, stepAlpha: null,
    alpha: 0.5, preview: false, timer: null, reason: 'none', shown: false, view: null, gridMax: 0
  };
  const cur = () => P.trail[P.trail.length - 1];
  const allOn = () => P.on.every(Boolean);
  const alphaText = a => String(Number(a.toFixed(2)));
  // One decimal, or none from 1000 up, so the fixed readout row always fits.
  const num1 = v => (Math.round(v * 10) < 0 ? '−' : '') + Math.abs(v).toFixed(Math.abs(v) >= 999.95 ? 0 : 1);

  function phoneModel(x, y, on = P.on) {
    let score = 0;
    const grad = [0, 0];
    P.tw.forEach((t, i) => {
      if (!on[i]) return;
      const m = towerModel(x, y, i, P.k[i], t);
      score += m.score;
      grad[0] += m.grad[0];
      grad[1] += m.grad[1];
    });
    return { score, grad };
  }
  // The 3D surface and map shading are rescaled so the peak shows; the readout keeps the real value.
  const phoneHeight = (x, y) => Math.max(0, 30 + (phoneModel(x, y).score - P.gridMax) / 8);
  // The ring where a tower's expected count equals its observed count; none at 0 or 50 of 50 (log 0).
  function ringRadius(k) {
    if (k <= 0 || k >= 50) return null;
    const d = 32 + 4.5 * Math.log(50 / k - 1);
    return d > 8 ? Math.sqrt(d * d - 64) : null;
  }

  // One move of the climb; Step, Run and the path preview share it.
  function nextMove(p, steps) {
    const v = phoneModel(...p);
    if (Math.hypot(...v.grad) < FLAT) return { stop: 'flat' };
    if (steps >= LIMIT) return { stop: 'limit' };
    const q = [p[0] + P.alpha * v.grad[0], p[1] + P.alpha * v.grad[1]];
    if (q.some(c => Math.abs(c) > 40)) return { stop: 'refused' };
    return { q, d: Math.hypot(q[0] - p[0], q[1] - p[1]), dl: phoneModel(...q).score - v.score };
  }
  function previewPath() {
    const pts = [cur()];
    for (let n = P.trail.length - 1; ; n++) {
      const m = nextMove(pts[pts.length - 1], n);
      if (m.stop) return pts;
      pts.push(m.q);
    }
  }

  // Map image: shading plus equal-value lines, redrawn only when the towers, layout or counts change.
  let phoneImage = null;
  function phoneMapImage(px) {
    const off = document.createElement('canvas');
    off.width = off.height = px;
    const c = off.getContext('2d');
    const img = c.createImageData(px, px);
    const hs = new Float32Array(px * px);
    for (let j = 0; j < px; j++) {
      for (let i = 0; i < px; i++) hs[j * px + i] = phoneHeight(-40 + ((i + 0.5) * 80) / px, 40 - ((j + 0.5) * 80) / px);
    }
    const bg = colorRgb(tokens.card), fill = colorRgb(tokens.chart1), ink = colorRgb(tokens.ink);
    const level = h => (h > 0 ? Math.floor(h / 3) : -1);
    for (let j = 0; j < px; j++) {
      for (let i = 0; i < px; i++) {
        const k = j * px + i, h = hs[k], l = level(h);
        const edge = l >= 0 && ((i + 1 < px && level(hs[k + 1]) !== l) || (j + 1 < px && level(hs[k + px]) !== l));
        const a = 0.06 + 0.6 * (h / 30);
        for (let ch = 0; ch < 3; ch++) {
          let v = bg[ch] * (1 - a) + fill[ch] * a;
          if (edge) v = v * 0.6 + ink[ch] * 0.4;
          img.data[4 * k + ch] = v;
        }
        img.data[4 * k + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    return off;
  }

  function drawPhoneMap() {
    const cv = $('phone-map');
    const size = cv.getBoundingClientRect().width || 266;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(size * dpr);
    if (cv.width !== px) {
      cv.width = cv.height = px;
      phoneImage = null;
    }
    if (!phoneImage) phoneImage = phoneMapImage(px);
    const c = cv.getContext('2d');
    c.setTransform(px / size, 0, 0, px / size, 0, 0);
    const k = size / 80;
    const xy = p => [(p[0] + 40) * k, (40 - p[1]) * k];
    c.drawImage(phoneImage, 0, 0, size, size);

    c.strokeStyle = tokens.line;
    c.lineWidth = 1;
    c.beginPath();
    for (let q = -20; q <= 20; q += 20) {
      c.moveTo(...xy([q, -40])); c.lineTo(...xy([q, 40]));
      c.moveTo(...xy([-40, q])); c.lineTo(...xy([40, q]));
    }
    c.stroke();

    const colors = [tokens.chart1, tokens.chart2, tokens.chart3];
    P.tw.forEach((t, i) => {
      if (!P.on[i]) return;
      const pos = xy(t), r = ringRadius(P.k[i]);
      if (r) {
        c.save();
        c.strokeStyle = colors[i];
        c.lineWidth = 2;
        c.setLineDash([6, 4]);
        c.beginPath();
        c.arc(...pos, r * k, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
      c.fillStyle = tokens.ink;
      c.beginPath();
      c.moveTo(pos[0], pos[1] - 7);
      c.lineTo(pos[0] - 6, pos[1] + 5);
      c.lineTo(pos[0] + 6, pos[1] + 5);
      c.closePath();
      c.fill();
      c.font = 'bold 13px system-ui';
      c.fillText('ABC'[i], pos[0] + 8, pos[1] + 5);
    });

    const line = (pts, color, dash) => {
      c.save();
      c.strokeStyle = color;
      c.lineWidth = 2;
      if (dash) c.setLineDash([3, 3]);
      c.beginPath();
      pts.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...xy(p)));
      c.stroke();
      c.restore();
    };
    if (P.preview && allOn()) line(previewPath(), tokens.ink, true);
    line(P.trail, tokens.negative, false);

    const p = cur(), g = phoneModel(...p).grad, s = Math.hypot(...g);
    if (s > 1e-6) {
      const len = phoneArrow(s);
      arrow(c, xy(p), xy([p[0] + (g[0] / s) * len, p[1] + (g[1] / s) * len]), tokens.negative, Math.min(9, 0.45 * len * k));
    }
    dot(c, xy(p), '', tokens.negative);
    if (P.shown) dot(c, xy(PHONE), 'Phone', tokens.chart4, true);
  }

  function initPhoneView() {
    const box = $('phone-3d');
    let canvas = $('phone-canvas');
    let gl = null;
    try {
      gl = window.THREE && (canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch (e) {
      // The isometric canvas below is the fallback.
    }
    if (!gl) {
      const flat = canvas.cloneNode();
      canvas.replaceWith(flat);
      canvas = flat;
      canvas.setAttribute('aria-label', 'View of the log-likelihood over the map, with the towers, the trail and the guess, drawn flat because 3D is unavailable.');
      const draw = () => {
        const g = phoneModel(...cur()).grad;
        const paths = P.preview && allOn() ? [P.trail, previewPath()] : [P.trail];
        isoDraw('phone-canvas', phoneHeight, paths, cur(), g, 0, P.shown, 40, {
          label: '', arrowUnits: phoneArrow(Math.hypot(...g)),
          towers: P.tw.map((t, i) => [...t, 'ABC'[i]]).filter((_, i) => P.on[i])
        });
      };
      sizeTo(box, (w, h) => { canvas.width = Math.round(w); canvas.height = Math.round(h); if (tokens) draw(); });
      P.view = { mode: 'flat', draw, reshape() {}, preset() {} };
      return;
    }

    const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 664 / 466, 0.5, 1000);
    const render = () => renderer.render(scene, camera);

    const geometry = new THREE.PlaneGeometry(80, 80, 50, 50);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.55 });
    scene.add(new THREE.Mesh(geometry, material));
    const PZ = 20 / 30; // same top height as the terrain's 3D surface
    const lift = (p, up) => new THREE.Vector3(p[0], phoneHeight(...p) * PZ + up, -p[1]);

    const marker = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 10), new THREE.MeshBasicMaterial({ depthTest: false }));
    marker.renderOrder = 3;
    scene.add(marker);
    const truthMesh = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.3, 2.3), new THREE.MeshBasicMaterial({ depthTest: false }));
    truthMesh.renderOrder = 4;
    scene.add(truthMesh);
    const towerMeshes = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 8, 8), new THREE.MeshBasicMaterial({ depthTest: false }));
      m.renderOrder = 2;
      scene.add(m);
      return m;
    });
    const gradArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 6);
    gradArrow.line.material.depthTest = false;
    gradArrow.cone.material.depthTest = false;
    gradArrow.renderOrder = 4;
    scene.add(gradArrow);
    let lines = [];

    const orbit = orbitCamera(canvas, camera, render);
    sizeTo(box, (w, h) => {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    });

    P.view = {
      mode: '3d',
      preset: orbit.preset,
      reshape() {
        const pos = geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setY(i, phoneHeight(pos.getX(i), -pos.getZ(i)) * PZ);
        pos.needsUpdate = true;
        geometry.computeBoundingSphere();
      },
      draw() {
        scene.background = new THREE.Color(tokens.card);
        material.color.set(tokens.chart1);
        marker.material.color.set(tokens.negative);
        truthMesh.material.color.set(tokens.chart4);
        towerMeshes.forEach((m, i) => {
          m.visible = P.on[i];
          m.position.set(P.tw[i][0], 4, -P.tw[i][1]);
          m.material.color.set([tokens.chart1, tokens.chart2, tokens.chart3][i]);
        });
        lines.forEach(l => { scene.remove(l); l.geometry.dispose(); l.material.dispose(); });
        const paths = [[P.trail, tokens.negative, 1]];
        if (P.preview && allOn()) paths.push([previewPath(), tokens.ink, 0.6]);
        lines = paths.map(([pts, color, opacity]) => {
          const l = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(surfacePath(pts).map(p => lift(p, 0.6))),
            new THREE.LineBasicMaterial({ color, depthTest: false, transparent: opacity < 1, opacity }));
          l.renderOrder = 3;
          scene.add(l);
          return l;
        });
        const p = cur(), g = phoneModel(...p).grad, s = Math.hypot(...g);
        marker.position.copy(lift(p, 1));
        truthMesh.visible = P.shown;
        truthMesh.position.copy(lift(PHONE, 1));
        gradArrow.visible = s > 1e-6;
        if (gradArrow.visible) {
          const len = phoneArrow(s);
          gradArrow.position.copy(marker.position);
          gradArrow.setDirection(new THREE.Vector3(g[0] / s, 0, -g[1] / s));
          gradArrow.setColor(tokens.negative);
          gradArrow.setLength(Math.max(len, 0.01), Math.min(2, 0.4 * len), Math.min(1.2, 0.3 * len));
        }
        render();
      }
    };
    orbit.preset('perspective');
  }

  const STOP_TEXT = {
    none: 'Choose a start, then Step or Run.',
    moved: 'Took a step. Step again, or Run.',
    running: 'Climbing…',
    flat: 'Stopped: almost flat. Maybe not the highest peak.',
    limit: 'Stopped: 300-step limit.',
    refused: 'Step refused: it would leave the map. Lower α.',
    stopped: 'You stopped the climb.'
  };
  function stopText() {
    if (P.shown) {
      const p = cur();
      return 'Phone (4, 2) · guess is about ' + num(Math.hypot(p[0] - PHONE[0], p[1] - PHONE[1])) + ' away';
    }
    return STOP_TEXT[P.reason];
  }

  function drawPhoneSide() {
    const p = cur(), v = phoneModel(...p);
    $('rate-rows').innerHTML = P.tw.map((t, i) => {
      const name = '<th>' + 'ABC'[i] + '</th>';
      if (!P.on[i]) return '<tr>' + name + '<td colspan="3">off</td></tr>';
      const m = towerModel(...p, i, P.k[i], t);
      return '<tr>' + name + '<td>' + P.k[i] + '/50 = ' + (P.k[i] / 50).toFixed(2) + '</td><td>' + m.p.toFixed(2) + '</td><td>' + num1(m.score) + '</td></tr>';
    }).join('');
    const k = s => '<span class="k">' + s + '</span>';
    const sep = ' <span class="sep">·</span> ';
    $('phone-row-position').innerHTML = k('Position') + ' ' + xyText(p) + sep + k('Log-likelihood') + ' ' + num1(v.score);
    $('phone-row-gradient').innerHTML = k('Gradient') + ' ' + xyText(v.grad) + sep + k('Steepness') + ' ' + num(Math.hypot(...v.grad));
    $('phone-row-steps').innerHTML = k('Steps') + ' ' + (P.trail.length - 1) + sep +
      (P.last ? k('Last move') + ' ' + num(P.last.d) + ', change ' + signed(P.last.dl) : k('Last move') + ' none yet');
    $('stop-line').textContent = stopText();
    const running = P.timer !== null;
    $('step').disabled = $('run').disabled = !allOn() || running;
    $('stop').disabled = !running;
    drawAxes(v.grad);
  }

  function drawPhone() {
    drawPhoneMap();
    drawPhoneSide();
    if (P.view) P.view.draw();
  }

  // Call after the towers, layout or counts change.
  function phoneModelChanged() {
    P.gridMax = -Infinity;
    for (let x = -40; x <= 40; x += 2) {
      for (let y = -40; y <= 40; y += 2) P.gridMax = Math.max(P.gridMax, phoneModel(x, y).score);
    }
    phoneImage = null;
    if (P.view) P.view.reshape();
  }

  function phoneSay(s) { $('phone-status').textContent = s; }
  function halt() {
    if (P.timer !== null) clearInterval(P.timer);
    P.timer = null;
  }
  // Every switch restarts the climb at the current start and hides the phone; it never moves the start.
  function restartClimb(p = P.start) {
    halt();
    P.start = p.slice();
    P.trail = [p.slice()];
    P.last = null;
    P.reason = 'none';
    P.shown = false;
  }
  function chooseStart(q) {
    const p = q.map(v => Math.max(-40, Math.min(40, v)));
    restartClimb(p);
    $('phone-x').value = round2(p[0]);
    $('phone-y').value = round2(p[1]);
    drawPhone();
    phoneSay('Start chosen at ' + xyText(p) + '. Log-likelihood ' + num(phoneModel(...p).score) + '.');
    PG.event({ type: 'start', near: Math.hypot(p[0] - P.tw[0][0], p[1] - P.tw[0][1]) <= 12 });
  }
  function setPressed() {
    document.querySelectorAll('#tower-toggles [data-tower]').forEach(b => {
      const i = Number(b.dataset.tower), only = P.on[i] && P.on.filter(Boolean).length === 1;
      b.setAttribute('aria-pressed', String(P.on[i]));
      b.setAttribute('aria-disabled', String(only)); // at least one tower stays on
    });
    document.querySelectorAll('#tower-layout [data-layout]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === P.layout)));
    $('counts-expected').setAttribute('aria-pressed', String(!P.sampled));
    $('counts-random').setAttribute('aria-pressed', String(P.sampled));
  }
  function switched(e, say) {
    restartClimb();
    phoneModelChanged();
    setPressed();
    drawPhone();
    phoneSay(say);
    PG.event(e);
  }
  const countsText = () => 'Counts ' + P.k.join(', ') + ' of 50.';

  function takeStep() {
    const m = nextMove(cur(), P.trail.length - 1);
    if (m.stop) {
      P.reason = m.stop;
    } else {
      P.trail.push(m.q);
      P.last = { d: m.d, dl: m.dl };
      P.reason = 'moved';
    }
    return m;
  }
  function stepButton() {
    if (!allOn() || P.timer !== null) return;
    const m = takeStep();
    P.stepAlpha = P.alpha;
    drawPhone();
    phoneSay(m.stop ? stopText() : 'Log-likelihood change ' + signed(m.dl) + '.');
    PG.event({ type: 'step', moved: !m.stop, dl: m.stop ? 0 : m.dl });
  }
  function runStopped(reason) {
    halt();
    P.reason = reason;
    drawPhone();
    phoneSay(stopText() + ' Guess ' + xyText(cur()) + '.');
    PG.event({ type: 'run-stop', reason });
  }
  function runButton() {
    if (!allOn() || P.timer !== null) return;
    if (reduceMotion.matches) {
      // Show the finished path at once.
      let m;
      do { m = takeStep(); } while (!m.stop);
      runStopped(m.stop);
      return;
    }
    P.reason = 'running';
    P.timer = setInterval(() => {
      const m = takeStep();
      if (m.stop) runStopped(m.stop);
      else drawPhone();
    }, 30);
    drawPhone();
  }
  function setAlpha(a, from) {
    P.alpha = a;
    if (from !== 'box') $('alpha').value = alphaText(a);
    if (from !== 'range') $('alpha-range').value = Math.max(0.1, Math.min(3, a));
    if (P.preview) drawPhone();
    PG.event({ type: 'alpha' });
  }
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function resetPhoneLab() {
    halt();
    P.on = [true, false, false];
    P.layout = 'tri';
    P.tw = LAYOUTS.tri;
    P.sampled = false;
    P.k = expectedCounts(P.tw);
    P.preview = false;
    $('preview').checked = false;
    setAlpha(0.5);
    $('phone-x').value = START0[0];
    $('phone-y').value = START0[1];
    restartClimb(START0);
    phoneModelChanged();
    setPressed();
    drawPhone();
    phoneSay('');
  }

  document.querySelectorAll('#tower-toggles [data-tower]').forEach(b => {
    b.onclick = () => {
      const i = Number(b.dataset.tower);
      if (b.getAttribute('aria-disabled') === 'true') { phoneSay('At least one tower stays on.'); return; }
      P.on[i] = !P.on[i];
      switched({ type: 'towers', all: allOn() }, 'Tower ' + 'ABC'[i] + (P.on[i] ? ' on.' : ' off.'));
    };
  });
  document.querySelectorAll('#tower-layout [data-layout]').forEach(b => {
    b.onclick = () => {
      P.layout = b.dataset.layout;
      P.tw = LAYOUTS[P.layout];
      P.k = P.sampled ? randomCounts(P.tw) : expectedCounts(P.tw);
      switched({ type: 'layout' }, (P.layout === 'tri' ? 'Triangle layout. ' : 'Towers in a line. ') + countsText());
    };
  });
  $('counts-expected').onclick = () => {
    P.sampled = false;
    P.k = expectedCounts(P.tw);
    switched({ type: 'counts' }, 'Expected counts. ' + countsText());
  };
  $('counts-random').onclick = () => {
    P.sampled = true;
    P.k = randomCounts(P.tw);
    switched({ type: 'counts' }, 'New random counts. ' + countsText());
  };
  $('start-form').onsubmit = e => {
    e.preventDefault();
    chooseStart([Number($('phone-x').value), Number($('phone-y').value)]);
  };
  $('phone-map').onclick = e => {
    const r = e.currentTarget.getBoundingClientRect();
    chooseStart([((e.clientX - r.left) / r.width) * 80 - 40, 40 - ((e.clientY - r.top) / r.height) * 80]);
  };
  $('alpha-range').oninput = () => setAlpha(Number($('alpha-range').value), 'range');
  $('alpha').oninput = () => {
    const a = Number($('alpha').value);
    if ($('alpha').value !== '' && Number.isFinite(a) && a >= 0.01 && a <= 100) setAlpha(a, 'box');
  };
  $('alpha').onchange = () => setAlpha(Math.max(0.01, Math.min(100, Number($('alpha').value) || P.alpha)));
  $('step').onclick = stepButton;
  $('run').onclick = runButton;
  $('stop').onclick = () => {
    halt();
    P.reason = 'stopped';
    drawPhone();
    phoneSay(stopText());
    PG.event({ type: 'stop' });
  };
  $('phone-restart').onclick = () => {
    restartClimb();
    drawPhone();
    phoneSay('Climb restarted at ' + xyText(P.start) + '.');
    PG.event({ type: 'restart' });
  };
  $('preview').onchange = () => {
    P.preview = $('preview').checked;
    drawPhone();
    PG.event({ type: 'preview' });
  };
  $('reveal-phone').onclick = () => {
    P.shown = true;
    drawPhone();
    phoneSay(stopText() + '.');
    PG.event({ type: 'reveal' });
  };
  document.querySelectorAll('#phone-camera-presets [data-view]').forEach(b => {
    b.onclick = () => P.view.preset(b.dataset.view);
  });

  // ---------- Phone guide (approved script, ticket #15, amended by #47 and #51) ----------
  const atStart0 = () => P.start[0] === START0[0] && P.start[1] === START0[1];
  const PHONE_SCRIPT = {
    steps: [
      {
        predict: { q: "Where is Tower A's log-likelihood highest?", choices: ['A ring', 'At Tower A'], answer: 'A ring' },
        text: 'On the terrain we climbed height. Here we climb the log-likelihood. Click beside Tower A.',
        target: 'candidate-map', focus: 'start-form', highlight: ['candidate-map', 'rates'],
        done: e => e.type === 'start' && e.near,
        notice: 'This close, the model expects almost all 50 packets, but Tower A got 16. Too near gives a low log-likelihood. The best spots lie on the dashed ring, which runs off the map.'
      },
      {
        text: 'Turn on Tower B, then Tower C. Watch the rings on the map and the peak in the 3D view.',
        target: 'tower-toggles', highlight: ['tower-toggles', 'candidate-map', 'phone-3d'],
        get focus() { return P.on[1] ? 'tower-c' : 'tower-b'; },
        done: e => e.type === 'towers' && e.all,
        notice: "Three rings, one peak: the towers' log-likelihoods add, and they peak where the rings agree."
      },
      {
        // The setup allows the one Step just taken, so a Step that lowers the log-likelihood can finish the step.
        setup: () => allOn() && atStart0() && (P.trail.length === 1 || (P.trail.length === 2 && P.last.dl < 0)),
        get setupTarget() { return allOn() ? 'start-form' : 'tower-toggles'; },
        get setupText() { return allOn() ? 'First, choose start x −12, y 0.' : 'First, turn on all three towers.'; },
        predict: { q: 'Does α = 5 raise the log-likelihood?', choices: ['Yes', 'No'], answer: 'No' },
        text: 'Type 5 in the step size α box, then press Step. Watch Log-likelihood.',
        target: 'climb-controls', focus: 'alpha', highlight: ['climb-controls', 'phone-readout'],
        done: e => e.type === 'step' && e.moved && e.dl < 0,
        get notice() {
          return 'Log-likelihood fell: α = ' + alphaText(P.stepAlpha || P.alpha) + ' jumped past the peak. On the terrain you chose each move; here α does.';
        }
      },
      {
        setup: () => P.alpha <= 2.5,
        setupTarget: 'climb-controls',
        setupText: 'First, set α to 0.5.',
        text: 'Set α to 0.5, then press Run. Watch the trail in the 3D view.',
        target: 'climb-controls', highlight: ['climb-controls', 'phone-3d', 'stop-line'],
        done: e => e.type === 'run-stop' && e.reason === 'flat',
        notice: 'Stopped where the gradient is flat. This is our best guess for the phone. Press Reveal simulated phone to compare.'
      }
    ],
    open: 'Press New random counts a few times and climb. How far does the guess stray from the phone?'
  };
  let PG = { event() {} };

  function appearance() {
    tokens = PAI.getTokens();
    drawTerrain();
    drawPhone();
    comparisonDraw();
  }

  for (const item of document.querySelectorAll('.check-item')) {
    const select = item.querySelector('select');
    const answer = item.querySelector('.check-answer');
    const reveal = item.querySelector('.check-reveal');
    select.onchange = () => {
      answer.hidden = true;
      reveal.disabled = !select.value;
    };
    reveal.onclick = () => {
      answer.hidden = false;
    };
    item.querySelector('.check-reset').onclick = () => {
      select.value = '';
      reveal.disabled = true;
      answer.hidden = true;
    };
  }

  // Small public calculation seam for independent numerical QA, with no control over truth.
  window.Week3 = {
    terrain,
    towerModel,
    model,
    computedPath,
    phoneModel,
    state: () => ({
      on: P.on.slice(),
      layout: P.layout,
      counts: P.k.slice(),
      sampled: P.sampled,
      start: P.start.slice(),
      point: cur().slice(),
      trail: P.trail.map(q => q.slice()),
      alpha: P.alpha,
      preview: P.preview,
      running: P.timer !== null,
      reason: P.reason,
      shown: P.shown,
      view: P.view.mode
    }),
    arrowUnits,
    terrainState: () => ({
      point: T.point && T.point.slice(),
      trails: T.trails.map(t => ({ tag: t.tag, pts: t.pts.map(q => q.slice()) })),
      shown: T.shown,
      view: T.view.mode
    })
  };

  initTerrainView();
  initPhoneView();
  sizeTo($('map-canvas'), () => { if (tokens) drawMap(); });
  sizeTo($('phone-map'), () => { if (tokens) drawPhoneMap(); });
  phoneModelChanged();
  setPressed();
  appearance();
  PAI.onAppearanceChange(() => { mapImage = null; phoneImage = null; appearance(); });
  G = PAI.guide({
    lab: $('terrain'), id: 'w3-terrain', script: TERRAIN_SCRIPT,
    reset: () => { restartTerrain(); $('terrain-status').textContent = ''; },
    nextLab: { href: '#phone-title', label: 'Next lab: Find the phone by climbing the log-likelihood mountain', focus: $('phone-title') }
  });
  PG = PAI.guide({ lab: $('phone'), id: 'w3-phone', script: PHONE_SCRIPT, reset: resetPhoneLab });
})();
