# python3 still.py out W H scene:frame:zoom ...   sharp single pictures from the film shots
import sys,base64,os
sys.path.insert(0,'/home/claude/w')
from glb import *
from playwright.sync_api import sync_playwright
F='/home/claude/film/'
KC=lambda off,r,h,hr,f:f''';window.CC=()=>{{const D=[DOME.x,DOME.z],a=Math.atan2(D[0]-SKW.x,D[1]-SKW.z)+{off},y=H(...D);hour={hr};setCam(D[0]+Math.sin(a)*{r},y+{h},D[1]+Math.cos(a)*{r},D[0]-Math.sin(a)*60,y+4,D[1]-Math.cos(a)*60,{f})}}'''
CC={'A':KC(-.45,235,92,18.62,44),'B':KC(.25,235,92,18.62,44),
'car':''';window.CC=t=>{const v=P.car;setCam(...lp4(v,2.3,.8,6.4),...lp4(v,.05,.62,1.5),50)}''',
'heli':''';window.CC=t=>{const G=AIR.g.position;setCam(G.x+7.5,G.y-3.4,G.z+9.5,G.x,G.y+.4,G.z,52)}'''}
W,Hh=int(sys.argv[2]),int(sys.argv[3]);JS='\n'.join(open(F+f).read() for f in('film.js','film4.js'));os.makedirs(F+'st',exist_ok=True)
with sync_playwright() as p:
  for a in sys.argv[4:]:
    sc,fr,z,*nm=a.split(':');fr=int(fr);nm=nm[0] if nm else ''
    b,g=start(p,W,Hh,q=2);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=280000);g.set_default_timeout(280000)
    g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.add_script_tag(content=JS+CC.get(nm,''))
    try:
        g.evaluate("""async([s,z])=>{await FM.go(s);FM.wh=null;FM.sh=0;const c=FM.cam;FM.cam=(t,d)=>{c(t,d);cam.fov*=z;cam.updateProjectionMatrix()};FM.ov=null;const L=(a,b)=>[a[0]+b[0],a[1]+b[1]];if(window.CC)FM.cam=window.CC}""",[sc,float(z)])
        for i in range(max(0,fr-14),fr):g.evaluate("i=>{const t=i/24;FM.t=t;FM.dt=1/24;FM.pre&&FM.pre(t,1/24);step(1/24)}",i)
        u=g.evaluate("i=>FM.pic(i,99,1)",fr);open(F+f'st/{sys.argv[1]}_{sc}{fr}{nm}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(sc,'ok',g.errs[:2],flush=True)
    except Exception as e:print(sc,'FAILED',str(e)[:200],flush=True)
    b.close()
