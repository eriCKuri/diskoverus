import sys,io
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000);ims=[]
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);save.lvl=1;startRace();toGrid();raceSky('day');$('title').style.display='none';for(let i=0;i<60;i++)step(1/60);$('hud').style.display='none'}")
    ss=g.evaluate("()=>{const o=[];for(let s=300;s<TRK.len;s+=60)if(Math.max(TRK.wide(s,1),TRK.wide(s,-1))>34&&(!o.length||s-o[o.length-1]>700))o.push(s);return o}")[:3]
    for s in ss:
        g.evaluate("""s=>{const v=P.car,p=tpt(s-55,0);v.x=p[0];v.z=p[1];v.a=Math.atan2(p[2],p[3]);v.v=0;for(let i=0;i<4;i++)step(1/60);const a=tpt(s-75,0),t=tpt(s,0);cam.fov=58;cam.updateProjectionMatrix();cam.position.set(a[0],HT(a[0],a[1])+9,a[1]);cam.lookAt(t[0],HT(t[0],t[1]),t[1]);cam.updateMatrixWorld();cull(cam);paint()}""",s);ims.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=85))).resize((700,486)))
    S=Image.new('RGB',(2100,486));[S.paste(m,(i*700,0)) for i,m in enumerate(ims)];S.save('/home/claude/rec/rw.jpg',quality=84);print(ss,g.errs[:3]);b.close()
