from lap import *
def solo(g,fps,secs,seed=''):
    g.evaluate("()=>{save.laps=3;save.lvl=1;startRace();toGrid();for(const r of rivals.splice(0)){drop(r);if(r.lo)drop(r.lo)}race.ents=[race.me];race.st='go';race.tt=0;keys.ArrowDown=0;keys.ArrowUp=1;}"+seed)
    return g.evaluate(JS,[secs,fps,1])
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=start(p,700,420);g.wait_for_function("window.__ready",timeout=60000)
    g.evaluate("()=>{window.__hold=1;window.requestAnimationFrame=f=>1;play('explore',null,1)}")
    for f in (60,30,144):print(f,solo(g,f,230)[:420])
    print(g.errs[:4]);b.close()
