/* Week 4 boat lab (spec #20 with the #65 amendments). Ratings are supplied illustrative numbers, not extracted from images. */
(function () {
  'use strict';
  var boats = [
    {name: 'Open sailboat', x: .90, y: 0, label: true},
    {name: 'Sailboat with a cabin', x: .55, y: .65, label: true},
    {name: 'Cabin motorboat', x: .10, y: .90, label: false},
    {name: 'Motorboat with a tall antenna', x: .60, y: .95, label: false},
    {name: 'Boat 5', x: .82, y: .10, label: true},
    {name: 'Boat 6', x: .72, y: .43, label: true},
    {name: 'Boat 7', x: .40, y: .55, label: true},
    {name: 'Boat 8', x: .23, y: .76, label: true},
    {name: 'Boat 9', x: .08, y: .30, label: false},
    {name: 'Boat 10', x: .32, y: .18, label: false},
    {name: 'Boat 11', x: .74, y: .35, label: false},
    {name: 'Boat 12', x: .48, y: .66, label: false}
  ];
  var START = [3, -2, -.5], START_BOAT = 1;
  var selected = START_BOAT;
  function el(id) { return document.getElementById(id); }
  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }
  function score(boat, w) { return w[0] * boat.x + w[1] * boat.y + w[2]; }
  function probability(boat, w) { return sigmoid(score(boat, w)); }
  function label(yes) { return yes ? 'Sailboat' : 'Not a sailboat'; }
  function prediction(boat, w) { return label(score(boat, w) >= 0); }
  // Round first so a value that shows as 0.00 carries no sign.
  function signed(n) { var r = Math.round(n * 100) / 100; return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(2); }
  function signedOutput(id, n) { el(id).textContent = signed(n); el(id).className = n > 0 ? 'positive' : n < 0 ? 'negative' : 'neutral'; }
  function weights() { return ['w1', 'w2', 'bias'].map(function (id) { return Number(el(id).value); }); }
  function matches(w) { return boats.filter(function (b) { return (score(b, w) >= 0) === b.label; }).length; }

  function silhouette(index) {
    var shape = '<path d="M12 76 L149 76 L131 94 L32 94 Z" fill="currentColor"/>';
    if (index === 0) shape += '<path d="M77 12 V76 M71 18 L38 67 H71 Z M83 29 L112 67 H83 Z" fill="currentColor" stroke="currentColor" stroke-width="3"/>';
    if (index === 1) {
      shape += '<path d="M77 29 V76 M71 34 L47 67 H71 Z M83 43 L104 67 H83 Z" fill="currentColor" stroke="currentColor" stroke-width="3"/>';
      shape += '<path d="M96 55 H127 L140 73 H96 Z" fill="currentColor"/><path d="M104 59 H123 L130 67 H104 Z" fill="var(--card)"/>';
    }
    if (index > 1) shape += '<path d="M76 42 H124 L144 73 H76 Z" fill="currentColor"/><path d="M84 48 H119 L129 62 H84 Z" fill="var(--card)"/>';
    if (index === 2) shape += '<path d="M115 55 V44" stroke="currentColor" stroke-width="3"/>';
    if (index === 3) shape += '<path d="M112 55 V12 M108 18 H116" stroke="currentColor" stroke-width="3"/>';
    return '<svg viewBox="0 0 160 110" aria-hidden="true">' + shape + '</svg>';
  }
  el('hook-boats').innerHTML = [0, 2, 1].map(function (i) {
    return '<figure>' + silhouette(i).replace('aria-hidden="true"', 'role="img" aria-label="' + boats[i].name + ' silhouette"') + '<figcaption>' + boats[i].name + '</figcaption></figure>';
  }).join('');
  el('boat-options').innerHTML = boats.slice(0, 4).map(function (boat, i) {
    return '<label class="boat-card" id="boat-' + i + '">' + silhouette(i) + '<input type="radio" name="boat" value="' + i + '"' + (i === selected ? ' checked' : '') + '><span>' + boat.name + '</span></label>';
  }).join('');

  // Clip the unit square by the score half-plane. This handles vertical lines too.
  function region(w, positive) {
    var square = [[0, 0], [1, 0], [1, 1], [0, 1]], points = [];
    function value(p) { return (w[0] * p[0] + w[1] * p[1] + w[2]) * (positive ? 1 : -1); }
    square.forEach(function (a, i) {
      var b = square[(i + 1) % 4], va = value(a), vb = value(b);
      if (va >= 0) points.push(a);
      if ((va < 0 && vb > 0) || (va > 0 && vb < 0)) { var t = va / (va - vb); points.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
    });
    return points;
  }
  function plot(id, w, compare) {
    var svg = el(id), tokens = PAI.getTokens(), ns = 'http://www.w3.org/2000/svg';
    svg.querySelectorAll('g').forEach(function (g) { g.remove(); });
    var group = document.createElementNS(ns, 'g');
    svg.appendChild(group);
    function node(tag, attrs, text) {
      var n = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (text !== undefined) n.textContent = text;
      group.appendChild(n); return n;
    }
    function X(x) { return 54 + 340 * x; }
    function Y(y) { return 365 - 320 * y; }
    function area(points) { return Math.abs(points.reduce(function (s, a, i) { var b = points[(i + 1) % points.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2; }
    node('rect', {x:54, y:45, width:340, height:320, fill:tokens.card, stroke:tokens.line});
    [true, false].forEach(function (yes) {
      var points = region(w, yes);
      if (area(points) < 1e-10 || (!yes && w.every(function (v) { return v === 0; }))) return;
      node('polygon', {points:points.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' '), fill:yes ? tokens.positive : tokens.negative, opacity:.12});
      var c = points.reduce(function (a, p) { return [a[0] + p[0] / points.length, a[1] + p[1] / points.length]; }, [0, 0]);
      node('text', {x:X(c[0]), y:Y(c[1]), fill:tokens.ink, 'font-size':11, 'text-anchor':'middle', 'paint-order':'stroke', stroke:tokens.card, 'stroke-width':3}, yes ? 'Predict sailboat' : 'Predict not a sailboat');
    });
    [0, .25, .5, .75, 1].forEach(function (t) {
      node('line', {x1:X(t), x2:X(t), y1:45, y2:365, stroke:tokens.line, 'stroke-opacity':.5});
      node('line', {x1:54, x2:394, y1:Y(t), y2:Y(t), stroke:tokens.line, 'stroke-opacity':.5});
      node('text', {x:X(t), y:385, fill:tokens.muted, 'text-anchor':'middle', 'font-size':12}, t);
      node('text', {x:44, y:Y(t) + 4, fill:tokens.muted, 'text-anchor':'end', 'font-size':12}, t);
    });
    function boundary(v, dashed) {
      if (v[0] === 0 && v[1] === 0) return;
      var pts = region(v, true).filter(function (p) { return Math.abs(v[0] * p[0] + v[1] * p[1] + v[2]) < 1e-9; });
      if (pts.length < 2) return;
      node('line', {x1:X(pts[0][0]), y1:Y(pts[0][1]), x2:X(pts[pts.length - 1][0]), y2:Y(pts[pts.length - 1][1]), stroke:tokens.ink, 'stroke-width':2.5, 'stroke-dasharray':dashed ? '7 5' : ''});
    }
    boundary(w, false);
    if (compare) boundary(compare, true);
    boats.forEach(function (boat, i) {
      var x = X(boat.x), y = Y(boat.y), attrs = {fill:tokens.card, stroke:tokens.ink, 'stroke-width':2};
      if (boat.label) node('circle', Object.assign({cx:x, cy:y, r:5}, attrs));
      else node('rect', Object.assign({x:x - 5, y:y - 5, width:10, height:10}, attrs));
      if (i === selected && !compare) node('circle', {cx:x, cy:y, r:10, fill:'none', stroke:tokens.accent, 'stroke-width':3});
      node('text', {x:x + 8, y:y - 8, fill:tokens.ink, 'font-size':12, 'paint-order':'stroke', stroke:tokens.card, 'stroke-width':3}, i + 1);
    });
    node('text', {x:224, y:414, fill:tokens.ink, 'text-anchor':'middle', 'font-size':13}, 'Mast prominence →');
    node('text', {x:224, y:28, fill:tokens.ink, 'text-anchor':'middle', 'font-size':13}, 'Cabin prominence ↑');
  }

  // The sigmoid curve from score z to probability p, with the chosen boat as a dot (z clamped to the drawn range).
  function drawSigmoid(z, p) {
    var t = PAI.getTokens(), L = 30, R = 292, T = 6, B = 74, Z = 8;
    function X(v) { return L + (Math.max(-Z, Math.min(Z, v)) + Z) / (2 * Z) * (R - L); }
    function Y(v) { return B - v * (B - T); }
    var d = '';
    for (var k = 0; k <= 80; k++) { var v = -Z + 2 * Z * k / 80; d += (k ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(sigmoid(v)).toFixed(1); }
    var s = '<path d="M' + L + ' ' + B + 'H' + R + '" stroke="' + t.line + '"/>' +
      '<path d="M' + X(0) + ' ' + T + 'V' + B + '" stroke="' + t.muted + '" stroke-dasharray="3 3"/>' +
      '<path d="M' + L + ' ' + Y(.5) + 'H' + R + '" stroke="' + t.muted + '" stroke-dasharray="3 3"/>' +
      '<path d="' + d + '" fill="none" stroke="' + t.ink + '" stroke-width="2"/>' +
      '<text x="' + (L - 4) + '" y="' + (Y(1) + 4) + '" text-anchor="end" font-size="10" fill="' + t.muted + '">1</text>' +
      '<text x="' + (L - 4) + '" y="' + (Y(.5) + 4) + '" text-anchor="end" font-size="10" fill="' + t.muted + '">0.5</text>' +
      '<text x="' + (L - 4) + '" y="' + (Y(0) + 4) + '" text-anchor="end" font-size="10" fill="' + t.muted + '">0</text>' +
      '<text x="' + X(0) + '" y="' + (B + 12) + '" text-anchor="middle" font-size="10" fill="' + t.muted + '">z = 0</text>' +
      '<text x="' + R + '" y="' + (B + 12) + '" text-anchor="end" font-size="10" fill="' + t.muted + '">score z →</text>' +
      '<text x="' + L + '" y="' + (B + 12) + '" font-size="10" fill="' + t.muted + '">−8</text>' +
      '<path d="M' + X(z) + ' ' + B + 'V' + Y(p) + 'H' + L + '" fill="none" stroke="' + t.accent + '" stroke-width="1.2" stroke-opacity=".7"/>' +
      '<circle cx="' + X(z) + '" cy="' + Y(p) + '" r="5.5" fill="' + t.accent + '" stroke="' + t.card + '" stroke-width="1.5"/>' +
      '<text x="' + (X(z) + (z > 4 ? -9 : 9)) + '" y="' + (Y(p) + (p > .5 ? 14 : -7)) + '" text-anchor="' + (z > 4 ? 'end' : 'start') + '" font-size="11" font-weight="700" fill="' + t.accent + '">p = ' + p.toFixed(3) + '</text>';
    el('sigmoid').innerHTML = s;
  }
  var sayTimer = 0;
  function statusText(w) {
    var b = boats[selected], z = score(b, w);
    return b.name + ': z ' + signed(z) + ', p ' + sigmoid(z).toFixed(3) + ', ' + label(z >= 0).toLowerCase() + '. Matches ' + matches(w) + ' of 12.';
  }
  function update(announce) {
    var w = weights(), boat = boats[selected], z = score(boat, w), p = sigmoid(z);
    ['w1-value', 'w2-value', 'bias-value'].forEach(function (id, i) { signedOutput(id, w[i]); });
    el('selected-name').textContent = boat.name;
    el('selected-ratings').textContent = 'Mast ' + boat.x.toFixed(2) + ' · Cabin ' + boat.y.toFixed(2) + ' · Known label: ' + label(boat.label).toLowerCase();
    signedOutput('mast-term', w[0] * boat.x);
    signedOutput('cabin-term', w[1] * boat.y);
    signedOutput('bias-term', w[2]);
    el('score').textContent = signed(z);
    el('probability').textContent = p.toFixed(3);
    drawSigmoid(z, p);
    el('prediction').textContent = 'Prediction: ' + prediction(boat, w).toLowerCase() + (((z >= 0) === boat.label) ? ' ✓ matches its label' : ' ✗ not its label');
    el('matches-text').innerHTML = 'Matches the known label: <span class="num">' + matches(w) + ' of 12</span> boats';
    el('boat-results').innerHTML = boats.map(function (b, i) {
      return '<tr><th scope="row">' + (i + 1) + '. ' + b.name + '</th><td>' + label(b.label) + '</td><td>' + b.x.toFixed(2) + '</td><td>' + b.y.toFixed(2) + '</td><td>' + probability(b, w).toFixed(3) + '</td><td>' + prediction(b, w) + '</td></tr>';
    }).join('');
    plot('feature-plot', w);
    if (announce) { window.clearTimeout(sayTimer); sayTimer = window.setTimeout(function () { el('status').textContent = statusText(weights()); }, 400); }
  }

  // ---------- Guide (approved script, #20 as amended by #65) ----------
  var stepStart = {};          // values when the current step showed
  var SCRIPT = {
    steps: [
      { enter: function () { stepStart.w2 = Number(el('w2').value); },
        setup: function () { return selected === 0; }, setupTarget: 'boat-0', setupText: 'First, choose the Open sailboat.',
        predict: { q: "Will the Open sailboat's probability move?", choices: ['Yes', 'No'], answer: 'No' },
        text: "Drag the cabin weight w₂ and watch the Open sailboat's cabin contribution and probability.",
        target: 'w2-ctl', highlight: ['w2-ctl', 'card', 'feature-plot'],
        done: function (e) { return e.type === 'w2' && selected === 0 && Number(el('w2').value) !== stepStart.w2; },
        notice: 'Its cabin rating is 0, and 0 times any weight is 0, so its score never moved. The line turned around a point on the bottom edge and never crossed it.' },
      // Setup: the start settings with the Sailboat with a cabin (press Reset). Once met it stays met for the step.
      { enter: function () { stepStart.armed = false; },
        setup: function () { if (selected !== 1) stepStart.armed = false; if (atStart()) stepStart.armed = true; return stepStart.armed; },
        setupTarget: 'reset', setupText: 'First, press Reset to bring back the start settings and the Sailboat with a cabin.',
        predict: { q: 'The Sailboat with a cabin flips when its score z reaches what?', choices: ['0', '0.5'], answer: '0' },
        text: 'The neuron predicts the Sailboat with a cabin is not a sailboat. Raise the mast weight w₁ until it predicts sailboat. Watch the dot on the curve.',
        target: 'w1-ctl', highlight: ['w1-ctl', 'card', 'feature-plot'],
        done: function (e) { return e.type !== 'reset' && selected === 1 && score(boats[1], weights()) >= 0; },
        notice: 'It flipped as z crossed 0. On the curve, p crossed 0.5; on the plot, the boat crossed the line.' },
      { enter: function () { stepStart.b = Number(el('bias').value); },
        predict: { q: 'Drag the bias. Does the line tilt or slide?', choices: ['Tilt', 'Slide'], answer: 'Slide' },
        text: 'Drag the bias b by 1 or more and watch which boats the line passes.',
        target: 'bias-ctl', highlight: ['bias-ctl', 'feature-plot', 'card'],
        done: function (e) { return e.type === 'bias' && Math.abs(Number(el('bias').value) - stepStart.b) >= 0.95; },
        notice: 'The line slid without turning. Every probability moved the same way, but only boats crossing the line changed prediction.' }
    ],
    open: 'Can any setting get all 12 boats right? Watch the matches count.'
  };
  function atStart() { var w = weights(); return selected === START_BOAT && w[0] === START[0] && w[1] === START[1] && w[2] === START[2]; }
  function resetLab() {
    ['w1', 'w2', 'bias'].forEach(function (id, i) { el(id).value = START[i]; });
    selected = START_BOAT;
    document.querySelector('input[name="boat"][value="' + START_BOAT + '"]').checked = true;
    update(false);
    el('status').textContent = statusText(START);
  }
  var Gd = PAI.guide({ lab: el('boat'), id: 'w4-boat', script: SCRIPT, reset: resetLab });

  document.querySelectorAll('input[name="boat"]').forEach(function (input) {
    input.addEventListener('change', function () {
      selected = Number(input.value); update(true);
      Gd.event({ type: 'boat' });
    });
  });
  ['w1', 'w2', 'bias'].forEach(function (id) { el(id).addEventListener('input', function () { update(true); Gd.event({ type: id }); }); });
  el('reset').addEventListener('click', function () { resetLab(); Gd.event({ type: 'reset' }); });

  // ---------- KaTeX in the lab, the blurred question, and the checks ----------
  document.querySelectorAll('#boat .tx').forEach(function (s) { if (window.katex) window.katex.render(s.dataset.tex, s, { throwOnError: false }); });
  document.querySelectorAll('.think-reveal').forEach(function (btn) {
    btn.onclick = function () {
      var answer = el(btn.getAttribute('aria-controls'));
      answer.classList.remove('is-hidden'); answer.removeAttribute('aria-hidden'); answer.inert = false;
      btn.setAttribute('aria-expanded', 'true'); btn.hidden = true; answer.focus();
    };
  });
  function buildReveals() {
    el('weight-reveal').innerHTML = [1, 0].map(function (i) {
      var b = boats[i];
      return '<h3>' + b.name + '</h3><p>Before: mast ' + signed(3 * b.x) + ', cabin ' + signed(-2 * b.y) + ', bias ' + signed(-.5) + '. Score ' + signed(score(b, START)) + '. Probability ' + probability(b, START).toFixed(3) + '.</p><p>After: mast ' + signed(3 * b.x) + ', cabin ' + signed(-3 * b.y) + ', bias ' + signed(-.5) + '. Score ' + signed(score(b, [3, -3, -.5])) + '. Probability ' + probability(b, [3, -3, -.5]).toFixed(3) + '.</p>';
    }).join('');
    var RAISED = [3, -2, 0], right = [], wrong = [];
    function boatName(b) { var i = boats.indexOf(b) + 1; return 'Boat ' + i + (b.name === 'Boat ' + i ? '' : ' (' + b.name + ')'); }
    function list(names) { return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]; }
    el('bias-reveal').innerHTML = boats.map(function (b) {
      var changed = prediction(b, START) !== prediction(b, RAISED), nowRight = (score(b, RAISED) >= 0) === b.label;
      if (changed) (nowRight ? right : wrong).push(boatName(b));
      return '<tr><th scope="row">' + b.name + '</th><td>' + probability(b, START).toFixed(3) + '</td><td>' + probability(b, RAISED).toFixed(3) + '</td><td>' + prediction(b, START) + '</td><td>' + prediction(b, RAISED) + '</td><td>' + (changed ? (nowRight ? 'Now right' : 'Now wrong') : 'Unchanged') + '</td></tr>';
    }).join('');
    el('flip-list').textContent = list(right) + ' are known sailboats, so they become right. ' + list(wrong) + ' is not a sailboat, so it becomes wrong. Matches go from ' + matches(START) + ' to ' + matches(RAISED) + ' of 12.';
    var p1 = probability(boats[0], START), p2 = 1 - probability(boats[2], START), lp1 = Math.log(p1), lp2 = Math.log(p2), avg = (lp1 + lp2) / 2;
    el('likelihood-example').innerHTML = '<p>The average of their two logs is (&minus;' + Math.abs(lp1).toFixed(4) + ' &minus; ' + Math.abs(lp2).toFixed(4) + ') / 2 = &minus;' + Math.abs(avg).toFixed(4) + '.</p>';
    plot('bias-plot', START, [3, -2, 0]);
  }
  buildReveals();
  resetLab();
  PAI.onAppearanceChange(function () { update(false); buildReveals(); });
})();
