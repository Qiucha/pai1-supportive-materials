# PROTOTYPE, throwaway (ticket #16). Usage: uv run --with playwright python prototype/shots-lantern.py file://$PWD prototype/shots
import sys, json
from playwright.sync_api import sync_playwright
base, shots = sys.argv[1], sys.argv[2]
FIT = """() => { const L=document.querySelector('#lantern').getBoundingClientRect(); const t=document.querySelector('.strip .text');
 const lh=parseFloat(getComputedStyle(t).lineHeight); const bad=[...document.querySelectorAll('#lantern *')].filter(e=>{const r=e.getBoundingClientRect();return r.height&&r.bottom>L.bottom+1&&!e.closest('[popover]')&&!e.classList.contains('sr-only')&&!e.closest('.sr-only')}).length;
 return {lab:[Math.round(L.width),Math.round(L.height)], top:Math.round(L.top), textLines: t.offsetParent? Math.round(t.getBoundingClientRect().height/lh):0, stripText:t.innerText.slice(0,70), clipped:bad, state:document.querySelector('#proto-state').textContent} }"""
with sync_playwright() as p:
  b = p.chromium.launch(); pg = b.new_page(viewport={'width':1366,'height':650})
  errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
  pg.goto(f'{base}/prototype/week1-lantern.html'); pg.keyboard.press('h')
  pg.evaluate("document.querySelector('#lantern').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1200)
  def snap(n): print(n, json.dumps(pg.evaluate(FIT))); pg.screenshot(path=f'{shots}/lantern-{n}.png')
  snap('s1')
  for _ in range(30):
    pg.click('#run-one')
    if '(done)' in pg.evaluate("document.querySelector('#proto-state').textContent"): break
  snap('s1-done'); pg.click('.strip [data-a=next]')
  snap('s2-setup'); pg.select_option('#rule','highest'); pg.click('[data-chip="All warm glow"]'); snap('s2')
  pg.click('#run-twenty'); snap('s2-done'); pg.click('.strip [data-a=next]')
  snap('s3'); pg.click('[data-chip="Faint light"]'); pg.check('#chances'); snap('s3-done'); pg.click('.strip [data-a=next]')
  snap('s4-setup'); pg.select_option('#rule','sample'); snap('s4'); pg.click('#run-twenty'); snap('free')
  print('errors', errs); b.close()
