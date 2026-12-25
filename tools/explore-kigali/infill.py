from t import *
import json
with sync_playwright() as p:
    b,g=start(p,True,600,400)
    r=g.evaluate("""(()=>{let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const GG=(lo,la)=>[(lo-30.0835)*111130,-(la+1.9555)*110600],out=[],INP=(p,x,z)=>inPoly(p,x,z),G={},key=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);let tr=0;
     const CL=(WORLD.clear||[]),park=(WORLD.parked||[]);const pk={};for(const q of park)(pk[key(q[0],q[1])]=pk[key(q[0],q[1])]||[]).push(q);
     for(const[l0,a0,l1,a1]of[[30.0975,-1.9720,30.1235,-1.9455],[30.0480,-1.9530,30.0690,-1.9350],[30.0745,-1.9660,30.0965,-1.9500]])for(let pass=0,[x0,z1]=GG(l0,a0),[x1,z0]=GG(l1,a1);pass<1;pass++)for(let gz=z0;gz<z1;gz+=4.5)for(let gx=x0;gx<x1;gx+=4.5){tr++;const x=gx+(R()-.5)*3,z=gz+(R()-.5)*3,l=landAt(x,z);if(l!=12&&l!=10&&l!=11||R()<.3)continue;const n=nearestRoad(x,z),e=n.e;if(!e)continue;const main=e.k==2||e.asp,edge=halfW(e)+(main?e.k==2?4.3:3.2:1.6),dist=Math.hypot(x-n.x,z-n.z),front=dist<edge+13&&main;
      let w=front?11+R()*9:7.5+R()*6,d=front?9+R()*4:6.5+R()*3.5,f=front?(R()<.5?2:R()<.6?3:1):R()<.13?2:1;if(pass){w*=.72;d*=.8;f=1}if(dist-edge<d/2)continue;
      const q=at(e,0)&&n,dx=Math.sin(n.a),dz=Math.cos(n.a),a=Math.atan2(dz,dx)+(front?0:(R()-.5)*.12),c=Math.cos(a),s=Math.sin(a);let ok=1,lo=1e9,hi=-1e9;const m=front?1.2:2.2;
      for(let i=0;i<=4&&ok;i++)for(let j=0;j<=4;j++){const u=(i/4-.5)*(w+2*m),v=(j/4-.5)*(d+2*m),X=x+u*c-v*s,Z=z+u*s+v*c;if(roadAt(X,Z)||solidTop(X,Z)>-1e8){ok=0;break}const h=H(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h)}
      if(!ok||hi-lo>2.3||CL.some(p=>inPoly(p,x,z)))continue;
      const rr=Math.hypot(w,d)/2;for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1&&ok;j++){const k=(Math.floor(x/20)+i)+','+(Math.floor(z/20)+j);for(const o of G[k]||[]){const dx=o[0]-x,dz=o[1]-z;const sep=(ax,az)=>{const pr=(w,d,a)=>Math.abs(w/2*(Math.cos(a)*ax+Math.sin(a)*az))+Math.abs(d/2*(-Math.sin(a)*ax+Math.cos(a)*az));return Math.abs(dx*ax+dz*az)>pr(w,d,a)+pr(o[2],o[3],o[4])+2.7};if(![[c,s],[-s,c],[Math.cos(o[4]),Math.sin(o[4])],[-Math.sin(o[4]),Math.cos(o[4])]].some(t=>sep(...t))){ok=0;break}}for(const o of pk[k]||[])if(Math.hypot(o[0]-x,o[1]-z)<rr+2.2){ok=0;break}}
      if(!ok)continue;const o=[+x.toFixed(1),+z.toFixed(1),+w.toFixed(1),+d.toFixed(1),+a.toFixed(2),f];out.push(o);(G[key(x,z)]=G[key(x,z)]||[]).push(o)}
     return JSON.stringify([out,C.b.length])})()""")
    o,n=json.loads(r);print('OUT',n,'+',len(o),o[:2]);c=json.load(open('city_s.json'));c['b']+=o;json.dump(c,open('game/city.json','w'),separators=(',',':'));b.close()
