'use strict';
// World: terrain, roads, buildings, trees, lamps, sky. Real footprints and corridors come from city.json.
const T=THREE,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sst=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const col=h=>new T.Color(h).convertSRGBToLinear();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(Math.random()*a.length)];
const MOBILE=matchMedia('(pointer:coarse)').matches;
let Q=MOBILE?1:2;try{const q=JSON.parse(localStorage.getItem('inzira')||'{}').q;if(q>=0&&q<=2)Q=q}catch(e){}   // 0 smooth, 1 balanced, 2 best
// the map is a rectangle for the hills; streets and houses fill all of it down to C.H and, further south, the part between C.SX (Rebero, Nyanza)
const inRect=(x,z,m=0)=>x>m-C.W&&x<C.E-m&&z>m-C.H&&z<C.S-m,inMap=(x,z,m=0)=>x>m-C.W&&x<C.E-m&&z>m-C.H&&(z<C.H-m||z<C.S-m&&x>C.SX[0]+m&&x<C.SX[1]-m);
function clampMap(x,z,m){x=clamp(x,m-C.W,C.E-m);z=clamp(z,m-C.H,C.S-m);if(z>C.H-m&&!(x>=C.SX[0]+m&&x<=C.SX[1]-m)){if(Math.max(C.SX[0]+m-x,x-C.SX[1]+m)<z-C.H+m)x=clamp(x,C.SX[0]+m,C.SX[1]-m);else z=C.H-m}return[x,z]}
const geo2=(lon,lat)=>[(lon-30.0835)*111130,-(lat+1.9555)*110600];
let C;                       // city data
const WORLD={chunks:[],night:{value:0},time:{value:0},cam:{value:new T.Vector3()},over:{value:0}};

// The ground: public height data every 20 m, refined to 5 m so that every road gets its own level bed with a soft bank beside it.
const FN=4;let FH=null,FX=0,FZ=0,FD=5;
function H(x,z){if(z>TZ0)return x>1700?airH(x,z):HT(x,z);              // height, matching the terrain triangles exactly
  const f=clamp((x+C.W+160)/FD,0,FX-1.001),g=clamp((z+C.H+160)/FD,0,FZ-1.001),i=f|0,j=g|0,u=f-i,v=g-j,k=j*FX+i,h=FH,b=h[k+FX],d=h[k+1];
  return u+v<1?h[k]+u*(d-h[k])+v*(b-h[k]):h[k+FX+1]+(1-u)*(b-h[k+FX+1])+(1-v)*(d-h[k+FX+1]);
}
function fineGround(){FD=C.D/FN;FX=(C.nx-1)*FN+1;FZ=(C.nz-1)*FN+1;FH=new Float32Array(FX*FZ);const h=C.h,w=C.nx;
  // start from the wide grid, rounded off so that slopes have no creases
  for(let j=0;j<FZ;j++){const J=Math.min(C.nz-2,j/FN|0),v=j/FN-J,V=v*v*(3-2*v),m=v*.5+V*.5;for(let i=0;i<FX;i++){const I=Math.min(w-2,i/FN|0),u=i/FN-I,U=u*.5+u*u*(3-2*u)*.5,k=J*w+I;FH[j*FX+i]=((h[k]*(1-U)+h[k+1]*U)*(1-m)+(h[k+w]*(1-U)+h[k+w+1]*U)*m)/10}}
  if(!C.pr)return;const W=new Float32Array(FX*FZ),Y=new Float32Array(FX*FZ),M=new Float32Array(FX*FZ),ox=C.W+160,oz=C.H+160;
  // every building stands on its own small terrace cut into the hillside
  const terrace=(cx,cz,r,dist,hs,fl)=>{let y=0;for(const q of hs)y+=H(q[0],q[1]);y/=hs.length;const R=2.2+fl,i0=Math.max(0,Math.ceil((cx-r-R+ox)/FD)),i1=Math.min(FX-1,Math.floor((cx+r+R+ox)/FD)),j0=Math.max(0,Math.ceil((cz-r-R+oz)/FD)),j1=Math.min(FZ-1,Math.floor((cz+r+R+oz)/FD));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=dist(i*FD-ox,j*FD-oz);if(d>=R)continue;const c=j*FX+i,w=1/Math.pow(Math.max(0,d-1.5)*.6+1,5);W[c]+=w;Y[c]+=w*y;const g=1-sst(2.2,R,d);if(g>M[c])M[c]=g}};
  for(const b of C.b){const[x,z,w,d,a]=b,co=Math.cos(a),si=Math.sin(a),p=(u,v)=>[x+u*co-v*si,z+u*si+v*co],u=w*.4,v=d*.4;terrace(x,z,Math.hypot(w,d)/2,(X,Z)=>{const dx=X-x,dz=Z-z,U=Math.abs(dx*co+dz*si)-w/2,V=Math.abs(-dx*si+dz*co)-d/2;return Math.hypot(Math.max(0,U),Math.max(0,V))},[[x,z],p(u,v),p(-u,v),p(u,-v),p(-u,-v)],clamp(Math.max(w,d)*.35,5,13))}
  if(C.lot){const k=[];for(const u of[-14,0,14])for(const v of[-11,0,12])k.push(LQ(u,v));terrace(LOT.x,LOT.z,24,(X,Z)=>{const[u,v]=lotUV(X,Z);return Math.hypot(Math.max(0,Math.abs(u)-19),Math.max(0,Math.abs(v)-15))},k,7);const t=terrace;t(LOT.x,LOT.z,24,(X,Z)=>{const[u,v]=lotUV(X,Z);return Math.hypot(Math.max(0,Math.abs(u)-19),Math.max(0,Math.abs(v)-15))},k,7)}
  for(const q of C.poly.concat((C.flat||[]).map(p=>[0,p]))){const p=q[1];let x=0,z=0;for(const k of p){x+=k[0]/p.length;z+=k[1]/p.length}const r=Math.max(...p.map(k=>Math.hypot(k[0]-x,k[1]-z)));terrace(x,z,r,(X,Z)=>{if(inPoly(p,X,Z))return 0;let m=1e9;for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],dx=B[0]-A[0],dz=B[1]-A[1],t=clamp(((X-A[0])*dx+(Z-A[1])*dz)/(dx*dx+dz*dz||1),0,1);m=Math.min(m,Math.hypot(X-A[0]-dx*t,Z-A[1]-dz*t))}return m},[[x,z],...p],clamp(r*.5,6,14))}
  for(let c=0;c<W.length;c++)if(M[c])FH[c]=lerp(FH[c],Y[c]/W[c],M[c]);W.fill(0);Y.fill(0);M.fill(0);
  EDGES.forEach((e,n)=>{const q=C.pr[n],m=q.length,y=new Float32Array(m);let a=0;for(let i=0;i<m;i++)y[i]=(a+=q[i])/20;const yAt=s=>{const f=clamp(s/(e.len||1),0,1)*(m-1),i=Math.min(m-2,f|0);return lerp(y[i],y[i+1],f-i)};
    const flat=(e.ped?6.5:e.ow?5.2:e.k==2?8.7+e.x:e.asp?6:4.2)+(e.k==2?5.2:4.2),fall=e.k==2?20:13,R=flat+fall;
    for(let k=1;k<e.p.length;k++){const A=e.p[k-1],B=e.p[k],dx=B[0]-A[0],dz=B[1]-A[1],L2=dx*dx+dz*dz||1,l=Math.sqrt(L2),s0=e.L[k-1];
      const i0=Math.max(0,Math.ceil((Math.min(A[0],B[0])-R+ox)/FD)),i1=Math.min(FX-1,Math.floor((Math.max(A[0],B[0])+R+ox)/FD)),j0=Math.max(0,Math.ceil((Math.min(A[1],B[1])-R+oz)/FD)),j1=Math.min(FZ-1,Math.floor((Math.max(A[1],B[1])+R+oz)/FD));
      for(let j=j0;j<=j1;j++){const z=j*FD-oz-A[1];for(let i=i0;i<=i1;i++){const x=i*FD-ox-A[0],t=clamp((x*dx+z*dz)/L2,0,1),d=Math.hypot(x-dx*t,z-dz*t);if(d>=R)continue;const c=j*FX+i,o=Math.max(0,d-flat+3),w0=l*0+1/Math.pow(o*.35+1,6)*(d<flat-3?6/(1+d*.25):1);W[c]+=w0;Y[c]+=w0*yAt(s0+t*l);const g=d<=flat?1:1-sst(flat,R,d);if(g>M[c])M[c]=g}}}});
  for(let c=0;c<W.length;c++)if(M[c])FH[c]=lerp(FH[c],Y[c]/W[c],M[c]);
  // ground that is level by design, at a height of its own (hotel courts, sunk pool gardens)
  for(const[y,p,fall]of C.lev||[]){const X=p.map(q=>q[0]),Z=p.map(q=>q[1]),i0=Math.max(0,Math.floor((Math.min(...X)-fall+ox)/FD)),i1=Math.min(FX-1,Math.ceil((Math.max(...X)+fall+ox)/FD)),j0=Math.max(0,Math.floor((Math.min(...Z)-fall+oz)/FD)),j1=Math.min(FZ-1,Math.ceil((Math.max(...Z)+fall+oz)/FD));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*FD-ox,z=j*FD-oz;let m=0;if(!inPoly(p,x,z)){m=1e9;for(let k=0;k<p.length;k++){const A=p[k],B=p[(k+1)%p.length],dx=B[0]-A[0],dz=B[1]-A[1],t=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz||1),0,1);m=Math.min(m,Math.hypot(x-A[0]-dx*t,z-A[1]-dz*t))}}if(m<fall){const c=j*FX+i;FH[c]=lerp(y,FH[c],sst(0,fall,m))}}}
  C.pr=null}
function bake(parts){         // merge coloured pieces into one geometry
  const p=[],n=[],c=[];
  for(let [g,color,m] of parts){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const a=g.attributes.position.array,b=g.attributes.normal.array,k=col(color);
    for(let i=0;i<a.length;i+=3){p.push(a[i],a[i+1],a[i+2]);n.push(b[i],b[i+1],b[i+2]);c.push(k.r,k.g,k.b)}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));return o;
}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);

// ---------- roads
let EDGES,ADJ;
function prepRoads(){
  ADJ=C.nodes.map(()=>[]);
  EDGES=C.edges.map((e,i)=>{const p=e[3],L=[0];for(let k=1;k<p.length;k++)L.push(L[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));
    ADJ[e[0]].push(i);ADJ[e[1]].push(i);return{a:e[0],b:e[1],k:e[2],p,L,len:L[L.length-1],x:e[5]||0,ow:e[6]==1,ped:e[6]==2,asp:e[6]==3||e[6]==1||e[6]>5,s:e[2]==2?'A':'CAAARARC'[e[6]||0],pv:e[7]||0}});
}
function at(e,s){             // point and direction at distance s along an edge
  const {p,L}=e;s=clamp(s,0,e.len);let i=1;while(i<L.length-1&&L[i]<s)i++;
  const d=L[i]-L[i-1]||1,t=(s-L[i-1])/d,a=p[i-1],b=p[i];return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/d,(b[1]-a[1])/d];
}
let rgrid,RG=4,rgw,rgh;
// stone squares and paved walks laid over the ground: how high their surface is, so that wheels and feet stand on it
const PAVE=new Map(),pvk=(i,j)=>(i+500)*4096+j+500;function pave(poly,y,hard){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of poly){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}const o={poly,y,hard};for(let i=Math.floor(a/30);i<=Math.floor(c/30);i++)for(let j=Math.floor(b/30);j<=Math.floor(d/30);j++){const k=pvk(i,j);PAVE.has(k)?PAVE.get(k).push(o):PAVE.set(k,[o])}}
function paved(x,z){const l=PAVE.get(pvk(Math.floor(x/30),Math.floor(z/30)));let y=0;if(l)for(const o of l)if(o.y>y&&inPoly(o.poly,x,z))y=o.y;return y}
// the rule for everything that grows: never on a road, a pavement, a paved square or a path (r metres clear all round)
function hardAt(x,z,r=0){for(const[a,b]of r?[[0,0],[r,0],[-r,0],[0,r],[0,-r]]:[[0,0]]){const t=roadAt(x+a,z+b);if(t&&t!=5)return true;const l=PAVE.get(pvk(Math.floor((x+a)/30),Math.floor((z+b)/30)));if(l)for(const o of l)if(o.hard&&inPoly(o.poly,x+a,z+b))return true}return false}
function roadAt(x,z){if(z>TZ0)return roadT(x,z);const i=(x+C.W)/RG|0,j=(z+C.H)/RG|0;return i<0||j<0||i>=rgw||j>=rgh?0:rgrid[j*rgw+i]}
// one tile of close-cut grass seen from above: thousands of short blades, light on dark
const GRASS={value:null};function grassTile(){if(GRASS.value)return;if(PIC.d_grass){GRASS.value=picTex('d_grass');return}const S=Q?512:256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='rgb(84,84,84)';g.fillRect(0,0,S,S);g.lineCap='round';const n=[2600,9000,15000][Q];for(let i=0;i<n;i++){const x=Math.random()*S,y=Math.random()*S,a=Math.random()*6.283,l=S*(.012+Math.random()*.022),v=70+(i/n)*95+Math.random()*60|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=S/512*(1+Math.random()*1.3);for(const ox of[0,x>S-30?-S:x<30?S:0])for(const oy of[0,y>S-30?-S:y<30?S:0]){if((ox||oy)||true){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}if(!ox&&!oy)continue}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Q?8:2;GRASS.value=t}
const speckle=(m,amt,scale)=>{grassTile();m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uGr:GRASS,uSun:{value:sunDir},uCam:WORLD.cam,uHP:HEAD.p,uHD:HEAD.d,uHI:HEAD.i});        // cheap surface grain in world space
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform sampler2D uGr;uniform vec3 uSun, uCam,uHP,uHD;uniform float uHI;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
float gd=length(vViewPosition0(vW)),gn=vn(vW.xz*${scale})*.5+vn(vW.xz*${scale}*3.7)*.3+vn(vW.xz*.05)*.5-.65;gn+=(vn(vW.xz*4.3)-.5)*1.1*(1.-smoothstep(12.,55.,gd))+(vn(vW.xz*15.)-.5)*1.3*(1.-smoothstep(4.,18.,gd));float mx_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),pv_=1.-smoothstep(.2,.36,(mx_-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(mx_,.001));diffuseColor.rgb*=1.+gn*mix(float(${amt})*.72,.28,pv_);if(gd<150.&&pv_<.98){vec3 G1=texture2D(uGr,vW.xz*.40).rgb,G2=texture2D(uGr,vW.zx*.093+.3).rgb;float gk=(mix(.5,G1.b,1.25)*.62+mix(.5,G2.b,1.5)*.40)*2.0+dot(G1.rg-.5,normalize(uSun.xz+1e-4))*.55*step(0.,uSun.y);diffuseColor.rgb*=mix(1.,mix(1.,gk,1.-smoothstep(30.,150.,gd)),1.-pv_);}if(gd<70.&&pv_>.02){vec2 t_=abs(fract(vW.xz*1.25)-.5);float j_=smoothstep(.455,.49,max(t_.x,t_.y));diffuseColor.rgb*=1.-j_*.34*pv_*(1.-smoothstep(14.,70.,gd));diffuseColor.rgb*=1.+(h2(floor(vW.xz*1.25))-.5)*.14*pv_*(1.-smoothstep(20.,70.,gd));}`).replace('void main() {','vec3 vViewPosition0(vec3 p){return p-uCam;}\nvoid main() {').replace('#include <dithering_fragment>','#include <dithering_fragment>\nvec3 vWp=vW;'+HEADGLSS)}};

// ---------- terrain
let MAPCV;
function buildTerrain(scene){
  const cv=document.createElement('canvas'),k=Q<2?.24:.38;cv.width=(C.W+C.E)*k;cv.height=(C.H+C.S)*k;const g=cv.getContext('2d');
  g.imageSmoothingEnabled=true;g.drawImage(landCanvas(),0,0,cv.width,cv.height);g.setTransform(k,0,0,k,C.W*k,C.H*k);
  for(let i=0;i<2600;i++){g.fillStyle=pick(['#6f8544','#55713a','#7d8a4c','#4a6a36','#8a7a4e']);g.globalAlpha=.1;g.beginPath();g.ellipse(rnd()*(C.W+C.E)-C.W,rnd()*(C.H+C.S)-C.H,30+rnd()*120,20+rnd()*70,rnd()*3,0,7);g.fill()}
  g.globalAlpha=.16;g.fillStyle='#8a6f57';for(const b of C.b){if(landAt(b[0],b[1])==10)continue;g.beginPath();g.arc(b[0],b[1],Math.max(b[2],b[3])*.6+5,0,7);g.fill()}
  g.globalAlpha=.5;g.strokeStyle='#a5623a';g.lineCap='round';for(const e of EDGES){const md=e.p[e.p.length>>1];g.strokeStyle=landAt(md[0],md[1])==10?'#8f8f7c':'#5f7541';g.lineWidth=e.k==2?20:11;g.beginPath();e.p.forEach(q=>g.lineTo(q[0],q[1]));g.stroke()}
  g.globalAlpha=1;
  const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;
  const lowF=(i,j)=>{let m=1e9;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const I=clamp(i*FN+a,0,FX-1),J=clamp(j*FN+b,0,FZ-1);m=Math.min(m,FH[J*FX+I])}return m};
  const n=C.nx*C.nz,p=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[];
  for(let j=0;j<C.nz;j++)for(let i=0;i<C.nx;i++){const q=j*C.nx+i,x=i*C.D-C.W-160,z=j*C.D-C.H-160;p.set([x,lowF(i,j),z],q*3);uv.set([(x+C.W)/(C.W+C.E),1-(z+C.H)/(C.H+C.S)],q*2);
    if(i<C.nx-1&&j<C.nz-1)ix.push(q,q+C.nx,q+1,q+C.nx,q+C.nx+1,q+1)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();
  const gm=new T.MeshLambertMaterial({map:tx,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});speckle(gm,.55,.55);{const o=gm.onBeforeCompile,dt=picTex('dry'),l1=picTex('lawn'),l2=picTex('lawn2');gm.onBeforeCompile=s=>{o(s);s.uniforms.uDry={value:dt};s.uniforms.uL1={value:l1};s.uniforms.uL2={value:l2};s.fragmentShader=s.fragmentShader.replace('varying vec3 vW;','varying vec3 vW;uniform sampler2D uDry,uL1,uL2;').replace('float gd=length(','vec3 c0=diffuseColor.rgb;float gd=length(').replace('#include <alphamap_fragment>',`{vec3 A=texture2D(uDry,vW.xz*.21).rgb,B=texture2D(uDry,vec2(vW.x*.6-vW.z*.8,vW.x*.8+vW.z*.6)*.067+.37).rgb;vec3 D=mix(A*A,B*B,.42+.3*sin(vW.x*.031+2.*sin(vW.z*.023)));D=mix(vec3(.30,.19,.095),D,1.-smoothstep(120.,420.,gd));float br=smoothstep(.93,1.12,c0.r/max(c0.g,.001))*(1.-pv_),ln=dot(c0,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(dot(D,vec3(.3,.6,.1))),D,1.15)*vec3(.43,.54,.50)*clamp(mix(1.,ln/.205,.3),.75,1.2)*(1.+gn*.3),br*mix(.25,.85,smoothstep(.35,.75,.5+.5*sin(vW.x*.013+2.*sin(vW.z*.017)))));
// Kuri's lawn: two pictures laid at different sizes and turns, so no square repeats
if(gd<460.&&pv_<.95){vec3 a1=texture2D(uL1,vW.xz*.235).rgb,a2=texture2D(uL2,vec2(vW.x*.8+vW.z*.6,vW.z*.8-vW.x*.6)*.149+.41).rgb;float m1=smoothstep(.34,.66,vn(vW.xz*.11)*.7+vn(vW.xz*.37)*.3);vec3 lw=mix(a1,a2,m1);lw*=lw;vec3 f1=texture2D(uL1,vec2(vW.z,-vW.x)*.031+.2).rgb;lw*=mix(1.,dot(f1,vec3(.9,.95,.5)),smoothstep(14.,60.,gd)*.9);float lk=(1.-br)*(1.-pv_)*(1.-smoothstep(170.,460.,gd));float l0=dot(diffuseColor.rgb,vec3(.3,.6,.1)),l1_=.185;vec3 tn=lw*vec3(.86,1.16,.80)*clamp(l0/l1_,.72,1.35);diffuseColor.rgb=mix(diffuseColor.rgb,tn,lk*.86);}}\n#include <alphamap_fragment>`)};gm.customProgramCacheKey=()=>'dry3'}
  // the ground in tiles: fine near you, coarser and a touch lower far away, with skirts so no gaps show
  const S=16,lod=(i0,j0,i1,j1,st,drop)=>{const I=[],J=[];for(let i=i0;i<i1;i+=st)I.push(i);I.push(i1);for(let j=j0;j<j1;j+=st)J.push(j);J.push(j1);const nI=I.length,nJ=J.length,P=[],U=[],N=[],X=[],add=(i,j,d)=>{const q=j*C.nx+i;P.push(p[q*3],p[q*3+1]-d,p[q*3+2]);U.push(uv[q*2],uv[q*2+1]);N.push(G.attributes.normal.array[q*3],G.attributes.normal.array[q*3+1],G.attributes.normal.array[q*3+2])};
      for(const j of J)for(const i of I)add(i,j,drop);for(let j=0;j<nJ-1;j++)for(let i=0;i<nI-1;i++){const q=j*nI+i;X.push(q,q+nI,q+1,q+nI,q+nI+1,q+1)}
      const rim=[];for(let i=0;i<nI-1;i++)rim.push(i);for(let j=0;j<nJ-1;j++)rim.push(j*nI+nI-1);for(let i=nI-1;i>0;i--)rim.push((nJ-1)*nI+i);for(let j=nJ-1;j>0;j--)rim.push(j*nI);const b0=P.length/3;for(const q of rim){P.push(P[q*3],P[q*3+1]-14,P[q*3+2]);U.push(U[q*2],U[q*2+1]);N.push(N[q*3],N[q*3+1],N[q*3+2])}for(let k=0;k<rim.length;k++){const n=(k+1)%rim.length;X.push(rim[k],rim[n],b0+k,rim[n],b0+n,b0+k,rim[k],b0+k,rim[n],rim[n],b0+k,b0+n)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(X);const m=new T.Mesh(g,gm);m.receiveShadow=true;m.frustumCulled=true;return m};
  // the ground you stand on: 5 m squares, made when you come near and let go when you leave
  WORLD.fine=[];WORLD.mkFine=t=>{const a=t.i0*FN,b=t.i1*FN,c=t.j0*FN,d=t.j1*FN,nI=b-a+1,nJ=d-c+1,N=nI*nJ,rim=2*(nI+nJ)-4,P=new Float32Array((N+rim)*3),U=new Float32Array((N+rim)*2),V=new Float32Array((N+rim)*3),X=new Uint16Array((nI-1)*(nJ-1)*6+rim*6),f=(i,j)=>FH[clamp(j,0,FZ-1)*FX+clamp(i,0,FX-1)];let q=0,x=0;
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++,q++){const X0=i*FD-C.W-160,Z0=j*FD-C.H-160,gx=(f(i-1,j)-f(i+1,j))/(2*FD),gz=(f(i,j-1)-f(i,j+1))/(2*FD),l=Math.hypot(gx,1,gz);P[q*3]=X0;{let u=1;for(const[a,b]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const t=roadAt(X0+a,Z0+b);if(!t||t==5||t==4){u=0;break}}P[q*3+1]=f(i,j)-(u?.28:0)}P[q*3+2]=Z0;U[q*2]=(X0+C.W)/(C.W+C.E);U[q*2+1]=1-(Z0+C.H)/(C.H+C.S);V[q*3]=gx/l;V[q*3+1]=1/l;V[q*3+2]=gz/l}
    for(let j=0;j<nJ-1;j++)for(let i=0;i<nI-1;i++){const k=j*nI+i;X[x++]=k;X[x++]=k+nI;X[x++]=k+1;X[x++]=k+nI;X[x++]=k+nI+1;X[x++]=k+1}
    const r=[];for(let i=0;i<nI-1;i++)r.push(i);for(let j=0;j<nJ-1;j++)r.push(j*nI+nI-1);for(let i=nI-1;i>0;i--)r.push((nJ-1)*nI+i);for(let j=nJ-1;j>0;j--)r.push(j*nI);r.forEach((k,m)=>{const o=N+m,n=(m+1)%rim;for(let e=0;e<3;e++){P[o*3+e]=P[k*3+e]-(e==1?14:0);V[o*3+e]=V[k*3+e]}U[o*2]=U[k*2];U[o*2+1]=U[k*2+1];X[x++]=k;X[x++]=r[n];X[x++]=o;X[x++]=r[n];X[x++]=N+n;X[x++]=o});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('normal',new T.BufferAttribute(V,3));g.setIndex(new T.BufferAttribute(X,1));const m=new T.Mesh(g,gm);m.receiveShadow=true;m.visible=false;scene.add(m);t.l[0]=m;WORLD.fine.push(t);
    if(WORLD.fine.length>26){let w=null,far=0;for(const o of WORLD.fine)if(o.k&&(o.d||0)>far){far=o.d;w=o}if(w){scene.remove(w.l[0]);w.l[0].geometry.dispose();w.l[0]=null;WORLD.fine.splice(WORLD.fine.indexOf(w),1)}}};
  WORLD.tiles=[];for(let j0=0;j0<C.nz-1;j0+=S)for(let i0=0;i0<C.nx-1;i0+=S){const i1=Math.min(C.nx-1,i0+S),j1=Math.min(C.nz-1,j0+S),l=[null,lod(i0,j0,i1,j1,1,.25),lod(i0,j0,i1,j1,4,1.6)];l.forEach((m,k)=>{if(m){m.visible=false;scene.add(m)}});WORLD.tiles.push({l,i0,j0,i1,j1,b:(j0/S>>2)*100+(i0/S>>2),x:((i0+i1)/2)*C.D-C.W-160,z:((j0+j1)/2)*C.D-C.H-160})}
  WORLD.blocks={};for(let j0=0;j0<C.nz-1;j0+=S*4)for(let i0=0;i0<C.nx-1;i0+=S*4){const m=lod(i0,j0,Math.min(C.nx-1,i0+S*4),Math.min(C.nz-1,j0+S*4),4,1.6);scene.add(m);WORLD.blocks[(j0/S>>2)*100+(i0/S>>2)]={m,near:0}}
  // far hills around the playable map
  const o=new T.PlaneGeometry(26000,27000,130,135);o.rotateX(-Math.PI/2);o.translate(1500,0,4800);const a=o.attributes.position;
  for(let i=0;i<a.count;i++)a.setY(i,farH(a.getX(i),a.getZ(i)));
  o.computeVertexNormals();const f=new T.Mesh(o,new T.MeshLambertMaterial({color:col('#54704a')}));speckle(f.material,.8,.02);scene.add(f);
}

// ---------- buildings
const CELL=40,HASH=new Map(),hk=(i,j)=>i*4096+j;
function hashAdd(o,x0,z0,x1,z1){for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=hk(i+500,j+500);HASH.has(k)?HASH.get(k).push(o):HASH.set(k,[o])}}
const near=(x,z)=>HASH.get(hk(Math.floor(x/CELL)+500,Math.floor(z/CELL)+500))||[];
function inPoly(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
function solidTop(x,z){let t=-1e9;for(const o of near(x,z)){if(o.cr||o.top<=t||o.roof&&WORLD.inside||o.lo!==undefined&&(WORLD.cy!==undefined&&(o.lo>WORLD.cy||o.cam&&WORLD.indoor)))continue;if(o.poly){if(inPoly(o.poly,x,z))t=o.top}else{const dx=x-o.x,dz=z-o.z,u=dx*o.c+dz*o.s,v=-dx*o.s+dz*o.c;if(Math.abs(u)<o.w&&Math.abs(v)<o.d)t=o.top}}return t}
let DOME={};
function pushOut(x,z,r){      // circle against every nearby wall: returns [x,z,hit]
  let hit=0;const seen=new Set();for(const [a,b] of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])for(const o of near(x+a,z+b)){if(o.cr||o.roof||seen.has(o))continue;seen.add(o);if(!wallAt(o,x,z))continue;
    if(o.poly){const p=o.poly,ins=inPoly(p,x,z);let bd=1e9,bx,bz;for(let i=0,j=p.length-1;i<p.length;j=i++){const ex=p[i][0]-p[j][0],ez=p[i][1]-p[j][1],t=clamp(((x-p[j][0])*ex+(z-p[j][1])*ez)/(ex*ex+ez*ez||1),0,1),qx=p[j][0]+ex*t,qz=p[j][1]+ez*t,d=Math.hypot(x-qx,z-qz);if(d<bd){bd=d;bx=qx;bz=qz}}
      if(ins||bd<r){const s=ins?-1:1,d=bd||.001;x=bx+(x-bx)/d*r*s;z=bz+(z-bz)/d*r*s;hit=1}}
    else{const dx=x-o.x,dz=z-o.z;let u=dx*o.c+dz*o.s,v=-dx*o.s+dz*o.c;const cu=clamp(u,-o.w,o.w),cv=clamp(v,-o.d,o.d);let pu=u-cu,pv=v-cv,d=Math.hypot(pu,pv);
      if(d>=r)continue;hit=1;if(d<1e-6){o.w-Math.abs(u)<o.d-Math.abs(v)?u=(u<0?-1:1)*(o.w+r):v=(v<0?-1:1)*(o.d+r)}else{u=cu+pu/d*r;v=cv+pv/d*r}
      x=o.x+u*o.c-v*o.s;z=o.z+u*o.s+v*o.c}}
  return[x,z,hit];
}
function wallMaterial(){
  const m=new T.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{s.uniforms.uN=WORLD.night;s.uniforms.uSg=WORLD.signs=WORLD.signs||{value:signAtlas()};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#ifndef USE_INSTANCING
attribute vec4 aw;
#endif
varying vec4 vA;varying float vSide;varying float vBot;varying float vSh;
#ifdef USE_INSTANCING
attribute float sh;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
bool fx=abs(normal.x)>.5;vA=vec4((fx?position.z*sc.z:position.x*sc.x),sc.y*(1.-position.y),floor(fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071)*97.)+(fx?7.:0.)+sign(normal.x+normal.z)*3.,fx?sc.z:sc.x);vSide=step(abs(normal.y),.5);vBot=sc.y*position.y;vSh=sh*((fx?-normal.x:normal.z)>0.?1.:-1.);
#else
vA=aw;vSide=1.;vBot=9.;vSh=0.;
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uN;uniform sampler2D uSg;varying vec4 vA;varying float vSide;varying float vBot;varying float vSh;float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}
float win,lit;vec3 shopE;`).replace('#include <color_fragment>',`#include <color_fragment>
float n=max(1.,floor(vA.w/3.1)),u=(vA.x/vA.w+.5)*n,fl=floor(vA.y/3.2),fy=fract(vA.y/3.2);
float tall=step(diffuseColor.r*1.35,diffuseColor.b);
vec2 half_=mix(vec2(.27,.24),vec2(.44,.36),tall);vec2 q=abs(vec2(fract(u)-.5,fy-.44));
win=step(q.x,half_.x)*step(q.y,half_.y)*vSide;float r=hs(vec3(floor(u),fl,floor(vA.z*4.+.5)));
float door=step(vBot,2.75)*step(.62,vBot)*step(hs(vec3(floor(u),7.,floor(vA.z*4.+.5))),.27)*step(q.x,.2)*vSide*(1.-tall);win*=1.-door;float frame=win*step(half_.x-.035,q.x)+win*step(q.x,.012);
float near_=1.-smoothstep(90.,170.,1./gl_FragCoord.w);float ax_=step(q.x,half_.x+.055)*step(q.y,half_.y+.04)*vSide*(1.-tall)*(1.-door);float trim=clamp(ax_-step(q.x,half_.x)*step(q.y,half_.y),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.93,.88)*mix(1.,.8,step(diffuseColor.g,.35)),trim*.8*near_);
float sl=step(q.x,half_.x+.085)*vSide*(1.-tall)*(1.-door),sy=fy-(.44+half_.y+.04);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.83,.77),sl*step(0.,sy)*step(sy,.03)*near_);diffuseColor.rgb*=1.-sl*step(.03,sy)*(1.-smoothstep(.03,.085,sy))*.34*near_;
float bnd=step(.965,fy)*vSide*(1.-tall);diffuseColor.rgb*=1.-bnd*.16;diffuseColor.rgb*=1.-(1.-smoothstep(0.,.55,vA.y))*.3*vSide*(1.-tall);
lit=win*step(r,mix(.38,.5,tall))*uN;
diffuseColor.rgb*=.88+.12*step(.06,fy);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.06,.085)+r*.03,win*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55),frame*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.07,.035)*(.7+.6*step(.03,abs(q.x-.1))),door);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.13,.06),(1.-smoothstep(.5,1.7,vBot))*vSide*.62);
diffuseColor.rgb*=1.-.34*vSide*(1.-smoothstep(0.,.75,vA.y));
float shp=abs(vSh)*vSide*step(vBot,4.25);shopE=vec3(0.);if(shp>.5){float nb=max(1.,floor(vA.w/4.6)),bu=(vA.x/vA.w+.5)*nb,bi=floor(bu),bf=fract(bu),sy=vBot-.7,sr=hs(vec3(bi,3.,floor(vA.z*4.+.5)));lit=0.;win=0.;
if(sy>2.6){vec2 su=vec2(vSh>0.?bf:1.-bf,(sy-2.6)/.85);vec3 sc3=texture2D(uSg,vec2(su.x,(floor(sr*12.)+clamp(su.y,.02,.98))/12.)).rgb;sc3*=sc3;diffuseColor.rgb=sc3;shopE=sc3*uN*.85;}
else{float jm=step(.04,bf)*step(bf,.96);vec3 c0;if(sr<.42){c0=mix(vec3(.05,.13,.22),vec3(.07,.2,.13),step(.2,sr))*(.72+.28*step(.35,fract(sy*7.)));}else{float gx=floor(bf*9.),gy=floor(sy*2.4);vec3 gd=vec3(hs(vec3(gx,gy,1.)),hs(vec3(gx,gy,2.)),hs(vec3(gx,gy,5.)));c0=mix(vec3(.02,.022,.025),mix(vec3(gd.x),gd,.45)*gd.y*vec3(.42,.33,.24),step(sy,1.25)*step(.18,fract(sy*2.4))*step(.12,fract(bf*9.))*.9);shopE=(c0*.9+vec3(.5,.33,.15)*.55*smoothstep(0.,2.4,sy))*uN;}
c0*=.55+.45*smoothstep(2.55,1.7,sy);diffuseColor.rgb=mix(vec3(.42,.38,.33),c0,jm);shopE*=jm;}}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=lit*(1.-frame)*mix(vec3(1.,.55,.2),vec3(.95,.85,.6),fract(r*31.))*(.45+fract(r*17.)*.6)+shopE+diffuseColor.rgb*vec3(1.,.64,.32)*uN*.55*smoothstep(9.,1.,vBot)*step(.5,abs(vSh))*vSide;`)};
  return m;
}
function signAtlas(){const N=[['DUKA RYA MAMA','#b3202c','#fff'],['SALON DE COIFFURE','#5b2a86','#ffd23f'],['ALIMENTATION','#0c6b45','#fff'],['PHARMACIE','#f3f3ee','#0b7a3b'],['BAR · RESTO','#f2b51d','#3a1405'],['QUINCAILLERIE','#174a86','#fff'],['CAFÉ','#4a2a17','#f3e2c4'],['BOUTIQUE','#e8e2d4','#a3123c'],['IMBUTO & IMBOGA','#3e7d2a','#fff7c9'],['TAILLEUR','#1c1f24','#ff8f3a'],['PAPETERIE','#d9561c','#fff'],['ELECTRONICS','#0f7f8c','#fff']],c=document.createElement('canvas');c.width=512;c.height=1152;const g=c.getContext('2d');N.forEach(([t,b,f],i)=>{const y=1152-(i+1)*96;g.fillStyle=b;g.fillRect(0,y,512,96);g.fillStyle=f;let s=64;do g.font=`700 ${s-=2}px Inter,Arial,sans-serif`;while(g.measureText(t).width>440);g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,y+50);g.globalAlpha=.4;g.fillRect(12,y+8,488,3);g.fillRect(12,y+85,488,3);g.globalAlpha=1});const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t}
const concMat=c=>{const m=new T.MeshLambertMaterial({color:col(c),side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uCo={value:WORLD.conc=WORLD.conc||picTex('conc')};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform sampler2D uCo;').replace('#include <color_fragment>','#include <color_fragment>\nvec3 cc=texture2D(uCo,vQ.xz*.105).rgb;diffuseColor.rgb*=cc*cc*1.3;')};m.customProgramCacheKey=()=>'conc1';return m};
const CONC=new Map(),concOf=r=>{const c=r.color,hi=Math.max(c.r,c.g,c.b),lo=Math.min(c.r,c.g,c.b);if(r.map||!r.isMeshLambertMaterial||(hi-lo)/hi>.55)return r;if(!CONC.has(r)){const m=concMat('#fff');m.color.copy(c);CONC.set(r,m)}return CONC.get(r)};
function roofMaterial(){const m=new T.MeshLambertMaterial({color:0xffffff}),rt=picTex('roof'),tt=picTex('tiles');m.onBeforeCompile=s=>{s.uniforms.uCo={value:WORLD.conc=WORLD.conc||picTex('conc')};s.uniforms.uR={value:rt};s.uniforms.uTi={value:tt};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rP;varying vec2 rH;varying float rS,rX,rK,rT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 rs=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));rP=position*rs;rH=rs.xz*.5;rT=step(.985,normal.y)*step(6.5,min(rs.x,rs.z));rS=step(.02,abs(normal.y))*step(abs(normal.y),.985);rX=step(abs(normal.x),abs(normal.z));rK=0.;\n#ifdef USE_INSTANCING_COLOR\nrK=step(instanceColor.b*1.9,instanceColor.r)*step(.48,fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453));\n#endif');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 rP;varying vec2 rH;varying float rS,rX,rK,rT;uniform sampler2D uR,uTi,uCo;').replace('#include <color_fragment>','#include <color_fragment>\nif(rT>.5){vec3 cc=texture2D(uCo,rP.xz*.105).rgb;cc*=cc;diffuseColor.rgb*=cc*1.3;vec2 e2=rH-abs(rP.xz);float ed=min(e2.x,e2.y);diffuseColor.rgb*=mix(1.,mix(.52,1.,smoothstep(.34,1.3,ed)),step(.34,ed))*mix(1.16,1.,step(.34,ed));}\nvec2 ru=rX>.5?vec2(rP.x,rP.y*2.1):vec2(rP.z,rP.y*2.1);float rg=texture2D(uR,ru*.36).r;diffuseColor.rgb*=mix(1.,rg*rg*2.85,rS);if(rK>.5&&rS>.5){vec3 tl=texture2D(uTi,ru*.42).rgb;tl*=tl;diffuseColor.rgb=tl*(.75+.5*dot(diffuseColor.rgb,vec3(.33))/max(rg*rg*2.85,.2));}')};m.extensions={derivatives:true};return m}
const AMARANGI=['#e9b01f','#d9702a','#1f9c97','#2f79b5','#c8442f','#e6c95a','#58a45a','#e88f86','#f0ead8'],WALLS=['#e9dcc3','#d9b98f','#c98f63','#f0e8da','#b9694a','#cfd3cc','#e3c777','#9db7b0','#d8a48c','#f2efe8'],ROOFS=['#a4472c','#8c3b28','#b65a37','#6d6a66','#7f4a38','#92918c','#54708a'],GLASS=['#6f93ad','#7fa0b0','#5f86a8'];
// rubble-stone bases, drawn in world space so the stones keep their size on every house
const duskTex=()=>{const t=new T.Texture(PIC.dusk);t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
function stoneMat(){const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{s.uniforms.uSt={value:TEX.stone};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSt,vSn;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vSt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vSn=normalize(mat3(instanceMatrix)*normal);
#else
vSt=(modelMatrix*vec4(position,1.)).xyz;vSn=normal;
#endif`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSt,vSn;uniform sampler2D uSt;').replace('#include <color_fragment>','#include <color_fragment>\nvec2 su=abs(vSn.y)>.7?vSt.xz:vec2(vSt.x*vSn.z-vSt.z*vSn.x,vSt.y);diffuseColor.rgb*=mapTexelToLinear_(texture2D(uSt,su*.48)).rgb;').replace('void main() {','vec4 mapTexelToLinear_(vec4 c){return vec4(pow(c.rgb,vec3(2.2)),c.a);}\nvoid main() {')};return m}
const hsh=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
function buildBuildings(scene){
  const N=[520,520,680][Q],cx=Math.ceil((C.W+C.E)/N),cz=Math.ceil((C.H+C.S)/N),B=[...Array(cx*cz)].map(()=>[]);
  
  for(const b of C.b)B[clamp((b[1]+C.H)/N|0,0,cz-1)*cx+clamp((b[0]+C.W)/N|0,0,cx-1)].push(b);
  const wall=box(1,1,1);wall.translate(0,.5,0);
  const hip=new T.BufferGeometry(),v=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[-.24,1,0],[.24,1,0]],f=[[3,2,5],[3,5,4],[1,0,4],[1,4,5],[2,1,5],[0,3,4],[0,1,2],[0,2,3]],hp=[];f.forEach(t=>t.forEach(i=>hp.push(...v[i])));hip.setAttribute('position',new T.Float32BufferAttribute(hp,3));hip.computeVertexNormals();
  const PF=ren.capabilities.isWebGL2,stoneM=stoneMat(),wm=PF?facadeMat():wallMaterial(),rm=roofMaterial(),lights=[],m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),P=new T.Vector3(),S=new T.Vector3();
  B.forEach((list,bi)=>{if(!list.length)return;
    const low=list.filter(b=>b[5]<=2&&b[2]*b[3]<420).length,sh=new Float32Array(list.length),fc=new Float32Array(list.length*4),wg=wall.clone(),W=new T.InstancedMesh(wg,wm,list.length),R=new T.InstancedMesh(hip,rm,Math.max(1,low)),F=new T.InstancedMesh(wall,rm,Math.max(1,(list.length-low)*2)),PB=new T.InstancedMesh(wall,stoneM,list.length);let r=0,fl=0,pb=0;
    list.forEach((b,i)=>{const[x,z,w,d,a,h]=b,c=Math.cos(a),s=Math.sin(a);let lo=1e9,hi=-1e9;for(const[u,t]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const y=H(x+(u*w*c-t*d*s)/2,z+(u*w*s+t*d*c)/2);lo=Math.min(lo,y);hi=Math.max(hi,y)}
      const top=hi+h*3.2+(h==1?-.2:.1),base=hi+.12-Math.floor((hi-lo+.5)/3.2)*3.2;m.compose(P.set(x,lo-.7,z),q.setFromAxisAngle(Y,-a),S.set(w+.5,Math.max(.8,base+.1-lo+.7),d+.5));PB.setMatrixAt(pb++,m);if(PF){let bf=w>=d?2:0,bd=1e9,main=0;const gp=[[1,0],[-1,0],[0,1],[0,-1]].map(([u,t])=>{const e=base-H(x+u*(w/2+1)*c-t*(d/2+1)*s,z+u*(w/2+1)*s+t*(d/2+1)*c),k=Math.max(0,Math.floor((1.1-e)/3.2));return Math.max(0,Math.abs(e+k*3.2)-.75)});[[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,t],k)=>{for(const o of[5,9,14]){const X=x+u*(w/2+o)*c-t*(d/2+o)*s,Z=z+u*(w/2+o)*s+t*(d/2+o)*c,r=roadAt(X,Z),q=o+(r==2?-3:0)+((k<2?d:w)<4?6:0)+gp[k]*9;if(r&&q<bd){bd=q;bf=k;main=r>1;break}}});if(bd>50){let g=9;gp.forEach((v,k)=>{v+=(k<2)==(w>=d)?.4:0;if(v<g){g=v;bf=k}})}const z1=hsh(x,z),z2=hsh(z,x),[A,B]=pickFac(h,w*d>=420,bd<9&&(main?z2<.62:z2<.14)&&(bf<2?d:w)>3.6,z1,z2);const [fu,ft]=[[1,0],[-1,0],[0,1],[0,-1]][bf],gy=H(x+fu*(w/2+1)*c-ft*(d/2+1)*s,z+fu*(w/2+1)*s+ft*(d/2+1)*c),kf=clamp(Math.floor((gy-base+1.1)/3.2),0,9);fc.set([A<8&&A>=0&&gp[bf]>.7?2:A,B,bf,Math.floor(z2*97)+100*kf+(h<=2&&w*d<420?1000:0)],i*4);{const ro=ROOFS[z1*ROOFS.length|0],gk=Math.floor(x/60)+','+Math.floor(z/60);b[6]=[A<8&&A>=0&&gp[bf]>.7?2:A,B,bf,kf,base,top,z1,z2,0,ro];const G0=WORLD.fgrid=WORLD.fgrid||new Map();(G0.get(gk)||G0.set(gk,[]).get(gk)).push(b);b[7]=ro}(WORLD.fcs=WORLD.fcs||{})[A]=[...((WORLD.fcs||{})[A]||[]).slice(0,40),[x,z,a,bf,w,d]]}else if(hi-lo<2.2&&w>5&&d>4)for(const[u,t]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u*(w/2+7)*c-t*(d/2+7)*s,Z=z+u*(w/2+7)*s+t*(d/2+7)*c,r=roadAt(X,Z);if(r>1){sh[i]=1;break}}q.setFromAxisAngle(Y,-a);m.compose(P.set(x,base,z),q,S.set(w,top-base,d));W.setMatrixAt(i,m);W.setColorAt(i,col(h>8||(h>5&&rnd()<.5)?pick(GLASS):(Math.hypot(x+2600,z-1250)<900&&rnd()<.62?AMARANGI[rnd()*AMARANGI.length|0]:WALLS[rnd()*WALLS.length|0])));
      if(h<=2&&w*d<420){m.compose(P.set(x,top,z),q,S.set(w+1.1,Math.min(2.6,d*.27+.4),d+1.1));R.setMatrixAt(r,m);R.setColorAt(r++,col(b[7]||ROOFS[rnd()*ROOFS.length|0]))}
      else{m.compose(P.set(x,top,z),q,S.set(w+.5,.7,d+.5));F.setMatrixAt(fl,m);F.setColorAt(fl++,col(pick(['#cfc8bb','#b9b5ad','#dad5ca'])));m.compose(P.set(x,top+.7,z),q,S.set(Math.min(6,w*.35),2.4,Math.min(5,d*.4)));F.setMatrixAt(fl,m);F.setColorAt(fl++,col('#aaa59b'))}
      const o={x,z,w:w/2,d:d/2,c,s,top},rr=Math.hypot(w,d)/2;hashAdd(o,x-rr,z-rr,x+rr,z+rr);lights.push(x,top-1.2,z)});
    wg.setAttribute('sh',new T.InstancedBufferAttribute(sh,1));wg.setAttribute('fc',new T.InstancedBufferAttribute(fc,4));const g=new T.Group();R.count=r;F.count=fl;PB.count=pb;for(const k of[W,R,F,PB]){if(!k.count)continue;k.castShadow=k.receiveShadow=true;k.frustumCulled=false;g.add(k)}scene.add(g);
    const x=(bi%cx+.5)*N-C.W,z=((bi/cx|0)+.5)*N-C.H;WORLD.chunks.push({g,s:new T.Sphere(new T.Vector3(x,H(x,z)+20,z),N*.72+40),far:[1000,1900,5200][Q]})});
  // buildings that keep their real L, U and courtyard outlines
  const p=[],n=[],c=[],aw=[],al=[],rp=[],rn=[],bs=[];
  C.poly.forEach(([h,o],k)=>{let lo=1e9,hi=-1e9;o.forEach(q=>{const y=H(q[0],q[1]);lo=Math.min(lo,y);hi=Math.max(hi,y)});const top=hi+h*3.2,base=hi+.12-Math.floor((hi-lo+.5)/3.2)*3.2,co=col(WALLS[k%WALLS.length]);bs.push([o,Math.min(lo-.7,base-.5),base+.1]);
    if(T.ShapeUtils.isClockWise(o.map(q=>({x:q[0],y:q[1]}))))o.reverse();
    const LK=pickFac(h,1,0,hsh(o[0][0],o[0][1]),.5)[0];o.forEach((a,i)=>{const b=o[(i+1)%o.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;[[a,base,-.5],[b,top,.5],[b,base,.5],[a,base,-.5],[a,top,-.5],[b,top,.5]].forEach(([v,y,u])=>{p.push(v[0],y,v[1]);n.push(nx,0,nz);c.push(co.r,co.g,co.b);aw.push(u*l,top-y,k*3.1,l);al.push(y-base,LK)})});
    const pts=o.map(q=>new T.Vector2(q[0],q[1]));T.ShapeUtils.triangulateShape(pts,[]).forEach(t=>[t[0],t[2],t[1]].forEach(i=>{rp.push(o[i][0],top,o[i][1]);rn.push(0,1,0)}));
    const xs=o.map(q=>q[0]),zs=o.map(q=>q[1]);hashAdd({poly:o,top},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));lights.push(xs[0],top-1,zs[0])});
  {const sp=[],sn=[];for(const[o,y0,y1]of bs)o.forEach((a,i)=>{const b=o[(i+1)%o.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,e=.24;[[a,y0],[b,y1],[b,y0],[a,y0],[a,y1],[b,y1]].forEach(([v,y])=>{sp.push(v[0]+nx*e,y,v[1]+nz*e);sn.push(nx,0,nz)})});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(sp,3));g.setAttribute('normal',new T.Float32BufferAttribute(sn,3));const o=new T.Mesh(g,stoneMat());o.material.side=T.DoubleSide;o.receiveShadow=true;scene.add(o)}
  const G=new T.BufferGeometry(),wm2=PF?facadeMat():wallMaterial();wm2.vertexColors=true;wm2.side=T.DoubleSide;for(const[k,a,s]of[['position',p,3],['normal',n,3],['color',c,3],['aw',aw,4],['al',al,2]])G.setAttribute(k,new T.Float32BufferAttribute(a,s));
  const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(rp,3));g2.setAttribute('normal',new T.Float32BufferAttribute(rn,3));
  for(const k of[new T.Mesh(G,wm2),new T.Mesh(g2,concMat('#c3bcb0'))]){k.castShadow=Q==2;k.receiveShadow=true;scene.add(k)}
  return lights;
}

// ---------- sky and light
let SKY,SUN,HEMI,FOG;const sunDir=new T.Vector3();
function buildSky(scene){
  SKY=new T.Mesh(new T.SphereGeometry(8500,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{s:{value:sunDir},top:{value:new T.Color()},hor:{value:new T.Color()},n:WORLD.night,t:WORLD.time,g:WORLD.rG=WORLD.rG||{value:0},dk:{value:duskTex()},dp:{value:picTex('sky',1,0)},gp:{value:picTex('grey',1,0)},cld:{value:WORLD.cloudT},ov:WORLD.over},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 s,top,hor;uniform float n,t,g,ov;uniform sampler2D cld,dk,dp,gp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(hor,top,pow(y,.5));float a=max(dot(q,s),0.);
c+=vec3(1.,.55,.25)*pow(a,7.)*.55*g+vec3(1.,.8,.5)*pow(a,900.)*1.2*(1.-n)+vec3(1.,.9,.7)*pow(a,90.)*.25*(1.-n);
vec3 mo=normalize(vec3(-s.x,abs(s.y)+.35,-s.z*.6-.3));c+=vec3(.85,.9,1.)*smoothstep(.9993,.9995,dot(q,mo))*n;
float el=asin(clamp(q.y,0.,1.)),V=(sqrt(.9025+1.4*max(0.,el-.015))-.95)/.7;vec4 k4=texture2D(cld,vec2(atan(q.x,q.z)/6.2831853+t*.0006,clamp(V,.003,.997)));float k=k4.g*(1.-smoothstep(1.0,1.3,el))*smoothstep(0.,.03,q.y),L=k4.r;k=mix(k,max(k,.93-.5*smoothstep(.0,.05,.05-q.y)),ov);L=mix(L,L*.45+.2,ov);
k*=mix(.62,1.,max(ov,max(g,n)));vec3 cl=mix(vec3(.60,.68,.78),vec3(1.04,1.04,1.03),smoothstep(.3,.9,L));cl=mix(cl,mix(vec3(.45,.33,.42),vec3(1.25,.74,.48),smoothstep(.4,1.,L)),g*.85);cl=mix(cl,vec3(.05,.07,.13)+L*.06,n);c=mix(c,cl,k*.96);
float dm=smoothstep(.30,.85,g)*(1.-n)*(1.-ov*.8);if(dm>0.){float du=fract((atan(q.x,q.z)-atan(s.x,s.z))/6.2831853+.37),dv=clamp(asin(clamp(q.y,0.,1.))/1.5708,.004,.996);vec3 dc=textureGrad(dk,vec2(du,dv),vec2(.0008,0.),vec2(0.,.0012)).rgb;dc=mix(hor,dc,smoothstep(-.01,.06,q.y));dc+=vec3(1.,.72,.38)*(pow(a,900.)*.9+pow(a,60.)*.22);c=mix(c,dc,dm);}
float pw=(1.-n)*(1.-dm);if(pw>.001){float se=clamp(asin(clamp(s.y,0.,1.)),.42,1.2),e2=asin(clamp(q.y,0.,1.)),pe=e2<se?e2*.822/se:.822+(e2-se)*.749/(1.571-se),pu=fract((atan(q.x,q.z)-atan(s.x,s.z))/6.2831853+.5);vec3 pc=textureGrad(dp,vec2(pu,clamp(pe/1.5708,.003,.997)),vec2(.0004,0.),vec2(0.,.0009)).rgb;if(ov>.01)pc=mix(pc,textureGrad(gp,vec2(pu,clamp(pe/1.5708,.003,.997)),vec2(.0008,0.),vec2(0.,.0018)).rgb,ov);pc=mix(hor,pc,smoothstep(-.005,.075,q.y));pc+=vec3(1.,.93,.80)*(pow(a,1400.)*.8+pow(a,40.)*.10)*(1.-ov);c=mix(c,pc,pw);}
vec2 st=floor(q.xz/(y+.3)*260.);c+=step(.9965,h(st))*n*(1.-k)*smoothstep(.03,.25,q.y)*vec3(.8,.85,1.)*h(st+3.);gl_FragColor=vec4(c,1.);}`}));
  SKY.frustumCulled=false;SKY.renderOrder=-1;scene.add(SKY);scene.fog=FOG=new T.FogExp2(0xffffff,.00036);
  HEMI=new T.HemisphereLight(0xffffff,0xffffff,1);SUN=new T.DirectionalLight(0xffffff,1);SUN.castShadow=Q>0;const mp=2048,ex=Q==2?80:46;SUN.shadow.mapSize.set(mp,mp);const c=SUN.shadow.camera;c.left=c.bottom=-ex;c.right=c.top=ex;c.near=10;c.far=520;SUN.shadow.bias=-.0005;SUN.shadow.normalBias=.2;scene.add(HEMI,SUN,SUN.target);
}
const mixc=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
WORLD.rT={value:new T.Color()};WORLD.rH={value:new T.Color()};WORLD.rG=WORLD.rG||{value:0};
function setTime(h,cam,focus,ren){
  const a=(h-6)/12*Math.PI,e=Math.sin(a);sunDir.set(Math.cos(a),e,-.32).normalize();
  const day=sst(-.08,.26,e),gold=Math.exp(-Math.pow((e-.04)/.2,2)),n=1-sst(-.14,.1,e);WORLD.night.value=n;
  const ov=WORLD.over.value*day;const top=mixc(mixc('#070c24',ov?'#8a97a3':'#3f77b6',day),'#4a4a86',gold*.5),hor=mixc(mixc('#1a2447',ov?'#a9aeb2':'#b3bfcc',day),'#ff9a63',gold*.72*(1-ov*.7));
  SKY.material.uniforms.top.value.copy(top);SKY.material.uniforms.hor.value.copy(hor);WORLD.rT.value.copy(top);WORLD.rH.value.copy(hor);SKY.material.uniforms.g.value=gold;SKY.position.copy(cam.position);WORLD.cam.value.copy(cam.position);WET.sky.value.copy(hor);FOG.color.copy(hor);FOG.density=lerp(.00036,.00026,n)*(AIR?lerp(1,.42,sst(30,350,AIR.y-airH(AIR.x,AIR.z))):1);
  HEMI.color.copy(mixc(mixc('#2b3658','#d6e2f0',day),'#ffcfae',gold*.3)).convertSRGBToLinear();HEMI.groundColor.copy(mixc('#1a1c30','#8d7b55',day)).convertSRGBToLinear();HEMI.rl=typeof ROOML=='number'?ROOML:0;HEMI.intensity=lerp(1.25,1.0,day)+HEMI.rl;
  const moon=e<-.03;SUN.color.copy(moon?col('#8fa8e6'):mixc('#fff3dc','#ff8f4e',clamp(gold*1.1,0,1)).convertSRGBToLinear());SUN.intensity=moon?.35:2.7*sst(-.03,.22,e)*(1-ov*.75);
  const d=moon?new T.Vector3(-sunDir.x,-sunDir.y+.4,.4).normalize():sunDir;SUN.position.copy(focus).addScaledVector(d,260);SUN.target.position.copy(focus);
  WORLD.pools.opacity=n*.95;landmarkLight(n);for(const m of SHINY)m.envMapIntensity=lerp(.16,m.k||1,day)*(1-gold*.25);WORLD.streak.uniforms.px.value=WORLD.pts.uniforms.px.value=ren.getPixelRatio();ren.toneMappingExposure=lerp(1.2,.8,day);
}
// hand-built pieces: hide each one once it would only be a few pixels on screen
function autoCull(){const inC=new Set([...WORLD.chunks.map(c=>c.g),...WORLD.tiles.flatMap(t=>t.l.filter(Boolean)),...Object.values(WORLD.blocks).map(b=>b.m)]);WORLD.auto=[];scene.updateMatrixWorld();for(const o of scene.children){if(!o.isMesh||o.isInstancedMesh||!o.frustumCulled||inC.has(o)||o.material.isShaderMaterial)continue;const G=o.geometry;if(!G.boundingSphere)G.computeBoundingSphere();const s=G.boundingSphere;if(!s||s.radius>900||!(s.radius>0))continue;const c=s.center.clone().applyMatrix4(o.matrixWorld),n=(G.index?G.index.count:G.attributes.position.count)/3;WORLD.auto.push([o,c.x,c.y,c.z,((s.radius<4?150:260)+s.radius*(n>12000?30:62))*[.6,1,2.4][Q],s.radius])}}
// big shapes that never change (ground, houses, landmarks) live on the graphics chip once they have been drawn: let go of the second copy in memory
const GONE=new Float32Array(0),dropCopy=function(){this.array=GONE};
function leanScene(){const S=new Set(),go=o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||S.has(o.geometry)||o.material.isShaderMaterial)return;const G=o.geometry,p=G.attributes.position;if(!p||p.count<800||p.usage!==T.StaticDrawUsage)return;S.add(G);if(!G.boundingSphere)G.computeBoundingSphere();for(const k in G.attributes)if(!G.attributes[k].isInterleavedBufferAttribute)G.attributes[k].onUpload(dropCopy);if(G.index)G.index.onUpload(dropCopy)};
  for(const o of scene.children)go(o);for(const c of WORLD.chunks)c.g.traverse(go)}
let autoT=0;
function tileTick(p){const a=[90,170,330][Q],b=[700,1100,2400][Q],up=AIR?Math.max(0,p.y-H(clamp(p.x,-C.W,C.E),clamp(p.z,-C.H,C.S))-60):0;for(const t of WORLD.tiles){const d=Math.hypot(Math.max(0,Math.abs(t.x-p.x)-160),Math.max(0,Math.abs(t.z-p.z)-160),up),k=d<a?0:d<b?1:2;t.d=d;if(t.k!==k){t.k=k;t.ch=1}if(k<2)WORLD.blocks[t.b].near=1}for(const t of WORLD.tiles){const n=WORLD.blocks[t.b].near;if(t.ch||t.n!==n){t.ch=0;t.n=n;if(n&&t.k==0&&!t.l[0])WORLD.mkFine(t);t.l.forEach((m,i)=>{if(m)m.visible=!!n&&i==t.k})}}for(const k in WORLD.blocks){const B=WORLD.blocks[k];B.m.visible=!B.near;B.near=0}}
const _f=new T.Frustum(),_m=new T.Matrix4();
function cull(cam){const vz=(typeof VIS!='undefined'&&VIS&&VIS.scope?3:1)*(1-.14*(WORLD.lite||0));cam.updateMatrixWorld();_f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const n=WORLD.night.value>.02;if((autoT=(autoT+1)%6)==1&&WORLD.tiles)tileTick(cam.position);if(WORLD.auto&&autoT==1){const p=cam.position,up=typeof VIS!='undefined'&&VIS&&VIS.r.roof?(VIS.scope?9:3):AIR&&AIR.y>300?1.5:1;for(const a of WORLD.auto){const d=Math.hypot(a[1]-p.x,a[2]-p.y,a[3]-p.z)-a[5];a[0].visible=d<a[4]*up}}
  for(const c of WORLD.chunks){const d=c.s.center.distanceTo(cam.position)-c.s.radius;c.g.visible=(d<60||_f.intersectsSphere(c.s))&&(!c.far||d<c.far*vz)&&(!c.near||d>=c.near)&&(!c.night||n);
    if(c.sh===undefined){c.sh=[];c.g.traverse(o=>o.castShadow&&c.sh.push(o));c.on=true}if(c.sh.length){const on=d<(Q==2?90:30);if(on!=c.on){c.on=on;for(const o of c.sh)o.castShadow=on}}}}
