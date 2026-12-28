import sys,json,io
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
SHOT="""([x,z,h,lx,lz,ly,fov])=>{cam.position.set(x,H(x,z)+h,z);cam.fov=fov;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(lx,H(lx,lz)+ly,lz);cam.updateMatrixWorld();setTime(hour,cam,new V3(x,H(x,z),z),ren);cull(cam);drawPeople();for(let i=0;i<3;i++){tuftTick();detailTick()}for(const b of bub){}paint()}"""
with sync_playwright() as p:
    b,g=start(p,900,600);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(900)
    g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';hour=10;step(.03);RD&&0}");out=[]
    def shot(js):
        v=g.evaluate(js)
        if not v:return print('none',js[:70])
        g.evaluate("()=>{$('hud').style.display='none'}");g.evaluate(SHOT,v);out.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    for h in('cbd',):
        shot("""()=>{hour=10;const h=HUBS.find(h=>h.id=='%s'),q=nearestDrive(h.x,h.z);putPlayer(q.x,q.z);for(let i=0;i<30;i++)step(.05);const s=POSTS.find(s=>Math.hypot(s.x-h.x,s.z-h.z)<h.r);if(!s)return 0;putPlayer(s.x+Math.sin(s.a)*16,s.z+Math.cos(s.a)*16);for(let i=0;i<40;i++)step(.05);P.body.hide=true;return[s.x+Math.sin(s.a+.45)*4.6,s.z+Math.cos(s.a+.45)*4.6,1.7,s.x,s.z,1.1,50]}"""%h)
    for k,t in(('street_performer',50),):
        shot("""()=>{if(EV)evDone();let ok=0;for(let i=0;i<30&&!ok;i++){const q=nearEdge(0,0,50,900,true);putPlayer(q.q[0],q.q[1]);for(let j=0;j<8;j++)step(.05);if(EV)evDone();ok=MICRO.%s()}if(!ok)return 0;for(let i=0;i<%d;i++)step(.05);P.body.hide=true;const E=EV,a=Math.atan2(nearestRoad(E.x,E.z).x-E.x,nearestRoad(E.x,E.z).z-E.z)+.5;return[E.x+Math.sin(a)*7,E.z+Math.cos(a)*7,1.9,E.x,E.z,1,50]}"""%(k,t))
    # speed camera sign and a crowd reacting
    print('signs',g.evaluate("()=>[CAMS.length,CAMS.filter(c=>c.sg).length]"))
    for i in(1,4):shot("""()=>{const c=CAMS.filter(c=>c.sg)[%d],s=c.sg;putPlayer(s[0],s[1]);for(let i=0;i<10;i++)step(.05);P.body.hide=true;for(const v of cars.splice(0))drop(v);const a=s[2]+.35*c.dir;return[s[0]+Math.sin(a)*4.4,s[1]+Math.cos(a)*4.4,1.8,s[0],s[1],2.3,45]}"""%i)
    shot("""()=>{hour=17;const h=HUBS.find(h=>h.id=='remera'),q=nearestDrive(h.x,h.z);putPlayer(q.x,q.z);for(let i=0;i<60;i++)step(.05);STREET.set(-80);for(let k=0;k<3;k++){happen('drift',1);for(let i=0;i<50;i++)step(.05)}happen('bump',1);for(let i=0;i<22;i++)step(.05);const p=people.filter(p=>p.re&&p.re.on&&p!==P.body).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!p)return 0;P.body.hide=true;const a=Math.atan2(P.x-p.x,P.z-p.z);return[p.x+Math.sin(a+.3)*4,p.z+Math.cos(a+.3)*4,1.7,p.x,p.z,1.2,55]}""")
    W=Image.new('RGB',(1800,600*((len(out)+1)//2)))
    for i,im in enumerate(out):W.paste(im,(i%2*900,i//2*600))
    W.save('/home/claude/w/mic.jpg',quality=82);print('errors',g.errs[:4]);b.close()
