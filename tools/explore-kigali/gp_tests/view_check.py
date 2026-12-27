# Deliverables 3, 4 and the circuit: pictures of all cameras at four screen sizes, overlap and touch-size measurements.
import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
OUT='/home/claude/w/renders/'
SZ={'laptop':(1280,800,False),'ipad':(1180,820,True),'phone':(844,390,True),'upright':(390,844,True)}
who=sys.argv[1].split(',');views=[int(x) for x in sys.argv[2].split(',')];at=float(sys.argv[3]);tag=sys.argv[4] if len(sys.argv)>4 else ''
GO="""([at,spd])=>{const v=P.car,L=TRK.len,s=(GS+at)%L,o=RC.line(s),q=tpt(s,o);race.st='go';race.tt=40;race.prog=at;race.s=s;Object.assign(race.me,{prog:at,lap:1,lt:20});Object.assign(v,{x:q[0],z:q[1],a:Math.atan2(q[2],q[3]),v:spd,lat:0,yr:0,steer:0,y:-1e9});place(v,1);camYaw=v.a;F1L.touched=1;rivals.forEach((r,i)=>{const d=i<3?[22,48,80][i]:-(16+(i-3)*15);r.s=((s+d)%L+L)%L;r.prog=at+d;r.o=RC.line(r.s);r.v=spd;r.lap=1;r.gap=undefined;raceSet(r,1)});$('lts').hidden=true;keys.ArrowUp=1}"""
BOX="""()=>{const vis=e=>{if(!e||!e.getClientRects().length)return 0;const s=getComputedStyle(e);return s.visibility!='hidden'&&s.display!='none'&&+s.opacity>.05},L=['twb','f1i','tmap','gpill','f1tel','dash','rev','btns','boxb','radb','nos','ersb','gdn','gup','gas','brake','wheel','toast','banner','towb','radm','flg'],R={};for(const k of L){const e=$(k);if(vis(e)){const r=e.getBoundingClientRect();R[k]=[r.left,r.top,r.right,r.bottom].map(Math.round)}}const hit=[],ks=Object.keys(R);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=R[ks[i]],b=R[ks[j]],w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w>3&&h>3)hit.push(ks[i]+'+'+ks[j]+' '+w+'x'+h)}
 const small=[],off=[];for(const k of['boxb','radb','nos','ersb','gdn','gup','gas','brake','camb','cleanb','menu']){const e=$(k);if(vis(e)){const r=e.getBoundingClientRect();if(Math.min(r.width,r.height)<43.5)small.push(k+' '+Math.round(r.width)+'x'+Math.round(r.height))}}for(const k in R){const r=R[k];if(r[0]<-1||r[1]<-1||r[2]>innerWidth+1||r[3]>innerHeight+1)off.push(k)}return{hit,small,off,shown:ks,bad:GP.check(F1L.snap)}}"""
rc=0
with sync_playwright() as p:
  for w in who:
    W,H,m=SZ[w];b,g=start(p,W,H,m);g.wait_for_function("window.__ready",timeout=60000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(700)
    g.evaluate("()=>{play('explore',null,1);startRace();toGrid();$('title').style.display='none'}");t=30000
    for v in views:
        g.evaluate("v=>{view=v;camFree=0}",v);g.evaluate(GO,[at,55])
        for i in range(16):t+=33;g.evaluate("t=>window.__f(t)",t)
        g.screenshot(path=f'{OUT}{tag}{w}_v{v}.jpg',type='jpeg',quality=86);r=g.evaluate(BOX);print(w,'view',v,json.dumps({k:r[k] for k in('hit','small','off','bad')}));
    print(w,'shown',r['shown'],'errors',g.errs[:2]);rc|=bool(g.errs);b.close()
sys.exit(rc)
