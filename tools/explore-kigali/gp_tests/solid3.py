import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,900,560);g.wait_for_function("window.__ready",timeout=240000)
    r=g.evaluate("""()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);const L=TRK.len,out=[],me=[];for(let run=0;run<2;run++){save.lvl=1;save.laps=3;startRace();toGrid();race.auto=1;save.aid=1;
      const deep=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>30)return 0;let m=9;for(const t of[a.a,a.a+Math.PI/2,b.a,b.a+Math.PI/2]){const X=Math.sin(t),Z=Math.cos(t),e=v=>2.6*Math.abs(X*Math.sin(v.a)+Z*Math.cos(v.a))+.95*Math.abs(X*Math.cos(v.a)-Z*Math.sin(v.a)),o=e(a)+e(b)-Math.abs(dx*X+dz*Z);m=Math.min(m,o);if(o<=0)return 0}return m};const pr={};let lp=0,st=0;
      for(let i=0;i<75*60;i++){step(1/60);if(!race||race.st!='go')continue;const E=rivals.filter(r=>!r.gone&&!r.pit&&!r.kn&&!r.rb&&!r.retired);for(let a=0;a<E.length;a++)for(let c=a+1;c<E.length;c++){const d=deep(E[a],E[c]),k=E[a].i+'-'+E[c].i;if(d>.25&&!pr[k]&&out.length<14){const f=q=>{const t=tpt(q.s,q.o),th=Math.atan2(t[2],t[3]);return['s'+q.s.toFixed(1),'o'+q.o.toFixed(2),'v'+q.v.toFixed(0),'yaw'+Math.atan2(Math.sin(q.a-th),Math.cos(q.a-th)).toFixed(2),'lim'+q.lim.toFixed(1),q.rbs?'rbs':''].join(' ')};out.push([race.tt.toFixed(1),k,d.toFixed(2),f(E[a]),f(E[c]),'cv'+TRK.curv(E[a].s).toFixed(4)])}pr[k]=d>.25}
        if(i%120==0){const v=P.car;me.push([race.tt.toFixed(0),race.prog|0,v.v.toFixed(0),(race.o||0).toFixed(1),v.th&&v.th.toFixed(1),v.steer.toFixed(1),v.dmg&&v.dmg.toFixed(2),race.auto,v.rb?'RB':'',v.wreck||0].join('/'))}}leaveRace()}return[out,me]}""")
    for x in r[0]:print(x)
    print(' '.join(r[1]));print(g.errs[:3]);b.close()
