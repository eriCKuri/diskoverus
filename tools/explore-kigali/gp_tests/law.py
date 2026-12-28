import sys,json
sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,1194,834,True);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(700)
    g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';hour=10;step(.03);save.money=60000}")
    R=lambda n,js:print(n,json.dumps(g.evaluate(js),ensure_ascii=False),flush=True)
    R('camera',"""()=>{const c=CAMS.find(c=>c.kind=='tower'&&!c.mid),q=at(c.e,c.s-c.dir*55),a=Math.atan2(q[2]*c.dir,q[3]*c.dir),v=P.car,o=laneO(c.e,0)*c.dir;for(const u of cars.splice(0))drop(u);const go=k=>{Object.assign(v,{x:q[0]-q[3]*o,z:q[1]+q[2]*o,a,v:k/3.6,lat:0,steer:0});place(v,1);P.x=v.x;P.z=v.z;c.cool=0;cool={};let t='',ch=0;for(let i=0;i<110;i++){v.v=k/3.6;keys.KeyW=0;step(.05);for(const u of cars.splice(0))drop(u);if(/camera/i.test($('toast').textContent)&&!t)t=$('toast').textContent;if(chaser)ch=1}return[t,ENF.unpaid,ch]};const L=c.e.lim;return{lim:L,over:go(L+18),within:go(L-3)}}""")
    SET="""()=>{for(const u of cars.splice(0))drop(u);wdCool=0;WD=null;const v=P.car;let c=null,k=0;for(const s of COPS){const n=nearestRoad(s[0],s[1]);if(n.e.k!=2||n.e.pv||n.e.len<70)continue;const f=n.s<n.e.len/2,ds=f?1:-1,q=at(n.e,clamp(n.s+ds*38,0,n.e.len)),dir=-ds,a=Math.atan2(q[2]*dir,q[3]*dir),o=laneO(n.e,0)*dir;Object.assign(v,{x:q[0]-q[3]*o,z:q[1]+q[2]*o,a,v:0,lat:0,steer:0});place(v,1);P.x=v.x;P.z=v.z;P.a=a;step(.05);for(let i=0;i<40;i++)step(.05);const cc=cops.find(z=>z.at==s);if(cc){c=cc;c.back=0;c.p.x=s[0];c.p.z=s[1];break}if(++k>12)break}window.__c=c;return!!c}"""
    R('cop',SET)
    R('wave',"""()=>{const v=P.car;if(!ENF.unpaid)ENF.fine('Test',25000);v.v=6;let n=0;while(!WD&&n++<60){v.v=6;step(.05);for(const u of cars.splice(0))drop(u)}window.__w=WD&&WD.st;step(.1);return[window.__w,$('heat').textContent,$('heat').hidden,!!chaser,ENF.count]}""")
    g.evaluate("()=>{hudT=0;step(.05);paint()}");g.screenshot(path='/home/claude/w/law1.jpg',type='jpeg',quality=80)
    R('walk',"""()=>{const v=P.car;v.v=0;let n=0;while(WD&&WD.st!='talk'&&n++<500){step(.05);v.v=0;for(const u of cars.splice(0))drop(u)}return[WD&&WD.st,n*.05,Math.hypot(WD.c.p.x-v.x,WD.c.p.z-v.z).toFixed(2)]}""")
    g.evaluate("()=>{dlgNext();camera(.05);paint()}");g.wait_for_timeout(300);g.evaluate("()=>{for(let i=0;i<20;i++)step(.05);paint()}");g.screenshot(path='/home/claude/w/law2.jpg',type='jpeg',quality=80)
    R('pay',"""async()=>{const m=save.money,o=[...$('opts').children].map(b=>b.textContent);dlgNext(0);await new Promise(r=>setTimeout(r,50));const l=$('line').textContent;dlgNext();await new Promise(r=>setTimeout(r,50));for(let i=0;i<20;i++)step(.05);return{options:o,line:l,paid:m-save.money,left:ENF.unpaid,wd:!!WD,chase:!!chaser}}""")
    R('cop2',SET)
    R('refuse',"""async()=>{const v=P.car;ENF.fine('Test',25000);wdCool=0;let n=0;while(!WD&&n++<220){v.v=6;step(.05);for(const u of cars.splice(0))drop(u)}const w0=!!WD;n=0;const was=!!chaser;while(WD&&n++<400&&!chaser){v.v=14;step(.05);for(const u of cars.splice(0))drop(u)}return{waved:w0,chaserBefore:was,chaserAfter:!!chaser,why:chaser&&chaser.why,toast:$('toast').textContent}}""")
    R('panic',"""()=>{for(let i=0;i<50;i++)spawnPed(1);const c={};for(let i=0;i<120;i++){step(.05);P.car.v=5;for(const p of people)if(p.re&&!p.re.c){p.re.c=1;c[p.re.state]=(c[p.re.state]||0)+1}}return c}""")
    R('caught',"""async()=>{let n=0;while(!stopS&&n++<900){P.car.v=0;step(.05)}const s=!!stopS;n=0;while(stopS&&n++<2500){step(.05);if(dlg){dlgNext(dlg.wait?0:undefined)}if(n%10==0)await new Promise(r=>setTimeout(r,12))}return{stopped:s,over:!stopS,left:ENF.unpaid,serious:ENF.serious}}""")
    R('hits',"""()=>{ENF.clear();crime('person','x');const a=[!!chaser,ENF.minor];crime('person','x');const b=!!chaser;endChase();ENF.clear();crime('crash','y');const c=!!chaser;ENF.clear();return{oneHit:a,twoHits:b,oneCrash:c}}""")
    R('posts',"""()=>{const o={};for(const h of HUBS.filter(h=>/remera|cbd|kcc/.test(h.id))){const q=nearestDrive(h.x,h.z);putPlayer(q.x,q.z);hour=11;for(let i=0;i<60;i++)step(.05);o[h.id]=POSTS.filter(s=>Math.hypot(s.x-h.x,s.z-h.z)<h.r).map(s=>s.k+(s.p?'*':''))}return o}""")
    print('errors',g.errs[:5]);b.close()
