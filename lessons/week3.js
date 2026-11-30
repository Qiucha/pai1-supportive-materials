/* Week 3. Classic scripts and procedural geometry keep disk loading offline. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const towers = [[-24, -18], [24, -18], [0, 24]];
  const counts = [16, 32, 43];

  let enabled = 1;
  let tokens;
  let timer = null;
  let view3;
  let gridMax = 0;

  const phone = {
    point: [-12, 0],
    start: [-12, 0],
    trail: [[-12, 0]],
    truth: false,
    delta: '',
    reason: 'Choose a candidate to compare its rates.'
  };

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
  function towerModel(x, y, i, k = counts[i]) {
    const [tx, ty] = towers[i];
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

  function model(x, y, n = enabled, ks = counts) {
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

  function coordinateForm(prefix, fn) {
    $(prefix + '-form').onsubmit = e => {
      e.preventDefault();
      fn([Number($(prefix + '-x').value), Number($(prefix + '-y').value)]);
    };
  }

  function canvasMap(id, fn) {
    $(id).onclick = e => {
      const r = e.target.getBoundingClientRect();
      fn([
        ((e.clientX - r.left) / r.width) * 80 - 40,
        40 - ((e.clientY - r.top) / r.height) * 80
      ]);
    };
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

  // opts.label replaces the phone's point label; opts.arrowUnits replaces the fixed arrow length.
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

    for (let i = 0; i < n; i++) {
      const [x, y] = towers[i];
      arrow(c, proj(x, y, 0), proj(x, y, 8), tokens.ink);
      dot(c, proj(x, y, 8), 'ABC'[i], tokens.ink);
    }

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

  function init3D() {
    const canvas = $('phone-3d');
    let gl = null;
    try {
      gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    } catch (e) {
      // Isometric canvas fallback remains available.
    }
    if (!gl) {
      const replacement = canvas.cloneNode();
      canvas.replaceWith(replacement);
      $('render-mode').textContent = 'Fixed isometric canvas view. WebGL is unavailable.';
      return;
    }

    const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
    renderer.setSize(600, 420, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 600 / 420, 0.1, 500);
    camera.position.set(66, 62, 74);
    camera.lookAt(0, 6, 0);

    const geometry = new THREE.PlaneGeometry(80, 80, 50, 50);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.55 });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 12, 8),
      new THREE.MeshBasicMaterial({ depthTest: false })
    );
    marker.renderOrder = 3;
    scene.add(marker);

    const truthMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 2.3, 2.3),
      new THREE.MeshBasicMaterial({ depthTest: false })
    );
    truthMesh.renderOrder = 4;
    scene.add(truthMesh);

    const towerMeshes = towers.map(t => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 8, 8),
        new THREE.MeshBasicMaterial({ depthTest: false })
      );
      m.renderOrder = 2;
      m.position.set(t[0], 4, t[1]);
      scene.add(m);
      return m;
    });

    const pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(903), 3));
    const line = new THREE.Line(pathGeo, new THREE.LineBasicMaterial({ depthTest: false }));
    line.renderOrder = 3;
    scene.add(line);

    const gradArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 6);
    gradArrow.line.material.depthTest = false;
    gradArrow.cone.material.depthTest = false;
    gradArrow.renderOrder = 4;
    scene.add(gradArrow);

    view3 = {
      draw(heightFn) {
        scene.background = new THREE.Color(tokens.card);
        material.color.set(tokens.chart1);
        marker.material.color.set(tokens.negative);
        truthMesh.material.color.set(tokens.chart4);
        line.material.color.set(tokens.negative);

        const pos = geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          pos.setY(i, heightFn(pos.getX(i), pos.getZ(i)));
        }
        pos.needsUpdate = true;
        geometry.computeBoundingSphere();

        const p = phone.point;
        marker.position.set(p[0], heightFn(...p) + 1, p[1]);
        truthMesh.visible = phone.truth;
        truthMesh.position.set(4, heightFn(4, 2) + 1, 2);

        towerMeshes.forEach((m, i) => {
          m.visible = i < enabled;
          m.material.color.set([tokens.chart1, tokens.chart2, tokens.chart3][i]);
        });

        const buf = pathGeo.attributes.position;
        phone.trail.forEach((pt, i) => buf.setXYZ(i, pt[0], heightFn(...pt) + 0.6, pt[1]));
        buf.needsUpdate = true;
        pathGeo.setDrawRange(0, phone.trail.length);
        pathGeo.computeBoundingSphere();

        const g = model(...p).grad;
        const len = Math.hypot(...g);
        gradArrow.visible = len > 0.00001;
        if (len > 0.00001) {
          gradArrow.position.copy(marker.position);
          gradArrow.setDirection(new THREE.Vector3(g[0] / len, 0, g[1] / len));
          gradArrow.setColor(tokens.negative);
          gradArrow.setLength(8, 2, 1);
        }
        renderer.render(scene, camera);
      }
    };

    $('render-mode').textContent = 'Fixed three-dimensional score view. Towers have height 8.';
  }

  function updateGrid() {
    gridMax = -Infinity;
    for (let x = -40; x <= 40; x += 2) {
      for (let y = -40; y <= 40; y += 2) {
        gridMax = Math.max(gridMax, model(x, y).score);
      }
    }
  }

  function height(x, y) {
    return Math.max(0, 30 + (model(x, y).score - gridMax) / 8);
  }

  function drawPhone() {
    const p = phone.point;
    const v = model(...p);
    mapDraw('phone-map', model, [phone.trail], p, enabled === 3 ? v.grad : null, enabled, phone.truth);
    if (view3) {
      view3.draw(height);
    } else {
      isoDraw('phone-3d', height, [phone.trail], p, enabled === 3 ? v.grad : null, enabled, phone.truth);
    }

    $('rate-rows').innerHTML = towers.slice(0, enabled).map((_, i) => {
      const t = towerModel(...p, i);
      return '<tr><th>' + 'ABC'[i] + '</th><td>' + counts[i] + '/50 = ' + fmt(counts[i] / 50, 2) + '</td><td>' + fmt(t.p, 4) + '</td><td>' + fmt(t.score) + '</td></tr>';
    }).join('');

    const positionLabel = phone.trail.length > 1 ? 'Fitted estimate' : 'Candidate position';
    $('phone-output').textContent =
      positionLabel + ' ' + pair(p) + '.\n' +
      'Combined log-likelihood ' + fmt(v.score) + '.\n' +
      'Gradient ' + pair(v.grad) + '. Magnitude ' + fmt(Math.hypot(...v.grad)) + '.\n' +
      'Steps ' + (phone.trail.length - 1) + '. ' + phone.delta;

    $('stop-reason').textContent = phone.reason;
    $('truth').hidden = !phone.truth;
    $('truth').textContent =
      'Simulated phone (4, 2). ' + positionLabel + ' ' + pair(p) +
      '. Distance between them ' + fmt(Math.hypot(p[0] - 4, p[1] - 2)) + '.';

    $('step').disabled = enabled !== 3 || timer !== null;
    $('run').disabled = enabled !== 3 || timer !== null;
    $('stop').disabled = timer === null;

    drawAxes(v.grad);
  }

  function stop(reason) {
    if (timer !== null) clearInterval(timer);
    timer = null;
    if (reason) phone.reason = reason;
    drawPhone();
  }

  function resetPhone(p = phone.start) {
    stop();
    phone.point = p.slice();
    phone.start = p.slice();
    phone.trail = [p.slice()];
    phone.truth = false;
    phone.delta = '';
    phone.reason = 'Start selected. The trail has no moves yet.';
    drawPhone();
  }

  function candidate(p) {
    resetPhone(p);
    $('phone-x').value = fmt(p[0]);
    $('phone-y').value = fmt(p[1]);
  }

  function setTowers(n) {
    stop();
    enabled = n;
    $('tower-b').setAttribute('aria-pressed', String(n >= 2));
    $('tower-b').textContent = n >= 2 ? 'Remove Tower B and C' : 'Add Tower B · 32 of 50';
    $('tower-c').disabled = n < 2;
    $('tower-c').setAttribute('aria-pressed', String(n === 3));
    $('tower-c').textContent = n === 3 ? 'Remove Tower C' : 'Add Tower C · 43 of 50';
    updateGrid();
    resetPhone();
  }

  function step() {
    const a = Number($('alpha').value);
    if (!Number.isFinite(a) || a < 0.01 || a > 100) {
      stop('Choose a step size between 0.01 and 100.');
      return false;
    }

    const p = phone.point;
    const v = model(...p);
    if (Math.hypot(...v.grad) < 0.001) {
      stop('The gradient is small. This stopping cue does not certify a maximum.');
      return false;
    }
    if (phone.trail.length >= 301) {
      stop('The run reached the 300-step limit. The endpoint remains visible.');
      return false;
    }

    const next = p.map((coord, i) => coord + a * v.grad[i]);
    if (next.some(coord => Math.abs(coord) > 40)) {
      stop('The proposed step leaves the map. No clipped move was taken. Reduce the step size.');
      return false;
    }

    phone.point = next;
    phone.trail.push(next);
    phone.delta =
      'Distance moved ' + fmt(Math.hypot(next[0] - p[0], next[1] - p[1])) +
      '. Score change ' + fmt(model(...next).score - v.score) + '.';
    phone.reason = 'The endpoint is the current fitted estimate.';
    drawPhone();
    return true;
  }

  function run() {
    if (timer !== null || enabled !== 3) return;
    phone.reason = 'The climb is running.';
    timer = setInterval(step, 30);
    drawPhone();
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
      'At ' + pair(phone.point) + ', the x partial derivative is ' + fmt(g[0]) +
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

  function appearance() {
    tokens = PAI.getTokens();
    drawTerrain();
    drawPhone();
    comparisonDraw();
  }

  coordinateForm('phone', candidate);
  canvasMap('phone-map', candidate);

  $('tower-b').onclick = () => setTowers(enabled >= 2 ? 1 : 2);
  $('tower-c').onclick = () => setTowers(enabled === 3 ? 2 : 3);

  $('step').onclick = step;
  $('run').onclick = run;
  $('stop').onclick = () => stop('You stopped the climb. The endpoint and trail remain visible.');
  $('phone-restart').onclick = () => resetPhone();
  $('reveal-phone').onclick = () => {
    phone.truth = true;
    drawPhone();
  };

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
    state: () => ({
      enabled,
      point: phone.point.slice(),
      trail: phone.trail.map(p => p.slice()),
      running: timer !== null,
      truth: phone.truth
    }),
    arrowUnits,
    terrainState: () => ({
      point: T.point && T.point.slice(),
      trails: T.trails.map(t => ({ tag: t.tag, pts: t.pts.map(q => q.slice()) })),
      shown: T.shown,
      view: T.view.mode
    })
  };

  init3D();
  initTerrainView();
  sizeTo($('map-canvas'), () => { if (tokens) drawMap(); });
  updateGrid();
  appearance();
  PAI.onAppearanceChange(() => { mapImage = null; appearance(); });
  G = PAI.guide({
    lab: $('terrain'), id: 'w3-terrain', script: TERRAIN_SCRIPT,
    reset: () => { restartTerrain(); $('terrain-status').textContent = ''; },
    nextLab: { href: '#phone-title', label: 'Next lab: Build and climb the phone-location score', focus: $('phone-title') }
  });
})();
