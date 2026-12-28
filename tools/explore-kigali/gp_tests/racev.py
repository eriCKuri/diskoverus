from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,1000,600,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(300)
    snap=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display='none';hour=10;step(.03);startRace();for(let i=0;i<4;i++)step(.05)}")
    for i in range(60):
        if g.evaluate("()=>{step(.02);glbTick();return !!GLB.have.get('f1')}"):break
        g.wait_for_timeout(500)
    print('loaded',i,g.evaluate("()=>GLB.have.get('f1')&&[GLB.have.get('f1').stat.after,GLB.have.get('f1').stat.others]"))
    P="()=>{cam.updateMatrixWorld();cull(cam);glbTick();drawPeople();rollTick();paint()}"
    g.evaluate("()=>{for(let i=0;i<20;i++)step(.03)}");g.evaluate(P);snap()
    g.evaluate("()=>{toGrid();for(let i=0;i<30;i++)step(.05)}");g.evaluate(P);snap()
    g.evaluate("()=>{let n=0;while(race.st!='go'&&n++<400)step(.05);keys.KeyW=1;for(let i=0;i<110;i++)step(.05)}");g.evaluate(P);snap()
    for v in(1,2,3):
        g.evaluate("v=>{view=v;for(let i=0;i<6;i++)step(.03)}",v);g.evaluate(P);snap()
    print(len(ims),g.errs[:4],log[-4:]);b.close();W=Image.new('RGB',(3000,1200));[W.paste(im,(i%3*1000,i//3*600)) for i,im in enumerate(ims)];W.save('/home/claude/w/racev.jpg',quality=85)
