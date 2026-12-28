from glb import *
HOLD="()=>{window.requestAnimationFrame=f=>{if(f.name=='frame'){window.__f=f;return 1}return setTimeout(f,16)}}"
ims=[]
with sync_playwright() as p:
  for name,W,H in(('ipad',834,1112),('phone',390,844),('phoneL',844,390)):
    b,g=start(p,W,H,True);log=[];hook(g,log);g.on('console',lambda m:print('  ',m.text[:230]) if '[cars]' in m.text else 0)
    g.wait_for_function("window.__ready",timeout=240000);g.evaluate(HOLD);g.wait_for_timeout(600);g.evaluate("()=>{const f=window.__f;window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}")
    print(name,g.evaluate("()=>[Q,MOBILE,GLB.budget,GLB.max]"))
    g.evaluate("()=>{play('explore',null,0,1);step(.03);openGarage();garageCam(.1);paint()}")
    g.wait_for_timeout(300);g.locator("#rides button[data-k=sf90]").tap();g.evaluate("()=>{garageCam(.1);paint()}");g.wait_for_function("()=>GLB.have.has('sf90')",timeout=90000)
    g.evaluate("()=>{for(let i=0;i<30;i++)garageCam(.1);paint()}");g.wait_for_timeout(200);ims.append((name,Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB')))
    print(' over',g.evaluate("()=>[$('garage').scrollWidth>innerWidth,$('grn').textContent,$('grd').textContent]"))
    if name=='ipad':
        g.locator("#paints button").nth(2).tap();print(' paint',g.evaluate("()=>{garageCam(.1);paint();const M=GLB.have.get('sf90');return[!!M.on,M.tint,save.gc,M.on===moto]}"))
        mem=[]
        for r in range(2):
            for id in('gsx','m3','cobra','maybach','sf90'):
                g.evaluate("id=>{setRide(id,save.color);garageCam(.1);paint()}",id);g.wait_for_function("id=>GLB.have.has(id)&&!GLB.busy",arg=id,timeout=120000);g.evaluate("()=>paint()")
            mem.append(g.evaluate("()=>[ren.info.memory.geometries,ren.info.memory.textures,SHINY.length,GLB.have.size]"))
        print(' memory after each round of 5 cars',mem)
        print(' crash',g.evaluate("""()=>{$('go').click();for(let i=0;i<5;i++)step(.03);paint();const v=P.car,M=GLB.have.get(v.kind),m=M.group.children.find(o=>o.isMesh&&o.material.isPaint),a=m.geometry.attributes.position.array.slice();hurt(v,22,v.x+Math.sin(v.a)*2.2,v.z+Math.cos(v.a)*2.2);const m2=M.group.children.find(o=>o.isMesh&&o.material.isPaint).geometry.attributes.position.array;let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.abs(a[i]-m2[i]));const dm=v.dmg;fixCar();const m3=M.group.children.find(o=>o.isMesh&&o.material.isPaint).geometry.attributes.position.array;let e=0;for(let i=0;i<a.length;i++)e=Math.max(e,Math.abs(a[i]-m3[i]));return{kind:v.kind,dent:d,dmg:dm,afterRepair:e}}"""))
        print(' drive',g.evaluate("()=>{const v=P.car,x=v.x,z=v.z;const k=KEY=window.KEY||{};for(let i=0;i<40;i++){v.v=12;step(.05)}paint();const M=GLB.have.get(v.kind),w=M.wheels[0],b=new T.Box3().setFromObject(M.group);return{moved:Math.hypot(v.x-x,v.z-z),spin:w.rotation.x,lowest:b.min.y-ground(v.x,v.z)}}"))
        print(' look from the seat',g.evaluate("()=>{view=2;for(let i=0;i<6;i++)step(.03);paint();const o=[CAB.on,P.car.g.visible];view=0;for(let i=0;i<4;i++)step(.03);paint();return o.concat(P.car.g.visible)}"))
        g.evaluate("()=>{GLB_CARS.gsx.file='missing.glb';for(const M of GLB.have.values())glbDrop(M);GLB.have.clear();setRide('gsx',save.color);paint()}");g.wait_for_function("()=>GLB.bad.gsx",timeout=60000)
        print(' missing file',g.evaluate("()=>{paint();return[moto.g.children[0].layers.mask,moto.g.children[0].visible,GLB.busy]}"))
        print(' live site list',g.evaluate("()=>Object.entries(GLB_CARS).filter(([k,c])=>c.free&&!c.off).map(e=>e[0])"))
    print(' ',g.errs[:3]);b.close()
  h=1112;W=Image.new('RGB',(834+514+844,h));W.paste(ims[0][1],(0,0));W.paste(ims[1][1].resize((514,h)),(834,0));W.paste(ims[2][1],(1348,0));W.save('/home/claude/w/glb3.jpg',quality=85)
