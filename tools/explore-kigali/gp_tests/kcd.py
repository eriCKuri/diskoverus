import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,900,560);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(600);g.evaluate("()=>{play('explore',null,0,1);step(.03)}")
    print(json.dumps(g.evaluate("""()=>{const o=[];for(const e of EDGES){if(e.pv!=1)continue;for(let s=1;s<e.len-1;s+=1){const q=at(e,s);for(const w of[-1.7,-.8,.8,1.7]){const x=q[0]-q[3]*w,z=q[1]+q[2]*w;if(solidTop(x,z)>H(x,z)+.35&&!GATES.some(G=>Math.hypot(G.x-x,G.z-z)<12))o.push([Math.round(x),Math.round(z),w])}}}
      return o.slice(0,30)}""")))
    # self-driving from the north road through gate 1, under the arches, out at the south-east gate
    print(json.dumps(g.evaluate("""()=>{const L=[];const drive=(a,b,n)=>{putPlayer(...a);for(const v of cars.splice(0))drop(v);way=null;setTarget(null);const S=SPOTS.find(q=>/Convention/.test(q.n));setTarget(S,1);setAuto(true);let d=1e9,t=0;for(;t<n;t++){step(.05);if(t%5==0)for(const v of cars.splice(0))drop(v);const dd=P.car?P.car.dmg||0:0;if(dd>(window.D0||0)+.01)L.push(['hit',Math.round(P.x),Math.round(P.z),+dd.toFixed(2),+P.car.v.toFixed(1)]);window.D0=dd;d=Math.hypot(P.x-S.sx,P.z-S.sz);if(!auto)break}L.push([S.n,Math.round(d),t,P.car&&+(P.car.dmg||0).toFixed(2),Math.round(P.x),Math.round(P.z)])};drive([1180,-172],0,2600);drive([1420,14],0,2600);return L}""")))
    print(json.dumps(g.evaluate("""()=>{P.x=1100;P.z=-140;step(.05);ren.info.autoReset=false;ren.info.reset();paint();return[ren.info.render.triangles,ren.info.render.calls]}""")),g.errs[:4]);b.close()
