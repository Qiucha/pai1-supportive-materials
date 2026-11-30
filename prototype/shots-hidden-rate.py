# PROTOTYPE, throwaway (ticket #19, hidden yes rate). Usage: uv run --with playwright python prototype/shots-hidden-rate.py file://$PWD prototype/shots
import sys, json
from playwright.sync_api import sync_playwright
base, shots = sys.argv[1], sys.argv[2]
FIT = """() => { const L=document.querySelector('#fit').getBoundingClientRect(); const t=document.querySelector('.strip .text');
 const lh=parseFloat(getComputedStyle(t).lineHeight);
 const bad=[...document.querySelectorAll('#fit *')].filter(e=>{const r=e.getBoundingClientRect();return r.height&&r.bottom>L.bottom+1&&!e.closest('[popover]')&&!e.closest('.sr-only')}).length;
 const s=document.querySelector('.strip'); const c=document.querySelector('#chart').getBoundingClientRect();
 return {lab:[Math.round(L.width),Math.round(L.height)], chart:[Math.round(c.width),Math.round(c.height)],
   textLines: t.offsetParent? Math.round(t.getBoundingClientRect().height/lh):0, stripOverflow: s.scrollHeight-s.clientHeight, stripWide: s.scrollWidth-s.clientWidth,
   tag:(document.querySelector('.act')||{}).id||null, text:t.innerText.slice(0,70), clipped:bad} }"""
def drag(pg, v): pg.evaluate(f"(()=>{{const r=document.querySelector('#rate'); r.value={v}; r.dispatchEvent(new Event('input',{{bubbles:true}}));}})()")
with sync_playwright() as p:
  b = p.chromium.launch(); pg = b.new_page(viewport={'width':1366,'height':650})
  errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
  for d in 'ABC':
    pg.goto(f'{base}/prototype/week2-hidden-rate.html?chart={d}')
    pg.evaluate("document.querySelector('#fit').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1200)
    def snap(n):
      pg.evaluate("scrollTo(0, document.querySelector('#fit').getBoundingClientRect().top + scrollY - 6)"); pg.wait_for_timeout(120)
      print(d, n, json.dumps(pg.evaluate(FIT))); pg.screenshot(path=f'{shots}/rate-{d}-{n}.png')
    snap('s1-predict'); pg.click('.strip [data-chip]:nth-of-type(2)'); snap('s1'); drag(pg, 35); snap('s1-done'); pg.click('.strip [data-a=next]')
    pg.click('[data-chip="About 20%"]'); snap('s2'); drag(pg, 19); snap('s2-done'); pg.click('.strip [data-a=next]')
    pg.click('[data-chip="Yes"]'); snap('s3'); snap("s3-setup"); drag(pg, 45); snap("s3-go"); drag(pg, 25); drag(pg, 10); drag(pg, 0); snap("free")
  print('errors', errs); b.close()
