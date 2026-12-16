/* Shared classic script for Probability for AI Lessons and Hub.
 * Works offline on file:// without ES modules or fetch.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'pai-theme';
  var PALETTE_KEY = 'pai-palette';
  var listeners = [];

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      if (value == null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
      }
    } catch (e) {
      // Ignore storage restrictions on file:// or private browsing.
    }
  }

  function notifyAppearance() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i]();
      } catch (e) {
        // Keep other listeners running.
      }
    }
  }

  function applyTheme(value) {
    if (value === 'light' || value === 'dark') {
      root.dataset.theme = value;
      safeSet(THEME_KEY, value);
    } else {
      delete root.dataset.theme;
      safeSet(THEME_KEY, null);
    }
    notifyAppearance();
  }

  function applyPalette(value) {
    if (value === 'cb') {
      root.dataset.palette = 'cb';
      safeSet(PALETTE_KEY, 'cb');
    } else {
      delete root.dataset.palette;
      safeSet(PALETTE_KEY, null);
    }
    notifyAppearance();
  }

  function initControls() {
    var savedTheme = safeGet(THEME_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      root.dataset.theme = savedTheme;
    }
    var savedPalette = safeGet(PALETTE_KEY);
    if (savedPalette === 'cb') {
      root.dataset.palette = 'cb';
    }

    var themeSelect = document.getElementById('theme-select');
    if (themeSelect) {
      themeSelect.value = root.dataset.theme || 'system';
      themeSelect.addEventListener('change', function () {
        applyTheme(themeSelect.value);
      });
    }

    var paletteSelect = document.getElementById('palette-select');
    if (paletteSelect) {
      paletteSelect.value = root.dataset.palette === 'cb' ? 'cb' : 'default';
      paletteSelect.addEventListener('change', function () {
        applyPalette(paletteSelect.value);
      });
    }

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) {
        mq.addEventListener('change', notifyAppearance);
      }
    }
  }

  function getCssVar(name) {
    return window.getComputedStyle(root).getPropertyValue(name).trim();
  }

  function hexToRgb(hex) {
    var clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var n = parseInt(clean, 16);
    if (isNaN(n)) return [128, 128, 128];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function getTokens() {
    var pos = getCssVar('--positive') || '#16665d';
    var neg = getCssVar('--negative') || '#903e59';
    var neu = getCssVar('--neutral') || '#585f6b';
    return {
      paper: getCssVar('--paper') || '#f6f3eb',
      ink: getCssVar('--ink') || '#262b23',
      muted: getCssVar('--muted') || '#51594e',
      line: getCssVar('--line') || '#c4c8b9',
      panel: getCssVar('--panel') || '#e8edde',
      card: getCssVar('--card') || '#fffdf8',
      accent: getCssVar('--accent') || '#38522f',
      accentInk: getCssVar('--accent-ink') || '#fffdf7',
      positive: pos,
      negative: neg,
      neutral: neu,
      positiveRgb: hexToRgb(pos),
      negativeRgb: hexToRgb(neg),
      neutralRgb: hexToRgb(neu),
      chart1: getCssVar('--chart-1') || '#38522f',
      chart2: getCssVar('--chart-2') || '#16665d',
      chart3: getCssVar('--chart-3') || '#903e59',
      chart4: getCssVar('--chart-4') || '#8a5a19',
      isDark:
        root.dataset.theme === 'dark' ||
        (!root.dataset.theme &&
          window.matchMedia &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
    };
  }

  function renderMath(target) {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(target || document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });
    }
  }

  function onAppearanceChange(fn) {
    if (typeof fn === 'function') {
      listeners.push(fn);
    }
  }

  window.PAI = window.PAI || {};
  window.PAI.applyTheme = applyTheme;
  window.PAI.applyPalette = applyPalette;
  window.PAI.getTokens = getTokens;
  window.PAI.renderMath = renderMath;
  window.PAI.onAppearanceChange = onAppearanceChange;

  // Safari only lets Tab reach a sideways-scrolling box that has tabindex (#126),
  // so give one to each box that overflows right now, and take it away when it fits.
  var scrollBoxes = [
    ['.formula, #rate-model .row', 'Formula, scrolls sideways'],
    ['.foundations-scroll', 'Foundations list, scrolls sideways'],
    ['.table-scroll, #rates', 'Table, scrolls sideways']
  ];
  var scrollFrame = 0;
  var scrollSettle = 0;

  // Returns true if any box gained or lost its tab stop.
  function refreshScrollBoxes() {
    var changed = false;
    scrollBoxes.forEach(function (pair) {
      document.querySelectorAll(pair[0]).forEach(function (box) {
        var x = getComputedStyle(box).overflowX;
        var marked = box.getAttribute('aria-label') === pair[1];
        if ((x === 'auto' || x === 'scroll') && box.scrollWidth > box.clientWidth) {
          if (!marked) {
            box.setAttribute('tabindex', '0');
            box.setAttribute('role', 'group');
            box.setAttribute('aria-label', pair[1]);
            changed = true;
          }
        } else if (marked && box !== document.activeElement) {
          box.removeAttribute('tabindex');
          box.removeAttribute('role');
          box.removeAttribute('aria-label');
          changed = true;
        }
      });
    });
    return changed;
  }

  // WebKit can report a box as overflowing for a few frames after a resize while
  // its content settles, without the box itself resizing again (mini council on #126).
  // So check on the next frame, and once more 500ms after things go quiet, even if
  // the first check changed nothing (#138). If that later check changes something, look again.
  function queueScrollBoxes() {
    clearTimeout(scrollSettle);
    scrollSettle = setTimeout(function () {
      if (refreshScrollBoxes()) queueScrollBoxes();
    }, 500);
    if (!scrollFrame) {
      scrollFrame = requestAnimationFrame(function () {
        scrollFrame = 0;
        refreshScrollBoxes();
      });
    }
  }

  function watchScrollBoxes() {
    var boxes = document.querySelectorAll(scrollBoxes.map(function (pair) { return pair[0]; }).join(', '));
    if (!boxes.length) return;
    var resize = window.ResizeObserver && new ResizeObserver(queueScrollBoxes);
    var mutate = window.MutationObserver && new MutationObserver(queueScrollBoxes);
    boxes.forEach(function (box) {
      if (resize) resize.observe(box);
      if (mutate) mutate.observe(box, { childList: true, subtree: true, characterData: true });
    });
    window.addEventListener('resize', queueScrollBoxes);
    window.addEventListener('load', queueScrollBoxes);
    document.addEventListener('toggle', queueScrollBoxes, true);
    document.addEventListener('focusout', queueScrollBoxes);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueScrollBoxes);
    queueScrollBoxes();
  }

  function boot() {
    initControls();
    renderMath(document.body);
    watchScrollBoxes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
