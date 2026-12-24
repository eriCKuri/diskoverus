'use strict';
// Look and feel: wet reflective roads, photo sky light, the sports car, lamp glow, rain, spray and smoke.
const WET={uW:{value:.0},fb:{value:null},vp:{value:new T.Matrix4()},sky:{value:new T.Color()},frame:-1,size:new T.Vector2(),target:1,rain:0};
const HEAD={p:{value:new T.Vector3()},d:{value:new T.Vector3(0,0,1)},i:{value:0}};
const NOISE=`float h2w(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vnw(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2w(i),h2w(i+vec2(1,0)),f.x),mix(h2w(i+vec2(0,1)),h2w(i+vec2(1,1)),f.x),f.y);}`;
const HEADGLSS=`vec3 hv=vWp-uHP;float hq=dot(hv,hv),hc=dot(hv/sqrt(hq+.01),uHD);float hl=smoothstep(.78,.98,hc)*uHI*1.15/(1.+hq*.0035);gl_FragColor.rgb+=(diffuseColor.rgb*1.5+.02)*vec3(1.,.93,.78)*hl;`;
function wetMat(m,k){          // the frame drawn so far, looked up along the mirrored view ray
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uW:WET.uW,uFB:WET.fb,uVP:WET.vp,uSky:WET.sky,uCam:WORLD.cam,uT:WORLD.time,uHP:HEAD.p,uHD:HEAD.d,uHI:HEAD.i});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWp;uniform float uW,uT,uHI;uniform sampler2D uFB;uniform mat4 uVP;uniform vec3 uSky,uCam,uHP,uHD;float pud;
${NOISE}`).replace('#include <color_fragment>',`#include <color_fragment>
float pn=vnw(vWp.xz*.11)*.55+vnw(vWp.xz*.37)*.3+vnw(vWp.xz*1.3)*.15;pud=smoothstep(.42,.60,pn);diffuseColor.rgb*=mix(1.,mix(.52,.30,pud),uW*${k.toFixed(2)});diffuseColor.rgb*=.93+.14*vnw(vWp.xz*.21);`)
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>
vec3 vv=vWp-uCam;float vd=length(vv);vv/=vd;${HEADGLSS}
if(uW>.01){vec2 rp=(vec2(vnw(vWp.xz*2.3+uT*.15),vnw(vWp.xz*2.3+31.))-.5)*mix(.09,.012,pud)/(1.+vd*.035);
vec3 R=reflect(vv,normalize(vec3(rp.x,1.,rp.y)));vec4 c=uVP*vec4(vWp+R*30.,1.);vec2 uv=c.xy/c.w*.5+.5;float bl=mix(.020,.004,pud);
vec3 rc=(texture2D(uFB,uv).rgb*.4+texture2D(uFB,uv+vec2(0.,bl)).rgb*.25+texture2D(uFB,uv-vec2(0.,bl)).rgb*.2+texture2D(uFB,uv+vec2(0.,bl*2.4)).rgb*.15);
float in_=smoothstep(0.,.14,uv.x)*smoothstep(1.,.86,uv.x)*smoothstep(1.,.86,uv.y);rc=mix(uSky,rc,in_);
float F=.07+.93*pow(1.-clamp(-vv.y,0.,1.),2.7);gl_FragColor.rgb=mix(gl_FragColor.rgb,rc,clamp(F*mix(.55,1.15,pud),0.,.92)*uW*${k.toFixed(2)});}`)};return m}
function grab(ren){            // copy what is on screen once per frame, just before the first road is drawn
  if(WET.frame==ren.info.render.frame||WET.uW.value<.01)return;WET.frame=ren.info.render.frame;ren.getDrawingBufferSize(WET.size);const w=WET.size.x|0,h=WET.size.y|0,t=WET.fb.value;
  if(t.image.width!=w||t.image.height!=h){t.dispose();const n=new T.DataTexture(null,w,h,T.RGBFormat);n.minFilter=n.magFilter=T.LinearFilter;n.generateMipmaps=false;n.needsUpdate=true;WET.fb.value=n}
  ren.copyFramebufferToTexture(new T.Vector2(0,0),WET.fb.value)}
WET.fb.value=new T.DataTexture(new Uint8Array(3),1,1,T.RGBFormat);
const loadTex=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const t=new T.Texture(im);t.needsUpdate=true;t.generateMipmaps=false;t.minFilter=T.LinearFilter;ok(t)};im.onerror=no;im.src=src});
async function loadSky(){const[e,c]=await Promise.all([loadTex(ASSETS.env),loadTex(ASSETS.cloud)]);e.wrapS=c.wrapS=T.RepeatWrapping;WORLD.envT=e;WORLD.cloudT=c}

// ---------- the sports car (from a CC BY concept model), with our own wing and plate
// kind 0: the track coupe with its wing. 1: a long-bonnet GT. 2: the electric concept, smooth and closed
function sportCar(kind=0){
  const mid=[0,.085,.15][kind],nose=[0,.16,.1][kind],tail=[0,.05,.22][kind],up=[1,.985,1.045][kind],wz=z=>z+mid*sst(-.8,.8,z)*2-mid+(z>1.92?(z-1.92)*nose/.35:z<-1.75?(z+1.75)*tail/.35:0),wy=(y,z)=>y>.62?.62+(y-.62)*up:y,S=.94,z0=-.086,dq=(k,dz=z0)=>{const a=ASSETS.sport[k],p=un(a.p,Int16Array),n=un(a.n,Int8Array),P=new Float32Array(p.length),N=new Float32Array(n.length);for(let i=0;i<p.length;i++){P[i]=(p[i]/8000+(i%3==2?dz:0))*S;N[i]=n[i]/127}if(dz&&kind)for(let i=0;i<p.length;i+=3){const z=P[i+2];P[i+1]=wy(P[i+1],z);P[i+2]=wz(z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(un(a.i,Uint16Array),1));return g};
  const body=dq('p1'),wing=[];if(!kind)for(const s of[-1,1])wing.push([at3(rbox(.035,.26,.16,.012),s*.52,1.07,-1.72,-.35),'#0c0d0f'],[at3(rbox(.022,.17,.34,.01),s*.9,1.2,-1.8,-.06),'#0c0d0f']);if(!kind)wing.push([at3(rbox(1.8,.028,.3,.012),0,1.2,-1.8,.1),'#0e0f12']);
  // light bars, grille and plates laid onto the curved bodywork
  const rm=new T.Mesh(body,new T.MeshBasicMaterial({side:T.DoubleSide})),r2=new T.Mesh(dq('p2'),rm.material),rc=new T.Raycaster(),hit=(x,y,d)=>{rc.set(new T.Vector3(x,y,d*4),new T.Vector3(0,0,-d));const h=rc.intersectObjects([rm,r2]);return h.length?h[0].point.z:null};rm.updateMatrixWorld();r2.updateMatrixWorld();
  const patch=(x0,x1,y0,y1,d,off,n=16,m=2,bend=0)=>{const p=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=lerp(x0,x1,i/n),y=lerp(y0,y1,j/m)+bend*x*x;let z=hit(x,y,d);if(z===null)z=hit(x*.94,y,d)||d*1.7;p.push(x,y,z+d*off);if(i&&j){const b=i*(m+1)+j,a=b-m-1;d<0?ix.push(a-1,a,b-1,a,b,b-1):ix.push(a-1,b-1,a,a,b-1,b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const edge=(y0,y1,d,off)=>patch(-.84,.84,y0,y1,d,off,34,1,d<0?.05:.03),plate=[[patch(-.8,.8,.60,.76,-1,.006,26,2,.05),'#0a0b0d'],[patch(-.25,.25,.43,.55,-1,.012,4,1),'#f0cf45'],[patch(-.17,.17,.465,.515,-1,.016,4,1),'#1a1a1a'],[patch(-.24,.24,.36,.46,1,.012,4,1),'#efeadb'],[patch(-.62,.62,.27,.34,1,.008,16,1),'#0a0b0d']],bars=[[patch(-.78,-.3,.665,.725,-1,.014,12,1,.05),'#ff2010'],[patch(.3,.78,.665,.725,-1,.014,12,1,.05),'#ff2010'],[patch(-.3,.3,.688,.702,-1,.014,10,1,.05),'#ff3a22']];
  if(kind==1){bars.length=0;for(const s of[-1,1])for(const x of[.42,.66]){const z=hit(s*x,.69,-1)||-2;bars.push([at3(new T.TorusGeometry(.05,.016,8,22),s*x,.70+.05*x*x,z-.012),'#ff2010'],[at3(new T.CircleGeometry(.022,14),s*x,.70+.05*x*x,z-.016,0,Math.PI),'#ff5a3a'])}for(const s of[-1,1]){const z=hit(s*.5,.36,-1)||-2;for(const e of[-.055,.055])plate.push([cylAB([s*.5+e,.36,z+.12],[s*.5+e,.36,z-.05],.042,.042,14),'#b9bfc3'],[cylAB([s*.5+e,.36,z-.02],[s*.5+e,.36,z-.052],.033,.033,14),'#050606'])}}
  if(kind==2){bars.length=0;bars.push([edge(.685,.708,-1,.014),'#ff2010'],[patch(-.72,.72,.492,.505,1,.012,26,1,.06),'#eef6ff'])}
  const dark=bake([[dq('p2'),'#0b0c0e'],[dq('trim'),'#141518'],[dq('glass'),'#05080a'],...wing,...plate]),light=bake([...bars,[dq('head'),'#fff6e4'],[dq('tail'),'#ff2214'],[dq('sig'),'#c2350c']]);
  const wl=bake([[dq('tyre',0),'#0d0e0f'],[dq('rim',0),['#6c7075','#24272b','#b4bbc0'][kind]],[dq('disc',0),'#34373a']]),wr=wl.clone();{const p=wr.attributes.position,n=wr.attributes.normal;for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i))}for(const k of['position','normal','color']){const a=wr.attributes[k].array;for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){const t=a[i+3+j];a[i+3+j]=a[i+6+j];a[i+6+j]=t}}}
  const W=[[.978,.384,1.486],[-.978,.384,1.486],[.982,.384,-1.314],[-.982,.384,-1.314]].map(w=>[w[0]*S,w[1]*S,wz((w[2]+z0)*S),w[2]>0]);return{paint:body,dark,light,wheels:W,wheel:wl,wheelR:wr}}
function heroPaint(c){if(!Q)return shiny({color:col(c),roughness:.22,metalness:.4});const m=new T.MeshPhysicalMaterial({color:col(c),roughness:.42,metalness:.5,clearcoat:1,clearcoatRoughness:.03,envMap:ENV,side:T.DoubleSide});SHINY.push(m);return m}

// ---------- lamp light: two real lights that follow the nearest lamps, and long streaks on wet ground
const LGRID=new Map();let lampA=[],lightT=0;
function addLamps(L){for(const p of L)push2(LGRID,sk(Math.floor(p[0]/60),Math.floor(p[1]/60)),p)}
function initFX(){
  if(Q)for(let i=0;i<2;i++){const l=new T.PointLight(0xffb566,0,26,1.6);scene.add(l);lampA.push(l)}
  // spray, smoke and dust
  const n=FXN,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('c',new T.BufferAttribute(new Float32Array(n*4),4));g.setAttribute('s',new T.BufferAttribute(new Float32Array(n),1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 c;attribute float s;varying vec4 k;uniform float h;void main(){k=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(220.,s*h/max(.5,-m.z));}',fragmentShader:'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k.rgb,k.a*smoothstep(1.,.1,d));}'});
  PUFF.m=new T.Points(g,m);PUFF.m.frustumCulled=false;PUFF.m.renderOrder=9;scene.add(PUFF.m);
  // rain
  const R=[500,1100,2200][Q],p=new Float32Array(R*6),e=new Float32Array(R*2);for(let i=0;i<R;i++){const x=Math.random(),y=Math.random(),z=Math.random();p.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(p,3));rg.setAttribute('e',new T.BufferAttribute(e,1));
  RAIN=new T.LineSegments(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:WORLD.time,c:WORLD.cam,v:{value:new T.Vector3()},n:WORLD.night},vertexShader:'attribute float e;uniform float t;uniform vec3 c,v;varying float a;void main(){vec3 b=vec3(26.,16.,26.),q=position*b;q.y-=t*17.;q=mod(q-c,b)-b*.5+c;q+=e*vec3(-v.x*.018,.62,-v.z*.018);a=.34*(1.-e*.6);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:'varying float a;uniform float n;void main(){gl_FragColor=vec4(mix(vec3(.86,.9,.95),vec3(.6,.66,.8),n),a);}'}));RAIN.frustumCulled=false;RAIN.visible=false;RAIN.renderOrder=10;scene.add(RAIN);
  // red glow on the ground behind a braking car
  const cv=cvs(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,40,20,.85)');q.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});TAILG=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,fog:false}));TAILG.renderOrder=8;scene.add(TAILG);
  const fl=cvs(64,64,g=>{const q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(120,190,255,.85)');q.addColorStop(1,'rgba(40,90,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});FLAME=[0,1].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(fl),blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.visible=false;scene.add(s);return s});
}
let RAIN,TAILG,FLAME=[];const FXN=280,PUFF={i:0,a:[...Array(280)].map(()=>({l:0,x:0,y:-999,z:0}))};
function puff(x,y,z,vx,vy,vz,s,g,l,c,a){Object.assign(PUFF.a[PUFF.i=(PUFF.i+1)%FXN],{x,y,z,vx,vy,vz,s,g,l,L:l,c,a})}
let fxT=0;
function fxTick(dt){
  WET.uW.value+=(WET.target-WET.uW.value)*Math.min(1,dt*.8);WET.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const n=WORLD.night.value,v=P.car&&(playing||garage)?P.car:null;
  RAIN.visible=WET.rain>.02&&(playing||garage);if(RAIN.visible){const s=v?v.v:0;RAIN.material.uniforms.v.value.set(v?Math.sin(v.a)*s:0,0,v?Math.cos(v.a)*s:0);RAIN.geometry.setDrawRange(0,RAIN.geometry.attributes.e.count)}
  if(v){const s=Math.sin(v.a),c=Math.cos(v.a),L=v.K.len,av=Math.abs(v.v),on=roadAt(v.x,v.z);HEAD.p.value.set(v.x+s*L*.8,v.y+.75,v.z+c*L*.8);HEAD.d.value.set(s,-.085-Math.sin(v.pitch),c).normalize();HEAD.i.value=race?0:n*1.05+(WET.rain>.5?.16:0);
    const br=!paused&&(v.br||0);TAILG.visible=br>.05||n>.3;if(TAILG.visible){TAILG.position.set(v.x-s*(L+1.2),ground(v.x-s*(L+1),v.z-c*(L+1))+.06,v.z-c*(L+1.2));TAILG.rotation.y=v.a;TAILG.scale.set(v.K.two?1.2:3,1,3.4);TAILG.material.opacity=Math.max(br*.75,n*.4)*(race?.35:1)*(.45+WET.uW.value*.55)}
    if(v.nos>0){FLAME.forEach((f,i)=>{f.visible=true;const o=i?.32:-.32,k=.34+Math.random()*.3;f.position.set(v.x-s*(L-.05)+c*o,v.y+.42,v.z-c*(L-.05)-s*o);f.scale.set(k,k,1)})}else FLAME.forEach(f=>f.visible=false);
    if(!paused&&(fxT-=dt)<0&&av>5){fxT=.035;const W=v.K.two?0:.8;for(const o of W?[-W,W]:[0]){const x=v.x-s*L*.62+c*o,z=v.z-c*L*.62-s*o,y=v.y+.12,r=()=>(Math.random()-.5);
      if(on&&WET.uW.value>.5&&av>11&&!(race&&view>1))puff(x,y,z,s*v.v*.55+r()*2,1.1+Math.random(),c*v.v*.55+r()*2,.28,1.6,.5,lerp(.8,.22,n),Math.min(.2,av*.006));
      if(v.skid&&WET.uW.value<.6)puff(x,y,z,r(),.8,r(),.5,2.4,1.1,lerp(.85,.25,n),.32);if(!on)puff(x,y,z,s*v.v*.2+r(),.9,c*v.v*.2+r(),.45,2.2,.9,-1,.3)}}}else{HEAD.i.value=0;TAILG.visible=false;FLAME.forEach(f=>f.visible=false)}
  if(race&&WET.uW.value>.5&&!paused&&(RC.sp=(RC.sp||0)-dt)<0){RC.sp=.045;let k=0;for(const o of rivals){const d=Math.hypot(o.x-cam.position.x,o.z-cam.position.z);if(d>85||o.v<16||k>4)continue;k++;const s=Math.sin(o.a),c=Math.cos(o.a),q=()=>Math.random()-.5;for(const l of[-.8,.8])puff(o.x-s*2.1+c*l,o.y+.25,o.z-c*2.1-s*l,s*o.v*.45+q()*2,2.2+Math.random()*1.6,c*o.v*.45+q()*2,.6,4.2,.9,lerp(.9,.62,n),.36)}}
  const g=PUFF.m.geometry,pa=g.attributes.position.array,ca=g.attributes.c.array,sa=g.attributes.s.array;PUFF.m.material.uniforms.h.value=innerHeight*ren.getPixelRatio()/(2*Math.tan(cam.fov*.00873));
  PUFF.a.forEach((p,i)=>{if(p.l>0&&!paused){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.96;p.vz*=.96;p.s+=p.g*dt}pa[i*3]=p.x;pa[i*3+1]=p.l>0?p.y:-999;pa[i*3+2]=p.z;const d=p.c<0;ca[i*4]=d?.55*(1-n*.7):p.c;ca[i*4+1]=d?.38*(1-n*.7):p.c;ca[i*4+2]=d?.26*(1-n*.7):p.c*1.03;ca[i*4+3]=p.l>0?p.a*p.l/p.L:0;sa[i]=p.s||0});for(const k in g.attributes)g.attributes[k].needsUpdate=true;
  if(lampA.length){if(n<.05)lampA.forEach(l=>l.intensity=0);else{const I=Math.floor(P.x/60),J=Math.floor(P.z/60),b=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of LGRID.get(sk(I+i,J+j))||[]){const d=Math.hypot(p[0]-P.x,p[1]-P.z);if(d<20)b.push([d,p])}b.sort((a,c)=>a[0]-c[0]);lampA.forEach((l,i)=>{const q=b[i];if(!q){l.intensity=0;return}l.position.set(q[1][0],H(q[1][0],q[1][1])+7.6,q[1][1]);l.intensity=n*1.25*Math.pow(clamp(1-q[0]/20,0,1),.8)})}}
}
const WEATHER={dry:['Dry',0,0],wet:['After rain',1,0],rain:['Rain',1,1]};
function setWeather(k){save.weather=k;WET.target=WEATHER[k][1];WORLD.over.value=WET.rain=WEATHER[k][2];store()}

// ---------- tufts of real grass around you, only where there is grass
let TUFT=null,tufX=1e9,tufZ=0;
function initTufts(scene){if(!Q)return;const c=cvs(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<120;i++){const x=10+Math.random()*(w-20),l=h*(.35+Math.random()*.6),b=(Math.random()-.5)*46,v=110+Math.random()*130|0,W=2.6+Math.random()*3;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(x-W,h);g.quadraticCurveTo(x+b*.3-W*.5,h-l*.6,x+b,h-l);g.quadraticCurveTo(x+b*.3+W,h-l*.6,x+W,h);g.fill()}}),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const P=[],U=[],N=[],K=[],I=[];for(let i=0;i<3;i++){const a=i*1.047,x=Math.cos(a)*.5,z=Math.sin(a)*.5,k=P.length/3;P.push(-x,0,-z,x,0,z,x,.34,z,-x,.34,-z);U.push(0,0,1,0,1,1,0,1);for(let j=0;j<4;j++){N.push(0,1,0);const s=j<2?.66:1.12;K.push(s,s,s)}I.push(k,k+1,k+2,k,k+2,k+3)}const g=new T.BufferGeometry();for(const[n,a,s]of[['position',P,3],['uv',U,2],['normal',N,3],['color',K,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(I);const m=new T.MeshLambertMaterial({map:t,vertexColors:true,alphaTest:.4,side:T.DoubleSide});m.onBeforeCompile=q=>{q.uniforms.wt=WORLD.time;q.vertexShader='uniform float wt;\n'+q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position);transformed.x+=sin(wt*1.7+instanceMatrix[3][0])*.05*step(.1,position.y);');q.fragmentShader=q.fragmentShader.replace(/gl_FrontFacing/g,'true')};TUFT=new T.InstancedMesh(g,m,[0,420,1500][Q]);TUFT.setColorAt(0,col('#fff'));TUFT.count=0;TUFT.frustumCulled=false;TUFT.receiveShadow=false;scene.add(TUFT)}
const GCOL=['#8fae52','#9ab95a','#a3b25c','#86a84d','#b0b266'].map(col);
function tuftTick(){if(!TUFT)return;const x=P.x,z=P.z,on=playing&&!AIR&&z<TZ0;TUFT.visible=on;if(!on||Math.hypot(x-tufX,z-tufZ)<3.2)return;tufX=x;tufZ=z;const R=[0,17,30][Q],st=[0,1.35,1.15][Q],i0=Math.floor((x-R)/st),i1=Math.ceil((x+R)/st),j0=Math.floor((z-R)/st),j1=Math.ceil((z+R)/st);let n=0;const M=TUFT.instanceMatrix.count;
  for(let i=i0;i<=i1&&n<M;i++)for(let j=j0;j<=j1&&n<M;j++){const h=Math.sin(i*127.1+j*311.7)*43758.5453,f=h-Math.floor(h),h2=Math.sin(i*269.5+j*183.3)*43758.5453,f2=h2-Math.floor(h2),X=(i+f)*st,Z=(j+f2)*st,d=Math.hypot(X-x,Z-z);if(d>R||f2<.32&&d<R*.98&&f<.3)continue;if(roadAt(X,Z)||roadAt(X+1.6,Z)==3||roadAt(X-1.6,Z)==3||roadAt(X,Z+1.6)==3||roadAt(X,Z-1.6)==3)continue;const l=landAt(X,Z);if(l==9||l==10||l==7)continue;const nr=nearestRoad(X,Z),w=halfW(nr.e)+(nr.e.k==2?3.3:nr.e.asp?2.5:1.5);if(nr.d<w||solidTop(X,Z)>-1e8||(WORLD.clear||[]).some(p=>inPoly(p,X,Z)))continue;const k=(.7+f*.8)*(1-.6*sst(R*.7,R,d));TUFT.setMatrixAt(n,M4(X,H(X,Z)-.02,Z,0,f2*6,0,k,k,k));TUFT.setColorAt(n++,GCOL[(f*97|0)%5])}
  TUFT.count=n;TUFT.instanceMatrix.needsUpdate=true;if(TUFT.instanceColor)TUFT.instanceColor.needsUpdate=true}
