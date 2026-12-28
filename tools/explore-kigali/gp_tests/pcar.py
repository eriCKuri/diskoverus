from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,800,520,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display=$('hud').style.display='none';hour=10;const q=geo2(30.0905,-1.93);putPlayer(q[0],q[1]);P.body.hide=true;step(.03);moto.g.visible=false}")
    V="([a,h,d,l])=>{const v=window.__v;cam.position.set(v.x+Math.sin(a+v.a)*d,v.y+h,v.z+Math.cos(a+v.a)*d);cam.fov=36;cam.updateProjectionMatrix();cam.lookAt(v.x,v.y+l,v.z);cam.updateMatrixWorld();cull(cam);rollTick();plateTick();paint()}"
    for k,vr,c in(('police',0,'#f4f5f3'),('pmoto',0,'#f4f5f3')):
        g.evaluate("([k,vr,c])=>{for(const c of cars.splice(0))drop(c);window.__v=vehicle(k,moto.x,moto.z,moto.a,c,0,vr||0);cars.push(__v)}",[k,vr,c])
        for q in((.55,1.5,7.2,.7),(1.57,1.2,7.6,.75),(3.6,1.5,7.2,.7),(-1.2,1.6,7.4,.7)):g.evaluate(V,q);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    print(g.errs[:5]);b.close();W=Image.new('RGB',(1600,2080));[W.paste(im,(i%2*800,i//2*520)) for i,im in enumerate(ims)];W.save('/home/claude/w/pcar.jpg',quality=88)
