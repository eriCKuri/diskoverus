'use strict';
// Building fronts from pictures: one sheet of 22 fronts, cut to exact floors, wrapped round every ordinary building.
// [width in metres, floors, takes wall paint, sign box u0,u1,v0,v1]
const FAC=[[4.0,1,1,0,0,0,0],[4.0,1,1,0,0,0,0],[4.7,1,1,0,0,0,0],[4.3,1,1,.127,.874,.803,.975],[4.3,1,1,.145,.857,.799,.953],[4.3,1,1,.105,.894,.75,.958],[4.3,1,1,.162,.837,.75,.978],[4.3,1,0,.232,.769,.838,.982],[6.5,2,1,0,0,0,0],[6.2,2,1,0,0,0,0],[8.7,2,1,0,0,0,0],[7.7,2,0,0,0,0,0],[8.8,4,1,0,0,0,0],[9.6,4,0,0,0,0,0],[8.8,4,0,0,0,0,0],[13.4,4,0,0,0,0,0],[9.0,4,0,0,0,0,0],[14.0,4,1,0,0,0,0],[5.6,2,0,0,0,0,0],[5.0,1,0,0,0,0,0],[7.5,2,0,0,0,0,0],[12.8,3,1,0,0,0,0],[19.2,4,0,0,0,0,0],[16.0,4,0,0,0,0,0],[10.0,4,0,0,0,0,0],
 // Kuri's pictures of 28 Dec: nine painted shops (25 to 33), nine modern buildings (34 to 42)
 [4.5,1,0,.28,.715,.725,.885],[4.5,1,0,0,0,0,0],[4.5,1,0,.283,.69,.725,.875],[4.5,1,0,.268,.685,.73,.885],[4.5,1,0,0,0,0,0],[4.5,1,0,0,0,0,0],[4.5,1,0,.287,.72,.73,.885],[4.5,1,0,0,0,0,0],[4.5,1,0,.365,.785,.735,.885],
 [14,4,0,0,0,0,0],[14.5,4,0,0,0,0,0],[14.5,4,0,0,0,0,0],[14.5,4,0,0,0,0,0],[13.5,4,0,0,0,0,0],[14,4,0,0,0,0,0],[14,4,0,0,0,0,0],[14.5,4,0,0,0,0,0],[14.5,4,0,0,0,0,0]];
const PIC={};let FACT=null;
const pic=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(PIC[n.split('.')[0]]=i);i.onerror=()=>no(Error('A picture didn’t download. Reload to try again.'));i.src=n+'?v=7'});
const PICS=['walls.jpg','roof.jpg','plaster.jpg','stone.jpg','fabric.jpg','dusk.jpg','leaf.webp','leaf2.webp','sky.webp','grey.webp','d_road.jpg','d_grass.jpg','pave.jpg','pave_n.jpg','glass1.jpg','glass2.jpg','tower.jpg','tiles.jpg','brick.jpg','crowd.jpg','raceasph.jpg','rubber.jpg','garage.jpg','tyrewall.jpg','apron.jpg','grass.jpg','art.jpg','wallp.jpg','hotel.jpg','walls2.jpg','lawn.jpg','lawn2.jpg','hedge.jpg','gates.jpg','goods.webp','dry.jpg','conc.jpg'];
const picTex=(n,rep=1,mip=1)=>{const t=new T.Texture(PIC[n]);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Q?8:2;if(!mip){t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.wrapT=T.ClampToEdgeWrapping}t.needsUpdate=true;return t};
const colTex=n=>{const t=picTex(n);t.encoding=T.sRGBEncoding;return t};
async function loadPics(){await Promise.all(PICS.map(pic))}
function facadeTex(){const S=Q?MOBILE?384:512:256,n=FAC.length,c=document.createElement('canvas'),d=new Uint8Array(S*S*4*n);c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';for(let i=0;i<n;i++){g.setTransform(1,0,0,-1,0,S);{const j=i%25;g.drawImage(i<25?PIC.walls:PIC.walls2,j%5*512,(j/5|0)*512,512,512,0,0,S,S)}d.set(g.getImageData(0,0,S,S).data,i*S*S*4)}c.width=c.height=0;const t=new T.DataTexture2DArray(d,S,S,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Q?8:2;t.needsUpdate=true;t.onUpdate=()=>{t.image={data:null,width:S,height:S,depth:n};PIC.walls=PIC.walls2=null};return t}
// which front suits a building: [front, sides]
function pickFac(h,big,shop,r,r2){
  if(h>2&&r2<(h<=5?.62:.42)){const k=h<=5?34+Math.floor(r*8.99):[35,34,36,39,40][Math.floor(r*4.99)];return[k,k==38?17:k]}
  if(h==1)return big?r<.4?[18,18]:r<.66?[19,19]:r<.8?[7,2]:[20,20]:shop?[3,2]:[r<.8?0:1,2];
  if(h==2)return big?r<.35?[18,18]:r<.6?[11,11]:r<.8?[21,21]:[20,20]:shop&&r<.6?[11,11]:r<.42?[8,8]:r<.76?[9,2]:[10,2];
  if(h<=5)return r<.24?[12,17]:r<.42?[13,13]:r<.6?[14,14]:r<.74?[15,15]:r<.86?[16,16]:[21,17];
  if(h<=8)return r<.24?[24,24]:r<.42?[15,15]:r<.6?[16,16]:r<.72?[23,23]:r<.88?[12,17]:[13,13];return r<.3?[24,24]:r<.66?[22,22]:[23,23]}
const SKYIN=`vec3 skyIn(vec3 id){vec3 I=normalize(vWp-rE),N=normalize(vWn);N=normalize(N+(id-.5)*.035);vec3 r=reflect(I,N);float y=max(r.y,0.),F=mix(.10,1.,pow(1.-abs(dot(I,N)),3.));vec3 c=mix(rH,rT,pow(y,.5));vec4 k=texture2D(rC,vec2(atan(r.x,r.z)/6.2831853,clamp(y*.9,.01,.99)));c=mix(c,vec3(.95)*(.3+.7*dot(rH,vec3(.33))),k.g*.7);float t=atan(r.x,r.z)*9.,sk=.03+.06*fract(sin(floor(t)*12.99)*437.5);c=mix(vec3(.10,.11,.09)*dot(rH,vec3(.6)),c,smoothstep(sk-.01,sk+.01,r.y));return c*c*F;}`;
// landmark glass: the same live sky in its panes
function skyGlass(m,k){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:WORLD.night,rT:WORLD.rT,rH:WORLD.rH,rC:{value:WORLD.cloudT},rE:WORLD.cam});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;uniform vec3 rT,rH,rE;uniform sampler2D rC;uniform float uN;float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}\n'+SKYIN).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{vec3 tq=diffuseColor.rgb;float mx=max(tq.r,max(tq.g,tq.b)),mn=min(tq.r,min(tq.g,tq.b)),gm=smoothstep(.03,.12,mx-mn);float q1=hs(vec3(floor(vUv*24.),3.));diffuseColor.rgb*=mix(1.,.66,gm);totalEmissiveRadiance+=gm*skyIn(vec3(.35+q1*.3,.35+fract(q1*7.)*.3,.35+fract(q1*31.)*.3))*(${k.toFixed(2)}*(1.-.85*uN));}`)};return m}
function facadeMat(){const F=FACT=FACT||{t:{value:facadeTex()},a:{value:FAC.map(q=>new T.Vector3(q[0],q[1],q[2]))},s:{value:FAC.map(q=>new T.Vector4(q[3],q[4],q[5],q[6]))}},m=new T.MeshLambertMaterial({color:0xffffff}),N=FAC.length;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:WORLD.night,uSg:WORLD.signs=WORLD.signs||{value:signAtlas()},uF:F.t,uA:F.a,uB:F.s,rT:WORLD.rT,rH:WORLD.rH,rC:{value:WORLD.cloudT},rE:WORLD.cam});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#ifdef USE_INSTANCING
attribute vec4 fc;
#else
attribute vec4 aw;attribute vec2 al;
#endif
varying vec4 vA;varying float vSide,vBot;flat varying vec4 vL;varying vec3 vWp,vWn;`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
#else
vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normal;
#endif
#ifdef USE_INSTANCING
vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));bool fx=abs(normal.x)>.5;float fi=fx?(normal.x>0.?0.:1.):(normal.z>0.?2.:3.);
vA=vec4(fx?-position.z*sc.z*sign(normal.x):position.x*sc.x*sign(normal.z),sc.y*(1.-position.y),fc.w,fx?sc.z:sc.x);vSide=step(abs(normal.y),.5);vBot=sc.y*position.y;
float fr=(abs(fi-fc.z)<.5||fc.x>7.5&&floor(fi*.5)==floor(fc.z*.5))?1.:0.;float sd=mod(fc.w,100.),kf=mod(floor(fc.w/100.),10.);vL=vec4(fr>.5?fc.x:fc.y,fr,sd,kf+(fc.w>999.?.5:0.));
#else
vA=aw;vSide=1.;vBot=al.x;vL=vec4(al.y,1.,floor(aw.z),0.);
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform float uN;uniform sampler2D uSg;uniform sampler2DArray uF;uniform vec3 uA[${N}];uniform vec4 uB[${N}];varying vec4 vA;varying float vSide,vBot;flat varying vec4 vL;varying vec3 vWp,vWn;uniform vec3 rT,rH,rE;uniform sampler2D rC;float gK=0.;float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}vec3 fE;
${SKYIN}`).replace('#include <color_fragment>',`#include <color_fragment>
fE=vec3(0.);if(vSide>.5){float L0=vL.x,yf=max(vBot,0.)/3.2,fl=floor(yf);
if(L0<-.5){float n=max(1.,floor(vA.w/3.1)),u=(vA.x/vA.w+.5)*n;vec2 q=abs(vec2(fract(u)-.5,fract(yf)-.5));float w=step(q.x,.45)*step(q.y,.38),r=hs(vec3(floor(u),fl,vL.z));diffuseColor.rgb=mix(diffuseColor.rgb*.85,vec3(.03,.07,.11)+r*.04,w*.92);fE=w*step(r,.45)*uN*vec3(.95,.8,.55)*(.3+r)+w*skyIn(vec3(r,fract(r*7.),fract(r*31.)))*(3.2-2.*uN);}
else{int L=int(L0+.5);float W=uA[L].x,n=max(1.,floor(vA.w/W+.42)),u=(vA.x/vA.w+.5)*n,b=floor(u),rb=hs(vec3(b,vL.z,3.));
if(L==3){float rk=hs(vec3(b+7.,vL.z,5.));L=rk<.74?25+int(floor(rb*8.99)):3+int(floor(rb*4.99));}else if(L<2&&n>1.5&&abs(b-floor(n*.5))>.5)L=2;if(vL.y<.5&&L==2&&rb>.55&&n>1.5)L=2;
float F=uA[L].y,kf=floor(vL.w),g=fl-kf,fy=fract(yf);if(fract(vL.w)>.2&&vA.y<vBot-fl*3.2+3.3-fy*0.){float th=vA.y+vBot-fl*3.2;if(th<3.4)fy=min(1.,(vBot-fl*3.2)/(th-.15));}
float row=g<-.5?(F>1.5?1.:0.):g<F?g:F>1.5?1.+mod(g-1.,F-1.):0.,k=min(1.,vA.w/(W*.72));vec2 uv=vec2(n<1.5?(vA.x/vA.w)*k+.5:fract(u),(row+clamp(fy,.004,.996))/F);
vec2 dx=dFdx(vec2(u*(n<1.5?k:1.),vBot/3.2/F)),dy=dFdy(vec2(u*(n<1.5?k:1.),vBot/3.2/F));vec3 t=textureGrad(uF,vec3(uv,float(L)),dx,dy).rgb;
float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b)),pl=smoothstep(.50,.74,mn)*(1.-smoothstep(.17,.32,mx-mn))*uA[L].z;vec3 lin=t*t*(.72+.28*t);
vec3 pt=diffuseColor.rgb;pt=mix(vec3(dot(pt,vec3(.3,.59,.11))),pt,.82);pt=mix(pt,vec3(.86,.84,.79),.34);vec3 base=mix(lin*mix(1.42,1.,smoothstep(.2,.8,mn)),lin*pt*1.12,pl);
vec4 sb=uB[L];if(sb.y>0.&&abs(g)<.5){vec2 q=(uv-sb.xz)/(sb.yw-sb.xz);if(q.x>.02&&q.x<.98&&q.y>.05&&q.y<.95){float id=L==25?9.:L==27?11.:L==28?3.:L==31?5.:L==33?7.:L==5?6.:L==6?1.:floor(hs(vec3(b,vL.z,9.))*11.99);vec3 g=texture2D(uSg,vec2(q.x,(id+clamp(q.y,.03,.97))/12.)).rgb;g*=g;base=g*(.8+.2*lin);fE+=g*uN*.55;}}
if(L>=25&&L<34&&abs(g)<.5){float op=step(.30,uv.x)*step(uv.x,.70)*step(.02,uv.y)*step(uv.y,.62);fE+=(base*1.2+vec3(.3,.18,.07)*.16)*op*uN;}else if(L>=3&&L<=7&&abs(g)<.5){float op=step(L==3||L==7?.265:L==6?.2:.05,uv.x)*step(uv.x,L==3||L==7?.725:L==6?.8:.95)*step(.03,uv.y)*step(uv.y,.52)*(smoothstep(.02,.3,mx-mn)*.6+smoothstep(.45,.2,mx)*.4);fE+=(base*1.1+vec3(.3,.18,.07)*.18)*op*uN*(L==4?0.:1.);}
else{float gl=(1.-smoothstep(.30,.50,mx))*(1.-smoothstep(.10,.18,mx-mn)),r=hs(vec3(floor(u*2.),fl+7.,vL.z));fE+=gl*step(r,.42)*uN*mix(vec3(1.,.55,.2),vec3(.95,.82,.56),fract(r*31.))*(.07+lin.g*4.2+fract(r*17.)*.12);}
{float gw=(1.-smoothstep(.22,.42,mx))*(1.-smoothstep(.10,.18,mx-mn))*step(.02,uv.y);float jr=hs(vec3(floor(u*3.),fl,vL.z));fE+=gw*skyIn(vec3(jr,fract(jr*7.),fract(jr*31.)))*(1.5-uN)*(L>=34?.22:L>=25?.05:1.);}
if(L==22||L==23){float ps=L==22?24./2.:9.,q1=hs(vec3(floor(u*ps),fl,vL.z)),fr=smoothstep(.30,.20,mn)*0.+smoothstep(.10,.22,mx-mn);base*=.62;fE+=fr*skyIn(vec3(q1,fract(q1*7.),fract(q1*31.)))*(3.4-2.9*uN);fE+=fr*step(q1,.30)*uN*vec3(1.,.86,.60)*(.10+lin.g*1.6);}
base*=1.-.3*(1.-smoothstep(0.,.55,vA.y));base=mix(base,base*vec3(.62,.42,.30),(1.-smoothstep(0.,.5,vBot))*.38);diffuseColor.rgb=base;}}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fE;')};return m}
