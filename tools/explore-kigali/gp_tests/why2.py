import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);$('title').style.display='none'}")
    print(g.evaluate("""()=>{delete save.aid;save.lvl=1;save.laps=3;startRace();toGrid();race.auto=0;touch.gas=1;touch.gv=1;const o=[];for(let i=0;i<235*60;i++){step(1/60);if(!race||race.done)break;if(i%(15*60)==0){const L=[...rivals].sort((a,b)=>b.prog-a.prog)[0];o.push(race.tt.toFixed(0)+'s lead s'+(L.s|0)+' '+(L.v*3.6|0)+'km/h lap'+(L.prog/TRK.len).toFixed(2)+' | me s'+(race.s|0)+' '+(P.car.v*3.6|0)+' P'+race.pos+' lap'+(race.prog/TRK.len).toFixed(2)+' out'+rivals.filter(r=>r.retired||r.kn).length+' last'+(race.me.last||0).toFixed(0))}}touch.gas=0;return o.join('\\n')}"""))
    b.close()
