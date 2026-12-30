# python3 film4.py scene [preview|n]  one shot of the second teaser
import sys,base64,subprocess,os,time
sys.path.insert(0,'/home/claude/w')
from glb import *
F='/home/claude/film/';scs=sys.argv[1].split(',');pv=len(sys.argv)>2 and sys.argv[2]=='preview';NS=int(sys.argv[2]) if len(sys.argv)>2 and not pv else 5
W,Hh=(640,268) if pv else (1920,804)
JS='\n'.join(open(F+f).read() for f in('film.js','film4.js'))
font=lambda n,p,w:f"(async()=>{{const f=new FontFace('{n}','url(data:font/woff2;base64,{base64.b64encode(open(F+'node_modules/@fontsource/'+p,'rb').read()).decode()})',{{weight:'{w}'}});await f.load();document.fonts.add(f)}})()"
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  for sc in scs:
    b,g=start(p,W,Hh,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=280000);g.set_default_timeout(280000)
    g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(300)
    for a in(('FInter','inter/files/inter-latin-600-normal.woff2',600),('FInter','inter/files/inter-latin-500-normal.woff2',500),('FSer','cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2',600)):g.evaluate(font(*a))
    g.add_script_tag(content=JS)
    try:d=g.evaluate("s=>FM.go(s)",sc)
    except Exception as e:print(sc,'FAILED',str(e)[:300]);b.close();continue
    n=round(d*24)
    pic=lambda i,k:base64.b64decode(g.evaluate("([i,d,k])=>FM.pic(i,d,k)",[i,d,k]).split(',')[1])
    if pv:
        k=6;pick=[round(i*(n-1)/(k-1)) for i in range(k)];sh=Image.new('RGB',(W*k//2,Hh//2));j=0
        for i in range(n):
            if i in pick:sh.paste(Image.open(io.BytesIO(pic(i,2))).resize((W//2,Hh//2)),(j*W//2,0));j+=1
            elif sc in 'cdemh':g.evaluate("i=>{const t=i/24;FM.t=t;FM.dt=1/24;FM.pre&&FM.pre(t,1/24);step(1/24)}",i)
        sh.save(F+f'n_{sc}.jpg',quality=86);print(sc,n,g.errs[:3],flush=True)
    else:
        os.makedirs(F+'n4/'+sc,exist_ok=True);t0=time.time()
        for i in range(n):open(F+f'n4/{sc}/{i:04d}.jpg','wb').write(pic(i,NS))
        open(F+f'n4/{sc}/done','w').write(str(n));print(sc,'done',n,round(time.time()-t0),g.errs[:3],flush=True)
    b.close()
