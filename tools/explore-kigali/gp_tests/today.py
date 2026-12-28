from glb import *
with sync_playwright() as p:
    b,g=start(p,820,1100,q=1);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(400)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display='none';hour=10;step(.03);newDay()}")
    print(g.evaluate("()=>JSON.stringify([TDY,photoSpots().length,PHOTO.filter(n=>!photoSpots().some(s=>s.n==n))])"))
    r=g.evaluate("""()=>{const o=[];for(const s of photoSpots()){const q=nearestDrive(s.sx,s.sz);let best=null;for(let k=0;k<16&&!best;k++)for(const R of[60,95,140]){const a=k*Math.PI/8,x=s.sx+Math.sin(a)*R,z=s.sz+Math.cos(a)*R,n=nearestRoad(x,z);if(!n.e||n.d>14)continue;putPlayer(x,z,0,s.sx,s.sz);P.car&&(P.car.v=0);camYaw=Math.atan2(s.sx-P.x,s.sz-P.z);for(let i=0;i<3;i++)step(.03);cam.lookAt(s.sx,H(s.sx,s.sz)+8,s.sz);cam.updateMatrixWorld();const c=photoNear();if(c){best=c.n;break}}o.push([s.n,best])}return o}""");print([x for x in r if x[0]!=x[1]],len(r))
    g.evaluate("""()=>{const s=photoSpots()[0];hush=false;for(let k=0;k<16;k++){const a=k*.39,x=s.sx+Math.sin(a)*170,z=s.sz+Math.cos(a)*170;if(nearestRoad(x,z).d<12){putPlayer(x,z,0,s.sx,s.sz);break}}P.car&&(P.car.v=0);for(let i=0;i<30;i++)step(.03);window.__s=s;snap(s)}""");g.wait_for_timeout(500);g.screenshot(path='td1.png')
    g.evaluate("()=>document.querySelector('#snap .go').click()");print(g.evaluate("()=>[paused,save.money,albumN(),Object.keys(TDY.ok)]"))
    g.evaluate("()=>{for(const k of TDY.g)goal(k,99999)}");print(g.evaluate("()=>JSON.stringify([TDY,save.stars])"));g.evaluate("()=>{delete TDY.ok[TDY.g[0]];TDY.p[TDY.g[0]]=1;openGuide('do')}");g.wait_for_timeout(300);g.screenshot(path='td2.png')
    g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(300);g.screenshot(path='td3.png');print(g.errs[:5]);b.close()
    a,b2,c=[Image.open(f).convert('RGB') for f in('td1.png','td2.png','td3.png')];W=Image.new('RGB',(2040,1100));W.paste(a,(0,0));W.paste(b2,(820,0));W.paste(c,(1645,0));W.save('td.jpg',quality=85)
