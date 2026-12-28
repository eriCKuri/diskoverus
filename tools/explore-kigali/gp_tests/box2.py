from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,960,600,q=2);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(400)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display=$('hud').style.display='none';step(.03)}")
    print(g.evaluate("()=>[SIGNALS.size,YBX.i.length/3]"))
    for k in range(4):
        g.evaluate("""k=>{hour=10;const L=[...SIGNALS.keys()].filter(n=>ADJ[n].some(i=>EDGES[i].x>0)),n=L[Math.floor((k+.5)/4*L.length)],p=C.nodes[n],e=EDGES[ADJ[n].find(i=>EDGES[i].x>0)],q=e.a==n?at(e,30):at(e,e.len-30),q2=e.a==n?[q[0],q[1]]:[q[0],q[1]];putPlayer(q2[0],q2[1]);for(let i=0;i<10;i++)step(.05);P.car.g.visible=false;P.body.hide=true;cam.position.set(q[0],H(q[0],q[1])+5.5,q[1]);cam.fov=55;cam.updateProjectionMatrix();cam.lookAt(p[0],H(p[0],p[1]),p[1]);cam.updateMatrixWorld();cull(cam);for(let i=0;i<3;i++){tuftTick();detailTick()}drawPeople();paint()}""",k);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    print(g.errs[:3]);b.close();W=Image.new('RGB',(1920,1200));[W.paste(im,(i%2*960,i//2*600)) for i,im in enumerate(ims)];W.save('/home/claude/w/box2.jpg',quality=85)
