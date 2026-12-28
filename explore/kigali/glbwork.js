// Runs beside the game, so nothing freezes: puts a downloaded car at real size, on the ground, nose forward,
// thins out very heavy models, splits off the four wheels and joins parts that share a material.
import {MeshoptSimplifier as S} from './lib/meshopt_simplifier.js';
onmessage=async e=>{const{id,parts,cfg,budget}=e.data;try{await S.ready;const r=work(parts,cfg,budget);postMessage({id,...r},r.buf)}catch(x){postMessage({id,error:String(x&&x.message||x)})}};
function work(parts,cfg,budget){
  // 1. turn (yaw), then measure
  const c=Math.round(Math.cos(cfg.yaw||0)*1e6)/1e6,s=Math.round(Math.sin(cfg.yaw||0)*1e6)/1e6,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let total=0;
  for(const p of parts){const P=p.pos,N=p.nor;for(let i=0;i<P.length;i+=3){let x=P[i],z=P[i+2];P[i]=x*c+z*s;P[i+2]=z*c-x*s;x=N[i];z=N[i+2];N[i]=x*c+z*s;N[i+2]=z*c-x*s;for(let k=0;k<3;k++){const v=P[i+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}}total+=p.idx.length/3}
  // 2. real length in metres, lowest point on y = 0, pivot half way between the axles
  const L=hi[2]-lo[2];if(!(L>0))throw Error('the model is empty');const len=cfg.len||4.5,k=len/L,W=(cfg.wheels||[]).map(w=>w.map(v=>v*len)),mid=W.length?(W[0][1]+W[1][1])/2:0,ox=(lo[0]+hi[0])/2,oz=(lo[2]+hi[2])/2;
  const hubs=[];W.forEach((w,i)=>{for(const sd of[1,-1])hubs.push({x:w[0]*sd,z:w[1]-mid,r:w[2],w:w[3],front:i==0})});
  const keep=Math.min(1,budget/total),out=new Map();let left=0;
  for(const p of parts){const P=p.pos,n=P.length/3;for(let i=0;i<n;i++){P[i*3]=(P[i*3]-ox)*k;P[i*3+1]=(P[i*3+1]-lo[1])*k;P[i*3+2]=(P[i*3+2]-oz)*k-mid}
    // 3. fewer triangles where a model has more than a screen can show
    let I=p.idx;if(p.flip)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}
    if(keep<.95&&I.length>900){const T=Math.max(300,Math.floor(I.length*keep/3)*3);let q=S.simplifyWithAttributes(I,P,3,p.nor,3,[.35,.35,.35],null,T,.02,['Prune'])[0];if(q.length>T*1.7)q=S.simplify(q,P,3,T,.05,['Prune','Permissive'])[0];I=q}
    if(!I.length)continue;left+=I.length/3;
    // 4. wheel or body, triangle by triangle
    const own=new Int8Array(I.length/3).fill(-1);if(!p.still)for(let t=0;t<own.length;t++){const a=I[t*3]*3,b=I[t*3+1]*3,d=I[t*3+2]*3,x=(P[a]+P[b]+P[d])/3,y=(P[a+1]+P[b+1]+P[d+1])/3,z=(P[a+2]+P[b+2]+P[d+2])/3;for(let h=0;h<hubs.length;h++){const H=hubs[h];if(Math.abs(x-H.x)<H.w*.5+.012&&Math.hypot(y-H.r,z-H.z)<H.r*1.015){own[t]=h;break}}}
    for(let h=-1;h<hubs.length;h++){let m=0;for(const o of own)if(o==h)m++;if(!m)continue;const key=p.mat+'_'+h;let g=out.get(key);if(!g)out.set(key,g={mat:p.mat,wheel:h,uv:false,L:[],v:0,i:0});const map=new Int32Array(n).fill(-1),J=new Uint32Array(m*3),V=[];let q=0;for(let t=0;t<own.length;t++)if(own[t]==h)for(let u=0;u<3;u++){const a=I[t*3+u];if(map[a]<0){map[a]=V.length;V.push(a)}J[q++]=map[a]}g.L.push({p,V,J});g.v+=V.length;g.i+=J.length;if(p.uv)g.uv=true}
  }
  // 5. one mesh for each material, on the body and on each wheel
  const groups=[],buf=[];for(const g of out.values()){const pos=new Float32Array(g.v*3),nor=new Float32Array(g.v*3),uv=g.uv?new Float32Array(g.v*2):null,idx=g.v>65535?new Uint32Array(g.i):new Uint16Array(g.i),H=hubs[g.wheel];let a=0,b=0;for(const{p,V,J}of g.L){for(let i=0;i<J.length;i++)idx[b++]=J[i]+a;for(const v of V){pos[a*3]=p.pos[v*3]-(H?H.x:0);pos[a*3+1]=p.pos[v*3+1]-(H?H.r:0);pos[a*3+2]=p.pos[v*3+2]-(H?H.z:0);nor[a*3]=p.nor[v*3];nor[a*3+1]=p.nor[v*3+1];nor[a*3+2]=p.nor[v*3+2];if(uv&&p.uv){uv[a*2]=p.uv[v*2];uv[a*2+1]=p.uv[v*2+1]}a++}}groups.push({mat:g.mat,wheel:g.wheel,pos,nor,uv,idx});buf.push(pos.buffer,nor.buffer,idx.buffer);if(uv)buf.push(uv.buffer)}
  return{groups,hubs,buf,stat:{before:Math.round(total),after:Math.round(left),parts:groups.length,size:[(hi[0]-lo[0])*k,(hi[1]-lo[1])*k,len].map(v=>+v.toFixed(2))}}
}
