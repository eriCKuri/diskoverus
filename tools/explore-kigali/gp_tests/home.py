from glb import *
HOLD="()=>{const f=window.__f;window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}"
ims=[]
with sync_playwright() as p:
    b,g=start(p,900,600,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate(HOLD);g.wait_for_timeout(500)
    g.evaluate("()=>{$('goK').click()}");g.wait_for_timeout(200);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    g.evaluate("()=>$('hm2').click()");g.wait_for_timeout(1600)
    for t in(2.0,4.4,6.8,9.5):
        g.evaluate("t=>{let n=0;while(WK.on&&WK.t<t&&n++<900)step(.03);if(t>9)for(let i=0;i<40;i++)step(.03);paint()}",t);g.wait_for_timeout(100);ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'))
    print(g.evaluate("()=>[WK.on,$('hud').style.visibility,P.x-LOT.x,P.z-LOT.z,inRoom(P.x,P.z),hour,YARD.map(v=>v.kind)]"))
    # walk out of the door by hand, keys as a player would
    print('walk out',g.evaluate("""()=>{const aim=(u,v)=>{const q=LQ(u,v);let n=0;while(Math.hypot(q[0]-P.x,q[1]-P.z)>.5&&n++<400){camYaw=Math.atan2(q[0]-P.x,q[1]-P.z);camFree=2;keys.KeyW=1;step(.05)}keys.KeyW=0;return n};return[aim(-3.5,-4.5),aim(-3.95,-2.6),aim(-3.9,1.5),inYard(P.x,P.z),inRoom(P.x,P.z)]}"""))
    print('sleep again',g.evaluate("()=>{save.home=1;const q=VILLA.bed;P.x=q[0];P.z=q[1];VILLA.t0=clock-20;step(.03);return[!!homeNear(),inReach().map(e=>e.label)]}"))
    print(g.errs[:4]);b.close()
    b,g=start(p,900,600,q=2);g.wait_for_function("window.__ready",timeout=240000);g.evaluate(HOLD);g.wait_for_timeout(300);g.evaluate("()=>{play('explore');for(let i=0;i<3;i++)step(.03);$('go').click();for(let i=0;i<20;i++)step(.03);paint()}");ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'));print('drive freely starts',g.evaluate("()=>[Math.hypot(P.x-LOT.x,P.z-LOT.z)|0,P.car&&P.car.kind]"),g.errs[:3]);b.close()
    W=Image.new('RGB',(1800,1800));[W.paste(im,(i%2*900,i//2*600)) for i,im in enumerate(ims)];W.save('/home/claude/w/home.jpg',quality=85)
