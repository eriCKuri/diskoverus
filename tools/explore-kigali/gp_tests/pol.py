import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
import io
SHOT="""([x,z,h,lx,lz,ly,fov])=>{cam.position.set(x,H(x,z)+h,z);cam.fov=fov;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(lx,H(lx,lz)+ly,lz);cam.updateMatrixWorld();setTime(hour,cam,new V3(x,H(x,z),z),ren);cull(cam);drawPeople();for(let i=0;i<3;i++){tuftTick();detailTick()}paint()}"""
with sync_playwright() as p:
    b,g=start(p,900,620);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(900)
    g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';$('hud').style.display='none';hour=10;step(.03)}")
    print(g.evaluate("()=>({cams:CAMS.length,cops:COPS.length,med:CAMS.filter(c=>c.e.x>.8).length,kinds:CAMS.map(c=>c.kind)})"))
    out=[]
    def shot(js):
        v=g.evaluate(js);
        if not v:return print('none',js[:60])
        g.evaluate(SHOT,v);out.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    for sel in sys.argv[2:] or ['0','1']:
        shot("""()=>{const c=CAMS[%s]||CAMS[0],q=at(c.e,c.s);putPlayer(c.x+q[2]*40,c.z+q[3]*40);for(let i=0;i<10;i++)step(.05);P.body.hide=true;for(const v of cars.splice(0))drop(v);const a=Math.atan2(-q[2]*c.dir,-q[3]*c.dir);const X=q[0]-q[2]*c.dir*8+(q[0]-c.x)*.35,Z=q[1]-q[3]*c.dir*8+(q[1]-c.z)*.35;return[X,Z,2,c.x,c.z,1.8,50]}"""%sel)
    for u in (.45,2.7):
        shot("""()=>{const p=window.__cp=window.__cp||person({model:'police',x:0,z:0,a:0,v:0,h:1});const s=COPS[3];p.x=s[0];p.z=s[1];p.a=s[2];p.y=walkY(p.x,p.z);p.wave=0;if(Math.hypot(P.x-s[0],P.z-s[1])>60)putPlayer(s[0]+12,s[1]+12);step(.05);P.body.hide=true;for(const v of cars.splice(0))drop(v);return[p.x+Math.sin(p.a+%s)*2.6,p.z+Math.cos(p.a+%s)*2.6,1.6,p.x,p.z,1.3,50]}"""%(u,u))
    shot("""()=>{const q=nearestRoad(P.x,P.z);const v=window.__pc=vehicle('police',P.x+6,P.z+6,1,'#f4f5f3',1);place(v,1);return[P.x+6+Math.sin(2.3)*4.6,P.z+6+Math.cos(2.3)*4.6,1.7,P.x+6,P.z+6,.8,55]}""")
    W=Image.new('RGB',(1800,620*((len(out)+1)//2)))
    for i,im in enumerate(out):W.paste(im,(i%2*900,i//2*620))
    W.save(sys.argv[1],quality=85);print('errors',g.errs[:4]);b.close()
