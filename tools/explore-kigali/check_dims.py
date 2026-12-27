# Deliverable 1: measures the finished car as it stands in the game and compares it with carDimensions.ts, then photographs it.
import sys,json,base64,os
sys.path.insert(0,'/home/claude/w')
from t import *
OUT='/home/claude/w/renders/'
MEASURE="""()=>{const v=P.car,G=v.g,S=GP.SIZE,c=S.clearance,V=[];v.steer=0;place(v,1);for(const w of v.wh)if(w.name!=='x')w.rotation.y=w.sw?w.rotation.y:0;
 const all=(m,skip)=>{const o=[];if(!m||!m.geometry)return o;m.updateMatrix();const p=m.geometry.attributes.position,a=new T.Vector3();for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(m.matrix);o.push([a.x,a.y,a.z])}return o};
 const body=[];for(const m of G.children){if(v.wh.includes(m)||m.geometry===BLOB.g)continue;for(const q of all(m))body.push(q)}
 const W=v.wh.filter(w=>!w.sw).map(w=>all(w)),mx=(L,f)=>L.reduce((a,q)=>Math.max(a,f(q)),-1e9),mn=(L,f)=>L.reduce((a,q)=>Math.min(a,f(q)),1e9),wh=v.wh.filter(w=>!w.sw),mm=x=>Math.round(x*1e4)/10,tw=W.flat();
 const rear=body.filter(q=>q[2]<-2),front=body.filter(q=>q[2]>2);
 const own=(m)=>{const p=m.geometry.attributes.position;let x=0,r=0;for(let i=0;i<p.count;i++){x=Math.max(x,Math.abs(p.getX(i))*m.scale.x);r=Math.max(r,Math.hypot(p.getY(i),p.getZ(i)))}return[2*x,2*r]};
 const got={wheelbase:wh[0].position.z-wh[2].position.z,length:mx(body,q=>q[2])-mn(body,q=>q[2]),width:2*mx(tw,q=>Math.abs(q[0])),height:mx(body,q=>q[1])-c,frontWing:2*mx(front,q=>Math.abs(q[0])),rearWing:2*mx(rear,q=>Math.abs(q[0])),rearWingTop:mx(rear,q=>q[1])-c,floor:2*mx(body.filter(q=>q[1]<.22&&q[2]>-1.1&&q[2]<.75),q=>Math.abs(q[0])),frontOverhang:mx(body,q=>q[2])-wh[0].position.z,rearOverhang:wh[2].position.z-mn(body,q=>q[2]),clearance:mn(body,q=>q[1])};
 const rows=Object.keys(got).map(k=>[k,mm(S[k]),mm(got[k])]);const f=own(wh[0]),r=own(wh[2]);rows.push(['front tyre width',mm(S.tyre.front),mm(f[0])],['front tyre height',mm(S.tyre.d),mm(f[1])],['rear tyre width',mm(S.tyre.rear),mm(r[0])],['rear tyre height',mm(S.tyre.d),mm(r[1])]);
 wh.forEach((w,i)=>rows.push(['pivot '+GP.WHEELS[i].name+' x',mm(GP.WHEELS[i].x),mm(w.position.x)]));return rows}"""
S=[('front34',(3.6,1.5,5.4),(0,.4,.6),34),('side',(9,1.0,0),(0,.45,0),36),('rear34',(-3.0,1.6,-5.2),(0,.45,-.6),36),('front',(0,.8,9),(0,.45,0),18)]
with sync_playwright() as p:
    b,g=start(p,1280,800);g.wait_for_function("window.__ready",timeout=60000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,1);startRace();document.getElementById('title').style.display='none';step(.016);step(.016)}")
    rows=g.evaluate(MEASURE);bad=0
    for k,a,c in rows:
        ok=abs(a-c)<=3;bad+=not ok;print(f"{'ok ' if ok else 'OFF'} {k:18} sheet {a:8} built {c:8}")
    for n,c,t,f in S:
        u=g.evaluate("""([c,t,f])=>{const M=P.car.g.matrix,a=new T.Vector3(...c).applyMatrix4(M),b=new T.Vector3(...t).applyMatrix4(M);cam.near=.05;cam.fov=f;cam.position.copy(a);cam.up.set(0,1,0);cam.lookAt(b);cam.updateProjectionMatrix();cam.updateMatrixWorld();paint();paint();return ren.domElement.toDataURL('image/jpeg',.9)}""",[c,t,f])
        open(OUT+f'dims_{n}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
    print('page errors:',g.errs);e=len(g.errs);b.close()
from PIL import Image
W=Image.new('RGB',(1600,1000))
for i,s in enumerate(S):W.paste(Image.open(OUT+f'dims_{s[0]}.jpg').resize((800,500)),(i%2*800,i//2*500))
W.save(OUT+'dims_sheet.jpg',quality=88)
sys.exit(1 if bad or e else 0)
