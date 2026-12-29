# Deliverable 5: the five-point acceptance check, plus pop-ups, signs, touch, cameras and the city next door.
import sys,json,math
sys.path.insert(0,'/home/claude/w')
from t import *
fail=0
def T(n,ok,x=''):
    global fail;fail+=not ok;print('PASS' if ok else 'FAIL',n,x)
RACE="""([secs,lvl])=>{save.lvl=lvl;save.laps=3;startRace();toGrid();for(const k in keys)keys[k]=0;save.aid=1;race.auto=1;keys.ArrowUp=0;$('title').style.display='none';const bad=[],pop=new Set(),dl=[];let maxPill=0,frames=0,laps=[],L=0,dSeen=0,end=null;const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).display!='none'&&getComputedStyle(e).visibility!='hidden';
 for(let i=0;i<secs*60;i++){step(1/60);if(!race||!race.me)break;frames++;const s=F1L.snap;if(!s)continue;for(const b of GP.check(s))bad.push(b);
  if(race.st=='go'&&!race.done&&race.tt>1&&i%20==0){for(const k of['toast','banner','towb','flg','radm'])if(vis($(k))&&(k!='toast'||$('toast').classList.contains('on')))pop.add(k);F1L.hud.update(s);const me=[...$('tw').children].filter(r=>!r.hidden&&r.classList.contains('me'));if(me.length!=1||me[0].children[0].textContent!=s.pos||me[0].children[2].textContent!='YOU'||$('twh').textContent.indexOf('P'+s.pos)<0||race.pos!=s.pos)bad.push('screen '+s.pos)}
  if(race.me.lap!=L){if(L>0)laps.push([race.me.last,end]);L=race.me.lap}end=s.delta;if(s.delta!==null)dSeen++;if(race.me.fin)break}
 return{bad:[...new Set(bad)],nbad:bad.length,frames,pop:[...pop],laps,dSeen,pos:race.pos}}"""
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=60000)
    # the city still works as before
    c=g.evaluate("""()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);$('title').style.display='none';const o=[];setRide('gt','#c4161c');P.car=moto;keys.ArrowUp=1;let m=0;for(let i=0;i<400;i++){step(1/60);m=Math.max(m,P.car.v)}const v=[];for(let i=0;i<4;i++){v.push(view);setView(view+1);step(1/60)}keys.ArrowUp=0;const x=k=>$(k).getClientRects().length;return{m,v,shown:['ersb','gdn','gup','cleanb','gpill','visor'].filter(x),sun:SUN.shadow.camera.right}}""")
    T('city: drives, 3 views, no race buttons',c['m']>8 and c['v']==[0,1,2,0] and not c['shown'],c)
    r=g.evaluate(RACE,[340,1]);T('2 one snapshot: no contradictions',r['nbad']==0 and r['frames']>5000,f"{r['frames']} frames, finished P{r['pos']} {r['bad'][:3]}");T('pop-ups stay away while racing',not r['pop'],r['pop'])
    L=r['laps'];print('   laps [time, last delta shown]:',L)
    ok=False;best=None;res=[]
    for t,d in L:
        if best is not None and d is not None:res.append(abs((t-best)-d))
        if best is None or t<best:best=t
    T('2 lap delta agrees with lap times',len(res)>0 and max(res)<.12,[round(x,3) for x in res])
    # walls: summary comes from phys_check.py. Here: the chase camera and the barrier
    a=g.evaluate("""()=>{startRace();toGrid();race.st='go';race.tt=30;view=0;camFree=0;let w=-99,mn=9,n=0;const R=new GP.CameraRig();for(let s=0;s<TRK.len;s+=40)for(const side of[-1,1])for(const yaw of[0,.8,-.8,1.6,-1.6]){const o=side*(TRK.wide(s,side)-1.2),q=tpt(s,o),a=Math.atan2(q[2],q[3])+yaw;R.cut();const c=R.update('chase',{x:q[0],y:HT(q[0],q[1]),z:q[1],a,pitch:0,speed:20,yawRate:0,braking:0,left:[1,0,0],up:[0,1,0],fwd:[0,0,1],s},GPW,{aspect:1.5,portrait:false},.016);const m=GPW.nearest(c.p[0],c.p[2]);const ax=q[0]-Math.sin(a)*1.7,az=q[1]-Math.cos(a)*1.7,k=GPW.nearest(ax,az),inA=Math.abs(k.o)<TRK.wide(k.s,k.o<0?-1:1)-.6;if(!inA)continue;n++;const e_=Math.abs(m.o)-TRK.wide(m.s,m.o<0?-1:1);if(e_>0.05&&(window.__bad=window.__bad||[]).length<8)window.__bad.push([s,side,yaw,+k.s.toFixed(0),+k.o.toFixed(1),+m.s.toFixed(0),+m.o.toFixed(1),+e_.toFixed(2)]);w=Math.max(w,Math.abs(m.o)-TRK.wide(m.s,m.o<0?-1:1));mn=Math.min(mn,Math.hypot(c.p[0]-ax,c.p[2]-az))}return{w,mn,n}}""")
    T('3 chase camera stays inside the walls',a['w']<0.05,f"{a['n']} spots, closest to the wall {-a['w']:.2f} m inside, shortest arm {a['mn']:.2f} m")
    # from here on alone on the straight, no key held
    print('   ',g.evaluate("()=>window.__bad||[]"))
    v=g.evaluate("""()=>{for(const k in keys)keys[k]=0;for(const r of rivals.splice(0)){drop(r);if(r.lo)drop(r.lo)}race.ents=[race.me];physClear();{const c=P.car,s=GS+60,q=tpt(s,0);Object.assign(c,{x:q[0],z:q[1],a:Math.atan2(q[2],q[3]),v:30,lat:0,yr:0,steer:0,vy:0,y:-1e9,pit:null});place(c,1);race.s=s;race.prog=60;race.me.prog=60}view=0;const o=[],d=[];for(let i=0;i<5;i++){o.push(view);const n0=scene.children.length;step(1/60);cam.updateMatrixWorld();d.push(scene.children.length-n0);setView(view+1)}view=2;P.car.v=40;for(let i=0;i<20;i++)step(1/60);cam.updateMatrixWorld();const h=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)*57.2958,e=cam.position.clone().applyMatrix4(P.car.g.matrix.clone().invert());return{o,h,e:[e.x,e.y,e.z]}}""")
    T('3 exactly four cameras in a loop',v['o']==[0,2,5,6,0],v['o']);T('3 helmet view 85 to 95 degrees wide, eye in place',84.5<v['h']<95.5 and abs(v['e'][1]-.83)<.03 and abs(v['e'][2]+.13)<.04,f"{v['h']:.1f} deg, eye {[round(x,3) for x in v['e']]}")
    # real touches
    g.evaluate("()=>{view=0;layoutF1();step(1/60);paint()}");g.wait_for_timeout(100)
    def box(k):return g.evaluate("k=>{const r=$(k).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height*.4,r.width,r.height]}",k)
    x=box('gas');top=g.evaluate("([x,y])=>document.elementFromPoint(x,y).closest('button')?.id",[x[0],x[1]])
    q=g.evaluate("""()=>{const b=$('gas'),r=b.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+20,E=(t,y)=>{try{b.dispatchEvent(new PointerEvent(t,{clientX:X,clientY:y,pointerId:1,bubbles:true,cancelable:true}))}catch(e){}};b.setPointerCapture=()=>{};E('pointerdown',Y);const a=readKeys().y;E('pointermove',Y+r.height*.5);const c=readKeys().y;E('pointerup',Y);const u=readKeys().y;const e=$('ersb');e.setPointerCapture=()=>{};P.car.v=60;P.car.th=1;P.car.ers=1;keys.ArrowUp=1;e.dispatchEvent(new PointerEvent('pointerdown',{pointerId:2,cancelable:true}));for(let i=0;i<60;i++)step(1/60);const on=P.car.ersOn,er=P.car.ers,pl=F1L.snap.pill;e.dispatchEvent(new PointerEvent('pointerup',{pointerId:2}));const g0=P.car.gear;$('gup').dispatchEvent(new PointerEvent('pointerdown',{pointerId:3,cancelable:true}));const g1=P.car.gear;$('cleanb').click();step(1/60);const cl=['twb','tmap','f1i','f1tel'].filter(k=>$(k).getClientRects().length);$('cleanb').click();step(1/60);const back=!!$('twb').getClientRects().length;return{full:a,eased:c,off:u,on,er,pl,g0,g1,cl,back}}""")
    T('4 pedal: tap is full, slide eases, let go stops',top=='gas' and q['full']==1 and .3<q['eased']<.75 and q['off']==0,{k:round(q[k],2) for k in('full','eased','off')});T('4 battery button uses the battery and shows one pill',q['on']==1 and q['er']<1 and q['pl'] and 'ERS' in q['pl']['text'],[round(q['er'],3),q['pl']]);T('4 shift button',q['g1']==min(8,q['g0']+1),[q['g0'],q['g1']]);T('4 clean screen hides and brings back',q['cl']==[] and q['back'])
    s=g.evaluate("()=>[[...GP.rejected],GP.sign('RWNADA')]");T('signs: only allowed words',s[0]==[] and s[1]=='RWANDA',s)
    f=g.evaluate("""()=>{for(const k in keys)keys[k]=0;const n0=POST.lv,p0=pr;let t=performance.now();window.__hold=0;slow=.05;clock=Math.max(clock,10);const L=[];for(let i=0;i<60;i++){t+=50;frame(t);if(i%12==11)L.push([POST.lv,+pr.toFixed(2)])}window.__hold=1;const s0=performance.now();for(let i=0;i<200;i++)step(1/60);return{n0,p0,L,ms:(performance.now()-s0)/200}}""")
    T('5 speed guard lowers quality when slow',f['L'][-1][0]<f['n0'] or f['L'][-1][1]<f['p0'],f);T('5 game logic fits in a frame',f['ms']<8,f"{f['ms']:.2f} ms of 16.7")
    T('no page errors',not g.errs,g.errs[:3]);b.close()
print('FAILED',fail);sys.exit(1 if fail else 0)
