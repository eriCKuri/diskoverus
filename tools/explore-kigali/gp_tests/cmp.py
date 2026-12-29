import sys,json,time
sys.path.insert(0,'/home/claude/w');import t
from t import *
if sys.argv[1]=='old':t.R='/home/claude/old/explore/kigali'
with sync_playwright() as p:
    a=time.time();b,g=start(p,1180,820,mobile=True);g.wait_for_function("window.__ready",timeout=240000);l=time.time()-a
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(600);g.evaluate("()=>{play('explore',null,0,1);step(.03)}")
    r=g.evaluate("""()=>[[1100,-140],[-2430,-1230],[3300,300]].map(a=>{P.car=null;P.x=a[0];P.z=a[1];P.y=walkY(...a);for(let i=0;i<30;i++)step(.05);ren.info.autoReset=false;ren.info.reset();paint();return[ren.info.render.triangles,ren.info.render.calls]}).concat([[Q,Math.round(performance.memory.usedJSHeapSize/1e6),ren.info.memory.geometries,ren.info.memory.textures]])""")
    print(sys.argv[1],'load s',round(l,1),json.dumps(r),g.errs[:2]);b.close()
