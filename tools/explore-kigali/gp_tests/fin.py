import sys,json,time
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
HOLD="()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}"
with sync_playwright() as p:
    b,g=start(p,1000,700);g.wait_for_function("window.__ready",timeout=240000);g.evaluate(HOLD);g.wait_for_timeout(600)
    g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';step(.03)}")
    print('step ms',g.evaluate("()=>{hour=17;const h=HUBS[1],q=nearestDrive(h.x,h.z);putPlayer(q.x,q.z);for(let i=0;i<100;i++)step(.05);const m=aliveTick;let t=0;const t0=performance.now();for(let i=0;i<300;i++){aliveTick(.0001);t++}const a=(performance.now()-t0)/300;const t1=performance.now();for(let i=0;i<100;i++)step(.016);return{alive:+a.toFixed(3),whole:+((performance.now()-t1)/100).toFixed(2),people:people.length,cars:cars.length}}"))
    print('auto',json.dumps(g.evaluate("""()=>{hour=10;for(const v of cars.splice(0))drop(v);putPlayer(1230,-300);const s=SPOTS.find(s=>/Convention/.test(s.n));way={x:s.sx,z:s.sz,label:s.n};setTarget(way);step(.05);step(.05);setAuto(true);let t=0;for(let i=0;i<9000&&way;i++){step(.05);t+=.05}const o={arrived:!way,secs:Math.round(t)};way=null;setAuto(false);setTarget(null);return o}""")))
    print('race',g.evaluate("()=>{startRace();for(let i=0;i<120;i++)step(.05);const r=[!!race,REG.current,EV===null];leaveRace();for(let i=0;i<20;i++)step(.05);return r.concat(REG.current)}"))
    print('long drive',g.evaluate("""()=>{let e=0;for(let k=0;k<14;k++){const q=nearEdge(0,0,50,2600,true);if(!q)continue;putPlayer(q.q[0],q.q[1]);const v=P.car;for(let i=0;i<500;i++){v.v=Math.max(v.v,9);step(.05);if(dlg)dlgNext(dlg.wait?0:undefined);if(i%90==0)horn()}}return{people:people.length,cars:cars.length,keep:people.filter(p=>p.keep).length,nan:people.filter(p=>!(p.x==p.x&&p.a==p.a)).length,ev:EV&&EV.k,posts:POSTS.length,chaser:!!chaser}}"""))
    print('errors',g.errs[:5]);b.close()
    S=[]
    for n,W,H in(('ipad',834,1194),('phone',390,844),('phoneL',844,390)):
        b,g=start(p,W,H,True);g.wait_for_function("window.__ready",timeout=240000);g.evaluate(HOLD);g.wait_for_timeout(600)
        g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';hour=10;const h=HUBS[1],q=nearestDrive(h.x,h.z);putPlayer(q.x,q.z);for(let i=0;i<60;i++)step(.05);toast('Speed camera: 78 km/h in a 60 zone. Fine logged: 25,000 francs.');WD={c:cops[0]||{p:person({model:'police',x:P.x+9,z:P.z,y:P.y}),at:[P.x,P.z,0]},st:'wave',t:0,w:0,min:20};hudT=0;hud(.05);paint()}")
        f=f'/home/claude/w/f_{n}.png';g.screenshot(path=f);S.append(Image.open(f).convert('RGB'))
        r=g.evaluate("()=>{WD=null;P.car=null;P.body.base=null;for(let i=0;i<5;i++)step(.05);return[$('horn').getAttribute('aria-label'),$('horn').offsetWidth,getComputedStyle($('horn')).display]}");print(n,r,g.errs[:3])
        g.evaluate("()=>{ENF.fine('x',25000);pause(true)}");g.screenshot(path=f);S.append(Image.open(f).convert('RGB'));b.close()
    W=Image.new('RGB',(sum(int(i.width*700/i.height) for i in S),700));x=0
    for i in S:k=i.resize((int(i.width*700/i.height),700));W.paste(k,(x,0));x+=k.width
    W.save('/home/claude/w/fin.jpg',quality=80)
