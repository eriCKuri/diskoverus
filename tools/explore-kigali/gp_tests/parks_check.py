import sys;sys.path.insert(0,'/home/claude/w')
from t import *
with sync_playwright() as p:
    b,g=start(p,900,600);g.wait_for_function("window.__ready",timeout=60000);u=g.url
    g.evaluate("()=>{window.__hold=1;play('explore',null,0,1)}");g.wait_for_timeout(500);g.evaluate("()=>{for(let i=0;i<900;i++)step(1/60)}");n=len(g.errs)
    g.goto(u.replace('index.html','parks.html'));g.wait_for_timeout(9000);print('city errors',n,'parks errors',g.errs[n:]);e=bool(g.errs);b.close()
sys.exit(e)
