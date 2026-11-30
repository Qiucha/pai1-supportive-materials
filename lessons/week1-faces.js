(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const EVENTS = { six: [6], three: [3, 6], odd: [1, 3, 5], four: [1, 2, 3, 4] };
  const EVENT_NAME = { six: 'roll a six', three: 'roll a multiple of three', odd: 'roll an odd number', four: 'roll a 1, 2, 3, or 4' };
  const GIVEN = { all: [1, 2, 3, 4, 5, 6], even: [2, 4, 6], odd: [1, 3, 5] };
  const GIVEN_NAME = { all: 'nothing', even: 'F (even)', odd: 'not F (odd)' };
  const faces = [1, 2, 3, 4, 5, 6];
  const S = { event: 'six', given: 'all' };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const frac = (n, d) => n === 0 ? '0' : n === d ? '1' : (n / gcd(n, d)) + '/' + (d / gcd(n, d));
  const count = (n, d) => `${n} of ${d} = ${frac(n, d)}`;

  // ---------- Lab ----------
  function dieSvg(n, x, y, possible) {
    const P = [[], [[0, 0]], [[-12, -12], [12, 12]], [[-12, -12], [0, 0], [12, 12]], [[-12, -12], [12, -12], [-12, 12], [12, 12]], [[-12, -12], [12, -12], [0, 0], [-12, 12], [12, 12]], [[-12, -12], [12, -12], [-12, 0], [12, 0], [-12, 12], [12, 12]]];
    const pips = P[n].map(p => `<circle class="die-pip" cx="${p[0]}" cy="${p[1]}" r="3.5"/>`).join('');
    return `<g class="die${possible ? '' : ' ruled-out'}" transform="translate(${x} ${y})"><g class="die-face"><rect class="die-body" x="-23" y="-23" width="46" height="46" rx="7"/>${pips}</g>${possible ? '' : '<path class="die-strike" d="M-25 25 L25 -25"/>'}</g>`;
  }
  function render() {
    const E = EVENTS[S.event], G = GIVEN[S.given], inE = n => E.includes(n), even = n => n % 2 === 0;
    const regions = [[], [], [], []];
    faces.forEach(n => regions[inE(n) ? (even(n) ? 1 : 0) : (even(n) ? 2 : 3)].push(n));
    const dice = regions.map((r, i) => r.map((n, j) => {
      const x = i === 3 ? 240 + (j - (r.length - 1) / 2) * 60 : [100, 240, 380][i];
      const y = i === 3 ? 375 : 200 + (j - (r.length - 1) / 2) * 60;
      return dieSvg(n, x, y, G.includes(n));
    }).join('')).join('');
    $('die-grid').innerHTML = `<text x="240" y="24" class="set-note">S · all six faces</text><circle cx="170" cy="180" r="140" class="set-e"/><circle cx="310" cy="180" r="140" class="set-f"/><text x="100" y="80" class="set-label set-label-e">E</text><text x="380" y="38" class="set-label set-label-f">F · even</text><text x="240" y="109" class="set-note">E and F</text><text x="240" y="127" class="set-note">both</text><text x="100" y="103" class="set-note">E only</text><text x="380" y="103" class="set-note">F only</text><text x="240" y="340" class="set-note">Neither</text>` + dice;
    $('die-table').tBodies[0].innerHTML = faces.map(n => `<tr><th>${n}</th><td>${inE(n) ? 'yes' : 'no'}</td><td>${even(n) ? 'yes' : 'no'}</td><td>${G.includes(n) ? 'yes' : 'crossed out'}</td></tr>`).join('');

    // Compare the original probability with the probability among remaining faces.
    const k = G.filter(inE).length;
    $('compare').innerHTML = `<div class="before">Probability of E: ${count(E.length, 6)}</div>` +
      `<div class="after">${S.given === 'all' ? 'Given nothing: still ' + count(E.length, 6) : 'Given ' + GIVEN_NAME[S.given] + ': ' + count(k, G.length)}</div>`;
    const both = E.filter(even).length, either = faces.filter(n => inE(n) || even(n)).length;
    $('rows').tBodies[0].innerHTML = [['E', E.length], ['Not E', 6 - E.length], ['E and F (both)', both], ['E or F', either], ['F', 3]]
      .map(([l, c]) => `<tr><th scope="row">${l}</th><td class="num">${count(c, 6)}</td></tr>`).join('');

    // Relationship to the chosen given event; blank while nothing is given, so step 1's prediction isn't spoiled.
    if (S.given === 'all') $('relation').innerHTML = 'Choose a given event to compare E with it.<br>&nbsp;';
    else {
      const gName = S.given === 'even' ? 'F' : 'not F', share = G.filter(inE);
      const same = frac(k, G.length) === frac(E.length, 6);
      $('relation').innerHTML = (share.length ? `E and ${gName} share ${share.length === 1 ? 'face' : 'faces'} ${share.join(', ')}.` : `E and ${gName} share no faces.`) + '<br>' +
        (same ? `Independent: given ${gName}, E stays ${frac(k, G.length)}.` : `Dependent: given ${gName}, E goes ${frac(E.length, 6)} → ${frac(k, G.length)}.`);
    }
    $('event').value = S.event; $('given').value = S.given;
  }
  function announce() {
    const E = EVENTS[S.event], G = GIVEN[S.given], k = G.filter(n => E.includes(n)).length;
    $('faces-status').textContent = `E: ${EVENT_NAME[S.event]}. Given ${GIVEN_NAME[S.given]}. ${S.given === 'all' ? count(E.length, 6) : `${k} of ${G.length} faces left: ${frac(k, G.length)}`}.`;
  }
  $('event').onchange = e => { S.event = e.target.value; render(); announce(); Gd.event({ type: 'event' }); };
  $('given').onchange = e => { S.given = e.target.value; render(); announce(); Gd.event({ type: 'given' }); };

  // Approved count-faces script, with the Week 1 polish amendments.
  const SCRIPT = {
    start: { event: 'six', given: 'all' },
    steps: [
      { id: 'given-even', predict: { q: 'Given an even roll, what is the probability of a six?', choices: ['Stays 1/6', 'Becomes 1/3'], answer: 'Becomes 1/3' },
        text: "Set Given to F: even. Watch which faces remain.",
        target: 'given-select', highlight: ['given-select', 'die-grid', 'compare'],
        done: e => e.type === 'given' && S.given === 'even',
        notice: 'The lab crossed out the odd faces. A six is 1 of the 3 faces left, so 1/6 became 1/3.' },
      { id: 'three', setup: () => S.given === 'even', setupTarget: 'given-select', setupText: 'First, set Given to F: even.',
        predict: { q: 'Given F, what happens to a multiple of three?', choices: ['Changes', 'Stays 1/3'], answer: 'Stays 1/3' },
        text: 'Set Event E to Roll a multiple of three.',
        target: 'event-select', highlight: ['event-select', 'die-grid', 'compare', 'relation'],
        done: e => e.type === 'event' && S.event === 'three',
        notice: "1 of the 3 faces left, the same as 2 of 6. F leaves E's probability unchanged, so they're independent." },
      { id: 'odd', setup: () => S.given === 'even', setupTarget: 'given-select', setupText: 'First, set Given to F: even.',
        predict: { q: 'Odd and even share no face. Are they independent?', choices: ['Yes', 'No'], answer: 'No' },
        text: 'Set Event E to Roll an odd number.',
        target: 'event-select', highlight: ['event-select', 'die-grid', 'compare', 'relation'],
        done: e => e.type === 'event' && S.event === 'odd',
        notice: "Given F, E has 0 of 3 faces, so E can't happen. Sharing no faces isn't independence. Here it makes them dependent." },
    ],
    open: 'Try Roll a 1, 2, 3, or 4 with each Given. Does knowing even or odd ever change its probability?',
  };
  const Gd = PAI.guide({
    lab: $('faces'), id: 'w1-faces', script: SCRIPT,
    reset: () => { Object.assign(S, SCRIPT.start); render(); announce(); },
    nextLab: { href: '#lantern-title', label: 'Next lab: Continue the lantern sentence', focus: $('lantern-title') }
  });
  render(); announce();
})();
