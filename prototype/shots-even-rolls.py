# PROTOTYPE, throwaway (ticket #18, even rolls). Usage: uv run --with playwright python prototype/shots-evens.py file://$PWD prototype/shots
import sys, json
from playwright.sync_api import sync_playwright
base, shots = sys.argv[1], sys.argv[2]
FIT = """() => { const L=document.querySelector('#evens').getBoundingClientRect(); const t=document.querySelector('.strip .text');
 const lh=parseFloat(getComputedStyle(t).lineHeight); const words=document.querySelector('.strip .free .words');
 const bad=[...document.querySelectorAll('#evens *')].filter(e=>{const r=e.getBoundingClientRect();return r.height&&r.bottom>L.bottom+1&&!e.closest('[popover]')&&!e.closest('.sr-only')}).length;
 const c=document.querySelector('#chart').getBoundingClientRect(); const side=[...document.querySelectorAll('#evens .side > *:not([popover])')].map(e=>Math.round(e.getBoundingClientRect().height));
 return {lab:[Math.round(L.width),Math.round(L.height)], chart:[Math.round(c.width),Math.round(c.height)], side,
   textLines: t.offsetParent? Math.round(t.getBoundingClientRect().height/lh):0, freeH: words.offsetParent? Math.round(words.getBoundingClientRect().height):0,
   chipsLines: Math.round(document.querySelector('.strip').scrollHeight), tagOn: (document.querySelector('.act')||{}).id||null, stripText:t.innerText.slice(0,80), clipped:bad, state:document.querySelector('#proto-state').textContent.replace(/\\n/g,' ')} }"""
with sync_playwright() as p:
  b = p.chromium.launch(); pg = b.new_page(viewport={'width':1366,'height':650})
  errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
  pg.goto(f'{base}/prototype/week2-even-rolls.html'); pg.keyboard.press('h')
  pg.evaluate("document.querySelector('#evens').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1200)
  def snap(n): pg.evaluate("scrollTo(0, document.querySelector('#evens').getBoundingClientRect().top + scrollY - 6)"); pg.wait_for_timeout(100); print(n, json.dumps(pg.evaluate(FIT))); pg.screenshot(path=f'{shots}/evens-{n}.png')
  snap('m-predict'); pg.click('[data-chip="Binomial"]'); snap('m'); pg.check('#model-on'); snap('m-done'); pg.click('.strip [data-a=next]')
  snap('s1-predict'); pg.click('[data-chip="100% of batches"]'); snap('s1')
  pg.click('#roll-one'); snap('s1-done'); pg.click('.strip [data-a=next]')
  pg.click('[data-chip="Close, not exactly"]'); snap('s2')
  pg.click('#roll-hundred'); snap('s2-done'); pg.click('.strip [data-a=next]')
  snap('s3-predict'); pg.click('[data-chip="Different"]'); snap('s3-setup'); pg.click('#reset-die'); snap('s3')
  pg.click('#roll-hundred'); snap('free')
  pg.evaluate("document.querySelector('[data-a=replay]').click()"); pg.wait_for_timeout(300); snap('replay')
  # Gap spread over many random samples, to check the notice wording.
  print('gap1', pg.evaluate("""() => { const P=1/2,N=10,M=[];let c=1;for(let k=0;k<=N;k++){M.push(c*P**k*(1-P)**(N-k));c=c*(N-k)/(k+1);}
    const g=n=>{const C=Array(11).fill(0);for(let b=0;b<n;b++){let s=0;for(let r=0;r<10;r++)if(Math.random()<P)s++;C[s]++;}return C.reduce((a,x,k)=>a+Math.abs(x/n-M[k]),0)/11*100};
    const q=a=>{a.sort((x,y)=>x-y);return [a[0],a[Math.floor(a.length*.05)],a[Math.floor(a.length*.5)],a[Math.floor(a.length*.95)],a[a.length-1]].map(v=>+v.toFixed(2))};
    return {one:q(Array.from({length:2000},()=>g(1))), h100:q(Array.from({length:2000},()=>g(100))), h101:q(Array.from({length:2000},()=>g(101)))} }"""))
  print('errors', errs); b.close()
