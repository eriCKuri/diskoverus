from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,800,520,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(400)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display=$('hud').style.display='none';hour=10;atDoor();for(let i=0;i<80;i++)step(.05);P.body.hide=true}");g.wait_for_timeout(3500);g.evaluate("()=>{for(let i=0;i<20;i++)step(.05)}");g.wait_for_timeout(1500)
    for(u,v,y,tu,tv,ty)in((-3.6,-3.4,1.9,1.6,-10.2,.7),(3.3,-11.6,2.0,-3.5,-6,.6),(-6.5,-4,2.1,.8,-9.5,.4),(-2,-7.6,2.9,-2,-7.7,0),(2.5,-4.2,1.8,-6,-11,.6),(1.9,-9.2,1.35,-4,-9.2,.8)):
        g.evaluate("([u,v,y,a,b,c])=>{for(let i=0;i<3;i++)roomTick(.5);const p=LQ(u,v),t=LQ(a,b);cam.position.set(p[0],ROOM.y+y,p[1]);cam.fov=62;cam.updateProjectionMatrix();cam.lookAt(t[0],ROOM.y+c,t[1]);cam.updateMatrixWorld();cull(cam);paint()}",[u,v,y,tu,tv,ty]);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    print(log,g.errs[:4]);b.close();W=Image.new('RGB',(1600,1560));[W.paste(im,(i%2*800,i//2*520)) for i,im in enumerate(ims)];W.save('/home/claude/w/room.jpg',quality=85)
