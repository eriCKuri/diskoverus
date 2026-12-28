from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,960,600,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    shot=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>{play('explore',0,0,1);$('title').hidden=true;$('title').style.display='none';paused=false}")
    for r in range(30):g.evaluate("()=>{for(let i=0;i<20;i++)step(.06)}");g.wait_for_timeout(350)
    print(g.evaluate("()=>{const L=people.filter(p=>p!==P.body&&!p.hide&&Math.hypot(p.x-P.x,p.z-P.z)<150);return[L.length,L.filter(p=>RIG[p.model]&&RIG[p.model].cast).length,Object.keys(RIG).filter(k=>RIG[k].cast).length]}"))
    for lo,la in((30.0610,-1.9440),(30.0935,-1.9546)):
        g.evaluate("([lo,la])=>{hour=9.5;const q=geo2(lo,la);putPlayer(q[0],q[1]);for(let i=0;i<220;i++)step(.05)}",[lo,la]);print(g.evaluate("()=>{const L=people.filter(p=>p!==P.body&&!p.hide&&!p.base&&Math.hypot(p.x-P.x,p.z-P.z)<120);return[L.length,L.filter(p=>RIG[p.model]&&RIG[p.model].cast).length]}"))
        g.evaluate("()=>{const L=people.filter(p=>RIG[p.model]&&RIG[p.model].cast&&p!==P.body&&!p.hide).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)),c=L.map(p=>[p,L.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<9).length]).sort((a,b)=>b[1]-a[1])[0][0],a=c.a+.5;$('hud').style.display='none';cam.position.set(c.x+Math.sin(a)*6.5,c.y+1.8,c.z+Math.cos(a)*6.5);cam.fov=45;cam.updateProjectionMatrix();cam.lookAt(c.x,c.y+1,c.z);cam.updateMatrixWorld();cull(cam);drawPeople();paint()}");g.wait_for_timeout(100);shot()
    for id in('sf90','maybach','cobra','gsx','q6'):
        g.evaluate("id=>{setRide(id,save.color);step(.03);paint()}",id);g.wait_for_function("id=>GLB.have.has(id)||GLB.bad[id]",arg=id,timeout=100000)
        for s in((3.5,1.2,5.2),(.35,1.1,5.2)):
            g.evaluate("([a,h,d])=>{const v=moto;P.body.hide=true;glbTick();const s=a+v.a;cam.position.set(v.x+Math.sin(s)*d,v.y+h,v.z+Math.cos(s)*d);cam.fov=42;cam.updateProjectionMatrix();cam.lookAt(v.x,v.y+.5,v.z);cam.updateMatrixWorld();cull(cam);paint()}",s);shot()
    print(g.errs[:5]);b.close()
    W=Image.new('RGB',(1920,2400));[W.paste(im.resize((640,400)) if i>1 else im,((i-2)%3*640,600+(i-2)//3*400) if i>1 else (i*960,0)) for i,im in enumerate(ims)];W.save('/home/claude/w/ppl.jpg',quality=85)
