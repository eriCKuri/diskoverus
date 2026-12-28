from glb import *
with sync_playwright() as p:
    b,g=start(p,834,1112,True);log=[];hook(g,log);g.on('console',lambda m:print('  ',m.text[:200]) if '[cars]' in m.text else 0)
    g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    g.evaluate("()=>{play('explore',null,0,1);setRide('cobra',save.color);step(.03);paint()}");g.wait_for_function("()=>GLB.have.has('cobra')",timeout=90000)
    print('ground, every car local lowest point / nose forward',end=' ')
    print(g.evaluate("()=>{paint();const M=GLB.have.get('cobra');let y=9,z0=9,z1=-9;for(const o of M.group.children)if(o.isMesh){const p=o.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){y=Math.min(y,p[i+1]);z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])}}return[y,z0,z1,M.wheels.map(w=>[w.position.x,w.position.y,w.position.z].map(v=>+v.toFixed(3)))]}"))
    print('race',g.evaluate("()=>{startRace();paint();return[GLB.busy,P.car.kind,!!GLB.have.get('cobra')]}"));g.wait_for_function("()=>GLB.have.has('f1')",timeout=90000)
    print(g.evaluate("""()=>{const P0=[];for(let i=0;i<500;i++){step(.05);if(i%20==0)paint()}const v=P.car,f=GLB.have.get('f1');P0.push('running',race.st,!!f.on,v.wh.length);
      wheelCheck=f.wheels.map(w=>+w.rotation.x.toFixed(1));P0.push(wheelCheck);v.off={w0:1};paint();P0.push('part lost: own car shown',!f.on);v.off=null;paint();P0.push('mended',!!f.on);leaveRace();for(let i=0;i<10;i++)step(.05);paint();P0.push('back in city',P.car&&P.car.kind,GLB.busy);return P0}"""))
    g.wait_for_function("()=>GLB.have.has('cobra')",timeout=90000);print('city car returns',g.evaluate("()=>{paint();return[!!GLB.have.get('cobra').on,[...GLB.have.keys()]]}"));print(g.errs[:4]);b.close()
