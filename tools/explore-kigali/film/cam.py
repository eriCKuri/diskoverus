# python3 cam.py NAME W H   keeps the game open and takes pictures on request: put JS files in cam/NAME/*.js, get *.jpg (or .txt) back. 'quit' ends it.
import sys,base64,os,glob,time
sys.path.insert(0,'/home/claude/w')
from glb import *
from playwright.sync_api import sync_playwright
F='/home/claude/film/';D=F+'cam/'+sys.argv[1]+'/';os.makedirs(D,exist_ok=True);W,Hh=int(sys.argv[2]),int(sys.argv[3])
JS='\n'.join(open(F+f).read() for f in('film.js','film4.js'))+'''
window.SHOT=async(o={})=>{FM.wh=null;FM.sh=o.blur||0;FM.ov=null;FM.pre=o.pre||(()=>{P.body.hide=o.hide??true});FM.aft=o.aft||null;FM.cam=o.cam;const n=o.n||8;for(let i=0;i<n;i++){FM.t=i/24;FM.dt=1/24;if(o.h)hour=o.h;FM.pre(FM.t,1/24);step(1/24);if(o.h)hour=o.h}FM.lm=0;return FM.pic(n,99,o.m||1)};
window.G=(x,z,h)=>H(x,z)+h;'''
with sync_playwright() as p:
    b,g=start(p,W,Hh,q=2);hook(g,[]);g.wait_for_function("window.__ready",timeout=280000);g.set_default_timeout(290000)
    g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.add_script_tag(content=JS);open(D+'ready','w').write('1');T=time.time()
    while time.time()-T<5400:
        for f in sorted(glob.glob(D+'*.js')):
            s=open(f).read();n=f[:-3];os.rename(f,n+'.done')
            if s.strip()=='quit':b.close();sys.exit()
            try:
                u=g.evaluate('async()=>{'+s+'}')
                if isinstance(u,str) and u.startswith('data:'):open(n+'.jpg','wb').write(base64.b64decode(u.split(',')[1]))
                else:open(n+'.txt','w').write(repr(u))
            except Exception as e:open(n+'.txt','w').write('ERR '+str(e)[:600])
        time.sleep(.3)
