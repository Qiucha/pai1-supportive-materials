/* Lab guide engine for one-screen labs (see GLOSSARY.md: guide, step, setup, prediction, notice, explore freely).
 * Classic script, works offline on file://. Load after site.js; a lab creates its guide with PAI.guide(options)
 * and reports what the learner did with guide.event(e).
 *
 * options:
 *   lab      the <section class="lab"> element; it must contain an empty .guide-strip
 *   id       a stable id; the browser remembers per id that the guide has opened by itself once
 *   script   { steps: [...], open: '...' }; a step's prediction shows only once its setup is met. A step is
 *            { text, target, highlight: [ids], done(e), notice,
 *              setup(), setupTarget (a piece, or a control inside one such as a single tab), setupText, predict: { q, choices: [...], answer },
 *              enter() (optional, runs each time the step shows),
 *              focus (optional id: when the target has a keyboard alternative, Next and Back focus it instead;
 *                     an element with tabindex="0", such as a keyboard-driven canvas, is focused itself) }
 *   reset()  puts the lab in the guide's start state (called on start and Replay)
 *   nextLab  { href, label, focus: element } (optional)
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var memory = {};
  function seenKey(id) { return 'pai-guide-opened:' + id; }
  function wasSeen(id) {
    try { if (window.localStorage.getItem(seenKey(id)) === '1') return true; } catch (e) { /* storage blocked */ }
    return !!memory[id];
  }
  function markSeen(id) {
    memory[id] = true;
    try { window.localStorage.setItem(seenKey(id), '1'); } catch (e) { /* storage blocked */ }
  }
  function scrollBehavior() { return reduceMotion.matches ? 'auto' : 'smooth'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function firstFocusable(el) {
    if (!el) return null;
    if (el.matches('button, select, input, a[href]')) return el;
    return el.querySelector('[role=tab][aria-selected=true]') || el.querySelector('select, input, button:not(.info), a[href]');
  }

  function guide(o) {
    var lab = o.lab, script = o.script, steps = script.steps, n = steps.length;
    var strip = lab.querySelector('.guide-strip');
    var uid = lab.id || o.id;
    var i = -1, done = [], choice = [], describedEl = null, previousDescription = null, lastPrompt = null;

    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'Lab guide');
    strip.innerHTML =
      '<div class="g-step" hidden>' +
        '<span class="g-count"></span>' +
        '<span class="g-chips piece" id="' + uid + '-g-chips" role="radiogroup" hidden></span>' +
        '<p class="g-text" id="' + uid + '-g-text"></p>' +
        '<div class="g-btns"><button type="button" data-a="back">Back</button>' +
        '<button type="button" data-a="next">Skip step</button>' +
        '<button type="button" data-a="skip">Skip guide</button></div>' +
      '</div>' +
      '<div class="g-free">' +
        '<div class="g-words"><div class="g-notice"></div><div class="g-open"></div></div>' +
        '<div class="g-free-btns"><button type="button" data-a="replay"></button>' +
        (o.nextLab ? '<a href="' + esc(o.nextLab.href) + '" data-a="next-lab">' + esc(o.nextLab.label) + '</a>' : '') +
        '</div>' +
      '</div>' +
      '<p class="sr-only" aria-live="polite" aria-atomic="true"></p>';
    var tag = document.createElement('div');
    tag.className = 'g-tag';
    tag.setAttribute('aria-hidden', 'true');
    tag.hidden = true;
    tag.textContent = '▼ here';
    lab.appendChild(tag);

    function q(s) { return strip.querySelector(s); }
    var stepBox = q('.g-step'), chips = q('.g-chips'), text = q('.g-text'), live = q('[aria-live]');
    var nextBtn = q('[data-a=next]'), replayBtn = q('[data-a=replay]');

    function announce(s) {
      // Clear first so the same words are announced again.
      live.textContent = '';
      window.setTimeout(function () { live.textContent = s; }, 30);
    }
    function setupMet(st) { return !st.setup || st.setup(); }
    function instruction(st) { return setupMet(st) ? st.text : st.setupText; }
    // The step's prediction is the current action: unanswered, and its setup is met.
    function predicting(k) { return steps[k].predict && !choice[k] && !done[k] && setupMet(steps[k]); }
    function noticeText(k) {
      var st = steps[k], c = choice[k];
      return (st.predict && c ? 'You said ' + c + (c === st.predict.answer ? ' ✓' : '') + '. ' : '') + st.notice;
    }
    function activeTarget() {
      if (i < 0 || done[i]) return null;
      if (predicting(i)) return chips.id;
      return setupMet(steps[i]) ? steps[i].target : steps[i].setupTarget;
    }
    function firstAction() {
      var st = steps[i];
      if (predicting(i)) return chips.querySelector('[tabindex="0"]');
      var id = activeTarget();
      if (!id) return nextBtn;
      if (id === st.target && st.focus) {
        var f = document.getElementById(st.focus);
        return f && f.getAttribute('tabindex') === '0' ? f : firstFocusable(f);
      }
      return firstFocusable(document.getElementById(id));
    }

    function placeTag() {
      var id = activeTarget();
      var pieces = lab.querySelectorAll('.act');
      for (var k = 0; k < pieces.length; k++) pieces[k].classList.remove('act');
      var el = id && document.getElementById(id);
      if (!el) { lab.classList.remove('g-badge-mode'); tag.hidden = true; return; }
      el.classList.add('act');
      tag.hidden = false;
      var L = lab.getBoundingClientRect(), A = el.getBoundingClientRect(), badge = L.width < 600;
      // A narrow lab has no room for the floating tag: a small "here" badge sits on the control's own
      // top-left edge instead, and the lab's other controls fade while the guide waits on this one.
      lab.classList.toggle('g-badge-mode', badge);
      tag.classList.toggle('badge', badge);
      var words = badge ? 'here' : '▼ here';
      if (tag.textContent !== words) tag.textContent = words;
      if (badge) {
        // Anchor at the control's corner; CSS lifts the badge so 4px of it rest on the control. Never measure
        // the badge itself: its size can read wrong for a frame after a step change.
        tag.style.left = (A.left - L.left - lab.clientLeft) + 'px';
        tag.style.top = (A.top - L.top - lab.clientTop) + 'px';
        return;
      }
      var T = tag.getBoundingClientRect();
      var left = Math.max(6, Math.min(A.left - L.left + 10, L.width - T.width - 6));
      tag.style.left = left + 'px';
      tag.style.top = Math.max(4, A.top - L.top - T.height - 6) + 'px';
    }
    function scrollTargetIntoView() {
      var el = activeTarget() && document.getElementById(activeTarget());
      if (!el) return;
      var r = el.getBoundingClientRect(), bottom = window.innerHeight;
      var sr = strip.getBoundingClientRect();
      if (sr.top < bottom && sr.bottom > 0 && getComputedStyle(strip).position === 'sticky') bottom = sr.top;
      if (r.top < 0 || r.bottom > bottom) el.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
    }

    function renderChips(st) {
      if (!st.predict || done[i] || !setupMet(st)) { chips.hidden = true; chips.innerHTML = ''; delete chips.dataset.step; return; }
      var c = choice[i], qid = uid + '-g-q';
      chips.setAttribute('aria-labelledby', qid);
      // Preserve the focused radio when lab actions refresh the guide.
      if (chips.dataset.step === String(i)) return;
      chips.dataset.step = String(i);
      chips.innerHTML = '<strong class="g-choose">Choose one:</strong><span id="' + qid + '">' + esc(st.predict.q) + '</span>' +
        st.predict.choices.map(function (ch, k) {
          var on = c === ch, tab = on || (!c && k === 0) ? '0' : '-1';
          return '<button type="button" role="radio" aria-checked="' + on + '" tabindex="' + tab + '" data-chip="' + esc(ch) + '">' + esc(ch) + '</button>';
        }).join('');
      chips.hidden = false;
    }

    function paint() {
      var st = steps[i], d = done[i], met = setupMet(st);
      stepBox.hidden = false;
      q('.g-free').hidden = true;
      q('.g-count').textContent = 'Step ' + (i + 1) + ' of ' + n;
      renderChips(st);
      stepBox.classList.toggle('has-prediction', !chips.hidden);
      text.innerHTML = d ? '<b>' + esc(noticeText(i)) + '</b>' : esc(instruction(st));
      q('[data-a=back]').disabled = i === 0;
      nextBtn.textContent = d ? 'Next' : 'Skip step';
      nextBtn.classList.toggle('primary', !!d);
      var pieces = lab.querySelectorAll('.piece');
      for (var k = 0; k < pieces.length; k++) {
        var p = pieces[k], on = st.highlight.indexOf(p.id) !== -1 || (!met && p.contains(document.getElementById(st.setupTarget))) || p === chips;
        p.classList.toggle('dim', !on);
        p.classList.toggle('spot', on);
      }
      placeTag();
    }

    function describe(el) {
      if (describedEl) {
        if (previousDescription) describedEl.setAttribute('aria-describedby', previousDescription);
        else describedEl.removeAttribute('aria-describedby');
      }
      describedEl = el;
      previousDescription = el && el.getAttribute('aria-describedby');
      if (el && el !== nextBtn) el.setAttribute('aria-describedby', (previousDescription ? previousDescription + ' ' : '') + text.id);
    }

    // how: 'auto' (no focus move), 'focus' (Next/Back: focus the first action), 'replay'
    function show(k, how, starting) {
      i = k;
      if (steps[i].enter) steps[i].enter();
      lab.classList.add('guided');
      paint();
      lastPrompt = instruction(steps[i]);
      if (!starting || lab.getBoundingClientRect().height > window.innerHeight) scrollTargetIntoView();
      var act = firstAction();
      describe(act);
      if (how === 'focus' && act) act.focus({ preventScroll: true });
      // A focused Next button can shift when its row changes. Keep the
      // complete wide lab visible after that layout change.
      var bounds = lab.getBoundingClientRect();
      if (!starting && bounds.height <= window.innerHeight && (bounds.top < -1 || bounds.bottom > window.innerHeight + 1)) {
        window.scrollTo({ top: window.scrollY + bounds.top, behavior: scrollBehavior() });
      }
    }

    function start(how) {
      if (!autoDone) { autoDone = true; markSeen(o.id); }
      o.reset();
      done = steps.map(function () { return false; });
      choice = steps.map(function () { return null; });
      var top = how === 'scroll' || how === 'replay';
      if (top) window.scrollTo({ top: window.scrollY + lab.getBoundingClientRect().top, behavior: scrollBehavior() });
      else lab.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
      show(0, how === 'replay' ? 'focus' : 'auto', true);
      announce((how === 'replay' ? 'Lab reset. ' : 'Lab guide started. ') + 'Step 1 of ' + n + ': ' + instruction(steps[0]));
    }

    function finish() {
      var lastDone = i === n - 1 && done[n - 1];
      i = -1;
      lab.classList.remove('guided', 'g-badge-mode');
      var pieces = lab.querySelectorAll('.piece');
      for (var k = 0; k < pieces.length; k++) pieces[k].classList.remove('dim', 'spot', 'act');
      var acts = lab.querySelectorAll('.act');
      for (k = 0; k < acts.length; k++) acts[k].classList.remove('act');
      describe(null);
      tag.hidden = true;
      stepBox.hidden = true;
      q('.g-free').hidden = false;
      q('.g-notice').textContent = lastDone ? noticeText(n - 1) : 'Explore freely: every control is yours.';
      q('.g-open').textContent = script.open;
      replayBtn.textContent = 'Replay guide';
      replayBtn.setAttribute('aria-label', 'Replay guide, resets the lab');
      if (q('[data-a=next-lab]')) q('[data-a=next-lab]').hidden = false;
    }

    function idle() {
      stepBox.hidden = true;
      q('.g-free').hidden = false;
      q('.g-notice').textContent = 'A short guide walks you through this lab. It starts when you stop here.';
      q('.g-open').textContent = '';
      replayBtn.textContent = 'Start guide';
      replayBtn.setAttribute('aria-label', 'Start guide, resets the lab');
      if (q('[data-a=next-lab]')) q('[data-a=next-lab]').hidden = true;
    }

    function event(e) {
      if (i < 0) return;
      var st = steps[i];
      if (!done[i] && setupMet(st) && st.done(e)) {
        done[i] = true;
        if (i === n - 1) {
          var notice = noticeText(i);
          finish();
          announce(notice + ' Guide finished. Explore freely: ' + script.open);
          return;
        }
        // Replacing prediction chips must not remove focus on the action.
        paint();
        announce(noticeText(i) + ' Next is in the guide strip.');
        return;
      }
      paint();
      var now = instruction(st);
      if (!done[i] && now !== lastPrompt) {
        lastPrompt = now;
        scrollTargetIntoView();
        describe(firstAction());
        announce(predicting(i) ? st.predict.q + ' ' + now : now);
      }
    }

    strip.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-chip]');
      if (chip) { pick(chip); return; }
      var a = e.target.closest('[data-a]');
      a = a && a.getAttribute('data-a');
      if (a === 'back' && i > 0) show(i - 1, 'focus');
      else if (a === 'next') { if (i === n - 1) { finish(); replayBtn.focus(); } else show(i + 1, 'focus'); }
      else if (a === 'skip') { finish(); replayBtn.focus(); }
      else if (a === 'replay') start('replay');
      else if (a === 'next-lab' && o.nextLab && o.nextLab.focus) {
        e.preventDefault();
        o.nextLab.focus.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
        o.nextLab.focus.focus({ preventScroll: true });
      }
    });
    function pick(chip) {
      choice[i] = chip.getAttribute('data-chip');
      var radios = chips.querySelectorAll('[role=radio]');
      for (var k = 0; k < radios.length; k++) {
        var selected = radios[k] === chip;
        radios[k].setAttribute('aria-checked', String(selected));
        radios[k].tabIndex = selected ? 0 : -1;
      }
      paint();
      chip.focus({ preventScroll: true });
      describe(chip);
      scrollTargetIntoView();
      announce(instruction(steps[i]));
    }
    chips.addEventListener('keydown', function (e) {
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!keys[e.key]) return;
      e.preventDefault();
      var all = Array.prototype.slice.call(chips.querySelectorAll('[role=radio]'));
      var k = all.indexOf(document.activeElement);
      pick(all[(k + keys[e.key] + all.length) % all.length]);
    });

    window.addEventListener('resize', function () { if (i >= 0) placeTag(); });
    window.addEventListener('scroll', function () { if (i >= 0) placeTag(); }, { passive: true });

    // ---------- Opens by itself once per browser, when the learner stops on the lab ----------
    var autoDone = wasSeen(o.id), scrollTimer = 0, restTimer = 0, ready = false;
    function visible() {
      var r = lab.getBoundingClientRect(), vh = window.innerHeight;
      var shown = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      return shown >= 0.9 * r.height || shown >= 0.9 * vh;
    }
    function autoOpen(how) {
      if (autoDone || i >= 0) return;
      start(how);
    }
    function onScroll() {
      if (!ready || autoDone) return;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () { if (visible()) autoOpen('scroll'); }, 300);
    }
    function onLoadVisible(how) { if (ready && visible()) autoOpen(how); }
    lab.addEventListener('pointermove', function (e) {
      if (autoDone || e.pointerType === 'touch') return;
      window.clearTimeout(restTimer);
      restTimer = window.setTimeout(function () { onLoadVisible('stay'); }, 300);
    });
    lab.addEventListener('pointerleave', function () { window.clearTimeout(restTimer); });
    lab.addEventListener('focusin', function (e) { if (!strip.contains(e.target)) onLoadVisible('stay'); });
    // Start before the clicked control's handler so reset does not erase its action.
    lab.addEventListener('click', function (e) { if (!strip.contains(e.target)) onLoadVisible('stay'); }, true);
    window.addEventListener('scroll', onScroll, { passive: true });
    // A restored scroll position on reload fires scroll events during load; only count scrolls after it.
    function arm() { window.requestAnimationFrame(function () { window.setTimeout(function () { ready = true; }, 100); }); }
    if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm);

    if (autoDone) finish(); else idle();

    return { event: event };
  }

  window.PAI = window.PAI || {};
  window.PAI.guide = guide;
})();
