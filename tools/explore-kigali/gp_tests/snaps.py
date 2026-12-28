from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,1000,750,q=1);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(400)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display='none';hour=10;step(.03)}")
    for i in range(16):
        r=g.evaluate("""i=>{const s=photoSpots()[i],x=s.x,z=s.z;let q=nearestDrive(s.sx,s.sz);const f=(FLYR[s.n]||[88])[0]*.62;let bd=1e9;for(let k=0;k<24;k++){const a=k*.2618,n=nearestRoad(x+Math.sin(a)*f,z+Math.cos(a)*f);if(n.e&&n.d<9&&!n.e.pv){const w=Math.hypot(x+Math.sin(a)*f-s.sx,z+Math.cos(a)*f-s.sz);if(w<bd){bd=w;q={x:x+Math.sin(a)*f,z:z+Math.cos(a)*f}}}}putPlayer(q.x,q.z,0,x,z);if(P.car)P.car.v=0;for(let k=0;k<4;k++)step(.03);snap(s);const u=document.querySelector('#snap img').src;document.querySelector('#snap').remove();paused=false;ALB.busy=0;return[s.n,Math.round(Math.hypot(x-P.x,z-P.z)),u]}""",i);print(r[:2]);import base64;ims.append(Image.open(io.BytesIO(base64.b64decode(r[2].split(',')[1]))).convert('RGB').resize((400,357)))
    print(g.errs[:4]);b.close();W=Image.new('RGB',(1600,1428));[W.paste(im,(i%4*400,i//4*357)) for i,im in enumerate(ims)];W.save('/home/claude/w/snaps.jpg',quality=85)
