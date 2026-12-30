import sys,io
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000);ims=[]
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);save.lvl=1;startRace();toGrid();raceSky('day');$('title').style.display='none';for(let i=0;i<60;i++)step(1/60)}")
    for i in range(20):
        g.wait_for_timeout(1500);g.evaluate("()=>{step(1/60);paint()}")
        if g.evaluate("()=>GLB.have.has('f1')"):break
    # does it open by itself in a normal race with only the gas held
    print(g.evaluate("""()=>{delete save.aid;touch.gas=1;touch.gv=1;let open=0,ok=0,n=0;for(let i=0;i<125*60;i++){step(1/60);if(!race)break;n++;open+=P.car.drs?1:0;ok+=P.car.drsOk?1:0}return['seconds open',open/60,'ready',ok/60,'of',n/60,'tris',GLB.have.get('f1').flapN]}"""))
    for o in(0,1):
        g.evaluate("""o=>{const v=P.car,s=2300,p=tpt(s,0);v.x=p[0];v.z=p[1];v.a=Math.atan2(p[2],p[3]);v.v=60;v.vx=v.vz=0;if(v.rb){RB.splice(RB.indexOf(v.rb),1);v.rb=null}v.kn=null;mend(v);for(let i=0;i<5;i++)step(1/60);v.fl=o;const d0=v.drs;v.drs=o;flapTick(.2);flapTick(.2);cam.fov=34;cam.updateProjectionMatrix();const S=Math.sin(v.a),C=Math.cos(v.a);cam.position.set(v.x-S*5.2+C*1.9,v.y+1.7,v.z-C*5.2-S*1.9);cam.lookAt(v.x-S*1.9,v.y+.75,v.z-C*1.9);cam.updateMatrixWorld();cull(cam);$('hud').style.display='none';paint()}""",o);ims.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=88))).crop((200,150,980,700)))
    S=Image.new('RGB',(1560,550));[S.paste(m,(i*780,0)) for i,m in enumerate(ims)];S.save('/home/claude/rec/drs.jpg',quality=86);print(g.errs[:3]);b.close()
