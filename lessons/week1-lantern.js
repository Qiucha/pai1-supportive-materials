(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const words = ['warm', 'faint', 'steady'], first = [0.5, 0.3, 0.2], glow = [0.75, 0.4, 0.55];
  const pct = p => (Math.round(p * 1000) / 10) + '%';
  const S = { rule: 'sample', runs: 0, counts: [0, 0, 0, 0, 0, 0], latest: null, chancesShown: false };

  // ---------- Lab ----------
  const Y1 = [120, 220, 320], X0 = 80, X1 = 275, X2 = 445;
  function drawTree() {
    const L = S.latest; let s = '';
    s += `<g class="node root"><text x="${X0 - 58}" y="220">The lantern cast a</text></g>`;
    words.forEach((w, a) => {
      const on = L && L.a === a;
      s += `<path class="edge${on ? ' on' : ''}" d="M${X0 + 92} 220 C ${X0 + 140} 220, ${X1 - 80} ${Y1[a]}, ${X1 - 36} ${Y1[a]}"/>`;
      s += `<text class="elabel${on ? ' on' : ''}" x="${(X0 + X1) / 2 + 30}" y="${(220 + Y1[a]) / 2 - 24}">${pct(first[a])}</text>`;
      s += `<g class="node${on ? ' on' : ''}"><rect x="${X1 - 36}" y="${Y1[a] - 16}" width="76" height="32" rx="6"/><text x="${X1 - 26}" y="${Y1[a] + 1}">${w}</text></g>`;
      [0, 1].forEach(b => {
        const y = Y1[a] + (b ? 24 : -24), pOn = on && L.b === b, p = b ? 1 - glow[a] : glow[a];
        s += `<path class="edge${pOn ? ' on' : ''}" d="M${X1 + 40} ${Y1[a]} C ${X1 + 90} ${Y1[a]}, ${X2 - 70} ${y}, ${X2 - 26} ${y}"/>`;
        s += `<text class="elabel${pOn ? ' on' : ''}" x="${X2 - 92}" y="${y + (b ? 9 : -9)}">${pct(p)}</text>`;
        s += `<g class="node${pOn ? ' on' : ''}"><rect x="${X2 - 26}" y="${y - 12}" width="66" height="24" rx="5"/><text x="${X2 - 18}" y="${y + 1}" style="font-size:13px">${b ? 'light' : 'glow'}</text></g>`;
        if (S.chancesShown) s += `<text class="chance" x="${X2 + 50}" y="${y + 1}">${words[a]} ${b ? 'light' : 'glow'} ${pct(first[a] * p)}</text>`;
      });
    });
    $('branch-tree').innerHTML = s;
    $('tree-table').tBodies[0].innerHTML = words.map((w, a) => `<tr><th>${w}</th><td>${pct(first[a])}</td><td>${pct(glow[a])}${S.chancesShown ? ' (continuation ' + pct(first[a] * glow[a]) + ')' : ''}</td><td>${pct(1 - glow[a])}${S.chancesShown ? ' (continuation ' + pct(first[a] * (1 - glow[a])) + ')' : ''}</td></tr>`).join('');
  }
  function render() {
    const rn = S.rule === 'sample' ? 'Sample' : 'Pick the highest', L = S.latest;
    drawTree();
    $('latest').innerHTML = L ? `The lantern cast a ${words[L.a]} ${L.b ? 'light' : 'glow'}.<div class="factors">${words[L.a]} ${pct(first[L.a])} · then ${L.b ? 'light' : 'glow'} ${pct(L.b ? 1 - glow[L.a] : glow[L.a])}</div>` : 'No run yet. Press Run 1.<div class="factors">&nbsp;</div>';
    $('counts').tBodies[0].innerHTML = S.counts.map((c, i) => `<tr class="${L && L.a * 2 + L.b === i ? 'hit' : ''}"><th scope="row">${words[i >> 1]} ${i % 2 ? 'light' : 'glow'}</th><td class="num">${c} / ${S.runs}</td></tr>`).join('');
    $('counts').caption.textContent = `${rn} · ${S.runs} runs`;
    $('count-note').textContent = S.rule === 'sample' ? "Counts are results of runs, not the assistant's probabilities." : 'Pick the highest always gives warm glow.';
    $('chances').checked = S.chancesShown;
    $('rule').value = S.rule;

  }
  function announce() {
    const L = S.latest;
    $('status').textContent = `${S.rule === 'sample' ? 'Sample' : 'Pick the highest'}. ${S.runs} runs.` + (L ? ` Latest: ${words[L.a]} ${L.b ? 'light' : 'glow'}.` : '');
  }
  function run(n) {
    const picks = [];
    for (let i = 0; i < n; i++) {
      let a = 0, b = 0;
      if (S.rule === 'sample') { const d = Math.random(); a = d < first[0] ? 0 : d < first[0] + first[1] ? 1 : 2; b = Math.random() < glow[a] ? 0 : 1; }
      S.counts[a * 2 + b]++; S.runs++; S.latest = { a, b }; picks.push(a);
    }
    render(); announce();
    G.event({ type: 'run', n, rule: S.rule, picks });
  }
  function clear() { S.counts = [0, 0, 0, 0, 0, 0]; S.runs = 0; S.latest = null; }
  $('run-one').onclick = () => run(1);
  $('run-twenty').onclick = () => run(20);
  $('reset').onclick = () => { clear(); render(); announce(); G.event({ type: 'reset' }); };
  let clearedTimer;
  $('rule').onchange = e => {
    S.rule = e.target.value; clear(); render(); announce();
    $('counts-cleared').textContent = 'Counts cleared';
    clearTimeout(clearedTimer);
    clearedTimer = setTimeout(() => { $('counts-cleared').textContent = ''; }, 1800);
    G.event({ type: 'rule' });
  };
  $('chances').onchange = e => { S.chancesShown = e.target.checked; render(); G.event({ type: 'chances' }); };

  // Approved lantern script, with the Week 1 polish amendments.
  const SCRIPT = {
    steps: [
      { id: 'sample-run', text: "A token's probability can also depend on the token before it. Press Run 1 until the first token isn't warm.", target: 'run-controls', highlight: ['run-controls', 'branch-tree'],
        done: e => e.type === 'run' && e.rule === 'sample' && e.picks.some(a => a > 0),
        notice: 'Sample picked a less likely token. It draws at random, using the probabilities on the branches.' },
      { id: 'highest', setup: () => S.rule === 'highest', setupTarget: 'rule-select', setupText: 'First, choose Pick the highest.',
        predict: { q: 'What will 20 runs of Pick the highest give?', choices: ['All warm glow', 'A mix'], answer: 'All warm glow' },
        text: 'Press Run 20. Watch the counts.', target: 'run-controls', highlight: ['run-controls', 'counts'],
        done: e => e.type === 'run' && e.n === 20 && e.rule === 'highest',
        notice: 'All 20 runs gave warm glow. Pick the highest takes the most likely token at each step.' },
      { id: 'multiply', predict: { q: 'On the tree, which continuation has the higher probability, warm light or faint light?', choices: ['Warm light', 'Faint light'], answer: 'Faint light' },
        text: 'Tick Show continuation probabilities.', target: 'chances-toggle', highlight: ['chances-toggle', 'branch-tree'],
        done: e => e.type === 'chances' && S.chancesShown,
        notice: 'Faint light has 18% and warm light has 12.5%. Multiply along each path. Light is more likely after faint.' },
      { id: 'batch', setup: () => S.rule === 'sample', setupTarget: 'rule-select', setupText: 'First, choose Sample.',
        text: "Press Run 20. Compare warm glow's count with 20 × 37.5% = 7.5.", target: 'run-controls', highlight: ['run-controls', 'counts', 'branch-tree'],
        done: e => e.type === 'run' && e.n === 20 && e.rule === 'sample',
        notice: "These are one batch's counts. Over many batches, warm glow's average count approaches 20 × 37.5% = 7.5." },
    ],
    open: "Reset and Run 20 a few times. How far is warm glow's count from 7.5 each time?",
  };
  const G = PAI.guide({
    lab: $('lantern'), id: 'w1-lantern', script: SCRIPT,
    reset: () => {
      S.rule = 'sample'; S.chancesShown = false;
      clear(); clearTimeout(clearedTimer); $('counts-cleared').textContent = '';
      render(); announce();
    }
  });
  render(); announce();
})();
