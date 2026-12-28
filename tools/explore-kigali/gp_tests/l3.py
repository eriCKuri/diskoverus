from glb import *
ims=[];want=sys.argv[2].split(',') if len(sys.argv)>2 else None
with sync_playwright() as p:
    b,g=start(p,800,520,q=int(sys.argv[1]));log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(300)
    ok=lambda n:want is None or n in want
    snap=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display='none';hour=10;step(.03)}")
    g.evaluate("async()=>{await m3('town');await openTown();m3T=-1;for(let i=0;i<5;i++)step(.1)}")
    print('places',g.evaluate("()=>[DM.on,DM.b&&[DM.b.x|0,DM.b.z|0,+(DM.b.hi-DM.b.lo).toFixed(1)],JOBS.map(j=>[j.id,j.ok,j.x|0,j.z|0,j.s0&&Math.round(Math.hypot(j.x-j.s0.sx,j.z-j.s0.sz))]),save.garage,bays().map(b=>b[0])]"))
    R="()=>{cam.updateMatrixWorld();cull(cam);for(let i=0;i<3;i++){tuftTick();DT.x=1e9;detailTick()}drawPeople();rollTick();glbTick();plateTick();paint()}"
    if ok('door'):
        for kind in('car','sport','suv'):
            g.evaluate("k=>{DO.on=null;const e=nearestDrive(1000,-250);putPlayer(e.x,e.z,0);setRide(k,'#c4161c');P.car=moto;for(let i=0;i<5;i++)step(.05);getOff();}",kind)
            print(kind,'out',g.evaluate("()=>{const o=[];let n=0;while(DO.on&&n++<200){step(.03)}return[n,!!P.car,+Math.hypot(P.x-moto.x,P.z-moto.z).toFixed(2),!!moto.dHw&&[+moto.dHw.toFixed(2),+moto.dTop.toFixed(2)]]}"))
            r=g.evaluate("()=>{mount(moto);let n=0;while(DO.on&&DO.on.s!='move'&&n++<200)step(.03);for(let i=0;i<5;i++)step(.03);return[n,DO.on&&DO.on.s,DO.on&&DO.on.R?DO.on.R.parts.map(p=>[p.rest.index.count/3|0,p.e?p.e.geometry.attributes.position.count/3:0]):0]}");print(kind,'in',r)
            g.evaluate("()=>{const v=moto,a=v.a+1.15,d=4.6;cam.position.set(v.x+Math.sin(a)*d,v.y+1.7,v.z+Math.cos(a)*d);cam.fov=46;cam.updateProjectionMatrix();cam.lookAt(v.x+Math.cos(v.a)*.4,v.y+.7,v.z-Math.sin(v.a)*.4)}");g.evaluate(R);snap()
            print(g.evaluate("()=>{let n=0;while(DO.on&&n++<200)step(.03);return[n,P.car==moto,P.body.pose]}"))
            g.evaluate("()=>{const v=moto,a=v.a+1.15,d=4.6;cam.position.set(v.x+Math.sin(a)*d,v.y+1.7,v.z+Math.cos(a)*d);cam.lookAt(v.x,v.y+.7,v.z)}")
    if ok('shop'):
        g.evaluate("()=>{const q=DM.b;putPlayer(q.road[0],q.road[1],0);for(let i=0;i<20;i++)step(.05);const n=Math.sin(q.a),c=Math.cos(q.a);cam.position.set(q.x+n*27+c*9,DM.y+4.5,q.z+c*27-n*9);cam.fov=52;cam.updateProjectionMatrix();cam.lookAt(q.x,DM.y+2.4,q.z);dmT=0;dmTick(1)}");g.evaluate(R);snap()
        print('shop',g.evaluate("""()=>{P.car=null;P.x=DM.door[0];P.z=DM.door[1];const o=inReach().find(q=>q.id=='dm');save.money=30000;const a=[!!o];o.run();a.push(SHP.at,priceOf('e92'));[...$('rides').children].find(b=>b.dataset.k=='e92').click();a.push(save.ride,$('buyb').hidden,$('buyb').textContent);$('buyb').click();a.push(save.money,mine('e92'));[...$('rides').children].find(b=>b.dataset.k=='hyper').click();a.push(save.ride);$('buyb').click();a.push(save.money,mine('hyper'));closeGarage();a.push(save.ride,SHP.at,!!P.car);return a}"""))
        g.evaluate("()=>{SHP.at=1;openGarage();[...$('rides').children].find(b=>b.dataset.k=='gsx').click();for(let i=0;i<6;i++)step(.05);showMirror&&showMirror();paint()}");snap();g.evaluate("()=>closeGarage()")
    if ok('yard'):
        print('yard',g.evaluate("()=>{atDoor();for(let i=0;i<30;i++)step(.05);return YARD.map(q=>q.kind)}"));g.evaluate("()=>{const a=LQ(11,-6),c=LQ(4,8);cam.position.set(c[0],VILLA.y+4.2,c[1]);cam.fov=60;cam.updateProjectionMatrix();cam.lookAt(a[0],VILLA.y+.6,a[1]);P.body.hide=true}");g.evaluate(R);snap()
    if ok('vault'):
        print('vault',g.evaluate("()=>{atDoor();const q=LQ(-.6,-11.4);P.x=q[0];P.z=q[1];P.car=null;WK.on=0;step(.02);const o=inReach().map(q=>q.id+':'+q.label);visAt('vault',{x:q[0],z:q[1],a:LOT.a});for(let i=0;i<8;i++)step(.05);return o}"))
        g.wait_for_timeout(100);g.evaluate("()=>{const r=VIS.r;P.body.hide=false;cam.position.set(r.x+2.6,r.y+1.9,r.z+3.2);cam.fov=66;cam.updateProjectionMatrix();cam.lookAt(r.x-.4,r.y+1.1,r.z-3)}");g.evaluate(R);snap()
        print(g.evaluate("()=>{save.money=20000;const r=VIS.r,a=[];for(const[x,z]of[[-3,-2.7],[0,-2.7],[3,-2.7],r.lift,r.door]){P.x=r.x+x;P.z=r.z+z;const o=offer();a.push(o&&o.label);if(o&&/Buy/.test(o.label))o.run()}return[a,save.arms,save.money]}"))
    if ok('range'):
        g.evaluate("()=>{save.arms=['g34','stm','hera'];rgDom();const q=LQ(-.6,-11.4);visAt('range',{x:q[0],z:q[1],a:LOT.a});SHT.yaw=SHT.pit=0;SHT.gun='stm';rgMenu();for(let i=0;i<5;i++)step(.05);paint()}");snap()
        for gun,k in(('stm','steel'),('g34','paper'),('hera','paper')):
            print(gun,k,g.evaluate("""([gun,k])=>{SHT.gun=gun;rgStart(k);for(let i=0;i<60;i++)step(.05);let n=0;const m0=save.money;while(SHT.st=='go'&&n++<900){const t=SHT.T.filter(t=>t.up)[n%7==0?Math.random()*SHT.T.filter(t=>t.up).length|0:0];if(t){const O=[0,1.6,.1],dx=t.g.position.x,dy=t.g.position.y-1.6,dz=-(t.g.position.z-.1);SHT.yaw+=(-Math.atan2(dx,dz)-SHT.yaw)*.6;SHT.pit+=(Math.atan2(dy,Math.hypot(dx,dz))-SHT.pit)*.6}step(.05);if(n%4==0)rgFire();if(n==18)window.HOLD=1;if(window.HOLD&&n==20){break}}return[SHT.st,SHT.n,SHT.sc,n]}""",[gun,k]));g.evaluate("()=>{step(.02);paint()}");snap()
            print(g.evaluate("""()=>{window.HOLD=0;let n=0;while(SHT.st=='go'&&n++<1500){const L=SHT.T.filter(t=>t.up),t=L[(n/40|0)%L.length];if(t){const dx=t.g.position.x,dy=t.g.position.y-1.6,dz=-(t.g.position.z-.1);SHT.yaw+=(-Math.atan2(dx,dz)-SHT.yaw)*.7;SHT.pit+=(Math.atan2(dy,Math.hypot(dx,dz))-SHT.pit)*.7}step(.05);if(n%4==0)rgFire()}return[SHT.st,SHT.n,SHT.sc,SHT.tt]}"""));g.wait_for_timeout(900)
            print(g.evaluate("()=>[$('rgp').textContent,save.money,SHT.best]"))
        g.evaluate("()=>{$('rg').hidden=true;SHT.gm.visible=false;leaveVisit();step(.05)}")
    if ok('job'):
        g.evaluate("()=>{const J=JOBS[0];putPlayer(J.x,J.z,0);P.car=null;P.x=J.x+Math.sin(J.a)*2.6;P.z=J.z+Math.cos(J.a)*2.6;for(let i=0;i<30;i++)step(.05);P.body.hide=false;const a=J.a+.7;cam.position.set(J.x+Math.sin(a)*6,J.g.position.y+2.2,J.z+Math.cos(a)*6);cam.fov=54;cam.updateProjectionMatrix();cam.lookAt(J.x,J.g.position.y+1.5,J.z)}");g.evaluate(R);snap()
        g.evaluate("()=>{toggleMap(true);mv.x=600;mv.z=100;mv.s*=1.5;redrawBig()}");snap();g.evaluate("()=>{toggleMap(false);openMis()}");snap();g.evaluate("()=>closeMis()")
    print(len(ims),g.errs[:5],log[-6:]);b.close();n=4 if len(ims)>6 else 3 if len(ims)>2 else max(1,len(ims));W=Image.new('RGB',(800*n,520*((len(ims)+n-1)//n)));[W.paste(im,(i%n*800,i//n*520)) for i,im in enumerate(ims)];W.save('/home/claude/w/l3.jpg',quality=85)
