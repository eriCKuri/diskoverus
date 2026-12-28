from glb import *
import sys
# rv.py out.jpg  x,z,h,back ...   looks down at spots
S=[tuple(map(float,a.split(','))) for a in sys.argv[2:]];ims=[]
with sync_playwright() as p:
    b,g=start(p,640,440,q=1);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(400)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display=$('hud').style.display='none';hour=11;step(.03)}")
    for s in S:
        g.evaluate("""([x,z,h,d])=>{putPlayer(x+d*.2,z+d*.2);P.body.hide=true;moto.g.visible=false;for(let i=0;i<4;i++)step(.03);for(const c of cars.splice(0))drop(c);cam.position.set(x,H(x,z)+h,z+d);cam.fov=50;cam.updateProjectionMatrix();cam.lookAt(x,H(x,z),z);cam.updateMatrixWorld();cull(cam);for(let i=0;i<2;i++){tuftTick();detailTick()}paint()}""",list(s));ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    print(g.errs[:3]);b.close();n=3;W=Image.new('RGB',(640*n,440*((len(ims)+n-1)//n)));[W.paste(im,(i%n*640,i//n*440)) for i,im in enumerate(ims)];W.save(sys.argv[1],quality=85)
