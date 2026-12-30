import sys,base64,os,io
import numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/w')
from t import *
F='/home/claude/film/n4/';PV='preview' in sys.argv;only=[a for a in sys.argv[1:] if a!='preview']
SC={'gor':('volcanoes','gorilla'),'can':('nyungwe','canopy'),'ele':('akagera','elephant')}
with sync_playwright() as p:
    for k,(ar,w) in SC.items():
        if only and k not in only:continue
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']);g=b.new_page(viewport={'width':1920,'height':804} if not PV else {'width':640,'height':268});g.set_default_timeout(280000);E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.goto(f'http://127.0.0.1:{serve()}/parks.html#{ar}');g.wait_for_function('()=>{try{return booted&&playing}catch(e){return false}}');g.evaluate("()=>{window.__hold=1}");g.wait_for_timeout(1500)
        r=g.evaluate("""([ar,w])=>{window.requestAnimationFrame=()=>1;paused=false;busy=0;$('hud').style.visibility='hidden';const nr=(x,z,a,r)=>[x+Math.sin(a)*r,z+Math.cos(a)*r];let c;if(w=='canopy'){const b=K.br;hour=8.2;place(b.A[0]+b.ux*b.L*.3,b.A[1]+b.uz*b.L*.3);window.CM=t=>{const u=b.L*(.12+t*.10),y=P.y;const q=[b.A[0]+b.ux*u,b.A[1]+b.uz*u];cam.position.set(q[0],y+1.75,q[1]);cam.fov=62;cam.updateProjectionMatrix();cam.lookAt(b.B[0],y+.6,b.B[1])};P.body.hide=true}else{const d=INFO.do.find(d=>d.id==(w=='gorilla'?'gorilla':'drive'));c=w=='gorilla'?d.at:d.see.find(s=>/eleph/.test(s[0]))[2];hour=w=='gorilla'?9.5:17.6;const h=herd(w,w=='gorilla'?5:6,c[0],c[1],{act:1,land:1}),L=h.L[0];let best=0,bs=-1e9;for(let i=0;i<24;i++){const a=i*.2618,R=w=='gorilla'?3.4:11;let s=0;const y0=gy(L.x,L.z);for(let r=.5;r<=R;r+=.5){const q=nr(L.x,L.z,a,r),dy=gy(...q)-y0;s-=Math.max(0,dy-.2)*3;if(typeof treeHit=='function'&&treeHit(q[0],q[1],1))s-=4}if(s>bs){bs=s;best=a}}const q=nr(L.x,L.z,best,w=='gorilla'?6:16);place(q[0],q[1],best+Math.PI);L.a=best+.5;L.t=99;L.tx=L.x;L.tz=L.z;window.CM=t=>{const R=w=='gorilla'?3.3-t*.5:11-t*1.2,a=best+t*.05-.05,p=nr(L.x,L.z,a,R),y=gy(L.x,L.z);cam.position.set(p[0],Math.max(gy(...p)+.7,y+(w=='gorilla'?1.2:1.5)),p[1]);cam.fov=w=='gorilla'?40:44;cam.updateProjectionMatrix();cam.lookAt(L.x,y+(w=='gorilla'?.98:1.5),L.z)};P.body.hide=true}
          const ct=camTick;camTick=()=>{P.body.hide=true;CM(window.TT||0);cam.updateMatrixWorld()};for(let i=0;i<40;i++)step(1/30);for(let i=0;i<60&&landTick(cam.position,1)>0;i++);return[c||0,K.k]}""",[ar,w]);print(k,r,E[:3],flush=True)
        os.makedirs(F+k,exist_ok=True)
        n={'can':34,'ele':25,'gor':20}[k];m=1 if PV else 5
        g.evaluate("""()=>{window.CVX=document.createElement('canvas');CVX.width=innerWidth;CVX.height=innerHeight;window.GX2=CVX.getContext('2d')}""")
        for i in range(n):
            if PV and i%6:
                g.evaluate("i=>{window.TT=i/24;step(1/24)}",i);continue
            A=None
            for j in range(m):
                u=g.evaluate("""([i,j,m,sp])=>{window.TT=(i+.55*j/m)/24*sp;step(j?.55/24/m:.45/24+.55/24/m);P.body.hide=true;const a=window.TT;cam.position.y+=Math.sin(a*9)*.012;cam.rotateZ(Math.sin(a*4.3)*.006);cam.updateMatrixWorld();paint();return ren.domElement.toDataURL('image/jpeg',.93)}""",[i,j,m,{'can':2.6,'ele':1.8,'gor':1}[k]])
                x=np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'),np.float32);A=x if A is None else A+x
            Image.fromarray((A/m+.5).astype('uint8')).save(F+f'{k}/{i:04d}.jpg',quality=95)
        if not PV:open(F+f'{k}/done','w').write(str(n))
        print(k,'done',E[:3],flush=True);b.close()
