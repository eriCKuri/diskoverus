from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,960,600,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    shot=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>{play('explore');for(let i=0;i<4;i++)step(.03);paint()}");g.wait_for_timeout(4000);g.evaluate("()=>{for(let i=0;i<4;i++)step(.03);paint()}");shot()
    g.evaluate("()=>{$('go').click();for(let i=0;i<10;i++)step(.03)}")
    for r in range(14):
        g.evaluate("()=>{for(let i=0;i<50;i++)step(.05)}");g.wait_for_timeout(500)
    print('characters loaded',g.evaluate("()=>[Object.keys(RIG).filter(k=>RIG[k].cast).length,save.who,P.body.model,people.filter(p=>RIG[p.model]&&RIG[p.model].cast).length,people.length]"))
    for (lo,la) in((30.0935,-1.9546),(30.0610,-1.9440),(30.0905,-1.9300)):
        g.evaluate("""([lo,la])=>{hour=9.5;const q=geo2(lo,la);putPlayer(q[0],q[1]);for(const c of cars.splice(0))drop(c);for(const p of peds.splice(0)){freeBody(p);people.splice(people.indexOf(p),1)}for(let i=0;i<60;i++)spawnCar(1);for(let i=0;i<NPED*1.5;i++)spawnPed(1);for(let i=0;i<30;i++)step(.05)}""",[lo,la]);g.wait_for_timeout(1500);print(g.evaluate("()=>{for(let i=0;i<20;i++)step(.05);paint();const c={};for(const v of cars)c[v.wk||v.kind]=(c[v.wk||v.kind]||0)+1;return JSON.stringify(c)}"));shot()
    print('lineup',g.evaluate("""()=>{for(const c of cars.splice(0))drop(c);const ks=Object.keys(KCAR).filter(k=>VG[k]),v0=P.car,s=Math.sin(v0.a),c=Math.cos(v0.a);ks.forEach((k,i)=>{const x=v0.x+c*(i-2)*3.1+s*9,z=v0.z-s*(i-2)*3.1+c*9,v=vehicle(k=='k_q6'?'suv':'car',x,z,v0.a+Math.PI+.5,KCAR[k].c[0],0,k);cars.push(v)});rollTick();cam.position.set(v0.x-s*1,v0.y+2.6,v0.z-c*1);cam.lookAt(v0.x+s*9,v0.y+.6,v0.z+c*9);cam.updateMatrixWorld();cull(cam);v0.g.visible=false;P.body.hide=true;rollTick();drawPeople();$('hud').style.display='none';paint();return ks}"""));shot()
    print(g.errs[:6]);b.close()
    W=Image.new('RGB',(1920,1800));[W.paste(im,(i%2*960,i//2*600)) for i,im in enumerate(ims)];W.save('/home/claude/w/joined.jpg',quality=85)
