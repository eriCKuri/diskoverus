from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,640,400,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    shot=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display=$('hud').style.display='none';const q=geo2(30.0905,-1.93);putPlayer(q[0],q[1]);P.body.hide=true;step(.03)}")
    print(g.evaluate("()=>JSON.stringify(Object.fromEntries(Object.keys(VG).filter(k=>plateOK(k)&&VG[k].paint&&VG[k].dark&&k!='policebar').map(k=>[k,plateFor(k).map(a=>a.map(v=>+v.toFixed(2)))])))"))
    V="([a,h,d])=>{const v=window.__v;cam.position.set(v.x+Math.sin(a+v.a)*d,v.y+h,v.z+Math.cos(a+v.a)*d);cam.fov=42;cam.updateProjectionMatrix();cam.lookAt(v.x,v.y+.6,v.z);cam.updateMatrixWorld();cull(cam);rollTick();plateTick();paint()}"
    for k,vr in(('hyper',0),('muscle',0),('gt',0),('ev',0),('sport',0),('suv',0),('bus',0),('pickup',0)):
        g.evaluate("k=>{setRide(k,save.color);window.__v=moto}",k)
        for c in((3.5,1.2,6),(.35,1.1,6)):g.evaluate(V,c);shot()
    for k,vr in(('car','hatch'),('car','sedan'),('car','k_maybach'),('suv','k_q6'),('coach',0),('truck','truck'),('police',0),('coaster',0)):
        g.evaluate("([k,vr])=>{moto.g.visible=false;for(const c of cars.splice(0))drop(c);window.__v=vehicle(k,moto.x,moto.z,moto.a,'#c9ccd0',0,vr||0);cars.push(__v)}",[k,vr])
        d=6.5 if k not in('coach','coaster','truck') else 11
        for c in((3.5,1.2,d),(.35,1.1,d)):g.evaluate(V,c);shot()
    print(g.errs[:5]);b.close()
    W=Image.new('RGB',(480*4,300*8));[W.paste(im.resize((480,300)),(i%4*480,i//4*300)) for i,im in enumerate(ims)];W.save('/home/claude/w/plate.jpg',quality=88)
