# self-driving from the old south edge, from the circle and from home up to the Pinnacle; and how heavy the picture is there
import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,900,560);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(600);g.evaluate("()=>{play('explore',null,0,1);step(.03)}")
    for a in([-818,3064],[1300,5050],[-1890,3300],[1000,-300]):
        print(json.dumps(g.evaluate("""a=>{const L=[];putPlayer(...a);for(const v of cars.splice(0))drop(v);way=null;setTarget(null);const S=SPOTS.find(q=>/Pinnacle/.test(q.n));setTarget(S,1);setAuto(true);let d=1e9,t=0,mx=0;for(;t<9000;t++){step(.05);if(t%5==0)for(const v of cars.splice(0))drop(v);const dd=P.car?P.car.dmg||0:0;if(dd>(window.D0||0)+.01&&L.length<8)L.push(['hit',Math.round(P.x),Math.round(P.z),+dd.toFixed(2)]);window.D0=dd;if(P.car)mx=Math.max(mx,Math.abs(P.car.pitch||0));if(!auto)break}d=Math.hypot(P.x-S.sx,P.z-S.sz);return[S.n,[S.x,S.z,S.sx,S.sz].map(v=>v&&Math.round(v)),'left m',Math.round(d),'min',+(t*.05/60).toFixed(1),'steepest',+(mx*57).toFixed(0),L,Math.round(P.x),Math.round(P.z)]}""",a)),flush=True)
    for a in([-418,4400],[-395,4335],[1100,-140],[-1560,3650],[500,4800]):
        print(json.dumps(g.evaluate("""a=>{P.car=null;P.x=a[0];P.z=a[1];P.y=walkY(...a);for(let i=0;i<30;i++)step(.05);ren.info.autoReset=false;ren.info.reset();paint();return[a,ren.info.render.triangles,ren.info.render.calls]}""",a)),flush=True)
    print(g.errs[:4]);b.close()
