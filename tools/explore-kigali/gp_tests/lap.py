from t import *
import sys
JS="""([secs,fps,lvl])=>{const out=[];keys.ArrowUp=1;let hits=0,maxo=0,lat=0,air=0,off=0,n=0;const v=()=>P.car;const h0=onCrash;const t0=performance.now();let laps=[],L=0,mirr=0,slip=0,tb=0,bt=0;
 for(let i=0;i<secs*fps;i++){step(1/fps);const c=v();if(!race.me)break;const o=Math.abs(race.o||0);maxo=Math.max(maxo,o);if(o>8)off++;lat=Math.max(lat,Math.abs((c.yr||0)*c.v));if(c.rb)hits++;if(c.y>c.gy+.12)air++;bt=Math.max(bt,c.bt[0]);tb=Math.max(tb,Math.max(...c.tt));slip=Math.max(slip,Math.abs(c.gp?c.gp.s.slipF:0));n++;if(race.me.lap!=L){L=race.me.lap;laps.push([L,+race.tt.toFixed(2),+race.me.last.toFixed(3),race.pos])}
  const bad=F1L.snap?GP.check(F1L.snap):[];if(bad.length)out.push(bad.join());if(race.me.fin)break}
 return JSON.stringify({laps,maxo,off:off/n,lat,air:air/n,rbframes:hits,bt,tb,slip,ers:P.car.ers,pos:race.pos,rc:RC.t,prog:race.prog/TRK.len,bad:out.slice(0,4),nbad:out.length,ms:(performance.now()-t0)/n})}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=start(p,700,420,q=0);g.wait_for_function("window.__ready",timeout=90000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1}");g.wait_for_timeout(500)
    g.evaluate("l=>{save.lvl=l;save.laps=3;play('explore',null,1);startRace();toGrid();const s=SkY=0}".replace("const s=SkY=0",""),int(sys.argv[1]) if len(sys.argv)>1 else 1)
    fps=int(sys.argv[2]) if len(sys.argv)>2 else 60
    print(g.evaluate(JS,[float(sys.argv[3]) if len(sys.argv)>3 else 340,fps,1]));print(g.errs[:4]);b.close()
