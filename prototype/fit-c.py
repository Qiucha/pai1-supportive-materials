# PROTOTYPE (throwaway): try layout C on the Week 2, 5 and 6 labs at 1366x650 and 1440x900.
# Usage: uv run --with playwright python -I prototype/fit-c.py <repo root>
import sys, json, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(sys.argv[1]).resolve(); here = root / 'prototype'
JS, CSS = (here / 'fit-c.js').read_text(), (here / 'fit-c.css').read_text()
W5 = """.lc .lc-view > .digits { flex: 0 0 380px; display:block; max-width:none; }
.lc .digits figure { height:100%; margin:0; display:flex; flex-direction:column; }
.lc .digits canvas { width:100%; height:auto; aspect-ratio:1; }
.lc .heatmaps { display:grid; grid-template-columns: repeat(2, 1fr); gap:4px; align-content:start; }
.lc .heatmaps figure { padding:2px; margin:0; min-height:0; } .lc .heatmaps figcaption { font-size:.72rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } /* stands in for a short one-line caption: 'h1 · activation 0.80' */
.lc .heatmaps canvas { width:100%; height:auto; aspect-ratio:1; }
.lc .lc-side figure:has(#starting) { margin:0; display:flex; gap:8px; align-items:center; } .lc .lc-side #starting { width:96px; height:96px; aspect-ratio:1; }
.lc .lc-side .card { padding:.5rem .75rem; } .lc .lc-side .card p { margin:0; } .lc .lc-side .score { font-size:1.6rem; }"""
W5S2 = """.lc .lc-view > #strategies { flex: 0 0 auto; } .lc .strategy { padding:.25rem 0; grid-template-columns: 1fr auto; align-items:center; }
.lc .strategy h4 { margin:0; } .lc .lc-view > .table-scroll { flex: 0 0 auto; display:block; }
.lc .lc-side .digits { display:block; max-width:none; } .lc .lc-side .digits figure { margin:0; } .lc .lc-side #edited { width:100%; height:auto; aspect-ratio:1; }"""
TABS5 = ['1 Add pixels', '2 Compare strategies']; TABS6 = ['Crash rates', 'Pedestrian misses', 'Calibration']
LABS = [
 dict(name='w2-count5s', week=2, lab='section[aria-labelledby=die-title]', tool=['.actions'], view=['#die-chart'], side=['#die-status'],
      pairs=[('.lc-tool', '#die-chart'), ('.lc-tool', '#die-status')]),
 dict(name='w2-hidden-rate', week=2, lab='section[aria-labelledby=fit-title]', tool=['label[for=sensitive-rate]', '#sensitive-rate'], view=['#survey-chart'],
      side=['.mean-comparison', '#survey-means', '.fit-error'], hide=['.fit-error p'],
      pairs=[('#sensitive-rate', '#survey-chart'), ('#sensitive-rate', '.mean-comparison'), ('#sensitive-rate', '.fit-error')]),
 dict(name='w5-stage1-edit', week=5, lab='section.centerpiece', tabs=TABS5, tab=0,
      tool=[':scope > .controls'], view=['.digits', '#heatmaps'], side=['.card', 'figure:has(#starting)', '.weight-legend', '#heatmap-probe', '#trace'],
      hide=['#prediction', '#compare', '#return-manual'], srOnly=['#edited-desc'], css=W5,
      pairs=[(':scope > .controls, .lc-tool', '#edited'), ('#edited', '#heatmaps'), ('#edited', '#probability')]),
 dict(name='w5-stage2-compare', week=5, lab='section.centerpiece', tabs=TABS5, tab=1, viewCol=True,
      tool=[], view=['#strategies', '.table-scroll'], side=['.digits', '#tradeoff'], hide=['.strategy p', 'figure:has(#starting)'], srOnly=['#edited-desc'],
      css=W5S2, pairs=[('#strategies', '#edited'), ('#strategies', '.table-scroll')]),
 dict(name='w6-crash', week=6, lab='section[aria-labelledby=crash-title]', tabs=TABS6, tab=0, viewCol=True,
      tool=['label[for=cutoff]', '#cutoff'], view=['#crash-chart', '#tail-chart'], side=['#tail-result'],
      css='.lc #tail-chart { flex: 0 0 22%; }', pairs=[('#cutoff', '#crash-chart'), ('#cutoff', '#tail-result')]),
 dict(name='w6-misses', week=6, lab='section[aria-labelledby=miss-title]', tabs=TABS6, tab=1, viewCol=True,
      tool=['label[for=dataset]'], view=['figure', '#miss-chart'], side=['#detector-label', '#miss-result'], srOnly=['#scene-description'],
      pairs=[('label[for=dataset]', '#miss-chart'), ('label[for=dataset]', '#miss-result')]),
 dict(name='w6-calibration', week=6, lab='section[aria-labelledby=cal-title]', tabs=TABS6, tab=2,
      tool=['fieldset'], view=['#cal-chart'], side=['#cal-result'],
      pairs=[('fieldset', '#cal-chart'), ('fieldset', '#cal-result')]),
]
out = []
with sync_playwright() as p:
  b = p.chromium.launch()
  for vw, vh in [(1366, 650), (1440, 900)]:
    pg = b.new_page(viewport={'width': vw, 'height': vh})
    for L in LABS:
      pg.goto(f"file://{root}/lessons/week{L['week']}.html"); pg.wait_for_timeout(700)
      pg.add_style_tag(content=CSS + L.get('css', '')); pg.add_script_tag(content=JS)
      spec = {k: L.get(k) for k in ['lab', 'tool', 'view', 'side', 'hide', 'tabs', 'tab', 'viewCol', 'srOnly']}
      pg.evaluate('s => fitC(s)', spec); pg.wait_for_timeout(300)
      if L['name'] == 'w2-count5s': pg.click('#roll-hundred'); pg.wait_for_timeout(200)
      if L['name'] == 'w5-stage2-compare': pg.evaluate("() => { const b = document.querySelector('#strategies button'); b && b.click(); }")
      r = pg.evaluate('p => measureC(p)', L['pairs'])
      line = f"{vw} {vh} {L['name']} {json.dumps(r, ensure_ascii=False)}"; print(line); out.append(line)
      pg.screenshot(path=str(here / 'shots' / f"fit-{L['name']}-{vw}x{vh}.png"))
  b.close()
(here / 'measurements-fit.txt').write_text('\n'.join(out) + '\n')
