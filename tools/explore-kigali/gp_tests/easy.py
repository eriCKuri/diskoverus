import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);$('title').style.display='none'}")
    for aid,name in((None,'easy, gas only'),(1,'brake help, gas only')):
        print(name,json.dumps(g.evaluate("""a=>{if(a===null)delete save.aid;else save.aid=a;save.lvl=1;save.laps=3;save.sens=1;startRace();toGrid();race.auto=0;touch.gas=1;touch.gv=1;let off=0,pen=0,mx=0,n=0,res=0,lx=0,crash=0,laps=[],L=0;const f0=fixCar;fixCar=t=>{res++;f0(t)};for(let i=0;i<200*60;i++){step(1/60);if(!race||!race.me||race.done)break;if(race.st!='go')continue;n++;const v=P.car,q=trkNear(v),k=q.o<0?-1:1,over=Math.abs(q.o)+.9-TRK.solid(q.s,k);if(Math.abs(q.o)>8)off++;if(over>.15){pen++;mx=Math.max(mx,over)}if(race.me.lap!=L){if(L>0)laps.push(+race.me.last.toFixed(1));L=race.me.lap}}fixCar=f0;touch.gas=0;const o={sec:n/60|0,offPct:+(100*off/n).toFixed(1),insideWallFrames:pen,deepest:+mx.toFixed(2),putBack:res,laps,pos:race.pos,prog:race.prog/TRK.len};leaveRace();return o}""",aid)))
    # parked against the tyres: is the car put back?
    print('stuck',g.evaluate("""()=>{delete save.aid;startRace();toGrid();for(let i=0;i<12*60;i++)step(1/60);let s=0;for(let i=0;i<TRK.len;i+=20)if(TRK.wide(i,1)>30){s=i;break}const v=P.car,p=tpt(s,TRK.solid(s,1)-6);v.x=p[0];v.z=p[1];v.a=Math.atan2(-p[3],p[2]);v.v=22;touch.gas=1;const o=[];for(let i=0;i<9*60;i++){step(1/60);if(i%60==59){const q=trkNear(P.car);o.push([+q.o.toFixed(1),+TRK.solid(q.s,1).toFixed(1),(P.car.v*3.6)|0])}}touch.gas=0;return JSON.stringify(o)}"""),g.errs[:3]);b.close()
