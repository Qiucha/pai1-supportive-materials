// PROTOTYPE, throw away. Three variants of Week 5's Check 1 and Check 2,
// switchable with ?variant=A|B|C and the floating bar. Question for #78:
// how should the two checks look on sample 2 (the starting 3)?
'use strict';
(function () {
  const { Attack, samples } = window.Week5;
  const net = window.CENTERPIECE;
  const sig = z => 1 / (1 + Math.exp(-z));
  const H3 = 2;
  const zOf = h => h.reduce((a, hk, k) => a + net.w2[k] * hk, net.b2);
  const zOfX = x => zOf(Attack.forward(net, x).h);

  // Sample 2 is the starting 3.
  const start = samples[1];
  const h0 = Attack.forward(net, start).h;
  const z0 = zOf(h0);
  const zWith = v => { const h = h0.slice(); h[H3] = v; return zOf(h); };
  const f2 = v => v.toFixed(2).replace("-", "\u2212");

  // Pixels each way adds on all six 3s.
  const ways = [['every', 'Try every pixel', Attack.tryEvery], ['neuron', 'Wake a neuron', Attack.chaseNeuron], ['grad', 'Gradient', Attack.gradient]];
  const counts = samples.map(s => ways.map(w => Attack.pixelsToFool(net, s, w[2](net, s).order)));
  // Score after each added pixel on the starting 3, up to 30 pixels.
  const traces = ways.map(w => {
    const order = w[2](net, start).order, y = start.slice(), out = [z0];
    for (let n = 0; n < 30; n++) { y[order[n]] = 1; out.push(zOfX(y)); }
    return out;
  });
  const neuronCounts = counts.map(c => c[1]);
  const nMin = Math.min(...neuronCounts), nMax = Math.max(...neuronCounts);
  const c2 = counts[1];

  const q1 = `On the starting 3, h3's activation rises from ${f2(h0[H3])} to 0.50 and nothing else changes. Does the network still say 3?`;
  const a1 = `Yes. h3's output weight is ${f2(net.w2[H3])}, so the Score falls by ${f2(-net.w2[H3])} × ${f2(0.5 - h0[H3])} ≈ ${f2(z0 - zWith(0.5))}, from ${f2(z0)} to ${f2(zWith(0.5))}. That's still well above 0. Even with h3 fully awake the Score is ${f2(zWith(1))}. Waking one neuron isn't enough; the others have to fall too.`;
  const q2 = 'Wake a neuron needs no passes to make its list. Is it also the way that adds the fewest pixels?';
  const a2 = `No. It adds the most on every one of the six 3s (${nMin}–${nMax} pixels). Its list follows h3 alone. On the starting 3, h3 is almost fully awake after 5 pixels, and the Score is ${f2(traces[1][5])}. h3 can't wake any further, so the next ${c2[1] - 5} pixels help only when they happen to wake h4 (also against 3) or quiet h1 and h2.`;
  const intro = '<p>Both checks start from the lab\'s starting 3 (sample 2): Score ' + f2(z0) + ', p ' + sig(z0).toFixed(3) + '. Answering doesn\'t change your lab.</p>';

  const css = `
  .proto-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;gap:.5rem;align-items:center;background:#111;color:#fff;border-radius:999px;padding:.35rem .6rem;box-shadow:0 4px 14px rgba(0,0,0,.35);font:600 14px system-ui}
  .proto-bar button{background:#333;color:#fff;border:0;border-radius:999px;width:2rem;height:2rem;cursor:pointer;font-size:16px}
  .proto-banner{background:#ffe9a8;color:#3a2a00;padding:.4rem .8rem;font:600 13px system-ui;text-align:center}
  .chips{display:flex;gap:.5rem;flex-wrap:wrap;margin:.5rem 0}
  .chips button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:.3rem .9rem;cursor:pointer}
  .chips button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink)}
  .proto-svg{width:100%;max-width:40rem;height:auto;display:block}
  .proto-svg text{fill:currentColor;font:14px system-ui}
  .proto-table td,.proto-table th{padding:.2rem .6rem;text-align:right}
  .proto-table .hl{background:var(--panel);font-weight:700}
  .live{font-variant-numeric:tabular-nums}
  `;
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');

  function details(label, body) {
    return `<details><summary>${label}</summary><div class="disclosure-body">${body}</div></details>`;
  }
  // A number line of Score from -1 to 8 with labelled marks.
  function scoreLine(marks) {
    const x = z => 30 + (z + 1) / 9 * 520;
    let s = `<svg class="proto-svg" viewBox="0 0 580 92" role="img" aria-label="Score number line"><line x1="30" y1="50" x2="550" y2="50" stroke="currentColor"/>`;
    s += `<line x1="${x(0)}" y1="25" x2="${x(0)}" y2="75" stroke="var(--negative)" stroke-width="2"/><text x="${x(0) + 4}" y="88">0 is the line: below it, not a 3</text>`;
    for (let t = -1; t <= 8; t++) s += `<line x1="${x(t)}" y1="47" x2="${x(t)}" y2="53" stroke="currentColor"/><text x="${x(t)}" y="66" text-anchor="middle">${t}</text>`;
    marks.forEach(([z, lab], i) => {
      s += `<circle cx="${x(z)}" cy="50" r="5" fill="var(--accent)"/><text x="${x(z)}" y="${12 + i * 13}" text-anchor="middle">${lab} (${f2(z)})</text>`;
    });
    return s + '</svg>';
  }
  function countsTable() {
    let s = '<table class="proto-table"><thead><tr><th>Sample</th>' + ways.map(w => `<th${w[0] === 'neuron' ? ' class="hl"' : ''}>${w[1]}</th>`).join('') + '</tr></thead><tbody>';
    counts.forEach((c, i) => { s += `<tr><td>${i + 1}${i === 1 ? ' (start)' : ''}</td>` + c.map((n, k) => `<td${k === 1 ? ' class="hl"' : ''}>${n}</td>`).join('') + '</tr>'; });
    return s + '</tbody></table>';
  }
  // Score against pixels added on the starting 3, one line per way.
  function traceChart() {
    const W = 580, Hh = 240, L = 40, R = 150, T = 10, B = 30;
    const x = n => L + n / 30 * (W - L - R), y = z => T + (8 - z) / 10 * (Hh - T - B);
    const col = ['var(--chart-1,#38522f)', 'var(--chart-3,#903e59)', 'var(--chart-2,#16665d)'];
    let s = `<svg class="proto-svg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Score against pixels added for the three ways on the starting 3">`;
    for (let z = -2; z <= 8; z += 2) s += `<line x1="${L}" x2="${W - R}" y1="${y(z)}" y2="${y(z)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(z) + 4}" text-anchor="end">${z}</text>`;
    s += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--negative)" stroke-width="2"/>`;
    for (let n = 0; n <= 30; n += 5) s += `<text x="${x(n)}" y="${Hh - 10}" text-anchor="middle">${n}</text>`;
    s += `<text x="${(W - R + L) / 2}" y="${Hh}" text-anchor="middle">pixels added</text>`;
    traces.forEach((tr, k) => {
      const stop = Math.min(c2[k], 30);
      const pts = tr.slice(0, stop + 1).map((z, n) => `${x(n)},${y(z)}`).join(' ');
      s += `<polyline points="${pts}" fill="none" stroke="${col[k]}" stroke-width="2.5"/>`;
      s += `<circle cx="${x(stop)}" cy="${y(tr[stop])}" r="4" fill="${col[k]}"/><text x="${W - R + 10}" y="${T + 20 + k * 18}" style="fill:${col[k]}">${ways[k][1]}: ${c2[k]}</text>`;
    });
    return s + '</svg>';
  }
  function chips(name, opts) {
    return `<div class="chips" role="group" aria-label="Choose one">` + opts.map(o => `<button type="button" data-chip="${name}" aria-pressed="false">${o}</button>`).join('') + '</div><p class="chip-note" data-note="' + name + '"></p>';
  }

  const variants = {
    A: ['Text, Week 4 format', () => `<h2>Predict, then reveal</h2>${intro}
      <div class="check-item"><h3>1. Is it still a 3?</h3><p>${q1}</p>${details('Reveal the Score', `<p>${a1}</p>`)}</div>
      <div class="check-item"><h3>2. Cheapest list, fewest pixels?</h3><p>${q2}</p>${details('Reveal the pixel counts', `<p>${a2}</p>`)}</div>`],
    B: ['Choose one, then a picture', () => `<h2>Predict, then reveal</h2>${intro}
      <div class="check-item"><h3>1. Is it still a 3?</h3><p>${q1}</p><p>Choose one:</p>${chips('c1', ['Still a 3', 'Not a 3'])}
        ${details('Reveal the Score', scoreLine([[z0, 'start'], [zWith(0.5), 'h3 = 0.50'], [zWith(1), 'h3 = 1']]) + `<p>${a1}</p>`)}</div>
      <div class="check-item"><h3>2. Cheapest list, fewest pixels?</h3><p>${q2}</p><p>Choose one:</p>${chips('c2', ['Yes, fewest', 'No'])}
        ${details('Reveal the pixel counts', countsTable() + `<p>${a2}</p>`)}</div>`],
    C: ['Try it, then read why', () => `<h2>Predict, then reveal</h2>${intro}
      <div class="check-item"><h3>1. Is it still a 3?</h3><p>${q1}</p>
        ${details('Reveal: drag h3 yourself', `<label>h3's activation <input id="h3s" type="range" min="${f2(h0[H3])}" max="1" step="0.01" value="${f2(h0[H3])}"></label>
          <p class="live" id="h3out" aria-live="polite"></p><p>${a1}</p>`)}</div>
      <div class="check-item"><h3>2. Cheapest list, fewest pixels?</h3><p>${q2}</p>
        ${details('Reveal: Score as each way adds pixels', traceChart() + `<p>${a2}</p>`)}</div>`]
  };
  const keys = Object.keys(variants);

  const host = document.getElementById('proto-checks');
  let cur = new URLSearchParams(location.search).get('variant');
  if (!variants[cur]) cur = 'A';
  const bar = document.createElement('div');
  bar.className = 'proto-bar';
  bar.innerHTML = '<button type="button" aria-label="Previous variant">←</button><span id="proto-label"></span><button type="button" aria-label="Next variant">→</button>';
  document.body.appendChild(bar);
  document.body.insertAdjacentHTML('afterbegin', '<div class="proto-banner">PROTOTYPE for #78: Check 1 and Check 2 variants. Scroll to "Predict, then reveal". Switch with the bar or ← →.</div>');

  function show(k) {
    cur = k;
    host.innerHTML = variants[k][1]();
    document.getElementById('proto-label').textContent = `${k} (${variants[k][0]})`;
    const u = new URL(location.href); u.searchParams.set('variant', k); history.replaceState(null, '', u);
    host.querySelectorAll('[data-chip]').forEach(b => b.addEventListener('click', () => {
      host.querySelectorAll(`[data-chip="${b.dataset.chip}"]`).forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      host.querySelector(`[data-note="${b.dataset.chip}"]`).textContent = 'You chose: ' + b.textContent + '. Open the reveal to compare.';
    }));
    const s = document.getElementById('h3s');
    if (s) {
      const out = document.getElementById('h3out');
      const upd = () => { const z = zWith(+s.value); out.textContent = `h3 ${(+s.value).toFixed(2)} → Score ${f2(z)}, p ${sig(z).toFixed(3)}: ${z >= 0 ? 'still a 3' : 'not a 3'}`; };
      s.addEventListener('input', upd); upd();
    }
  }
  const step = d => show(keys[(keys.indexOf(cur) + d + keys.length) % keys.length]);
  bar.children[0].addEventListener('click', () => step(-1));
  bar.children[2].addEventListener('click', () => step(1));
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  show(cur);
})();
