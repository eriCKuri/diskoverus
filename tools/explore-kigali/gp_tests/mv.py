from glb import *
ims=[];want=sys.argv[2].split(',') if len(sys.argv)>2 else None
with sync_playwright() as p:
    b,g=start(p,800,520,q=int(sys.argv[1]));log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display=$('hud').style.display='none';hour=10;step(.03)}")
    print(g.evaluate("""async()=>{const o=[];for(const n of['air','town','tree'])try{await m3(n);o.push(n)}catch(e){o.push(n+' '+e)}await growTrees();await openTown();m3T=-1;return o.concat([WORLD.trees3.length+' trees',RACKS.length+' racks',(WORLD.pads||[]).length+' pads'])}"""))
    J="""(q)=>{const[px,pz,cx,cy,cz,tx,ty,tz]=q;putPlayer(px,pz);P.body.hide=true;moto.g.visible=false;for(let i=0;i<14;i++)step(.05);cam.position.set(cx,cy,cz);cam.fov=52;cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();kiT=hlT=0;moreTick(.02);cull(cam);for(let i=0;i<4;i++){tuftTick();DT.x=1e9;detailTick()}drawPeople();rollTick();plateTick();paint()}"""
    snap=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    ok=lambda n:want is None or n in want
    if ok('pad'):
        for i,(a,d) in enumerate(((.8,13),(.8,24),(.9,14))):
            l=g.evaluate("([i,a,d])=>{const p=WORLD.pads[i],y=heliY(p.x,p.z);return[p.x+14,p.z+14,p.x+Math.sin(a)*d,y+d*.28,p.z+Math.cos(a)*d,p.x,y+1.6,p.z]}",[i,a,d]);g.evaluate(J,l);snap()
    if ok('home'):
        g.evaluate("()=>{const a=LQ(-9,-7.2);const c=LQ(-5.6,-4.2);putPlayer(...c);P.body.hide=true;for(let i=0;i<30;i++)step(.05);const f=LQ(-5.8,-4.4);cam.position.set(f[0],ROOM.y+1.9,f[1]);cam.fov=60;cam.updateProjectionMatrix();cam.lookAt(a[0],ROOM.y+.6,a[1]);cam.updateMatrixWorld();cull(cam);paint()}");snap()
    V="""([k,cx,cy,cz,tx,ty,tz])=>{const d=DOORS.find(d=>d.id==(k=='shop'?'shop':'tower'));visAt(k,{x:d.x,z:d.z,a:d.a,n:d.n});for(let i=0;i<5;i++)step(.05);P.body.hide=true;const r=VIS.r;cam.position.set(r.x+cx,r.y+cy,r.z+cz);cam.fov=62;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(r.x+tx,r.y+ty,r.z+tz);cam.updateMatrixWorld();cull(cam);paint();leaveVisit()}"""
    if ok('in'):
        for q in(['shop',-3,1.9,2.2,-6.6,.9,6.6],['shop',4.7,1.8,-3.2,4.7,.7,-7],['lobby',.4,2.1,5.2,4.8,.5,2.2]):g.evaluate(V,q);snap()
    if ok('rack'):
        l=g.evaluate("()=>{const r=RACKS[2],a=r[2];return[r[0]+Math.sin(a)*7,r[1]+Math.cos(a)*7,r[0]+Math.sin(a+.5)*4.5,walkY(r[0],r[1])+1.8,r[1]+Math.cos(a+.5)*4.5,r[0],walkY(r[0],r[1])+.6,r[1]]}");g.evaluate(J,l);snap()
        l=g.evaluate("()=>{const r=RACKS[RACKS.length-1],a=r[2];return[r[0]+Math.sin(a)*7,r[1]+Math.cos(a)*7,r[0]+Math.sin(a-.6)*7,walkY(r[0],r[1])+2,r[1]+Math.cos(a-.6)*7,r[0],walkY(r[0],r[1])+1,r[1]]}");g.evaluate(J,l);snap()
    if ok('tree'):
        for k in(0,1,2,3):
            l=g.evaluate("k=>{const t=WORLD.trees3.filter(t=>t[4]==k&&Math.abs(t[0])<3000)[5],n=nearestRoad(t[0],t[1]),a=Math.atan2(n.x-t[0],n.z-t[1]),d=k==0?17:12;return[t[0]+Math.sin(a)*d,t[1]+Math.cos(a)*d,t[0]+Math.sin(a)*d,H(t[0]+Math.sin(a)*d,t[1]+Math.cos(a)*d)+2,t[1]+Math.cos(a)*d,t[0],H(t[0],t[1])+(k==0?6:4),t[1]]}",k);g.evaluate(J,l);snap()
    if ok('cop'):
        for K in('stm','hera'):
            l=g.evaluate("""()=>{const c=COPS.find(c=>Math.hypot(c[0],c[1])<2500);putPlayer(c[0]+Math.sin(c[2])*30,c[1]+Math.cos(c[2])*30);for(let i=0;i<60;i++)step(.1);const p=people.filter(p=>p.model=='police'&&!p.base).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];return p?(window.PC=p,1):0}""");print('cop',l)
            if l:g.evaluate("K=>{const p=PC;p.arm3=K;P.body.hide=true;const a=p.a+.5;cam.position.set(p.x+Math.sin(a)*2.4,p.y+1.6,p.z+Math.cos(a)*2.4);cam.fov=50;cam.updateProjectionMatrix();cam.lookAt(p.x,p.y+1.05,p.z);cam.updateMatrixWorld();kiT=0;p._d=2;kitTick(.02);cull(cam);drawPeople();kitTick(.02);paint()}",K);snap()
    if ok('car'):
        g.evaluate("()=>{const e=EDGES.filter(e=>e.k==2&&!e.ow&&e.len>160).sort((a,b)=>Math.hypot(a.p[0][0],a.p[0][1])-Math.hypot(b.p[0][0],b.p[0][1]))[3];const s=e.len/2;window.VC=[];[['coach','k_hool'],['coach','k_touring'],['moto','k_moto'],['moto',0]].forEach(([k,v],i)=>{const q=at(e,s+[0,18,-10,-13][i]);const o=i<2?-2.6:-2;const c=vehicle(k,q[0]-q[3]*o,q[1]+q[2]*o,Math.atan2(q[2],q[3]),v=='k_touring'?'#46b83c':'#ffffff',0,v);if(k=='moto')c.riders=[rider({top:'#334',vest:'#d8322f'})];VC.push(c)});const q=at(e,s);putPlayer(q[0]-q[3]*30,q[1]+q[2]*30)}")
        for i,d in((0,13),(1,14),(2,4)):
            g.evaluate("([i,d])=>{for(const c of cars.splice(0))drop(c);const v=VC[i],a=v.a+.75;P.body.hide=true;for(const c of VC){place(c,1);riders(c)}cam.position.set(v.x+Math.sin(a)*d,v.y+d*.28+.4,v.z+Math.cos(a)*d);cam.fov=50;cam.updateProjectionMatrix();cam.lookAt(v.x,v.y+(i<2?1.3:.7),v.z);cam.updateMatrixWorld();cull(cam);for(const c of VC)c.g.visible=true;drawPeople();rollTick();paint()}",[i,d]);snap()
        g.evaluate("()=>{for(const v of VC)drop(v)}")
    if ok('bus'):
        l=g.evaluate("()=>{const p=(WORLD.parked||[]).filter(p=>p[3]=='coach')[3];const a=p[2]+.8;return[p[0]+Math.sin(a)*16,p[1]+Math.cos(a)*16,p[0]+Math.sin(a)*15,H(p[0],p[1])+5,p[1]+Math.cos(a)*15,p[0],H(p[0],p[1])+1.4,p[1]]}");g.evaluate(J,l);snap()
    if ok('fly'):
        g.evaluate("()=>{startFly('bird');for(let i=0;i<20;i++)step(.1);keys.KeyW=1;for(let i=0;i<70;i++)step(.1);keys.KeyW=0;keys.ArrowUp=1;for(let i=0;i<80;i++)step(.1);cam.updateMatrixWorld();cull(cam);paint()}");print(g.evaluate("()=>[AIR.y-airH(AIR.x,AIR.z),AIR.v,AIR.p].map(v=>+v.toFixed(2))"));snap()
        print(g.evaluate("""()=>{keys.ArrowUp=0;for(let i=0;i<90;i++)step(.1);keys.KeyS=1;let n=0;while(n++<600&&AIR&&AIR.y>heliY(AIR.x,AIR.z)+.4)step(.05);keys.KeyS=0;for(let i=0;i<10;i++)step(.05);const y=AIR.y-heliY(AIR.x,AIR.z),v=AIR.v,pd=AIR.pad;endFly();for(let i=0;i<12;i++)step(.1);return[n,y,v,pd.g.visible,Math.hypot(pd.x-P.x,pd.z-P.z),P.y-ground(P.x,P.z)].map(v=>typeof v=='number'?+v.toFixed(2):v)}"""))
        g.evaluate("()=>{paint()}");snap()
    print(len(ims),g.errs[:4],log[-3:]);b.close();n=4 if len(ims)>6 else 3 if len(ims)>2 else len(ims);W=Image.new('RGB',(800*n,520*((len(ims)+n-1)//n)));[W.paste(im,(i%n*800,i//n*520)) for i,im in enumerate(ims)];W.save('/home/claude/w/mv.jpg',quality=85)
