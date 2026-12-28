import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,1180,820);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(700)
    g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';step(.03)}")
    print('hotels',g.evaluate("()=>[WORLD.hotN,C.biz.filter(b=>b[1]=='hotel').length,WORLD.hot2.map(q=>q[0]).join(', ')]"))
    print(json.dumps(g.evaluate("""()=>{const out={};const at=(n,h)=>{const s=SPOTS.find(s=>n.test(s.n));hour=h;const q=nearestDrive(s.sx,s.sz);putPlayer(q.x,q.z);for(const c of cars.splice(0))drop(c);for(let i=0;i<NCAR;i++)spawnCar(1);for(let i=0;i<120;i++){step(.05);hour=h}return[people.length,peds.length,cars.length,RHY.phase,RHY.hub,peds.filter(p=>p.mind&&p.mind.state=='commute').length]};
      out.surf=[[P.x,P.z],[P.x+400,P.z+33]].map(q=>getSurfaceAt(...q));out.morning=at(/Convention/,8);out.night=at(/Convention/,2);out.eve=at(/Convention/,20);out.rem=at(/Zaria|Amahoro/,17);
      const re=()=>people.filter(p=>p.re).map(p=>p.mind.trait+':'+p.re.state),cnt={};const tally=()=>{for(const p of people)if(p.re&&!p.re.c){p.re.c=1;const k=p.mind.trait+'>'+p.re.state;cnt[k]=(cnt[k]||0)+1}};
      for(let k=0;k<14;k++){horn();tally();for(let i=0;i<70;i++){step(.05);tally()}hour=17}out.honk={...cnt};out.val=STREET.value;for(const k in cnt)delete cnt[k];
      for(let k=0;k<14;k++){happen('speeding',.9);tally();for(let i=0;i<70;i++){step(.05);tally()}hour=17}out.speed={...cnt};out.val2=[STREET.value,STREET.tier];return out}""")))
    print(json.dumps(g.evaluate("""()=>{const o={};STREET.set(0);for(const k in MICRO){let ok=0,tr=0;for(let i=0;i<25&&!ok;i++){tr++;putPlayer(P.x+(i%2?60:0),P.z);for(let j=0;j<30;j++)step(.05);if(EV)evDone();ok=MICRO[k]()}o[k]=[ok,tr,EV&&EV.p.length];if(ok){for(let j=0;j<60;j++)step(.05);if(EV&&EV.run&&k=='stranded_car'){EV.run();for(let j=0;j<90;j++)step(.05);o.pushed=[!!EV,STREET.value]}if(EV)evDone()}}o.keep=people.filter(p=>p.keep).length;return o}""")))
    print('errors',g.errs[:5]);b.close()
