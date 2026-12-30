import sys,io
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
sky=sys.argv[2];cams=eval(sys.argv[3])
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("k=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);save.lvl=1;save.laps=3;startRace();toGrid();raceSky(k);$('title').style.display='none';race.auto=1;for(let i=0;i<14*60;i++)step(1/60)}",sky)
    g.wait_for_timeout(6000);ims=[]
    for vw,off in cams:
        g.evaluate("""([w,off])=>{view=w;layoutF1();for(let i=0;i<50;i++)step(1/60);if(off){const v=P.car,q=trkNear(v),p=tpt(3300,off);race.auto=0;v.x=p[0];v.z=p[1];v.a=Math.atan2(p[2],p[3]);v.v=8;v.vx=v.vz=0;for(let i=0;i<20;i++)step(1/60)}paint()}""",[vw,off])
        ims.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=85))).resize((1000,695)))
    S=Image.new('RGB',(2000,695*((len(ims)+1)//2)));[S.paste(m,(i%2*1000,i//2*695)) for i,m in enumerate(ims)];S.save(sys.argv[1],quality=82)
    print(g.evaluate("()=>[Q,window.innerWidth,steerMode]"),g.errs[:3]);b.close()
