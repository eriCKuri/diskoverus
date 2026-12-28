from glb import *
CAMS=[(.7,1.6,7),(1.57,1,6.5),(3.7,1.9,7)]
JS="""([a,h,d])=>{const v=P.car,s=a+v.a;$('hud').style.display='none';cam.position.set(v.x+Math.sin(s)*d,v.y+h,v.z+Math.cos(s)*d);cam.fov=42;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(v.x,v.y+.4,v.z);cam.updateMatrixWorld();setTime(hour,cam,new V3(v.x,v.y,v.z),ren);ren.info.autoReset=false;ren.info.reset();paint();return[ren.info.render.triangles,ren.info.render.calls]}"""
with sync_playwright() as p:
    b,g=start(p,960,600);log=[];hook(g,log);g.on('console',lambda m:print('  ',m.text[:260]) if '[cars]' in m.text else 0)
    g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=f=>{if(f.name=='frame'){window.__f=f;return 1}return setTimeout(f,16)}}");g.wait_for_timeout(800)
    ims=[];shot=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>{$('trk').onclick()}");g.wait_for_timeout(300);g.evaluate("()=>paint()");g.wait_for_function("()=>GLB.have.has('f1')||GLB.bad.f1",timeout=120000)
    g.evaluate("()=>{for(const e of document.querySelectorAll('.full,.sheet,.over'))e.hidden=true;for(let i=0;i<20;i++)step(.05);P.car.steer=.4;place(P.car)}")
    for c in CAMS:print(g.evaluate(JS,c));shot()
    print('on',g.evaluate("()=>[!!GLB.have.get('f1').on,view,race.st,P.car.g.children.length]"))
    g.evaluate("()=>{view=2;$('hud').style.display='';for(let i=0;i<4;i++)step(.03);paint()}");shot();print('helmet: model off?',g.evaluate("()=>!GLB.have.get('f1').on"))
    g.evaluate("()=>{view=0;for(let i=0;i<4;i++)step(.03);paint()}");shot();print('back on',g.evaluate("()=>!!GLB.have.get('f1').on"))
    W=Image.new('RGB',(1920,1800));[W.paste(im,(i%2*960,i//2*600)) for i,im in enumerate(ims)];W.save('glb2.jpg',quality=84);print(log,g.errs[:4]);b.close()
