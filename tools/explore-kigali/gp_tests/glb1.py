from glb import *
with sync_playwright() as p:
    b,g=start(p,960,600);log=[];hook(g,log);g.on('console',lambda m:print('  ',m.text[:260]) if '[cars]' in m.text else 0)
    g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=f=>{if(f.name=='frame'){window.__f=f;return 1}return setTimeout(f,16)}}");g.wait_for_timeout(800)
    print('before choosing',log);g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';hour=10;step(.03);P.body.hide=true}")
    ims=[]
    for id in (sys.argv[1:] or ['sf90','m3','maybach','cobra','gsx']):
        g.evaluate("id=>{setRide(id,save.color);step(.03);paint()}",id);g.wait_for_function("id=>GLB.have.has(id)||GLB.bad[id]",arg=id,timeout=200000)
        for a,h in ((.7,1.5),(2.6,1.7)):
            print(id,g.evaluate("""([a,h])=>{$('hud').style.display='none';const v=moto;v.steer=.5;v.spin=1;place(v);const s=a+v.a;P.body.hide=true;cam.position.set(v.x+Math.sin(s)*6.4,v.y+h,v.z+Math.cos(s)*6.4);cam.fov=42;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(v.x,v.y+.5,v.z);cam.updateMatrixWorld();setTime(hour,cam,new V3(v.x,v.y,v.z),ren);cull(cam);glbTick();ren.info.autoReset=false;ren.info.reset();paint();return[ren.info.render.triangles,ren.info.render.calls,GLB.have.size]}""",[a,h]));ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    W=Image.new('RGB',(1920,600*5));[W.paste(im,(i%2*960,i//2*600)) for i,im in enumerate(ims)];W.save('/home/claude/w/glb1.jpg',quality=84);print(log,g.errs[:4]);b.close()
