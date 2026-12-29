import sys,io
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000);S=Image.new('RGB',(1400,1000))
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);$('title').style.display='none';step(.03);hour=11}")
    for k in range(4):
        g.evaluate("""k=>{const w=POOLS.find(q=>q.x0>980&&q.x1<1080&&q.z0>-140);P.car=null;P.x=(w.x0+w.x1)/2-5;P.z=(w.z0+w.z1)/2+3;P.y=w.y-1.2;for(let i=0;i<34+k*7;i++){camYaw=1.2;camFree=2;keys.ArrowUp=1;stick.y=-1;step(.033)}const b=P.body,y=P.pool.y;cam.position.set(b.x+2.6,y+1.5,b.z+(k%2?2.6:-2.6));cam.fov=45;cam.updateProjectionMatrix();cam.lookAt(b.x,y,b.z);cam.updateMatrixWorld();cull(cam);paint()}""",k)
        S.paste(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=88))).crop((240,160,940,660)),(k%2*700,k//2*500))
    S.save('/home/claude/rec/sw.jpg',quality=85);print(g.errs[:4]);b.close()
