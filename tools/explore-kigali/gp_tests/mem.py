import sys,json
sys.path.insert(0,'/home/claude/w');import t
from t import *
if sys.argv[1]=='old':t.R='/home/claude/old/explore/kigali'
with sync_playwright() as p:
    b,g=start(p,1180,820,mobile=True);g.wait_for_function("window.__ready",timeout=240000)
    g.evaluate("()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}}");g.wait_for_timeout(600);g.evaluate("()=>{play('explore',null,0,1);for(let i=0;i<20;i++)step(.05);for(let a=0;a<8;a++){cam.rotation.set(0,a*.8,0);cam.updateMatrixWorld();paint()}}")
    c=g.context.new_cdp_session(g);c.send('HeapProfiler.enable');[c.send('HeapProfiler.collectGarbage') for _ in range(3)]
    u=c.send('Runtime.getHeapUsage');print(sys.argv[1],{k:round(v/1e6) if isinstance(v,(int,float)) else v for k,v in u.items()})
    print(json.dumps(g.evaluate("""()=>{const S=new Set(),by={};let tot=0;const add=(k,a)=>{if(a&&a.array&&!S.has(a.array)){S.add(a.array);by[k]=(by[k]||0)+a.array.byteLength;tot+=a.array.byteLength}};scene.traverse(o=>{if(!o.geometry)return;const k=(o.isInstancedMesh?'inst':'mesh')+':'+(o.material.name||o.material.type)+(o.material.map?'m':'');for(const n in o.geometry.attributes)add(k,o.geometry.attributes[n]);add(k,o.geometry.index);if(o.instanceMatrix)add(k+':M',o.instanceMatrix)});const mb=v=>Math.round(v/1e5)/10;return{tot:mb(tot),by:Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,9).map(([k,v])=>[k,mb(v)]),FH:mb(FH.byteLength),rg:mb(rgrid.byteLength),hash:HASH.size,props:PROPS.length,tiles:WORLD.tiles.length,C:['h','nodes','edges','b','jt','cor','pr'].map(k=>[k,C[k]&&C[k].length])}}""")));b.close()
