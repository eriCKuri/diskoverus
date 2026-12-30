# elephants (and gorillas) as stills: several camera spots around the herd
import sys,base64,os
sys.path.insert(0,'/home/claude/w')
from t import *
from playwright.sync_api import sync_playwright
W,Hh=int(sys.argv[1]),int(sys.argv[2]);D='/home/claude/film/cam/park/';os.makedirs(D,exist_ok=True)
SH=[a.split(',') for a in sys.argv[3:]]  # name,angle,dist,height,aim,fov,steps
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']);g=b.new_page(viewport={'width':W,'height':Hh});g.set_default_timeout(280000);g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    g.goto(f'http://127.0.0.1:{serve()}/parks.html#akagera');g.wait_for_function('()=>{try{return booted&&playing}catch(e){return false}}');g.evaluate("()=>{window.__hold=1}");g.wait_for_timeout(1500)
    print(g.evaluate("""()=>{let s=7;Math.random=()=>{s=s*16807%2147483647;return s/2147483647};window.requestAnimationFrame=()=>1;paused=false;busy=0;$('hud').style.visibility='hidden';const c=INFO.do.find(d=>d.id=='drive').see.find(s=>/eleph/.test(s[0]))[2];hour=17.6;const h=herd('elephant',6,c[0],c[1],{act:1,land:1});window.HH=h;const L=h.L[0];place(L.x+16,L.z,0);window.CM=()=>{};camTick=()=>{P.body.hide=true;CM();cam.updateMatrixWorld()};for(let i=0;i<30;i++)step(1/30);return h.L.map(l=>[l.x|0,l.z|0])}"""))
    for n,a,r,h,aim,f,st in SH:
        u=g.evaluate("""([a,r,h,aim,f,st])=>{hour=17.6;const L=HH.L,cx=L.reduce((s,l)=>s+l.x,0)/L.length,cz=L.reduce((s,l)=>s+l.z,0)/L.length;CM=()=>{const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;cam.position.set(x,gy(x,z)+h,z);cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(cx,gy(cx,cz)+aim,cz)};const q=[cx+Math.sin(a)*(r+6),cz+Math.cos(a)*(r+6)];P.x=q[0];P.z=q[1];for(let i=0;i<st;i++)step(1/30);for(let i=0;i<60&&landTick(cam.position,1)>0;i++);step(1/30);P.body.hide=true;paint();return ren.domElement.toDataURL('image/jpeg',.95)}""",[float(a),float(r),float(h),float(aim),float(f),int(st)]);open(D+n+'.jpg','wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
