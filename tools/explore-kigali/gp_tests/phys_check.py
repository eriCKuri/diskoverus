# Deliverable 2: repeatability, frame rate, walls at many angles, DRS/ERS, kerbs, brake heat.
import sys,json
sys.path.insert(0,'/home/claude/w')
from solo import *
WALL="""()=>{const out=[];save.crash=1;save.help=0;for(const k in keys)keys[k]=0;const L=TRK.len;
 for(const s of[500,1500,2400,3300,4300,5300])for(const side of[-1,1])for(const deg of[5,15,30,60,90])for(const kmh of[80,200,320]){
  const v=P.car;if(v.rb){physClear();v.wreck=0}if(v.dmg||v.off)mend(v);whole(v);v.dmg=0;const q=tpt(s,0),a=Math.atan2(q[2],q[3])-side*deg*Math.PI/180;Object.assign(v,{x:q[0],z:q[1],a,v:kmh/3.6,lat:0,yr:0,steer:0,vy:0,y:-1e9,ti:undefined,pit:null});place(v,1);race.s=s;race.prog=s-GS;race.me.prog=race.prog;race.o=0;paused=false;
  let worst=-9,nan=0,hit=0,rb=0;for(let i=0;i<150;i++){step(1/60);const c=P.car,n=trkNear({x:c.x,z:c.z}),ex=Math.abs(n.o)-TRK.wide(n.s,n.o<0?-1:1);worst=Math.max(worst,ex);if(!isFinite(c.x+c.z+c.y+c.v))nan=1;if(c.rb)rb=1}
  out.push([s,side,deg,kmh,+worst.toFixed(2),nan,rb])}return out}"""
PURE="""()=>{const I=o=>Object.assign({steer:0,pedal:1,grip:1,slope:0,drs:false,ers:false,kerb:false,air:false,direct:true,rolling:.12,gear:8,manual:false,power:1},o),run=(o,u,t)=>{const s=GP.newState();s.u=u;for(let i=0;i<t*120;i++)GP.stepCar(s,I(o));return s},m=o=>run(o,60,40).u*3.6;
 const a=run({steer:.7,pedal:.4},50,3),b=run({steer:.7,pedal:.4},50,3),st=(()=>{const s=GP.newState();s.u=88.9;let d=0;while(s.u>27.8){const u=s.u;GP.stepCar(s,I({pedal:-1}));d+=u/120}return d})(),acc=(()=>{const s=GP.newState();let t=0;while(s.u<27.78){GP.stepCar(s,I({}));t+=1/120}return t})();
 const c=run({steer:1,pedal:.2},60,2),k=run({steer:1,pedal:.2,kerb:true},60,2);let t=400,u=88;for(let i=0;i<240;i++){t=GP.discHeat(t,1/120,23,u,.56);u-=23/120}
 return{same:JSON.stringify(a)==JSON.stringify(b),top:m({}),topDrs:m({drs:true}),topErs:m({ers:true}),brake320to100:st,to100:acc,gTurn:Math.abs(c.r*c.u)/9.81,gKerb:Math.abs(k.r*k.u)/9.81,slip:c.slipF*57.3,disc:t,turnShare:Math.abs(c.r*c.u)/(GP.TUNE.grip.base*(1+c.u*GP.TUNE.grip.perSpeed)),kerbShare:Math.abs(k.r*k.u)/(GP.TUNE.grip.base*(1+k.u*GP.TUNE.grip.perSpeed)),kmhTurn:c.u*3.6,kmhKerb:k.u*3.6}}"""
fail=0
def T(n,ok,x=''):
    global fail;fail+=not ok;print('PASS' if ok else 'FAIL',n,x)
with sync_playwright() as p:
    b,g=start(p,700,420);g.wait_for_function("window.__ready",timeout=60000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,1)}")
    q=g.evaluate(PURE);print({k:(round(v,2) if isinstance(v,float) else v) for k,v in q.items()})
    T('same input, same result',q['same']);T('DRS and ERS add top speed',q['topDrs']>q['top']+5 and q['topErs']>q['top']+3);T('kerb lowers grip at the same speed',q['kerbShare']<q['turnShare']);T('discs glow after one hard stop',q['disc']>600)
    laps=[]
    for f in(30,60,144):
        r=json.loads(solo(g,f,230));laps.append(r['laps'][-1][2]);print(f,'fps last lap',laps[-1],'crash frames',r['rbframes'],'bad snapshots',r['nbad'])
    T('lap time independent of frame rate',max(laps)-min(laps)<.1,round(max(laps)-min(laps),3))
    g.evaluate("()=>{race.laps=99}");w=g.evaluate(WALL);bad=[r for r in w if r[4]>.3 or r[5]]
    T('car never passes a barrier',not bad,f'{len(w)} hits, worst {max(r[4] for r in w)} m, crashes {sum(r[6] for r in w)}');print(bad[:12])
    T('no page errors',not g.errs,g.errs[:2]);b.close()
print('FAILED',fail);sys.exit(1 if fail else 0)
