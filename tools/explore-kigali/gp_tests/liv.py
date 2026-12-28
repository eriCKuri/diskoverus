from glb import *
JS="""([a,h,d,ox])=>{const v=P.car,s=a+v.a;$('hud').style.display='none';cam.position.set(v.x+Math.sin(s)*d,v.y+h,v.z+Math.cos(s)*d);cam.fov=42;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(v.x+Math.sin(v.a)*ox,v.y+.4,v.z+Math.cos(v.a)*ox);cam.updateMatrixWorld();setTime(hour,cam,new V3(v.x,v.y,v.z),ren);ren.info.autoReset=false;ren.info.reset();paint();return[ren.info.render.triangles,ren.info.render.calls]}"""
ims=[]
with sync_playwright() as p:
    b,g=start(p,900,560,q=2);log=[];hook(g,log);g.on('console',lambda m:print('  ',m.text[:260]) if '[cars]' in m.text else 0)
    shot=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    g.evaluate("()=>{$('trk').onclick();paint()}");g.wait_for_function("()=>GLB.have.has('f1')||GLB.bad.f1",timeout=120000)
    for L in("null","{a:'#1456c8',b:'#f4f4f2',c:'#c9a876',p:2,num:25,txt:'KURI'}","{a:'#0d5b34',b:'#17181a',c:'#f4c21c',p:3,num:7,txt:'DISKOVER US'}","{a:'#d81e2c',b:'#f4f4f2',c:'#17181a',p:4,num:9,txt:'DISKOVER US'}"):
        g.evaluate("L=>{save.livery=eval('('+L+')');moto.team=-1;raceMe(GS-14,1.5);for(let i=0;i<3;i++)step(.03);paint()}",L)
        for c in((.75,1.5,6.6,0),(1.57,.9,6.4,0)):g.evaluate(JS,c);shot()
    g.evaluate("()=>{$('hud').style.display='';toGrid();for(let i=0;i<10;i++)step(.03);view=0;paint()}")
    print('grid',g.evaluate(JS,(2.9,2.6,9,8)));shot();print(g.evaluate(JS,(.5,3.5,16,10)));shot()
    print(g.errs[:4]);b.close()
    W=Image.new('RGB',(1800,2800));[W.paste(im,(i%2*900,i//2*560)) for i,im in enumerate(ims)];W.save('/home/claude/w/liv.jpg',quality=85)
