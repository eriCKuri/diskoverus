from glb import *
with sync_playwright() as p:
    b,g=start(p,800,520,q=1);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(300)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display='none';hour=10;for(let i=0;i<5;i++)step(.1);window.TELE=1}")
    # a stand-in player: clicks through talk, says yes, jumps close to each target and rolls in
    g.evaluate("""()=>{window.drv=()=>{step(.05);if(dlg){dlg.wait?dlgNext(0):dlgNext();return}if(AIR){const t=QS.tgt;if(t){if(!AIR.w1){AIR.w1=1;AIR.x=t.x+60;AIR.z=t.z+10;AIR.y=heliY(AIR.x,AIR.z)+30;AIR.t=9;AIR.up0=1}const dx=t.x-AIR.x,dz=t.z-AIR.z,d=Math.hypot(dx,dz),k=Math.min(d,14*.05);AIR.x+=dx/(d||1)*k;AIR.z+=dz/(d||1)*k;AIR.vx=AIR.vz=0;keys.KeyS=d<12?1:0}return}keys.KeyS=0;
      if(race){if(race.st=='set'){toGrid();return}if(!window.RD){window.RD=1;questHit('race',4)}return}
      const t=QS.tgt;if(t&&!VIS){if(!P.car)P.car=moto;const d=Math.hypot(t.x-P.x,t.z-P.z);if(d>30){Object.assign(P.car,{x:t.x+6,z:t.z,v:0,y:-1e9});place(P.car,1);P.x=P.car.x;P.z=P.car.z}else{Object.assign(P.car,{x:P.car.x+(t.x-P.car.x)*.3,z:P.car.z+(t.z-P.car.z)*.3,v:0,y:-1e9});place(P.car,1)}}
      if(VIS&&VIS.k=='vault'&&SHT.job){if(!window.VR){window.VR=1;P.x=VIS.r.x+VIS.r.lift[0];P.z=VIS.r.z+VIS.r.lift[1];enterRange()}}
      if(VIS&&VIS.k=='range'){if(SHT.st=='menu')rgStart('steel');if(SHT.st=='go'){const L=SHT.T.filter(t=>t.up),t=L[0];if(t){const dx=t.g.position.x,dy=t.g.position.y-1.6,dz=-(t.g.position.z-.1);SHT.yaw=-Math.atan2(dx,dz);SHT.pit=Math.atan2(dy,Math.hypot(dx,dz));step(.02);rgFire()}}}}}""")
    for i,n in enumerate(g.evaluate("JOBS.map(j=>j.id)")):
        if len(sys.argv)>1 and n not in sys.argv[1].split(','):continue
        g.evaluate("i=>{if(race){leaveRace();putPlayer(0,0,0)}window.RD=0;window.VR=0;const J=JOBS[i];if(J.at=='home')atDoor();else putPlayer(J.x,J.z,0);P.car=null;P.x=J.x+Math.sin(J.a)*2.5;P.z=J.z+Math.cos(J.a)*2.5;for(let k=0;k<20;k++)step(.05);window.M0=save.money;window.OF=(offer()||{}).label;const o=inReach().find(q=>q.id=='job');if(o)o.run()}",i)
        t=0
        while t<900:
            s=g.evaluate("()=>{for(let k=0;k<10;k++)drv();return[QS.on,JB.on&&JB.on.id,story.fail,P.car&&P.car.kind,AIR&&AIR.kind,VIS&&VIS.k,race&&race.st,save.money-M0,QS.tgt&&QS.tgt.label]}");t+=10;g.wait_for_timeout(35)
            if not s[0]:break
        print(n,g.evaluate("OF"),'steps',t,s,g.evaluate("()=>[save.jobs,save.ride,save.stars,document.querySelector('#toast').textContent]"),flush=True)
        g.wait_for_timeout(500)
    print(g.errs[:5],log[-8:]);b.close()
