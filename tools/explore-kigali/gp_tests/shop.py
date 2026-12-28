from glb import *
ims=[]
with sync_playwright() as p:
  for name,W,H in(('ipad',834,1112),('phone',390,844),('phoneL',844,390),('ipadL',1112,834)):
    b,g=start(p,W,H,True);log=[];hook(g,log);g.on('console',lambda m:print('  ',m.text[:230]) if '[cars]' in m.text else 0)
    g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    g.evaluate("()=>{$('trk').onclick();for(let i=0;i<4;i++)step(.03);paint()}");g.wait_for_function("()=>GLB.have.has('f1')||GLB.bad.f1",timeout=120000)
    g.locator('#fsp').tap();g.wait_for_timeout(150);g.locator('#fpa button').nth(7).tap();g.locator('#fpb button').nth(12).tap();g.locator('#fps button').nth(2).tap();g.locator('#fpt').fill('KURI 250');g.locator('#fpn').fill('7');g.locator('#fpn').press('Tab');g.wait_for_timeout(100)
    print(name,g.evaluate("()=>JSON.stringify(save.livery)"),g.evaluate("()=>{const r=[...document.querySelectorAll('#f1set button,#f1set input')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());return[r.filter(q=>q.right>innerWidth+1||q.left<-1).length,$('f1set').scrollHeight>$('f1set').clientHeight+2]}"))
    g.evaluate("()=>{for(let i=0;i<6;i++)step(.03);paint()}");g.wait_for_timeout(150);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    if name=='phone':
        g.locator('#fsp').tap();g.wait_for_timeout(100);g.evaluate("()=>paint()");ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    if name=='ipadL':
        g.locator('#fsp').tap();g.locator('#fsgo').tap()
        print(g.evaluate("""()=>{for(let i=0;i<260;i++){keys.KeyW=race.st=='go'?1:0;step(.05);if(i%10==0)paint()}paint();return[race.st,Math.round(P.car.v*3.6),rivals.filter(r=>r.gk3).length,!!GLB.have.get('f1').on]}"""));g.wait_for_timeout(100);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    print('  err',g.errs[:3]);b.close()
  h=900;R=[im.resize((im.width*h//im.height,h)) if im.height>im.width else im.resize((im.width*560//im.height,560)) for im in ims]
  W=Image.new('RGB',(1900,1500));x=0
  for im in [r for r in R if r.height==900]:W.paste(im,(x,0));x+=im.width+6
  x=0
  for im in [r for r in R if r.height==560]:im=im.resize((im.width*430//560,430));W.paste(im,(x,910));x+=im.width+6
  W.save('/home/claude/w/shop.jpg',quality=86)
