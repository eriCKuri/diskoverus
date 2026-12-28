import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,900,560);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(700)
    g.evaluate("()=>{play('explore',null,0,1);step(.03)}")
    print('hot2',g.evaluate("()=>WORLD.hot2.map(q=>q[0]+' '+q[1][5]+'fl')"))
    # 1 every place still reachable, how routes use hotel drives
    print(json.dumps(g.evaluate("""()=>{const o={n:0,bad:[],thru:[]};const A=[[-2560,-1000],[2850,500],[600,-1450]];for(const s of SPOTS){o.n++;for(const a of A){const r=route(a[0],a[1],s.sx===undefined?s.x:s.sx,s.sz===undefined?s.z:s.sz);let gap=0;for(let i=2;i<r.length-1;i++)gap=Math.max(gap,Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));if(gap>60||r.length<3)o.bad.push(s.n+' '+Math.round(gap));const e=nearestRoad(...r[r.length-2]).e;if(!e.pv)for(const q of r.slice(3,-3)){const n=nearestRoad(...q);if(n.e.pv&&n.d<1.5){o.thru.push(s.n+' '+n.e.pv);break}}}}const k=SPOTS.find(s=>/Convention/.test(s.n));o.kcc=[k.sx,k.sz,nearestRoad(k.sx,k.sz).e.pv];return o}""")))
    # 2 fourteen minutes of traffic at the Convention Centre and at three hotels
    for n,x,z in(('kcc west',915,30),('kcc north',1120,-190),('kcc east',1378,-60),('movenpick',930,-930),('lemigo',1540,95),('serena',-2378,70)):
        print(n,json.dumps(g.evaluate("""([x,z])=>{for(const v of cars.splice(0))drop(v);putPlayer(x,z);for(let i=0;i<NCAR;i++)spawnCar(1);const seen={},all={};let mx=0,inP=0,fast=0;for(let i=0;i<2800;i++){step(.05);P.x=x;P.z=z;for(const v of cars){if(v.e&&v.e.pv){const k=v.kind+v.e.pv;(seen[k]=seen[k]||new Set()).add(v.g.id);fast=Math.max(fast,v.v)}(all[v.kind]=all[v.kind]||new Set()).add(v.g.id)}}const f=o=>Object.fromEntries(Object.entries(o).map(([k,s])=>[k,s.size]));return{inside:f(seen),fastest:+fast.toFixed(1),everybody:Object.values(all).reduce((a,s)=>a+s.size,0),wrecks:cars.filter(v=>v.wreck).length}}""",[x,z])),flush=True)
    # 3 the player at the west gate: barrier down, lifts, car passes; fence stops a car
    r=g.evaluate("""()=>{for(const v of cars.splice(0))drop(v);const G=GATES[0],o={};putPlayer(G.x+G.s*60,G.z+G.c*60);for(let i=0;i<40;i++)step(.05);o.down=G.arms[0].k;const block=(x0,z0,x1,z1)=>{let h=0;for(let t=0;t<=1;t+=.004){const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(solidTop(x,z)>H(x,z)+.5)h++}return h};
      const q=(u,v)=>[G.x+G.c*u+G.s*v,G.z-G.s*u+G.c*v];o.armBlocks=block(...q(4,9),...q(4,-3));P.x=q(4,12)[0];P.z=q(4,12)[1];if(P.car){P.car.x=P.x;P.car.z=P.z;P.car.v=0}for(let i=0;i<30;i++){step(.05);for(const v of cars.splice(0))drop(v)}o.up=G.arms[0].k;o.armOpen=block(...q(4,9),...q(4,-9));
      o.fenceN=block(1100,-178,1096,-150);o.fenceW=block(948,-90,975,-90);o.fenceS=block(1100,165,1100,150);o.fenceE=block(1362,-20,1346,-24);o.car=P.car&&P.car.kind;return o}""");print(json.dumps(r))
    print('errors',g.errs[:5]);b.close()
