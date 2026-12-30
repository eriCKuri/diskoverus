import sys,io
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
with sync_playwright() as p:
    b,g=start(p,1180,820,True);g.wait_for_function("window.__ready",timeout=240000);ims=[]
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);save.lvl=1;startRace();toGrid();raceSky('day');$('title').style.display='none';for(let i=0;i<14*60;i++)step(1/60)}");g.wait_for_timeout(5000)
    for w,h,vw in((1180,820,3),(844,390,3),(390,844,3)):
        g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(500)
        g.evaluate("v=>{setSteer('buttons');dispatchEvent(new Event('resize'));view=v;layoutCtl();layoutF1();for(let i=0;i<40;i++)step(1/60);paint()}",vw)
        print(w,g.evaluate("""()=>{const ids=['sl','sr','gas','brake','boxb','ersb','nos','radb','gdn','gup','f1tel','spd'].map(k=>$(k)).filter(e=>e&&e.getClientRects().length).map(e=>[e.id,e.getBoundingClientRect()]),o=[];for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++){const a=ids[i][1],b=ids[j][1],dx=Math.max(a.left-b.right,b.left-a.right),dy=Math.max(a.top-b.bottom,b.top-a.bottom),d=Math.max(dx,dy);if(d<9)o.push(ids[j][0]+'-'+ids[i][0]+' '+d.toFixed(0))}return o}"""))
        ims.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=85))))
    S=Image.new('RGB',(2000,800));S.paste(ims[0].resize((900,625)),(0,0));S.paste(ims[1].resize((740,342)),(905,0));S.paste(ims[2].resize((350,757)),(1648,0));S.save('/home/claude/rec/btn.jpg',quality=84);print(g.errs[:3]);b.close()
