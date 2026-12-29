import sys,io,base64,json
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000);ims=[]
    def shot():ims.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=85))).resize((1180,820)))
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);$('title').style.display='none';step(.03);hour=20.2;P.car=null;P.x=SKW.q[0];P.z=SKW.q[1];P.y=walkY(P.x,P.z);for(let i=0;i<20;i++)step(.03)}")
    print('offer',g.evaluate("()=>[offer()&&offer().label]"));g.evaluate("()=>offer().run()");g.wait_for_timeout(900)
    print(g.evaluate("()=>{for(let i=0;i<1000;i++)step(.033);step(.03);paint();return[!!SKW.ride,offer()&&offer().label,cam.position.y-SKW.y,P.x]}"));shot()
    g.evaluate("()=>offer().run()");g.wait_for_timeout(900);print(g.evaluate("()=>{for(let i=0;i<10;i++)step(.03);return[!SKW.ride,P.x,P.y,P.z]}"))
    # walk: Zaria front square to the bar, mall gate into the court
    print(json.dumps(g.evaluate("""()=>{const go=(l)=>{let[x,z]=l[0];P.x=x;P.z=z;P.y=walkY(x,z);const o=[];for(const[a,b]of l.slice(1)){let k=0;while(Math.hypot(a-P.x,b-P.z)>.7&&k++<1500){const t=Math.atan2(a-P.x,b-P.z),q=(WORLD.py=P.y,pushOut(P.x+Math.sin(t)*.12,P.z+Math.cos(t)*.12,.38));WORLD.py=undefined;P.x=q[0];P.z=q[1];P.y=standY(P.x,P.z,.03)}o.push([+P.x.toFixed(1),+P.z.toFixed(1),+(P.y-H(P.x,P.z)).toFixed(2),k<1500])}return o};return{zaria:go([ZR(560,1100),ZR(745,900),ZR(900,770),ZR(1240,600),ZR(1450,600)]),mall:go([IZ(893,600),IZ(893,680),IZ(940,760),IZ(1060,790)]),lane:go([IZ(720,968),IZ(840,1030),IZ(1230,985),IZ(1400,940)])}}""")))
    for x,y,z,tx,ty,tz,h in((1330,20,-215,1440,14,-110,20.3),(3120,3,215,3152,4,192,20.3),(3290,30,150,3430,12,-60,20.3)):
        g.evaluate("""([x,y,z,tx,ty,tz,h])=>{hour=h;P.x=x;P.z=z;P.y=H(x,z);P.body.hide=true;for(let i=0;i<8;i++){step(.03)}cam.fov=60;cam.updateProjectionMatrix();cam.position.set(x,H(x,z)+y,z);cam.lookAt(tx,H(tx,tz)+ty,tz);cam.updateMatrixWorld();cull(cam);paint()}""",[x,y,z,tx,ty,tz,h]);shot()
    g.evaluate("()=>{hour=11;save.lvl=1;startRace();toGrid();for(let i=0;i<9*60;i++)step(1/60);raceAuto(1);for(let i=0;i<120;i++)step(1/60);paint()}");shot();print('btn',g.evaluate("()=>{const r=$('autob').getBoundingClientRect();return[r.x|0,r.y|0,r.width|0,$('autob').getAttribute('aria-pressed')]}"))
    g.evaluate("()=>{leaveRace();for(let i=0;i<5;i++)step(.03);hour=11;const w=POOLS.find(q=>q.x0>980&&q.x1<1080&&q.z0>-140);P.car=null;P.body.hide=false;P.x=(w.x0+w.x1)/2-5;P.z=(w.z0+w.z1)/2+3;P.y=w.y-1.2;camYaw=1.2;for(let i=0;i<40;i++){camYaw=1.2;camFree=2;keys.ArrowUp=1;stick.y=-1;step(.033)}paint()}");shot()
    S=Image.new('RGB',(2360,2460));[S.paste(m,(i%2*1180,i//2*820)) for i,m in enumerate(ims[:6])];S.save('/home/claude/rec/last.jpg',quality=84);print(g.errs[:4]);b.close()
