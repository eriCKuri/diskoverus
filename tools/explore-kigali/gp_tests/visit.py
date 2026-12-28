from glb import *
ims=[]
with sync_playwright() as p:
    b,g=start(p,834,1112,True,q=1);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(500)
    shot=lambda:ims.append(Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB').resize((417,556)))
    run=lambda n=30:g.evaluate("n=>{for(let i=0;i<n;i++)step(.05);paint()}",n)
    g.evaluate("()=>{play('explore',0,0,1);$('title').hidden=true;paused=false;P.car=null;save.money=9000;for(let i=0;i<10;i++)step(.05)}")
    for r in range(8):run(25);g.wait_for_timeout(500)
    print('doors',g.evaluate("()=>DOORS.reduce((o,d)=>(o[d.id]=(o[d.id]||0)+1,o),{})"))
    go="id=>{const d=DOORS.find(d=>d.id==id);P.car=null;P.x=d.x;P.z=d.z;step(.03);const e=inReach().find(q=>/^door/.test(q.id)&&Math.hypot(q.x-P.x,q.z-P.z)<q.r);if(e)e.run();return e?e.label:0}"
    print(g.evaluate(go,'shop'));g.wait_for_timeout(1500);run(20);shot();print('in shop',g.evaluate("()=>[VIS&&VIS.k,inReach().map(e=>e.label),P.body.model]"))
    print('shopping',g.evaluate("()=>{for(const id of SH.L.map(q=>q.k||q)){const t=VIS.r.items.find(q=>q.k==id||q.k==id[0]);if(t){P.x=VIS.r.x+t.x;P.z=VIS.r.z+t.z;step(.05);const e=inReach().find(q=>Math.hypot(q.x-P.x,q.z-P.z)<(q.r||2));if(e)e.run()}}const m=save.money;P.x=VIS.r.x+4.2;P.z=VIS.r.z+5;step(.05);const e=inReach().find(q=>/pay/i.test(q.label));if(e)e.run();return[SH&&SH.got.length,SH&&SH.L.length,m,save.money,SH&&!!SH.paid]}"))
    print(g.evaluate("()=>{const d=VIS.r.door;P.x=VIS.r.x+d[0];P.z=VIS.r.z+d[1]-.6;step(.05);const e=inReach().find(q=>/out|leave|street/i.test(q.label));if(e)e.run();return e&&e.label}"));g.wait_for_timeout(1500);run(20);print('out',g.evaluate("()=>[!!VIS,target&&target.label]"))
    g.evaluate("()=>{setTarget(null);SH=null}")
    print(g.evaluate(go,'tower'));g.wait_for_timeout(1500);run(10)
    print('lift',g.evaluate("()=>{const l=VIS.r.lift;P.x=VIS.r.x+l[0];P.z=VIS.r.z+l[1]+.4;step(.05);const e=inReach().find(q=>/lift|up|top/i.test(q.label));if(e)e.run();return e&&e.label}"));g.wait_for_timeout(1500);run(200);g.wait_for_timeout(1500);run(20);print('top',g.evaluate("()=>VIS&&VIS.k"));shot()
    print(g.evaluate("()=>{leaveVisit.length;const o=VIS.r.lift;P.x=VIS.r.x+o[0];P.z=VIS.r.z+o[1];step(.05);const e=inReach()[0];if(e)e.run();return e&&e.label}"));g.wait_for_timeout(1500);run(200);g.wait_for_timeout(1500);run(10);g.evaluate("()=>{if(VIS){const d=VIS.r.door;P.x=VIS.r.x+d[0];P.z=VIS.r.z+d[1]-.6;step(.05);const e=inReach().find(q=>/out|leave|street/i.test(q.label));if(e)e.run()}}");g.wait_for_timeout(1500);run(10);print('outside',g.evaluate("()=>!VIS"))
    print(g.evaluate(go,'food'));g.wait_for_timeout(400);print('menu',g.evaluate("()=>!$('menu2').hidden"));g.locator('#menu2 .mg button').first.tap();run(30);shot();print('eating',g.evaluate("()=>[!!P.eat,save.money]"));run(400);print('done',g.evaluate("()=>!P.eat"))
    print('meet',g.evaluate("()=>{const L=DOORS.filter(d=>d.id=='folk');return[L.length,L.filter(d=>d.f&&d.f.k).length]}"))
    g.evaluate("()=>{const d=DOORS.find(d=>d.id=='folk'&&d.f.k=='umutoni')||DOORS.find(d=>d.id=='folk'&&d.f.k);window.__d=d;P.x=d.x+1.2;P.z=d.z+1.6;P.a=camYaw=Math.atan2(d.x-P.x,d.z-P.z);camFree=9}")
    for r in range(6):run(20);g.wait_for_timeout(400)
    print('person there',g.evaluate("()=>[!!__d.p,__d.f.k]"));g.evaluate("()=>{const e=inReach().find(q=>/^door/.test(q.id)&&Math.hypot(q.x-P.x,q.z-P.z)<q.r+1);if(e)e.run()}");g.wait_for_timeout(300);run(5);shot();print('talk',g.evaluate("()=>[!!dlg,$('who').textContent,$('line').textContent]"))
    print(g.errs[:6]);b.close()
    W=Image.new('RGB',(417*4,556));[W.paste(im,(i*417,0)) for i,im in enumerate(ims[:4])];W.save('/home/claude/w/visit.jpg',quality=88)
