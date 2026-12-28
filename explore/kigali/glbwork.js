// Runs beside the game, so nothing freezes: puts a downloaded car at real size, on the ground, nose forward,
// thins out very heavy models, splits off the four wheels and joins parts that share a material.
import {MeshoptSimplifier as S} from './lib/meshopt_simplifier.js';
onmessage=async e=>{let{id,parts,cfg,jobs}=e.data;try{if(cfg.join)parts=weld(parts);await S.ready;const base=ready(parts,cfg),buf=[],out=jobs.map(j=>make(parts,base,j,buf));postMessage({id,hubs:base.hubs,out},buf)}catch(x){postMessage({id,error:String(x&&x.message||x)})}};
// some files cut one body into slices: put them back together, or thinning would tear the edges
function weld(parts){const by=new Map(),out=[];for(const p of parts){const k=p.mat+'_'+p.still+'_'+p.flip+'_'+!!p.uv;let g=by.get(k);if(!g){by.set(k,g=[]);out.push(g)}g.push(p)}
  return out.map(g=>{if(g.length==1)return g[0];const n=g.reduce((a,p)=>a+p.pos.length/3,0),m=g.reduce((a,p)=>a+p.idx.length,0),o={...g[0],pos:new Float32Array(n*3),nor:new Float32Array(n*3),uv:g[0].uv?new Float32Array(n*2):null,idx:new Uint32Array(m)};let v=0,i=0;for(const p of g){o.pos.set(p.pos,v*3);o.nor.set(p.nor,v*3);if(o.uv)o.uv.set(p.uv,v*2);for(let q=0;q<p.idx.length;q++)o.idx[i+q]=p.idx[q]+v;i+=p.idx.length;v+=p.pos.length/3}return o})}
function ready(parts,cfg){
  // 1. turn (yaw), then measure
  const c=Math.round(Math.cos(cfg.yaw||0)*1e6)/1e6,s=Math.round(Math.sin(cfg.yaw||0)*1e6)/1e6,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let total=0;
  for(const p of parts){const P=p.pos,N=p.nor;for(let i=0;i<P.length;i+=3){let x=P[i],z=P[i+2];P[i]=x*c+z*s;P[i+2]=z*c-x*s;x=N[i];z=N[i+2];N[i]=x*c+z*s;N[i+2]=z*c-x*s;for(let k=0;k<3;k++){const v=P[i+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}}total+=p.idx.length/3}
  // 2. real length in metres, lowest point on y = 0, pivot half way between the axles
  const L=hi[2]-lo[2];if(!(L>0))throw Error('the model is empty');const len=cfg.len||4.5,k=len/L,W=(cfg.wheels||[]).map(w=>w.map(v=>v*len)),mid=W.length?(W[0][1]+W[1][1])/2:0,ox=(lo[0]+hi[0])/2,oz=(lo[2]+hi[2])/2;
  const hubs=[];W.forEach((w,i)=>{for(const sd of[1,-1])hubs.push({x:w[0]*sd,z:w[1]-mid,r:w[2],w:w[3],front:i==0})});
  for(const p of parts){const P=p.pos,n=P.length/3,a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++){P[i*3]=(P[i*3]-ox)*k;P[i*3+1]=(P[i*3+1]-lo[1])*k;P[i*3+2]=(P[i*3+2]-oz)*k-mid;for(let q=0;q<3;q++){a[q]=Math.min(a[q],P[i*3+q]);b[q]=Math.max(b[q],P[i*3+q])}}p.d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(p.flip){const I=p.idx;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}}
  return{hubs,total,zones:cfg.zones||[],size:[(hi[0]-lo[0])*k,(hi[1]-lo[1])*k,len].map(v=>+v.toFixed(2))}}
// one version: job = {budget: triangles, flat: only paint and "the rest" as materials, min: leave out parts smaller than this many metres}
function make(parts,{hubs,total,zones,size},{budget,flat,min=0},buf){const keep=Math.min(1,budget/total),out=new Map(),nh=hubs.length;let left=0;
  for(const p of parts){if(p.d<min)continue;const P=p.pos,n=P.length/3;
    // 3. fewer triangles where a model has more than a screen can show
    let I=p.idx;
    if(keep<.95&&I.length>(flat?90:900)){const T=Math.max(flat?60:300,Math.floor(I.length*(flat?Math.max(keep,Math.min(1,keep*(p.d>1?2.2:.8))):keep)/3)*3,p.fine?Math.min(I.length,(flat?Math.min(2600,budget*.06):4500)*3|0):0);let q=S.simplifyWithAttributes(I,P,3,p.nor,3,[.35,.35,.35],null,T,flat?.05:.02,['Prune'])[0];if(q.length>T*1.7)q=S.simplify(q,P,3,T,flat?.12:.05,['Prune','Permissive'])[0];if(flat&&q.length>T*3)q=S.simplifySloppy(q,P,3,null,T,.2)[0];I=q}
    if(!I.length)continue;left+=I.length/3;
    // 4. wheel or body, triangle by triangle
    const own=new Int8Array(I.length/3).fill(-1);if(!p.still)for(let t=0;t<own.length;t++){const a=I[t*3]*3,b=I[t*3+1]*3,d=I[t*3+2]*3,x=(P[a]+P[b]+P[d])/3,y=(P[a+1]+P[b+1]+P[d+1])/3,z=(P[a+2]+P[b+2]+P[d+2])/3;for(let h=0;h<hubs.length;h++){const H=hubs[h];if(Math.abs(x-H.x)<H.w*.5+.012&&Math.hypot(y-H.r,z-H.z)<H.r*1.015){own[t]=h;break}}if(own[t]<0&&!p.paint)for(let q=0;q<zones.length;q++){const Z=zones[q];if(z>=Z[0]&&z<=Z[1]&&y>=Z[2]&&y<=Z[3]){own[t]=nh+q;break}}}
    for(let h=-1;h<nh+zones.length;h++){let m=0;for(const o of own)if(o==h)m++;if(!m)continue;const mt=flat?(p.paint?0:1):p.mat,key=mt+'_'+h;let g=out.get(key);if(!g)out.set(key,g={mat:mt,wheel:h,uv:false,L:[],v:0,i:0});const map=new Int32Array(n).fill(-1),J=new Uint32Array(m*3),V=[];let q=0;for(let t=0;t<own.length;t++)if(own[t]==h)for(let u=0;u<3;u++){const a=I[t*3+u];if(map[a]<0){map[a]=V.length;V.push(a)}J[q++]=map[a]}g.L.push({p,V,J});g.v+=V.length;g.i+=J.length;if(p.uv&&!flat)g.uv=true}
  }
  // 5. one mesh for each material, on the body and on each wheel
  const groups=[];for(const g of out.values()){const C=flat&&g.mat?new Float32Array(g.v*3):null;const pos=new Float32Array(g.v*3),nor=new Float32Array(g.v*3),uv=g.uv?new Float32Array(g.v*2):null,idx=g.v>65535?new Uint32Array(g.i):new Uint16Array(g.i),H=hubs[g.wheel];let a=0,b=0;for(const{p,V,J}of g.L){for(let i=0;i<J.length;i++)idx[b++]=J[i]+a;for(const v of V){pos[a*3]=p.pos[v*3]-(H?H.x:0);pos[a*3+1]=p.pos[v*3+1]-(H?H.r:0);pos[a*3+2]=p.pos[v*3+2]-(H?H.z:0);nor[a*3]=p.nor[v*3];nor[a*3+1]=p.nor[v*3+1];nor[a*3+2]=p.nor[v*3+2];if(C){C[a*3]=p.rgb[0];C[a*3+1]=p.rgb[1];C[a*3+2]=p.rgb[2]}if(uv&&p.uv){uv[a*2]=p.uv[v*2];uv[a*2+1]=p.uv[v*2+1]}a++}}groups.push({mat:g.mat,wheel:g.wheel,pos,nor,uv,idx,col:C});if(C)buf.push(C.buffer);buf.push(pos.buffer,nor.buffer,idx.buffer);if(uv)buf.push(uv.buffer)}
  return{groups,stat:{before:Math.round(total),after:Math.round(left),parts:groups.length,size}}
}
