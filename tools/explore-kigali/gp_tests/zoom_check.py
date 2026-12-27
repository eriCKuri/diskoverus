# iPad zoom: pinch is refused; if the page is zoomed anyway the game keeps its full size. Buttons steering has no overlap.
import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
import re
src=open('/home/claude/w/view_check.py').read();GO=re.search(r'GO="""(.*?)"""',src,re.S)[1];BOX=re.search(r'BOX="""(.*?)"""',src,re.S)[1].replace("'wheel',","'wheel','sl','sr',")
SIZE="()=>{const c=ren.domElement.getBoundingClientRect(),r=$('gas').getBoundingClientRect();return{inner:[innerWidth,innerHeight],canvas:[Math.round(c.width),Math.round(c.height)],gasRight:Math.round(r.right),scale:visualViewport.scale}}"
bad=[]
with sync_playwright() as p:
  for n,W,H in(('ipad',1194,834),('phone',844,390),('upright',820,1180)):
    b,g=start(p,W,H,True);g.wait_for_function("window.__ready",timeout=90000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(700)
    g.evaluate("()=>{play('explore',null,1);steerMode='buttons';drawSteer();startRace();toGrid();$('title').style.display='none'}")
    g.evaluate("()=>{view=0;camFree=0}");g.evaluate(GO,[900,55]);t=30000
    for i in range(14):t+=33;g.evaluate("t=>window.__f(t)",t)
    r=g.evaluate(BOX);print(n,json.dumps({k:r[k] for k in('hit','small','off','bad')}),r['shown']);bad+=r['hit']+r['small']+r['off']+r['bad']
    if 'gup' in r['shown'] or 'sr' not in r['shown']:bad.append('buttons')
    g.screenshot(path=f'/home/claude/w/renders/zoom_{n}.jpg',type='jpeg',quality=86)
    if n=='ipad':
      a=g.evaluate(SIZE);print('before',a)
      # what iPad Safari does when zoomed: scale 1.6 and a smaller window size, then a resize event
      z=g.evaluate("""()=>{const V=visualViewport;Object.defineProperty(V,'scale',{configurable:true,get:()=>1.6});dispatchEvent(new Event('resize'));V.dispatchEvent(new Event('resize'));return 1}""");g.wait_for_timeout(600)
      c=g.evaluate(SIZE);print('zoomed',c);g.evaluate("()=>{delete visualViewport.scale;visualViewport.dispatchEvent(new Event('resize'))}");g.wait_for_timeout(600);d=g.evaluate(SIZE);print('after',d)
      if not(a['canvas']==c['canvas']==d['canvas']==[W,H] and a['gasRight']==c['gasRight']):bad.append('size')
      q=g.evaluate("""()=>['gesturestart','gesturechange'].map(k=>{const e=new Event(k,{bubbles:true,cancelable:true});$('ersb').dispatchEvent(e);return e.defaultPrevented})""");print('pinch refused',q)
      if not all(q):bad.append('gesture')
      print('viewport back',g.evaluate("()=>document.querySelector('meta[name=viewport]').content"))
    bad+=g.errs;b.close()
  # the measuring part, with Safari's smaller window size imitated before the page loads
  b=p.chromium.launch();g=b.new_page(viewport={'width':1194,'height':834})
  g.add_init_script("window.__z=1;Object.defineProperty(window,'innerWidth',{configurable:true,get:()=>1194/__z});Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>834/__z});Object.defineProperty(visualViewport,'scale',{get:()=>__z})")
  g.goto(f'http://127.0.0.1:{serve()}/credits.txt');g.evaluate("()=>{window.__z=1.6}");x=g.evaluate("()=>[innerWidth,innerHeight]");g.evaluate(open(R+'/screen.js').read().replace("'use strict';",""));y=g.evaluate("()=>[innerWidth,innerHeight]");print('old reading',x,'new reading',y)
  if y[0]!=1194 or x[0]>800:bad.append('reading')
  b.close()
print('BAD',bad);sys.exit(bool(bad))
