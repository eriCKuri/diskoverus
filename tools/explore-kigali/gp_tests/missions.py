# Plays the city missions by jumping to each goal: does every mission still start, find its places and end?
from glb import *
with sync_playwright() as p:
    b,g=start(p,640,420,q=0);log=[];hook(g,log);g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=q=>q.name=='frame'?1:setTimeout(q,16)}");g.wait_for_timeout(400)
    g.evaluate("()=>{play('explore',0,0,1);$('title').style.display='none';step(.03)}")
    for i in (0,1,2,3,4,6,7,8):
        g.evaluate("i=>{save.qn=i;window.__m0=save.money;window.__end=0;paused=false;runQuest(i)}",i);r=None
        for k in range(160):
            r=g.evaluate("""()=>{const t=QS.tgt;if(!QS.on)return'over';if(t){if(Math.hypot(t.x-P.x,t.z-P.z)>2){const v=P.car;if(v&&!/on foot|crate|:/.test(t.label)){v.x=t.x;v.z=t.z;v.v=0;P.x=t.x;P.z=t.z;place(v,1)}else if(v){v.v=0;P.x=t.x;P.z=t.z;v.x=t.x;v.z=t.z;place(v,1)}else{P.x=t.x;P.z=t.z;P.y=walkY(P.x,P.z)}}}for(let j=0;j<5;j++)step(.04);for(let j=0;j<4&&dlg;j++)dlg.wait?dlgNext(0):dlgNext();return QS.tgt?QS.tgt.label:'...'}""")
            if r=='over' and k>2:break
            g.wait_for_timeout(30)
        print(i+1,g.evaluate("i=>QUESTS[i].n",i),'->',r,'after',k,g.evaluate("()=>[save.qn,save.money-__m0,$('toast').textContent.slice(0,70)]"),g.errs[-2:])
        g.evaluate("()=>{QS.on=false;story.fail=0;$('mis').hidden=true;$('res')&&($('res').hidden=true);paused=false}")
    print('errors',g.errs[:6]);b.close()
