from glb import *
ims=[]
with sync_playwright() as p:
    for (w,h) in((844,390),(390,844)):
        b,g=start(p,w,h,q=1,**({}));log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(300)
        g.evaluate("async()=>{play('explore',0,0,1);$('title').style.display='none';hour=10;await m3('town');for(let i=0;i<4;i++)step(.05);save.arms=['g34','stm','hera'];rgDom();const q=LQ(-.6,-11.4);visAt('range',{x:q[0],z:q[1],a:LOT.a});SHT.gun='stm';rgMenu();for(let i=0;i<5;i++)step(.05);paint()}")
        def s():ims.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        s();g.evaluate("()=>{rgStart('steel');for(let i=0;i<60;i++)step(.05);const t=SHT.T[1];SHT.yaw=-.05;rgFire();step(.02);paint()}");s()
        g.evaluate("()=>{SHT.gun='g34';rgStart('paper');for(let i=0;i<60;i++)step(.05);step(.02);paint()}");s()
        g.evaluate("()=>{$('rg').hidden=true;rgClear();SHT.st='';leaveVisit();openMis()}");g.wait_for_timeout(200);s();g.evaluate("()=>{closeMis();openGarage();[...$('rides').children].find(b=>b.dataset.k=='sf90').click();for(let i=0;i<4;i++)step(.05);paint()}");g.wait_for_timeout(100);s();print(w,h,g.errs[:3]);b.close()
W=Image.new('RGB',(844*3+0,390*2+844+10),'gray');x=0
for i,im in enumerate(ims[:5]):W.paste(im,(i%3*844,i//3*390))
for i,im in enumerate(ims[5:]):W.paste(im,(i*400,790))
W.save('/home/claude/w/ph.jpg',quality=85)
