import sys;sys.path.insert(0,'/home/claude/w')
from t import *
import base64
OUT='/home/claude/w/renders/'
SET="""([at,spd,o])=>{const v=P.car,L=TRK.len,s=(GS+at)%L,q=tpt(s,o===null?RC.line(s):o);race.st='go';race.tt=40;race.prog=at;race.s=s;Object.assign(race.me,{prog:at,lap:1,lt:20});Object.assign(v,{x:q[0],z:q[1],a:Math.atan2(q[2],q[3]),v:spd,lat:0,yr:0,steer:0,y:-1e9});place(v,1);F1L.touched=1;rivals.forEach((r,i)=>{const d=i<3?[20,42,70][i]:-(14+(i-3)*13);r.s=((s+d)%L+L)%L;r.prog=at+d;r.o=RC.line(r.s);r.v=spd;r.lap=1;r.gap=0;raceSet(r,1)});$('lts').hidden=true}"""
with sync_playwright() as p:
    b,g=start(p,1280,800);g.wait_for_function("window.__ready",timeout=60000);g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(700);t=[30000]
    g.evaluate("()=>{play('explore',null,1);startRace();toGrid();$('title').style.display='none'}")
    def run(n):
        for i in range(n):t[0]+=33;g.evaluate("t=>window.__f(t)",t[0])
    def shot(n):g.screenshot(path=OUT+n+'.jpg',type='jpeg',quality=88)
    g.evaluate("()=>{view=2;keys.ArrowUp=1}");g.evaluate(SET,[2560,60,None]);run(45);shot('f_corner')
    g.evaluate("()=>{view=0}");g.evaluate(SET,[2560,60,None]);run(30);shot('f_chase')
    g.evaluate("()=>{save.help=0;keys.ArrowUp=0;keys.ArrowDown=1;view=5}");g.evaluate(SET,[60,88,0]);run(68)
    print('discs',g.evaluate("()=>P.car.bt.map(Math.round)"))
    g.evaluate("""()=>{$('hud').style.visibility='hidden';const M=P.car.g.matrix,a=new T.Vector3(2.3,.7,3.1).applyMatrix4(M),c=new T.Vector3(.45,.36,1.4).applyMatrix4(M);cam.fov=36;cam.near=.05;cam.position.copy(a);cam.up.set(0,1,0);cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld();paint();paint()}""");shot('f_brakes')
    g.evaluate("()=>{$('hud').style.visibility='';save.help=1;keys.ArrowDown=0;keys.ArrowUp=1;raceSky('night');view=0}");g.evaluate(SET,[120,60,None]);run(20);shot('f_night')
    print('errors',g.errs);e=bool(g.errs);b.close()
from PIL import Image
f=['f_corner','f_chase','f_brakes','f_night'];W=Image.new('RGB',(1760,1100))
for i,k in enumerate(f):W.paste(Image.open(OUT+k+'.jpg').resize((880,550)),(i%2*880,i//2*550))
W.save(OUT+'f_sheet.jpg',quality=88);sys.exit(e)
