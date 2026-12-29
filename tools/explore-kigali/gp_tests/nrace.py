import sys,io,base64
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image
with sync_playwright() as p:
    b,g=start(p,1000,700,False);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,0,1);step(.03);save.lvl=1;save.laps=3;save.sky='night';startRace();toGrid();raceSky('night');race.auto=1;save.aid=1;view=0;$('title').style.display='none'}")
    ims=[]
    for n in(9,16,8,12,16,20):
        g.evaluate("n=>{for(let i=0;i<n*60;i++)step(1/60);paint()}",n);ims.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=85))))
        print(g.evaluate("()=>[race.tt.toFixed(1),race.prog|0,race.pos,(P.car.v*3.6)|0]"))
    S=Image.new('RGB',(3000,1400));[S.paste(m.resize((1000,700)),(i%3*1000,i//3*700)) for i,m in enumerate(ims)];S.save(sys.argv[1],quality=85);print(g.errs[:3]);b.close()
