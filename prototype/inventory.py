import sys, json
from playwright.sync_api import sync_playwright
base = sys.argv[1]
JS = """() => [...document.querySelectorAll('section.interactive')].map(s => {
  const r = s.getBoundingClientRect();
  const kids = [...s.querySelectorAll(':scope > *, :scope .digits, :scope #heatmaps, :scope #strategies')].map(k => { const b = k.getBoundingClientRect();
    return (k.id ? '#'+k.id : k.tagName.toLowerCase() + (k.className && typeof k.className==='string' ? '.'+k.className.split(' ')[0] : '')) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height); });
  return {id: s.getAttribute('aria-labelledby'), w: Math.round(r.width), h: Math.round(r.height), kids};
})"""
with sync_playwright() as p:
  b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 650})
  for w in [2, 5, 6]:
    pg.goto(f'{base}/lessons/week{w}.html'); pg.wait_for_timeout(800)
    for s in pg.evaluate(JS): print('W%d' % w, json.dumps(s))
  b.close()
