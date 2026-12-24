'use strict';
const $=i=>document.getElementById(i),V3=T.Vector3;
let ren,scene,cam,clock=0,hour=17.05,playing=false,paused=true,save={money:3200,story:0,ending:'',fares:0};
try{Object.assign(save,JSON.parse(localStorage.getItem('inzira')||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem('inzira',JSON.stringify(save))}catch(e){}};

// ---------- people: every body part is one instanced mesh
const PMAX=120,PARTS={},people=[];
const SKIN=['#6b4530','#7f5439','#54362a','#8a5d41','#5f3d2b'],TOP=['#f2c12e','#2f7dc0','#e8e4da','#c5384a','#2d8f6a','#7b4fa0','#ef7d3c','#1f2a3a','#d9d2f0','#e2658f'],BOT=['#27303f','#3b4a66','#4b3a2e','#1d1f24','#6a6256'];
function person(o={}){const f=o.model?/^w/.test(o.model):o.skirt?true:o.top||o.vest?false:Math.random()<.5,sk=o.skirt!==undefined?o.skirt:f&&Math.random()<.55?pick(TOP):0,p=Object.assign({x:0,y:0,z:0,a:0,ph:Math.random()*6,ph0:Math.random()*9,v:0,pose:'walk',roll:0,h:.93+Math.random()*.1,skin:pick(SKIN),top:pick(TOP),bot:pick(BOT),hair:'#17110f',style:f?pick(['braids','afro','wrap','short','braids']):'short',skirt:sk,helmet:0,bag:0,vest:0},o);
  if(!p.model)p.model=p.vest||p.pose=='ride'&&p.helmet?pick(['mCasual','mShirt','mWhite']):o.style=='wrap'?'wKnit':p.top=='#1c2230'?'mSuit':f?pick(FEM):pick(MEN);if(sk){p.bot=sk;p.print=Math.random()<.6}if(p.model=='mSuit')p.bot=p.top=pick(['#1c2230','#2b2f36','#3a3f4a']);if(p.vest)p.top=pick(['#8a8f96','#3b4a66','#5b6a52','#e8e4da']);
  for(const k of['skin','top','bot','hair','skirt','helmet','bag','vest'])if(p[k])p[k+'C']=col(p[k]);p.shoe=col(pick(['#16171b','#e9e6df','#5a3a28','#8f2f2f']));p.vis=col('#15181c');if(!o.model&&!p.helmet&&!p.vest&&(o.pose===undefined||o.pose=='walk')){const r=Math.random();if(f&&/^w(Casual|Kit|Shirt|Ochre|Coral|Knit)/.test(p.model)&&Math.random()<.5){p.kit=col(pick(['#d8472f','#e2a22b','#2f7f8f','#7b3f8c','#2f8a55','#d95b86','#3558a8']))}if(r<.05&&f)p.load=col(pick(['#d9a24a','#c98a3c','#b9743a']));else if(r<.09)p.umb=col(pick(['#c8343a','#22304a','#e0a72e','#2f7d5c','#1c1d22','#7b3f8c']));else if(r<.2)p.phone=1}p.idle=Math.random()*4|0;if(p.style=='wrap'&&!o.hair)p.hairC=col(pick(TOP));people.push(p);return p}
const _a=new T.Matrix4(),_b=new T.Matrix4(),_c=new T.Matrix4(),_e=new T.Euler(),_q=new T.Quaternion(),_v=new V3(),_s=new V3(1,1,1);
const L4=(m,x,y,z,rx=0,ry=0,rz=0,s=1)=>m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(s,s,s));
// ---------- vehicles
const KIND={moto:{two:1,r:.7,len:1,acc:6.8,pow:155,drag:.0018,wb:1.35,st:.5,max:44,oy:.98,oz:-.2,py:1,pz:-.62},bike:{two:1,r:.55,len:.9,acc:2.4,pow:17,drag:.0125,wb:1.1,st:.6,max:11,oy:1.0,oz:-.25,py:.86,pz:-.6},car:{r:.92,len:2.05,acc:5.6,pow:120,drag:.00115,wb:2.6,st:.62,max:47},gt:{r:.98,len:2.2,acc:8,pow:225,drag:.00064,wb:2.77,st:.62,max:66},ev:{r:1,len:2.3,acc:9.4,pow:240,drag:.0006,wb:2.77,st:.6,max:64},suv:{r:.98,len:2.2,acc:5.3,pow:112,drag:.0013,wb:2.65,st:.6,max:44},bus:{r:1.1,len:2.7,acc:3.4,pow:75,drag:.002,wb:3.2,st:.55,max:33},sport:{r:.98,len:2.02,acc:8.2,pow:235,drag:.00062,wb:2.63,st:.62,max:68},pickup:{r:1.02,len:2.35,acc:5.2,pow:108,drag:.0014,wb:3.3,st:.58,max:45},coaster:{r:1.1,len:3.6,acc:3.1,pow:62,drag:.002,wb:4.3,st:.6,max:27},coach:{r:1.25,len:4.9,acc:2.1,pow:46,drag:.0024,wb:5.2,st:.6,max:25},police:{r:.95,len:2.1,acc:6.4,pow:150,drag:.0011,wb:2.8,st:.6,max:52},pmoto:{two:1,r:.7,len:1,acc:7,pow:160,drag:.0018,wb:1.35,st:.5,max:46,oy:.98,oz:-.2},race:{r:.95,len:2.4,acc:16.5,pow:700,drag:.00104,wb:3.4,st:.42,max:94,grip:2.55}},VG={};
function initVehicles(){
  VG.hatch=assetCar('hatch');VG.sedan=assetCar('sedan');VG.pickup=assetCar('pickup');VG.coach=assetCar('coach');VG.suv=adventureSUV();VG.city=cityCar();VG.gt=lowCar(0);VG.ev=lowCar(1);VG.suvL=lite(adventureSUV);VG.cityL=lite(cityCar);VG.car=VG.city;VG.police=policeCar();
  VG.bus=carModel({L:5.3,W:1.92,floor:.3,plan:[[-1,.95],[-.8,1],[.7,1],[.9,.95],[1,.84]],belt:[[-1,1.16],[.6,1.15],[.85,1.08],[1,.96]],roof:[[-1,2.12],[0,2.2],[.6,2.16],[1,2]],cowl:2.12,rf:1.42,rr:-2.4,back:-2.62,wr:.35,wb:[1.72,-1.6],pillars:[1.02,-.1,-1.25],doors:[1.5,.96,-.16],handles:[1.05,-.05],lampY:.8,tuck:1});
  VG.coaster=carModel({L:7,W:2.08,floor:.38,plan:[[-1,.95],[-.85,1],[.8,1],[.94,.96],[1,.88]],belt:[[-1,1.42],[.7,1.4],[.9,1.3],[1,1.12]],roof:[[-1,2.56],[0,2.64],[.75,2.6],[1,2.42]],cowl:3.2,rf:2.72,rr:-3.3,back:-3.46,wr:.39,wb:[2.35,-2.0],pillars:[2.3,1.15,0,-1.15,-2.3],doors:[2.25,1.3],handles:[1.4],lampY:.86,tuck:1});
  VG.sport=sportCar();VG.moto=motoModel();VG.bike=bikeModel();VG.pmoto=policeMoto();VG.race=raceCar();
  for(const k in VG){const v=VG[k];if(!v.all)v.all=mergeBaked([v.dark,...v.wheels.map(w=>{const g=KIND[k]&&KIND[k].two||k=='race'||!v.wheels[1]?v.wheel.clone():lightWheel(w[1],.22*(w[4]||1),Math.sign(w[0])||1);g.translate(w[0],w[1],w[2]);return g}),...(v.crank?[v.crank.clone().translate(...v.bb)]:[])])}
  VG.dm=shiny({vertexColors:true,roughness:.3,metalness:.35});VG.lm=new T.MeshBasicMaterial({vertexColors:true,fog:false});
}
function mergeBaked(L){const o=new T.BufferGeometry();for(const k of['position','normal','color']){let n=0;for(const g of L)n+=g.attributes[k].array.length;const a=new Float32Array(n);n=0;for(const g of L){a.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o}
const PAINT=['#e8e6e0','#c9ccd0','#2a2d33','#8a1f2b','#23486b','#6d7277','#d9d2bf','#3c5a49'];
function vehicle(kind,x,z,a,color,hero,variant){
  const g=new T.Group(),k=VG[variant||kind],m=kind=='sport'||kind=='gt'||kind=='ev'?heroPaint(color):k.map?carPaint(k.map,color||pick(PAINT)):shiny({color:col(color||pick(PAINT)),roughness:k.vc?.4:.27,metalness:k.vc?.3:.22,vertexColors:!!k.vc});m.k=kind=='sport'?1.35:1.15;
  const p=new T.Mesh(k.paint,m),d=new T.Mesh(hero?k.dark:k.all,VG.dm),l=k.light?new T.Mesh(k.light,VG.lm):new T.Mesh(k.lamp,k.lm=k.lm||new T.MeshBasicMaterial({map:k.map}));p.castShadow=d.castShadow=true;g.add(p,d,l);if(k.decal){const q=new T.Mesh(k.decal,k.decalM);q.renderOrder=2;g.add(q)}const wh=[];if(hero){for(const w of k.wheels){const s=new T.Mesh(k.wheelR&&w[0]<0?k.wheelR:k.wheel,save.stars>=10&&k.wheelR?VG.gold=VG.gold||shiny({vertexColors:true,color:new T.Color(3.4,2.1,.7),roughness:.25,metalness:.8}):k.wm||VG.dm);s.position.set(w[0],w[1],w[2]);s.rotation.order='YXZ';s.castShadow=true;s.front=w[3];if(w[4])s.scale.x=w[4];wh.push(s);g.add(s)}if(k.sw){const c=new T.Mesh(k.sw,VG.dm);c.position.set(0,.725,.43);c.sw=1;wh.push(c);g.add(c)}if(k.crank){const c=new T.Mesh(k.crank,VG.dm);c.position.set(...k.bb);c.crank=1;wh.push(c);g.add(c)}}{if(hero&&save.stars>=45&&!KIND[kind].two){const u=new T.Mesh(BLOB.g,VG.neon=VG.neon||new T.MeshBasicMaterial({map:BLOB.w,color:0x22aaff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));u.scale.set(4.4,1,6.4);u.position.y=.07;u.renderOrder=8;g.add(u)}const b=new T.Mesh(BLOB.g,BLOB.m);b.renderOrder=7;b.scale.set(kind=='moto'||kind=='bike'?1.1:2.7,1,kind=='moto'||kind=='bike'?2.6:KIND[kind].len*2.6);b.position.y=.05;g.add(b)}const pb=k.bar?dressPolice(g,k):null;if(hero)for(const o of g.children)if(!o.renderOrder)o.renderOrder=6;scene.add(g);g.matrixAutoUpdate=false;
  const v={kind,K:KIND[kind],g,wh,spin:0,x,z,y:H(x,z),a,v:0,lat:0,roll:0,pitch:0,vy:0,steer:0,bar:pb};place(v,1);return v;
}
const BLOB={};function initBlob(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<14;i++){g.fillStyle='rgba(0,0,0,.115)';const k=i*1.35;g.beginPath();const x=2+k,w=60-2*k,R=Math.max(3,17-k*.7);g.moveTo(x+R,x);g.arcTo(x+w,x,x+w,x+w,R);g.arcTo(x+w,x+w,x,x+w,R);g.arcTo(x,x+w,x,x,R);g.arcTo(x,x,x+w,x,R);g.fill()}BLOB.g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);{const w=cvs(64,64,g=>{const r=g.createRadialGradient(32,32,8,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,64,64)});BLOB.w=new T.CanvasTexture(w)}BLOB.m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});if(Q<2){const m=BLOB.p=new T.InstancedMesh(BLOB.g,BLOB.m,PMAX);m.frustumCulled=false;m.count=0;scene.add(m)}}
function drop(v){for(const m of v.g.children)if(m.userData.own)m.geometry.dispose();scene.remove(v.g);const m=v.g.children[0].material;SHINY.splice(SHINY.indexOf(m),1);m.dispose();for(const p of v.riders||[])people.splice(people.indexOf(p),1)}
const LIFT=[.07,.2,.27,.44,.18,.2],ground=(x,z)=>H(x,z)+LIFT[roadAt(x,z)];
function place(v,snap,dt=.0166){       // sit the body on its wheels, on its springs
  const c=Math.cos(v.a),s=Math.sin(v.a),L=v.K.wb*.5,f=ground(v.x+s*L,v.z+c*L),b=ground(v.x-s*L,v.z-c*L),gy=(f+b)/2,k=snap?1:1-Math.exp(-dt*13);
  v.pitch+=(-Math.atan2(f-b,2*L)-v.pitch)*k;let rr;if(v.K.two)rr=-Math.atan((v.yr||0)*v.v/9.81)*.95;else{const w=.75;rr=Math.atan2(ground(v.x+c*w,v.z-s*w)-ground(v.x-c*w,v.z+s*w),2*w)}v.roll+=(rr-v.roll)*(snap?1:1-Math.exp(-dt*(v.K.two?8:12)));
  if(snap||v.y<gy){if(!snap&&v.b!==undefined&&v.y>-1e8)v.b=clamp((v.b||0)-(gy-v.y)*.75,-.16,.16);v.y=gy;if(snap){v.vy=0;v.b=0;v.bv=0}}v.gy=gy;
  _e.set(v.pitch+(v.ap||0),v.a,v.roll+(v.ar||0),'YXZ');v.g.matrix.compose(_v.set(v.x,v.y+(v.b||0),v.z),_q.setFromEuler(_e),_s.set(1,1,1));_e.order='XYZ';v.g.matrixWorldNeedsUpdate=true;
  if(v.wh.length)for(const w of v.wh){if(w.sw){w.rotation.set(-.42,0,-v.steer*1.7);continue}if(w.crank)w.rotation.x=v.ped||0;else{w.rotation.x=v.spin/w.position.y;if(w.sw){w.rotation.set(-.42,0,-v.steer*1.7);continue}w.rotation.y=w.front?v.steer*v.K.st/(1+Math.abs(v.v)*.07):0}}
}
function riders(v){if(v.riders)for(const p of v.riders){p.base=v.g.matrix;p.x=v.x;p.z=v.z}}
const rider=(o={})=>person(Object.assign({pose:'ride',helmet:pick(['#d8322f','#f2c12e','#e9e9e4','#2f7dc0']),oy:.98,oz:-.2,skirt:0},o));

// ---------- traffic and pedestrians
const cars=[],peds=[],NCAR=[10,16,26][Q],NPED=[16,26,44][Q];
const SG=140,SAMP=new Map(),SEGS=new Map(),sk=(i,j)=>(i+400)*1000+j+400,push2=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
function indexRoads(){for(const e of EDGES){for(let s=8;s<e.len-4;s+=16){const q=at(e,s);push2(SAMP,sk(Math.floor(q[0]/SG),Math.floor(q[1]/SG)),[e,s])}
  for(let i=1;i<e.p.length;i++){const p=e.p[i-1],q=e.p[i],n=Math.ceil((e.L[i]-e.L[i-1])/70),d=new Set();for(let k=0;k<=n;k++)d.add(sk(Math.floor(lerp(p[0],q[0],k/n)/SG),Math.floor(lerp(p[1],q[1],k/n)/SG)));for(const k of d)push2(SEGS,k,[e,i])}}}
function nearEdge(x,z,r0,r1,main){for(let t=0;t<44;t++){const a=Math.random()*6.2832,r=Math.sqrt(lerp(r0*r0,r1*r1,Math.random())),L=SAMP.get(sk(Math.floor((x+Math.cos(a)*r)/SG),Math.floor((z+Math.sin(a)*r)/SG)));if(!L)continue;let[e,s]=L[Math.random()*L.length|0];if(main&&e.k!=2&&t<30&&Math.random()<.8)continue;s+=Math.random()*12-6;const q=at(e,s),d=Math.hypot(q[0]-x,q[1]-z);if(d>r0*.8&&d<r1*1.15)return{e,s:clamp(s,0,e.len),q}}return null}
const seen=(x,z)=>{const dx=x-cam.position.x,dz=z-cam.position.z,d=Math.hypot(dx,dz);cam.getWorldDirection(_v);return d<230&&(dx*_v.x+dz*_v.z)/d>.5};
const laneO=(e,l)=>e.ow?.9:e.k==2?(e.x?(l?6.8:3.1):2.55):e.asp?1.85:1.3;
function spawnCar(first){if(P.z>TZ0)return;const n=nearEdge(P.x,P.z,first?25:110,360,true);if(!n||n.e.ped||!first&&seen(n.q[0],n.q[1]))return;const dir=n.e.ow?1:Math.random()<.5?1:-1,k=Math.random(),kind0=k<.32?'moto':k<.6?'car':k<.7?'suv':k<.78?'pickup':k<.83?'bus':k<.9?'coaster':k<.93&&n.e.k==2?'coach':k<.96?'police':'pmoto',_p=/^p(o|m)/.test(kind0)&&cars.filter(c=>c.kind=='police'||c.kind=='pmoto').length>1,kind=_p?'car':kind0,lane=Math.random()<.5?1:0,o=laneO(n.e,lane);
  const v=vehicle(kind,n.q[0]-n.q[3]*o*dir,n.q[1]+n.q[2]*o*dir,Math.atan2(n.q[2]*dir,n.q[3]*dir),kind=='police'||kind=='pmoto'?'#f4f5f3':kind=='coach'?pick(['#3d7fc4','#e9e7df','#2d8f5a']):kind=='moto'?pick(['#c8242b','#1c1d22','#2456a4']):kind=='bus'?pick(['#eceae4','#dfe6ea','#d9d2bf']):0,0,kind=='car'?pick(['hatch','sedan','sedan','cityL']):kind=='suv'?'suvL':0);v.lane=lane;
  Object.assign(v,{e:n.e,s:n.s,dir,want:(n.e.k==2?9.5:6)+Math.random()*3.5,stuck:0});if(kind=='pmoto')v.riders=[rider({model:'police',helmet:'#f4f5f3'})];if(kind=='moto'){v.riders=[rider({top:pick(TOP),vest:'#d8322f'})];if(Math.random()<.5)v.riders.push(rider({oz:-.62,oy:1,pill:1}))}cars.push(v)}
function laneGo(v,dt,speed){   // follow the lane, pick a new road at each junction
  if(v.pull>0){v.pull-=dt;v.pl=Math.min(1.7,(v.pl||0)+dt*3);speed*=.45}else if(v.pl>0)v.pl=Math.max(0,v.pl-dt);const e=v.e,o=(laneO(e,v.lane)+(v.pl||0))*v.dir;let q=at(e,v.s+v.dir*(4+v.v*.45)),tx=q[0]-q[3]*o,tz=q[1]+q[2]*o,want=Math.atan2(tx-v.x,tz-v.z),da=Math.atan2(Math.sin(want-v.a),Math.cos(want-v.a));
  const c=at(e,v.s),off=Math.hypot(c[0]-v.x,c[1]-v.z);v.steer=clamp(da*1.6,-1,1);v.a+=clamp(da,-1,1)*dt*3.2;const lim=speed*clamp(1.15-Math.abs(da),.3,1);v.v+=clamp(lim-v.v,-14*dt,4*dt);v.x+=Math.sin(v.a)*v.v*dt;v.z+=Math.cos(v.a)*v.v*dt;v.s+=v.dir*v.v*dt*(off>9?.25:1);
  if(v.s<=0||v.s>=e.len){const n=v.dir>0?e.b:e.a,opt=ADJ[n].filter(i=>{const g=EDGES[i];return g!=e&&(g.len>12||g.ow)&&!g.ped&&!(g.ow&&g.b==n)}),main=opt.filter(i=>EDGES[i].k==2),ring=e.ow&&opt.find(i=>EDGES[i].ow),i=ring!==undefined&&ring!==false&&Math.random()<.45?ring:main.length&&Math.random()<.8?pick(main):opt.length?pick(opt):-1;if(i<0){if(e.ow){v.s=e.len*.5;return}v.dir*=-1;v.s=clamp(v.s,1,e.len-1);v.a+=Math.PI;return}const g=EDGES[i];v.dir=g.a==n?1:-1;v.e=g;v.s=v.dir>0?.1:g.len-.1}
}
function traffic(dt){
  if(cars.length<NCAR&&Math.random()<.3)spawnCar();
  for(let i=cars.length-1;i>=0;i--){const v=cars[i],d=Math.hypot(v.x-P.x,v.z-P.z);if(v.kn&&d<430&&!(v.wreck&&d>85&&!seen(v.x,v.z))){knTick(v,dt);continue}if(v.wreck||d>430||v.stuck>9&&!seen(v.x,v.z)){drop(v);cars.splice(i,1);continue}
    let sp=v.want;const s=Math.sin(v.a),c=Math.cos(v.a),chk=(x,z)=>{const dx=x-v.x,dz=z-v.z,f=dx*s+dz*c,r=Math.abs(dx*c-dz*s);if(f>0&&f<7+v.v*.9&&r<1.9)sp=Math.min(sp,Math.max(0,(f-5.5)*1.1))};
    if(d<45)chk(P.x,P.z);for(const o of cars)if(o!=v)chk(o.x,o.z);if(chaser)chk(chaser.x,chaser.z);if(stopS)chk(stopS.v.x,stopS.v.z);for(const p of peds)if(!p.walkside)chk(p.x,p.z);let hold=0;{const e=v.e,n=v.dir>0?e.b:e.a,D=v.dir>0?e.len-v.s:v.s,st=(v.dir>0?e.len-e.t1:e.t0)+7;if(e.k==2&&SIGNALS.has(n)&&D>st-2&&D<st+5+v.v*v.v/8&&sigState(n,e.i)!='g'){sp=Math.min(sp,Math.max(0,(D-st)*.85));hold=1}for(const z of e.zeb){const f=(z-v.s)*v.dir;if(f>2.5&&f<17&&peds.some(p=>p.cross&&p.e==e&&Math.abs(p.s-z)<2)){sp=Math.min(sp,Math.max(0,(f-5.5)*.8));hold=1}}}
    if(v.panic>0){v.panic-=dt;sp=18}v.stuck=v.v<.4&&!hold?v.stuck+dt:0;if(v.stuck>5)sp=Math.max(sp,3);laneGo(v,dt,sp);v.y=-1e9;place(v);riders(v)}
}
function spawnPed(first){if(P.z>TZ0)return;const n=nearEdge(P.x,P.z,first?6:45,150);if(!n||n.e.ow||n.e.t1-n.e.t0<8||!first&&seen(n.q[0],n.q[1]))return;const p=person({bag:Math.random()<.06?pick(TOP):0});Object.assign(p,{e:n.e,s:clamp(n.s,n.e.t0+1,n.e.t1-1),dir:Math.random()<.5?1:-1,side:Math.random()<.5?1:-1,want:1.05+Math.random()*.5,off:Math.random(),dodge:0,walkside:1});p.lat=pedLat(p);pedPos(p,1);peds.push(p)}
const pedLat=p=>p.side*(p.e.ped?.6+p.off*3.2:p.e.k==2?6.7+p.e.x+p.off*.95:p.e.asp?4.5+p.off*.9:3.15+p.off*.6);
const halfW=e=>e.k==3?7:e.ow?4.8:e.k==2?5.35+(e.x||0):e.asp?3.7:2.8,paveY=e=>e.k==2&&!e.ow?.45:e.asp?.37:.2;
function walkY(x,z,e,lat){if(z>TZ0)return ground(x,z);if(!e){const n=nearestRoad(x,z);e=n.e;lat=n.d}const h=H(x,z),l=Math.abs(lat),w=halfW(e);if(e.ped)return h+LIFT[roadAt(x,z)];if(l<w-.05)return h+(e.k==2?.28:.21);if(l<w+(e.k==2?3.1:e.asp?2.3:1.3)){const t=roadAt(x,z);return h+(t==2&&e.k!=2?.28:paveY(e))}return h+.08}
function pedPos(p,k){const q=at(p.e,p.s),X=q[0]-q[3]*p.lat,Z=q[1]+q[2]*p.lat;p.x=lerp(p.x,X,k);p.z=lerp(p.z,Z,k);const a=p.cross?Math.atan2(-q[3]*p.cross.d,q[2]*p.cross.d):Math.atan2(q[2]*p.dir,q[3]*p.dir),d=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));p.a+=d*(k==1?1:.16);const Y=walkY(p.x,p.z,p.e,p.lat);p.y=k==1||p.y===undefined||Math.abs(Y-p.y)>1?Y:p.y+(Y-p.y)*.35}
function pedCorner(p){         // at a corner, follow the pavement round without stepping into the road
  const n=p.dir>0?p.e.b:p.e.a,ang=e=>{const o=e.a==n,q=at(e,o?Math.min(10,e.len):Math.max(0,e.len-10));return Math.atan2(q[1]-C.nodes[n][1],q[0]-C.nodes[n][0])},out=p.e.a==n,sO=out?p.side:-p.side,a0=ang(p.e);let b=null,bd=9;
  for(const i of ADJ[n]){const e=EDGES[i];if(e==p.e||e.t1-e.t0<4||e.ow)continue;let d=(ang(e)-a0)*sO;d=((d%6.2832)+6.2832)%6.2832;if(d<bd){bd=d;b=e}}
  if(!b||Math.random()<.25){p.dir*=-1;return}const o=b.a==n;p.e=b;p.dir=o?1:-1;p.s=o?b.t0+.5:b.t1-.5;p.side=o?-sO:sO;p.lat=pedLat(p);p.turn=1.2}
function walkers(dt){
  if(peds.length<NPED&&Math.random()<.4)spawnPed();
  for(let i=peds.length-1;i>=0;i--){const p=peds[i],dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz)||.01;if(d>190){people.splice(people.indexOf(p),1);peds.splice(i,1);continue}
    if(p.down>0){p.down-=dt;p.v=0;if(p.down<=0){p.pose='walk';p.cross=null;p.dodge=1.6;p.dx=dx/d;p.dz=dz/d}continue}
    const v=P.car,sp=v?Math.abs(v.v):0;
    if(v&&sp>5&&d<4+sp*.5&&p.dodge<=0){const f=dx*Math.sin(v.a)+dz*Math.cos(v.a),r=dx*Math.cos(v.a)-dz*Math.sin(v.a);if(f>0&&Math.abs(r)<v.K.r+1.3){p.dodge=.9;const sg=r<0?-1:1;p.dx=Math.cos(v.a)*sg;p.dz=-Math.sin(v.a)*sg;if(Math.random()<.4)say3(p,pick(['Eh!','Buhoro!','Watch it!','Slow down!']))}}
    if(v&&sp>3&&d<v.K.r+.4&&!(p.down>0)){p.down=3;p.pose='fall';v.v*=.6;sfx.thud(.7);addHeat(1);hurtFare(18);infringe('hit','You hit someone. Stop and look where you’re going.',30,20000);continue}
    if(p.dodge>0){p.dodge-=dt;p.v=4.2;p.walkside=0;p.x+=p.dx*4.2*dt;p.z+=p.dz*4.2*dt;const o=pushOut(p.x,p.z,.35);p.x=o[0];p.z=o[1];p.a=Math.atan2(p.dx,p.dz);p.y=walkY(p.x,p.z);if(p.dodge<=0)p.turn=2}
    else if(p.cross){const c=p.cross;if(c.w>0){c.w-=dt;p.v=0;if(c.w<=0){const q=at(p.e,p.s),near=o=>{const x=o.x-q[0],z=o.z-q[1],s=Math.abs(o.v);return s>4&&Math.hypot(x,z)<7+s*1.5};if(c.n++<9&&(cars.some(near)||(v&&near(v))))c.w=.7}}else{p.walkside=0;p.v=1.55;p.lat+=c.d*1.55*dt;if(p.lat*c.d>=Math.abs(pedLat(p))){p.side=c.d;p.lat=pedLat(p);p.cross=null}}pedPos(p,Math.min(1,dt*8))}
    else{p.walkside=1;p.v=p.want;const s0=p.s;p.s+=p.dir*p.want*dt;for(const z of p.e.zeb)if((s0-z)*(p.s-z)<=0&&Math.random()<.3){p.s=z;p.cross={d:-p.side,w:.6,n:0};break}
      if(!p.cross&&(p.s<p.e.t0+.5&&p.dir<0||p.s>p.e.t1-.5&&p.dir>0))pedCorner(p);if(p.turn>0)p.turn-=dt;pedPos(p,p.turn>0?Math.min(1,dt*2.4):Math.min(1,dt*7))}
    p.ph+=p.v*dt*4.1}
}

// ---------- player
const P={x:0,z:0,y:0,a:0,car:null,body:null},IN={x:0,y:0,gas:0,brake:0,hand:0},keys={};let moto,camYaw=0,camPitch=.24,camFree=0,camD=7,shake=0,crashT=0;
let steerMode='stick',steerIn=0,view=0;
function readKeys(){if(flyS)return{x:0,y:0,hand:1,run:0,fast:0,tilt:0};const k=keys,m=P.car&&MOBILE&&steerMode!='stick'?steerMode:'',kx=(k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0),x=kx||(P.car&&steerMode!='stick'&&steerIn?steerIn:-stick.x),y=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);
  return{x:clamp(x,-1,1),y:clamp(y-stick.y*(P.car?0:1)+(touch.gas?1:0)-(touch.brake?1:0),-1,1),hand:k.Space||touch.hand||0,run:k.ShiftLeft||k.ShiftRight||stick.m>.92,fast:!kx&&(steerMode=='wheel'||steerMode=='tilt'),tilt:steerMode=='tilt'&&!kx}}
const stick={x:0,y:0,m:0},touch={};
// One stick position always means one amount of cornering force, whatever the speed, so the car never snaps or slides away by surprise.
const GRIP=[.74,.93,1,.96,.95,.84];
function trkNear(v){const p=TRK.p,n=p.length-1;let i=v.ti,b=1e9,k=0;if(i===undefined||Math.hypot(p[i][0]-v.x,p[i][1]-v.z)>70){for(let j=0;j<n;j+=3){const d=Math.hypot(p[j][0]-v.x,p[j][1]-v.z);if(d<b){b=d;k=j}}i=k}b=1e9;for(let j=-9;j<=9;j++){const m=(i+j+n)%n,d=Math.hypot(p[m][0]-v.x,p[m][1]-v.z);if(d<b){b=d;k=m}}v.ti=k;const A=p[k],B=p[(k+1)%n],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,X=v.x-A[0],Z=v.z-A[1],t=X*ux+Z*uz;return{s:(TRK.L[k]+t+TRK.len)%TRK.len,o:-X*uz+Z*ux,ux,uz}}
function helpDrive(v,I){            // driving help: keeps you straight on the road, and on the circuit slows you for the bend and leans you into it
  if(save.help===0||v!=P.car||auto||I.hand)return I;const av=Math.abs(v.v);
  if(v.kind=='race'&&v.z>TZ0){const q=trkNear(v),L=TRK.len,lk=7+av*.42,f=at(TRK,(q.s+lk)%L),ln=RC?RC.line(q.s+lk):0,o=RC?clamp(lerp(q.o,ln,Math.abs(I.x)>.12?.15:.55),-5.2,5.2):clamp(q.o,-3.6,3.6)*.8,tx=f[0]-f[3]*o,tz=f[1]+f[2]*o,w=Math.atan2(tx-v.x,tz-v.z),e=Math.atan2(Math.sin(w-v.a),Math.cos(w-v.a));let vm=99;if(RC)vm=Math.min(RC.spd(q.s+av*.12),RC.spd(q.s+av*.3)+3)*.965*(v.gk||1)*(1-WET.uW.value*.04);else for(let d=6;d<av*2.4+25;d+=9){const c=Math.abs(TRK.curv((q.s+d)%L)),u=Math.sqrt(27/Math.max(c,.0006));vm=Math.min(vm,Math.sqrt(u*u+2*17*Math.max(0,d-6)))}
    const st=clamp(e*3.1,-1,1),own=Math.min(1,Math.abs(I.x)*1.25),out=Math.abs(q.o)>5.4?.35:0;let y=I.y;if(av>vm)y=Math.min(y,-clamp((av-vm)*.22,.15,1));P.brk=av>vm+1;return{...I,x:clamp(I.x*.62+st*(1-own*.55+out),-1,1),y}}
  const r=P.nr;if(r&&r.e&&!r.e.ped&&Math.abs(I.x)<.1&&av>4&&r.d<9){const q=at(r.e,r.s);let w=Math.atan2(q[2],q[3]);if(Math.cos(w-v.a)<0)w+=Math.PI;const e=Math.atan2(Math.sin(w-v.a),Math.cos(w-v.a));if(Math.abs(e)<.5)return{...I,x:clamp(e*1.5,-.5,.5),soft:1}}
  return I}
function drive(v,dt,I){
  I=helpDrive(v,I);const K=v.K,on=roadAt(v.x,v.z),mu=GRIP[on]*(1-WET.uW.value*.1)*(v.gk||1),nos=v.nos>0?1.65:1,s=Math.sin(v.a),c=Math.cos(v.a),h1=H(v.x+s*2,v.z+c*2),h0=H(v.x-s*2,v.z-c*2),sl=Math.sin(Math.atan2(h1-h0,4)),air=v.y>(v.gy===undefined?v.y:v.gy)+.12,V=v.v,av=Math.abs(V);
  v.th=(v.th||0)+(I.y-(v.th||0))*Math.min(1,dt*(Math.abs(I.y)<Math.abs(v.th||0)?11:6.5));const th=Math.abs(v.th)<.02?0:v.th;
  let a=0;if(!air){if(th>0)a=V<-.3?9*mu:Math.min(K.acc*mu*(nos>1?1.25:1),K.pow*nos*(1-.42*(v.dmg||0))/Math.max(av,3))*th;else if(th<0)a=V>.4?-9.2*(K.grip||1)*mu*-th:Math.max(-3.2,-K.acc)*(av<6?1:0)*-th;else a=-Math.sign(V)*Math.min(av/dt,K.two?.9:1.1);if(I.hand&&av>.1)a-=Math.sign(V)*Math.min(av/dt,6.2*mu);a-=9.81*sl*(I.y||av>.7?.85:0);a-=Math.sign(V)*(on?.12:av*.035+.6)*(av>.3?1:0)}
  a-=K.drag*V*av;v.v+=a*dt;v.br=I.y<0&&V>.4||I.hand?1:0;if(!I.y&&Math.abs(v.v)<.12)v.v=0;
  const X=Math.sign(I.x)*Math.pow(Math.abs(I.x),I.fast||I.soft?1:1.25),toC=Math.abs(X)<Math.abs(v.steer)||X*v.steer<0;v.steer+=clamp(X-v.steer,-1,1)*(1-Math.exp(-dt*(I.fast?13:toC?10:6.2-Math.min(2,av*.035))));
  const gl=mu*(K.grip?K.grip*10.4*(1+av*.0065):K.two?8.2:9.4),mx=Math.min(K.st,Math.atan(gl*1.02*K.wb/Math.max(av*av,9)));let yr=v.v*Math.tan(v.steer*mx)/K.wb*(I.hand&&av>5?1.75:1);v.yr=(v.yr||0)+(yr-(v.yr||0))*(1-Math.exp(-dt*(air?0:K.two?8:11)));v.a+=v.yr*dt;
  const lt=I.hand&&av>4?-v.yr*v.v*.5:-v.yr*Math.abs(v.v)*.012;v.lat+=(lt-v.lat)*(1-Math.exp(-dt*(I.hand?2.8:6)));v.skid=!air&&av>6&&(I.hand||I.y<-.75&&av>14&&!K.grip||Math.abs(v.steer)>.93&&av>17&&!K.grip)&&on;
  v.x+=(Math.sin(v.a)*v.v+Math.cos(v.a)*v.lat)*dt;v.z+=(Math.cos(v.a)*v.v-Math.sin(v.a)*v.lat)*dt;v.spin+=(I.hand&&av>3?0:v.v)*dt;if(v.kind=='bike')v.ped=(v.ped||0)+(I.y>0?Math.max(2.5,v.v*1.05):0)*dt;
  let wall=0;if(v.z>TZ0&&TRK.wide&&v.kind=='race'){const q=trkNear(v),k=Math.sign(q.o)||1,lim=TRK.wide(q.s,k)-1.15,ex=Math.abs(q.o)-lim;if(ex>0){v.x+=q.uz*k*ex;v.z-=q.ux*k*ex;let w=Math.atan2(q.ux,q.uz);if(Math.cos(w-v.a)<0)w+=Math.PI;const e=Math.atan2(Math.sin(w-v.a),Math.cos(w-v.a)),in_=Math.abs(Math.sin(e));v.a+=e*Math.min(1,dt*9);wall=in_*Math.abs(v.v)*.55;if(wall>4){v.hx=v.x-q.uz*k*.9+Math.sin(v.a)*1.6;v.hz=v.z+q.ux*k*.9+Math.cos(v.a)*1.6}v.v*=1-Math.min(.5,in_*1.1)*Math.min(1,dt*16);v.yr*=.6}}
  v.ap=(v.ap||0)+((K.two?0:clamp(-a*.0062,-.05,.06))-(v.ap||0))*Math.min(1,dt*7);v.ar=(v.ar||0)+((K.two?0:clamp(v.yr*v.v*.0058,-.06,.06))-(v.ar||0))*Math.min(1,dt*6);v.bv=((v.bv||0)-(v.b||0)*150*dt)*Math.exp(-dt*11);v.b=clamp((v.b||0)+v.bv*dt,-.18,.14);
  v.vy=(v.vy||0)-9.81*dt;v.y+=v.vy*dt;const gy=(ground(v.x+s*K.wb*.5,v.z+c*K.wb*.5)+ground(v.x-s*K.wb*.5,v.z-c*K.wb*.5))/2,fall=v.vy;if(v.y<=gy+.02){v.vy=clamp((h1-h0)/4*v.v,-14,7);if(fall<v.vy-3){v.bv-=clamp((v.vy-fall)*.35,0,2.6);if(v==P.car&&fall-v.vy<-4.5){shake=Math.min(.35,(v.vy-fall)*.04);sfx.thud(.35)}}}
  let hit=wall;for(const o of K.two?[.3]:[K.len*.5,-K.len*.5]){const fx=v.x+Math.sin(v.a)*o,fz=v.z+Math.cos(v.a)*o,q=pushOut(fx,fz,K.r);if(q[2]){const nx=q[0]-fx,nz=q[1]-fz,l=Math.hypot(nx,nz)||1,into=-(nx*Math.sin(v.a)+nz*Math.cos(v.a))/l*Math.sign(v.v||1);v.x+=nx;v.z+=nz;if(into>.12){if(into*Math.abs(v.v)>hit){v.hx=fx+Math.sin(v.a)*.35*Math.sign(o);v.hz=fz+Math.cos(v.a)*.35*Math.sign(o)}hit=Math.max(hit,into*Math.abs(v.v));v.v*=1-into*.95*Math.min(1,dt*22);if(into<.8&&!K.two)v.a+=Math.sign(nx*Math.cos(v.a)-nz*Math.sin(v.a))*(1-into)*Math.min(.03,av*.002)}}
    for(const u of near(fx,fz)){if(!u.cr||u.dead)continue;const dx=fx-u.x,dz=fz-u.z,d=Math.hypot(dx,dz),r=u.cr+K.r*.82;if(d>r)continue;if(u.soft&&av>3.2){knock(u,Math.sin(v.a)*v.v,Math.cos(v.a)*v.v);v.v*=.86;if(v==P.car){sfx.thud(.4);shake=.12;infringe('prop','That was city property.',4,5000)}}else{const into=-(dx*Math.sin(v.a)+dz*Math.cos(v.a))/(d||1)*Math.sign(v.v||1);v.x+=dx/(d||1)*(r-d);v.z+=dz/(d||1)*(r-d);if(into>.1){v.hx=(fx+u.x)/2;v.hz=(fz+u.z)/2;hit=Math.max(hit,into*av);v.v*=into>.6?-.12:.8}}}}
  if(v.z>TZ0)trackClamp(v);else{v.x=clamp(v.x,-C.W+12,C.E-12);v.z=clamp(v.z,-C.H+12,C.H-12)}place(v,0,dt);return hit;
}
function onCrash(p){if(P.car&&P.car.K.two&&p>10&&!(P.fallT>0)&&!story.lock){P.fallT=2.2;P.car.v*=.1;toast(pick(['Down you go. Good thing about the helmet.','Ouch. Take a breath, get back on.']))}if(p>9)infringe('crash','Crash. Keep more distance.',8,0);if(p<5||crashT>0)return;if(P.car&&!P.car.K.two)hurt(P.car,p,P.car.hx===undefined?P.car.x+Math.sin(P.car.a)*2:P.car.hx,P.car.hz===undefined?P.car.z+Math.cos(P.car.a)*2:P.car.hz);brokeClean();if(trip)trip.crash++;navigator.vibrate&&navigator.vibrate(Math.min(60,p*4));crashT=.7;shake=Math.min(.6,p*.035);sfx.thud(Math.min(1,p/16));hurtFare(p*.9)}
function player(dt){
  P.fallT=(P.fallT||0)-dt;let I=paused||dlg||stopS&&stopS.st!='back'||P.fallT>0||P.car&&P.car.wreck?{x:0,y:0,hand:1}:readKeys();if(auto&&!dlg){if(Math.abs(I.x)>.35&&!I.tilt||Math.abs(I.y)>.3||I.hand){setAuto(false);toast('You have the controls')}else if(P.car){I=autoInput(dt);if(chaser&&Math.hypot(chaser.x-P.x,chaser.z-P.z)<55)I={...I,y:P.car.v>1?-.55:0,hand:P.car.v>1?0:1}}}crashT-=dt;const v=P.car;
  if(v){const wantN=!v.K.two&&I.y>0&&(touch.nos||keys.ShiftLeft||keys.KeyN)&&!auto;v.nosT=v.nosT===undefined?1:v.nosT;if(wantN&&v.nosT>.02&&(v.nos>0||v.nosT>.2)){if(!(v.nos>0))sfx.noise(.5,900,.3);v.nos=1;v.nosT=Math.max(0,v.nosT-dt/3.2)}else{v.nos=0;v.nosT=Math.min(1,v.nosT+dt/16)}const nS=Math.min(5,Math.ceil(Math.abs(v.v)*dt/.9)||1);let hitP=0;if(v.pit)pitMove(v,dt);else for(let i=0;i<nS;i++)hitP=Math.max(hitP,drive(v,dt/nS,I));onCrash(hitP);if(race)for(const o of rivals){const r=raceBump(v,o);if(r>3)onCrash(r)}else for(const o of cars)if(Math.abs(o.x-v.x)<7&&Math.abs(o.z-v.z)<7){const r=bump(v,o);if(r>3){onCrash(r);if(r>9)o.panic=3}}
    P.x=v.x;P.z=v.z;P.y=v.y;P.a=v.a;const b=P.body;b.vest=0;b.pose=v.kind=='bike'?'bike':v.kind=='moto'?'ride':'sit';b.hide=!v.K.two;b.ped=v.ped;b.base=v.g.matrix;b.oy=v.K.oy;b.oz=v.K.oz;b.x=v.x;b.z=v.z;b.v=0;if(P.fallT>0&&v.K.two){b.pose='fall';b.base=null;b.x=v.x+Math.cos(v.a)*1.1;b.z=v.z-Math.sin(v.a)*1.1;b.y=ground(b.x,b.z);b.a=v.a}riders(v)}
  else{const b=P.body,m=Math.min(1,Math.hypot(I.x,I.y)),sp=m*(I.run?6.4:3.1);b.base=null;b.hide=false;b.pose='walk';b.helmet=0;if(m>.05){const w=Math.atan2(I.x,I.y)+camYaw,d=Math.atan2(Math.sin(w-P.a),Math.cos(w-P.a));P.a+=d*Math.min(1,dt*10)}b.v+=(sp-b.v)*Math.min(1,dt*9);
    const o=pushOut(P.x+Math.sin(P.a)*b.v*dt,P.z+Math.cos(P.a)*b.v*dt,.38);P.x=o[0];P.z=o[1];if(P.z>TZ0)trackClamp(P);else{P.x=clamp(P.x,-C.W+5,C.E-5);P.z=clamp(P.z,-C.H+5,C.H-5)}for(const c of cars.concat(moto)){const dx=P.x-c.x,dz=P.z-c.z,d=Math.hypot(dx,dz),R=c.K.r+.3;if(d<R&&d>.01){P.x+=dx/d*(R-d);P.z+=dz/d*(R-d)}}
    P.y=walkY(P.x,P.z);b.x=P.x;b.z=P.z;b.y=P.y;b.a=P.a;b.ph+=b.v*dt*(b.v>4?2.4:3.9)}
}
let camY;
function camera(dt){
  if(race&&raceCam(dt))return;
  const nr=view==2&&P.car&&P.car.kind=='race'?.17:.4;if(cam.near!=nr){cam.near=nr;cam.updateProjectionMatrix()}
  if(view>=2&&P.car){const v=P.car,s=Math.sin(v.a),c=Math.cos(v.a),two=v.K.two,rc=v.kind=='race',m=rc?view:2;shake*=Math.exp(-dt*6);const look=camFree>0?camYaw:v.a+(v.yr||0)*(m==2?.16:.07);camYaw=camFree>0?camYaw:v.a;camFree-=dt;const[f,y,dn]=m==3?[-.78,1.16,.9]:m==4?[1.95,1.0,0]:two?[.28,1.62,1.4]:rc?[.07,.875,3.0]:[.35,1.22,1.4],L=m==4?[.95,1]:[0,0],j=(Math.random()-.5)*shake;
    cam.up.set(0,1,0);cam.position.set(v.x+s*f+c*L[0]+j,v.y+(v.b||0)+y-Math.tan(v.pitch)*f,v.z+c*f-s*L[0]);if(m==4)cam.lookAt(v.x-s*.12,v.y+(v.b||0)+.76,v.z-c*.12);else{cam.lookAt(cam.position.x+Math.sin(look)*20,cam.position.y-Math.tan(v.pitch)*20-dn,cam.position.z+Math.cos(look)*20);if(rc)cam.rotateZ((v.ar||0)*.5)}
    const F=(innerHeight>innerWidth?m==4?58:80:m==4?40:rc?68:66)+(m==4?0:Math.min(8,Math.abs(v.v)*.09));if(Math.abs(cam.fov-F)>.3){cam.fov+=(F-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix()}return}
  const v=P.car,sp=v?Math.abs(v.v):0;camFree-=dt;if(camFree<0&&(v?sp>1.5:0)){const d=Math.atan2(Math.sin(P.a-camYaw),Math.cos(P.a-camYaw));camYaw+=d*(1-Math.exp(-dt*(2.4+sp*.075)));camPitch+=((view==1?.46:.17)-camPitch)*Math.min(1,dt*2)}
  const por=innerHeight>innerWidth,D=(v?(v.K.two?4.7:v.kind=='bus'?8:v.kind=='race'?5.4:5.9)+Math.min(sp,45)*.045:4.1)*(por?1.18:1)*(view==1?1.75:1),ty=(camY=camY===undefined||Math.abs(camY-P.y)>3?P.y:camY+(P.y-camY)*(1-Math.exp(-dt*9)))+(v?v.kind=='race'?1.2:1.55:1.6);camD+=(D-camD)*Math.min(1,dt*4);let d=camD;const cp=Math.cos(camPitch),sx=-Math.sin(camYaw)*cp,sz=-Math.cos(camYaw)*cp,sy=Math.sin(camPitch);
  for(let t=1;t<=camD;t+=.45)if(solidTop(P.x+sx*t,P.z+sz*t)>ty+sy*t-.2){d=Math.max(1.3,t-.6);break}if(d<camD)camD=d;
  shake*=Math.exp(-dt*6);const x=P.x+sx*d,z=P.z+sz*d;cam.position.set(x+(Math.random()-.5)*shake,Math.max(H(x,z)+.7,ty+sy*d)+(Math.random()-.5)*shake,z);cam.lookAt(P.x-sx*2.5,ty+(innerHeight<480&&v?-.75:.35),P.z-sz*2.5);
  const f=(por?66:56)+Math.min(sp,60)*.42+(v&&v.nos>0?7:0);if(Math.abs(cam.fov-f)>.2){cam.fov+=(f-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix()}
}
function interact(){
  if(!paused&&!dlg&&homeNear())return sleepHome();
  if(AIR)return openFly();const pn=!P.car&&!fareNear&&!dlg&&planeNear();if(pn&&!paused)return startFly(pn.kind);
  if(flyS)return land();
  if(paused)return;if(auto)setAuto(false);if(dlg){dlgNext();return}if(fareNear){takeFare(fareNear);return}
  if(P.car){const v=P.car;if(Math.abs(v.v)>4){toast('Slow down to get off');return}const o=pushOut(v.x+Math.cos(v.a)*(v.K.r+.8),v.z-Math.sin(v.a)*(v.K.r+.8),.4);P.car=null;v.v=0;v.steer=0;place(v,1);P.x=o[0];P.z=o[1];P.body.helmet=0;camFree=.5;return}
  const v=rideNear();if(!v)return;
  if(v!=moto&&cars.includes(v)){cars.splice(cars.indexOf(v),1);const n=v.riders?v.riders.splice(0):[person({x:v.x,z:v.z})];n.forEach((p,i)=>{p.base=null;p.pose='walk';p.helmet=0;p.x=v.x-Math.cos(v.a)*(1.6+i);p.z=v.z+Math.sin(v.a)*(1.6+i);const q=nearestRoad(p.x,p.z);Object.assign(p,{e:q.e,s:q.s,dir:1,side:1,off:.4,want:1.4,dodge:3,dx:-Math.cos(v.a),dz:Math.sin(v.a),walkside:0});peds.push(p);if(!i)say3(p,pick(['Hey! That’s mine!','Thief!','Come back!']))});v.riders=null;loose.push(v);addHeat(2)}
  P.car=v;v.v=0;gear();camFree=0;sfx.start();
}
const loose=[];
function rideNear(){let b,bd=3.4;for(const v of mode=='explore'?[moto]:[moto,...loose,...cars]){const d=Math.hypot(v.x-P.x,v.z-P.z)-(v.K.r-.7);if(d<bd&&Math.abs(v.v)<6){bd=d;b=v}}return b}
function nearestRoad(x,z,main){
  let b={d:1e9};const I=Math.floor(x/SG),J=Math.floor(z/SG),seg=([e,i])=>{if(main&&e.k!=2)return;const p=e.p[i-1],q=e.p[i],ex=q[0]-p[0],ez=q[1]-p[1],t=clamp(((x-p[0])*ex+(z-p[1])*ez)/(ex*ex+ez*ez||1),0,1),X=p[0]+ex*t,Z=p[1]+ez*t,d=Math.hypot(x-X,z-Z);if(d<b.d)b={d,e,s:e.L[i-1]+t*(e.L[i]-e.L[i-1]),x:X,z:Z,a:Math.atan2(ex,ez)}};
  for(let r=0;r<70;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))==r){const L=SEGS.get(sk(I+i,J+j));if(L)L.forEach(seg)}if(b.d<r*SG)break}return b}
function putPlayer(x,z,main=1,fx,fz){if(race&&z<TZ0)leaveRace();const q=main?nearestRoad(x,z,main):nearestDrive(x,z);if(fx!==undefined&&(fx-q.x)*Math.sin(q.a)+(fz-q.z)*Math.cos(q.a)<0)q.a+=Math.PI;P.car=moto;Object.assign(moto,{x:q.x+Math.cos(q.a)*-(q.e.x?6.4:2.4),z:q.z+Math.sin(q.a)*(q.e.x?6.4:2.4),a:q.a,v:0,lat:0,steer:0});place(moto,1);gear();P.x=moto.x;P.z=moto.z;P.y=moto.y;P.a=camYaw=q.a;camFree=0}

// ---------- pursuit: police after trouble, the black car in the story
let chaser=null,heat=0,calm=0,caught=0;
function addHeat(n,why){if(story.lock||race||auto||mode=='explore'&&!why)return;heat=Math.min(3,heat+n);calm=0;if(!chaser)startChase('police',typeof why=='string'?why:0)}
function startChase(type,why){if(stopS)return;if(type=='police'){chaser=polStart();if(chaser){chaser.why=why;toast('Police behind you. Pull over and stop.')}return}const q=type=='police'?nearEdge(P.x,P.z,45,110,true)||nearEdge(P.x,P.z,60,200,true):nearEdge(P.x,P.z,90,200,true);if(!q||q.e&&q.e.ped)return;chaser=vehicle(type=='police'?'police':'suv',q.q[0],q.q[1],0,type=='police'?'#f4f5f3':'#0b0c0f');Object.assign(chaser,{type,why,path:null,pt:0,lost:0,stuck:0});if(type=='police'){toast('Police! Stop, or get out of sight.')}}
function endChase(m){if(!chaser)return;drop(chaser);chaser=null;heat=0;caught=0;if(m)toast(m)}
function chase(dt){
  const v=chaser;if(!v)return;if(v.rail)return polChase(v,dt);const d=Math.hypot(v.x-P.x,v.z-P.z);v.pt-=dt;if(v.pt<0){v.pt=1;v.path=d>28?route(v.x,v.z,P.x,P.z):null;v.pi=1}
  let tx=P.x,tz=P.z;if(v.path){while(v.pi<v.path.length-1&&Math.hypot(v.path[v.pi][0]-v.x,v.path[v.pi][1]-v.z)<9+v.v*.3)v.pi++;[tx,tz]=v.path[Math.min(v.pi,v.path.length-1)]}
  const w=Math.atan2(tx-v.x,tz-v.z),da=Math.atan2(Math.sin(w-v.a),Math.cos(w-v.a)),ps=P.car?Math.abs(P.car.v):3;v.stuck=Math.abs(v.v)<1&&d>9?v.stuck+dt:0;if(v.stuck>1.4){v.back=.9;v.stuck=0}
  const lim=Math.max(9,Math.min(27,ps+4.5))*(Math.abs(da)>.7?.45:1);v.back=(v.back||0)-dt;const I=v.back>0?{x:-Math.sign(da),y:-1}:{x:clamp(da*2.2,-1,1),y:d<6?-1:v.v<lim?1:-.4};if(d<6&&v.v<1)I.y=0;drive(v,dt,I);
  for(const o of cars)bump(v,o);if(P.car){const r=bump(P.car,v);if(r>4)onCrash(r*.7)}
  if(v.bar){v.bar.material.color.setHex((clock*5|0)%2?0x2a62ff:0xff2030);sfx.siren(clamp(1-d/170,0,1)*.05)}
  if(d<(story.lock?8:10)&&ps<2.5&&!dlg){caught+=dt;if(caught>(story.lock?2.2:.9))story.lock?story.fail='They boxed you in.':policeStop(v)}else caught=Math.max(0,caught-dt);
  if(chaser){v.lost=d>170?v.lost+dt:Math.max(0,v.lost-dt*.5);if(v.lost>7&&!story.lock)endChase('They lost you.')}
}

// ---------- route finding
function route(x0,z0,x1,z1){
  const a=nearestRoad(x0,z0),b=nearestRoad(x1,z1),N=C.nodes.length,D=new Float64Array(N).fill(1e12),F=new Int32Array(N).fill(-1),W=e=>e.len*(e.k==2?1:routeMode=='main'?1.9:1),done=new Uint8Array(N);
  const slice=(e,s,t)=>{const o=[],n=Math.max(1,Math.ceil(Math.abs(t-s)/14));for(let i=0;i<=n;i++)o.push(at(e,lerp(s,t,i/n)).slice(0,2));return o};
  if(a.e==b.e)return[[x0,z0],...slice(a.e,a.s,b.s),[x1,z1]];
  D[a.e.a]=a.s;D[a.e.b]=Math.min(D[a.e.b],a.e.len-a.s);const Q=[a.e.a,a.e.b];
  while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(D[Q[i]]<D[Q[bi]])bi=i;const u=Q.splice(bi,1)[0];if(done[u])continue;done[u]=1;for(const i of ADJ[u]){const e=EDGES[i],v=e.a==u?e.b:e.a;if(e.ped||e.ow&&e.b==u)continue;const d=D[u]+W(e);if(d<D[v]){D[v]=d;F[v]=i;Q.push(v)}}}
  let u=D[b.e.a]+b.s<D[b.e.b]+b.e.len-b.s?b.e.a:b.e.b,tail=slice(b.e,u==b.e.a?0:b.e.len,b.s),out=[],g=0;
  while(F[u]>=0&&g++<N){const e=EDGES[F[u]],fw=e.b==u;out=slice(e,fw?0:e.len,fw?e.len:0).concat(out);u=fw?e.a:e.b}
  return[[x0,z0],...slice(a.e,a.s,u==a.e.a?0:a.e.len),...out,...tail,[x1,z1]];
}

// ---------- maps
let mapImg,target=null,gps=null,gpsT=0,way=null;const MK=Q<2?.28:.4;
const PLACES=[['Nyarugenge',30.0592,-1.9465],['Muhima',30.0588,-1.9402],['Kiyovu',30.0650,-1.9530],['Biryogo',30.0532,-1.9600],['Rwampara',30.0618,-1.9640],['Kimihurura',30.0835,-1.9560],['Kacyiru',30.0835,-1.9385],['Rugando',30.0925,-1.9605],['Gisozi',30.0640,-1.9292],['Nyarutarama',30.1035,-1.9365],['Gishushu',30.1020,-1.9535],['Remera',30.1130,-1.9595],['Kibagabaga',30.1140,-1.9350],['Kimironko',30.1240,-1.9470],['Nyamirambo',30.0450,-1.9770],['Gikondo',30.0760,-1.9735],['Kicukiro',30.1040,-1.9775]];
function paintMap(){const c=document.createElement('canvas');c.width=(C.W+C.E)*MK;c.height=2*C.H*MK;const g=c.getContext('2d');g.fillStyle='#2b2f32';g.fillRect(0,0,c.width,c.height);g.scale(MK,MK);g.translate(C.W,C.H);
  g.imageSmoothingEnabled=false;{const s=document.createElement('canvas');s.width=LW;s.height=LH;const q=s.getContext('2d'),I=q.createImageData(LW,LH),M={1:[34,49,36],2:[36,46,33],3:[42,62,38],4:[46,70,42],5:[38,58,40],6:[36,38,31],7:[31,50,54],8:[40,68,48],9:[56,58,62],10:[46,42,40],14:[36,52,42]};for(let i=0;i<LANDD.length;i++){const c=M[LANDD[i]]||[28,30,31];I.data.set([...c,255],i*4)}q.putImageData(I,0,0);g.drawImage(s,-C.W,-C.H,C.W+C.E,2*C.H)}g.fillStyle='#24505c';for(const[f,o]of C.water){g.beginPath();o.forEach(q=>g.lineTo(...q));g.fill()}g.fillStyle='#474b4d';for(const b of C.b){g.save();g.translate(b[0],b[1]);g.rotate(b[4]);g.fillRect(-b[2]/2,-b[3]/2,b[2],b[3]);g.restore()}for(const p of C.poly){g.beginPath();p[1].forEach(q=>g.lineTo(...q));g.fill()}
  g.lineCap=g.lineJoin='round';for(const k of[1,2])for(const e of EDGES)if(e.k==k){g.strokeStyle=e.ped?'#c7a6e8':k==2?'#f1efe9':e.s=='R'?'#c9a184':e.asp?'#cfd3d5':'#a9afb2';g.lineWidth=k==2?17+e.x*2.2:e.asp?10:7;g.beginPath();e.p.forEach(q=>g.lineTo(...q));g.stroke()}
  mapImg=c}
function drawMap(g,w,h,cx,cz,scale,rot,big){
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#23272a';g.fillRect(0,0,w,h);g.translate(w/2,big?h/2:h*.62);g.rotate(rot);g.scale(scale,scale);g.translate(-cx,-cz);if(cz>TZ0)drawTrackMap(g);else g.drawImage(mapImg,-C.W,-C.H,C.W+C.E,2*C.H);
  const u=devicePixelRatio/scale;if(gps){g.strokeStyle='#ff3b41';g.lineWidth=5*u;g.lineJoin='round';g.beginPath();gps.forEach(q=>g.lineTo(...q));g.stroke()}
  const dot=(x,z,r,c)=>{if(!big){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz),m=w*.43/scale;if(d>m){if(!c.edge)return;x=cx+dx/d*m;z=cz+dz/d*m}}g.beginPath();g.arc(x,z,r*u,0,7);g.fillStyle=c.c;g.fill();g.lineWidth=1.6*u;g.strokeStyle='#0c2521';g.stroke()};
  for(const f of fares)dot(f.x,f.z,4.5,{c:'#2fd0b5'});if(!P.car&&moto)dot(moto.x,moto.z,4,{c:'#fff',edge:1});if(save.home&&HOME)dot(HOME.x,HOME.z,6,{c:'#c9a876',edge:1});if(chaser)dot(chaser.x,chaser.z,5,{c:chaser.type=='police'?'#4f86ff':'#000',edge:1});if(target)dot(target.x,target.z,7,{c:'#ff4f7b',edge:1});for(const p of papers)dot(p.x,p.z,4.5,{c:'#fff'});if(mode=='explore'&&!big)for(const s of SPOTS)dot(s.x,s.z,big?6:4.5,{c:seenSpots.has(s.n)?'#9fd8c9':'#ffd23f'});
  if(big){g.font=`600 ${13*u}px Inter,sans-serif`;g.textAlign='center';g.lineWidth=4*u;g.strokeStyle='rgba(8,8,8,.7)';g.fillStyle='rgba(237,225,204,.62)';for(const[n,a,b]of PLACES){const[x,z]=geo2(a,b);{const t=n.toUpperCase();g.strokeText(t,x,z);g.fillText(t,x,z)}}atPins(g,u,scale)}
  g.save();g.translate(P.x,P.z);g.rotate(-P.a+Math.PI);g.scale(u,u);g.beginPath();g.moveTo(0,-9);g.lineTo(6.5,7);g.lineTo(0,3.5);g.lineTo(-6.5,7);g.closePath();g.fillStyle='#ffc93c';g.fill();g.lineWidth=2;g.strokeStyle='#0c2521';g.stroke();g.restore();
}
let bigMap=false,mv={x:0,z:0,s:.2};
function toggleMap(on=!bigMap){if(!playing||dlg)return;bigMap=on;$('map').hidden=!on;paused=on;if(on){const c=$('mapc'),r=c.getBoundingClientRect(),d=devicePixelRatio;c.width=r.width*d;c.height=r.height*d;mv={x:P.x,z:P.z,s:Math.max(c.width/(C.W+C.E),.3*d)};mv.s=innerWidth<900?.16*d:c.width/(C.W+C.E)*1.02;redrawBig()}}
const redrawBig=()=>{const c=$('mapc'),hx=c.width/2/mv.s,hz=c.height/2/mv.s;mv.x=hx>(C.W+C.E)/2?(C.E-C.W)/2:clamp(mv.x,hx-C.W,C.E-hx);mv.z=hz>C.H?0:clamp(mv.z,hz-C.H,C.H-hz);drawMap(c.getContext('2d'),c.width,c.height,mv.x,mv.z,mv.s,0,true)};

// ---------- fares
const fares=[];let fare=null,fareNear=null,fareT=0;const NAMES=['Aline','Jean','Divine','Eric','Solange','Patrick','Chantal','Yves','Grace','Olivier','Diane','Fabrice'];
function hurtFare(n){if(fare){fare.mood=Math.max(0,fare.mood-n);if(n>8)toast(pick(['“Careful!”','“Buhoro, please!”','“I want to arrive alive!”']))}}
function fareTick(dt){
  fareNear=null;if(story.busy||fare){if(!fare)while(fares.length)people.splice(people.indexOf(fares.pop().p),1);}
  else{fareT-=dt;if(fares.length<3&&fareT<0){fareT=2;const n=nearEdge(P.x,P.z,60,420,true);if(n){const o=n.e.k==2?6.4:3.2,x=n.q[0]-n.q[3]*o,z=n.q[1]+n.q[2]*o;fares.push({x,z,p:person({x,z,y:walkY(x,z),a:Math.atan2(n.q[3],-n.q[2]),wave:1}),name:pick(NAMES)})}}}
  for(let i=fares.length-1;i>=0;i--){const f=fares[i],d=Math.hypot(f.x-P.x,f.z-P.z);if(d>560){people.splice(people.indexOf(f.p),1);fares.splice(i,1)}else if(d<7&&P.car&&Math.abs(P.car.v)<3)fareNear=f}
  if(fare){fare.t+=dt;if(P.car!=fare.v&&!P.car){}else if(Math.hypot(target.x-P.x,target.z-P.z)<9&&Math.abs(P.car.v)<2.5){const par=fare.d/9,tip=Math.round((fare.mood/100)*clamp(1.5-fare.t/par,0,1)*6)*100,pay=fare.pay+tip;save.money+=pay;save.fares++;store();sfx.cash();toast(`${fare.name} paid ${pay.toLocaleString('en')} francs${tip?`, with a ${tip} tip`:''}. “${fare.mood>70?'Murakoze cyane!':'…I’ll walk next time.'}”`);const p=fare.p;p.base=null;p.pose='walk';p.pill=0;p.helmet=0;p.hide=false;const q=nearestRoad(P.x,P.z);Object.assign(p,{x:P.x-1.5,z:P.z,e:q.e,s:q.s,dir:1,side:1,off:.4,want:1.4,dodge:0,walkside:1});if(fare.v.riders)fare.v.riders=null;peds.push(p);fare=null;setTarget(null)}}
}
function takeFare(f){
  fares.splice(fares.indexOf(f),1);const pl=pick(PLACES.filter(p=>{const g=geo2(p[1],p[2]);const d=Math.hypot(g[0]-P.x,g[1]-P.z);return d>500&&d<2600})),g=geo2(pl[1],pl[2]),q=nearestRoad(g[0],g[1]),r=route(P.x,P.z,q.x,q.z);let d=0;for(let i=1;i<r.length;i++)d+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);
  const p=f.p;p.wave=0;p.base=P.car.g.matrix;p.oy=P.car.K.py||1;p.oz=P.car.K.pz||0;p.pose='ride';p.pill=1;p.skirtX=p.skirt;p.helmet='#f2c12e';p.helmetC=col('#f2c12e');P.car.riders=[p];p.hide=!P.car.K.two;fare={p,v:P.car,name:f.name,d,pay:Math.round(5+d/170)*100,t:0,mood:100};setTarget({x:q.x,z:q.z,label:`Take ${f.name} to ${pl[0]}`});sfx.pop();
}

// ---------- story
const story={busy:false,lock:false,fail:null},papers=[];let waits=[],dlg=null,beam,start=null,timer=null;
const until=f=>new Promise((ok,no)=>waits.push({f,ok,no}));
function setTarget(t){target=t;gps=null;gpsT=0;$('goal').textContent=t?t.label:'';$('goalbox').hidden=!t&&!timer;if(beam)beam.visible=!!t}
const FACE={Keza:['#6f4630','#2fd0b5','braids'],'Mama Zuba':['#5a3825','#ef7d3c','wrap'],Bosco:['#452a1c','#1c2230','short'],Ange:['#7d5238','#7b4fa0','puff'],Didier:['#61402b','#e8e4da','short']};
function face(n){const[s,t,h]=FACE[n]||FACE.Didier,hr={braids:'<path d="M17 34q-3-24 15-24t15 24l-3 16h-4l1-20q-9-7-18 0l1 20h-4z"/>',wrap:'<path fill="#ffd23f" d="M15 27q0-19 17-20 17 1 17 20-17-9-34 0z"/><circle fill="#ff4f7b" cx="42" cy="10" r="6"/>',short:'<path d="M18 27q0-15 14-15t14 15q-14-8-28 0z"/>',puff:'<circle cx="32" cy="11" r="11"/><path d="M18 27q0-15 14-15t14 15q-14-8-28 0z"/>'}[h];
  return`<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${t}" opacity=".3"/><path fill="${t}" d="M8 64q2-15 24-15t24 15z"/><path fill="${s}" d="M27 40h10v12q-5 5-10 0z"/><ellipse fill="${s}" cx="32" cy="30" rx="12.5" ry="15"/><g fill="#17110f">${hr}</g><g fill="#120c0a"><ellipse cx="27" cy="30" rx="1.7" ry="1.9"/><ellipse cx="37" cy="30" rx="1.7" ry="1.9"/></g><path d="M27.500 38q4.500 3 9 0" stroke="#2a1410" stroke-width="1.700" fill="none" stroke-linecap="round"/></svg>`}
const talk=(lines,choice)=>new Promise(ok=>{dlg={lines,i:-1,ok,choice};dlgNext()});
function dlgNext(n){const d=dlg;if(!d)return;if(d.wait&&n===undefined)return;if(d.wait){dlg=null;$('dlg').hidden=true;d.ok(n);return}
  d.i++;if(d.i>=d.lines.length){dlg=null;$('dlg').hidden=true;d.ok();return}let[w,t]=d.lines[d.i];w=nm(w);t=nm(t);$('dlg').hidden=false;$('who').textContent=w;$('line').textContent=t;$('face').innerHTML=face(w);sfx.pop();
  const c=$('opts');c.textContent='';if(d.choice&&d.i==d.lines.length-1){d.wait=true;d.choice.forEach((x,i)=>{const b=document.createElement('button');b.textContent=x;b.onclick=e=>{e.stopPropagation();dlgNext(i)};c.append(b)})}$('tap').hidden=!!d.wait}
const spot=(lon,lat,main=1)=>{const g=geo2(lon,lat);let q=nearestRoad(g[0],g[1],main);if(q.e.ow||q.e.ped)q=nearestDrive(g[0],g[1]);return{x:q.x,z:q.z,a:q.a,e:q.e}};
const go=async(s,label,r=11)=>{setTarget({x:s.x,z:s.z,label});await until(()=>Math.hypot(s.x-P.x,s.z-P.z)<r&&(!P.car||Math.abs(P.car.v)<3));setTarget(null)};
const npc=(s,o)=>{const k=s.e.k==2?6.5:3.3,p=person(Object.assign({x:s.x-Math.cos(s.a)*k,z:s.z+Math.sin(s.a)*k,a:s.a+Math.PI/2,wave:1},o));p.y=walkY(p.x,p.z);story.cast.push(p);return p};
function board(p){p.wave=0;p.base=moto.g.matrix;p.oy=moto.K.py||1;p.oz=moto.K.pz||0;p.pose='ride';p.pill=1;p.hide=!moto.K.two;p.helmet='#f2c12e';p.helmetC=col('#f2c12e');moto.riders=[p]}
function alight(p){moto.riders=null;p.hide=false;p.base=null;p.pose='walk';p.pill=0;p.helmet=0;p.x=P.x-Math.cos(P.a)*2.2;p.z=P.z+Math.sin(P.a)*2.2;p.y=walkY(p.x,p.z);p.a=P.a+Math.PI/2}
const clockdown=s=>{const r=route(P.x,P.z,s.x,s.z);let d=0;for(let i=1;i<r.length;i++)d+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);const t=Math.round(25+d/11.5);timer={t,m:t}};
const zuba={skin:'#6b4530',top:'#ef7d3c',skirt:'#2d8f6a',hair:'#ffd23f',style:'wrap',helmet:0,h:.95};
const TALES=[
 {n:'Before the tea goes cold',at:[30.0535,-1.9590],h:16.9,async run(s){
   const p=npc(s,zuba);await talk([['Mama Zuba','Keza! Forty thousand francs by Friday, or your uncle sells the moto. You know this.'],['Keza','I know, Mama. That’s why I’m working.'],['Mama Zuba','Then work. This flask must reach the city centre while it’s hot. And so must I.']]);board(p);
   await go(spot(30.0600,-1.9462),'Take Mama Zuba to the city centre, gently');alight(p);await talk([['Mama Zuba','You didn’t spill a drop. Here.'],['Mama Zuba','One thing. A man in a very clean suit keeps asking who owns my tea house. If he calls you for a job, tell me.']]);return 2500}},
 {n:'Don’t open it',at:[30.0572,-1.9447],h:17.7,async run(s){
   npc(s,{skin:'#452a1c',top:'#1c2230',bot:'#1c2230',skirt:0,h:1.04});await talk([['Bosco','You’re Keza? They say you know every shortcut between here and Kimihurura.'],['Keza','Not every one. The good ones.'],['Bosco','This envelope. No stops. Don’t open it, don’t bend it, don’t ask.']]);
   const to=spot(30.0868,-1.9510);clockdown(to);await go(to,'Get the envelope to Kimihurura in time');timer=null;await talk([['Keza','Nobody here. Just a locked gate and a dead phone number.'],['Keza','It isn’t even sealed properly…'],['Keza','Land papers. That’s Mama Zuba’s plot. And that is not her signature.']]);return 3000}},
 {n:'The black car',at:[30.0868,-1.9510],h:18.35,async run(){
   await talk([['Bosco','(on the phone) You were asked not to open it, Keza.'],['Keza','How would you know that?'],['Bosco','Look behind you.']]);startChase('bosco');if(chaser)chaser.v=6;$('goal').textContent='Lose the black car: get far away and stay away';$('goalbox').hidden=false;
   await until(()=>{if(!chaser)return true;$('goal').textContent=chaser.lost>.3?`Losing them… ${Math.ceil(4-chaser.lost)}`:'Lose the black car: get far away and stay away';return chaser.lost>=4});endChase();await talk([['Keza','Gone. For now.'],['Keza','If they forged one plot, they forged the whole hillside. The other pages must be somewhere.']]);return 1500}},
 {n:'Pages on the hill',at:[30.0655,-1.9545],h:7.2,async run(s){
   npc(s,{skin:'#61402b',top:'#e8e4da',bot:'#3b4a66',skirt:0,bag:'#4b3a2e'});await talk([['Didier','You came. I copy documents for Bosco. I couldn’t sleep, so I took the originals.'],['Didier','Then the wind took them from me. Six pages. They’re all around these streets.'],['Keza','You had one job, Didier.']]);
   for(let i=0;i<6;i++){let q,t=0;do q=nearEdge(s.x,s.z,30+i*8,120+i*32);while(q&&papers.some(p=>Math.hypot(p.x-q.q[0],p.z-q.q[1])<45)&&t++<12);const m=new T.Mesh(new T.PlaneGeometry(.7,.95),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,fog:false}));const o=i%2?2.6:-2.6,x=q.q[0]-q.q[3]*o,z=q.q[1]+q.q[2]*o;m.position.set(x,H(x,z)+1.3,z);scene.add(m);papers.push({x,z,m})}
   const near6=()=>papers.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
   while(papers.length){const p=near6();setTarget({x:p.x,z:p.z,label:`Pick up the pages: ${6-papers.length} of 6`});await until(()=>Math.hypot(p.x-P.x,p.z-P.z)<2.9);scene.remove(p.m);papers.splice(papers.indexOf(p),1);sfx.cash()}setTarget(null);
   await talk([['Keza','Six plots, six families, one stamp. All sold to Bosco’s company on the same day.'],['Didier','Ange at the radio station reads the news tonight. She’d read this.']]);return 2000}},
 {n:'The dome lights up',at:[30.0915,-1.9535],h:18.25,async run(s){
   npc(s,{skin:'#452a1c',top:'#1c2230',bot:'#1c2230',skirt:0,h:1.04});camYaw=Math.atan2(DOME.x-P.x,DOME.z-P.z);camPitch=.12;const c=await talk([['Bosco','No more games. The pages, for sixty thousand francs. The moto is yours tonight.'],['Bosco','Or you ride away, and I send everyone I have after you.'],['Keza','…']],['Take the sixty thousand','Ride to the radio station']);
   if(c==0){save.ending='money';await talk([['Keza','Take them.'],['Bosco','A sensible girl. The hill was always going to change.'],['Mama Zuba','(three weeks later) They gave me until Sunday, Keza. Do you still want your tea?']]);return 60000}
   save.ending='radio';startChase('bosco');const to=spot(30.0832,-1.9372);clockdown(to);await go(to,'Reach Ange at the radio station in Kacyiru',14);timer=null;endChase();await talk([['Ange','Are those what I think they are?'],['Keza','Six families. Read all the names.'],['Ange','(on air) Good evening, Kigali. Tonight, a hillside that was never for sale…'],['Mama Zuba','Forget the forty thousand. Sit down. The tea is hot.']]);return 12000}}];
let tale=null;
function storyTick(dt){
  if(timer){timer.t-=dt;if(timer.t<=0&&story.busy){story.fail='Too late.';}}
  if(story.busy&&!fare&&!dlg&&P.car&&P.car!=moto&&moto.riders)story.fail='You left your passenger behind.';
  if(story.fail&&story.busy&&waits.length){const w=waits;waits=[];w.forEach(x=>x.no('fail'))}
  for(const w of waits.slice())if(w.f()){waits.splice(waits.indexOf(w),1);w.ok()}
  if(!story.busy&&!fare&&save.story<TALES.length&&playing){const t=TALES[save.story];start=start||spot(...t.at);if(!target&&!way)setTarget({x:start.x,z:start.z,label:'Story: '+t.n});if(Math.hypot(start.x-P.x,start.z-P.z)<10&&(!P.car||Math.abs(P.car.v)<3)&&!chaser)runTale(t)}
}
async function runTale(t){
  const s=start;story.busy=story.lock=true;story.fail=null;story.cast=[];tale=t;way=null;setTarget(null);hour=t.h;if(P.car!=moto){Object.assign(moto,{x:P.x+2,z:P.z,v:0,a:P.a});if(moto.kind=='bike')setRide('moto',save.color);P.car=moto;place(moto,1);gear()}while(fares.length)people.splice(people.indexOf(fares.pop().p),1);
  banner('Chapter '+(save.story+1),t.n);let ok=false,pay=0;try{pay=await t.run(s);ok=true}catch(e){if(e!='fail')console.error(e)}
  timer=null;setTarget(null);if(chaser)endChase();papers.splice(0).forEach(p=>scene.remove(p.m));moto.riders=null;for(const p of story.cast)people.splice(people.indexOf(p),1);story.busy=story.lock=false;start=null;
  if(ok){story.fail=null;save.money+=pay;save.story++;store();sfx.win();if(save.story==TALES.length){banner(save.ending=='radio'?'The hill stays':'Paid in full',save.ending=='radio'?'Ending one of two. Kigali is yours to ride.':'Ending two of two. Kigali is yours to ride.',7)}else banner('+'+pay.toLocaleString('en')+' francs','Chapter complete')}
  else{banner(story.fail||'Not this time','Go back to the marker to try again');story.fail=null;putPlayer(s.x+30,s.z)}
}

// ---------- sound, all synthesised
const sfx={ctx:null,on(){if(this.ctx)return this.ctx.resume();const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.ctx=new A(),m=this.m=c.createGain();m.gain.value=.55;m.connect(c.destination);
    this.e=c.createOscillator();this.e.type='sawtooth';this.e2=c.createOscillator();this.e2.type='square';this.f=c.createBiquadFilter();this.f.type='lowpass';this.g=c.createGain();this.g.gain.value=0;this.e.connect(this.f);this.e2.connect(this.f);this.f.connect(this.g).connect(m);this.e.start();this.e2.start();
    this.s=c.createOscillator();this.sg=c.createGain();this.sg.gain.value=0;this.s.connect(this.sg).connect(m);this.s.start();
    const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;const n=c.createBufferSource();n.buffer=b;n.loop=true;this.wf=c.createBiquadFilter();this.wf.type='bandpass';this.wf.frequency.value=500;this.wg=c.createGain();this.wg.gain.value=.01;n.connect(this.wf).connect(this.wg).connect(m);n.start();this.nx=c.currentTime},
  tick(){const c=this.ctx;if(!c)return;const v=AIR?{v:AIR.kind=='drone'?30+Math.abs(AIR.vy)*2:14+AIR.th*30+AIR.v*.12,K:{max:90},kind:AIR.kind=='drone'?'moto':'car'}:P.car,s=v?Math.abs(v.v):0,q=paused||!v||v.kind=='bike',gw=v?v.K.max/6:8,g=1+Math.floor(s/gw),r=(s-(g-1)*gw)/gw,f=(v&&v.kind!='moto'?34:52)+r*46+g*7,t=c.currentTime;this.e.frequency.setTargetAtTime(f,t,.05);this.e2.frequency.setTargetAtTime(f*.5,t,.05);this.f.frequency.setTargetAtTime(260+s*34,t,.06);this.g.gain.setTargetAtTime(q?0:.07+s*.0022,t,.08);this.wg.gain.setTargetAtTime(paused?.004:.012+s*s*.00012,t,.1);this.wf.frequency.setTargetAtTime(380+s*30,t,.1);if(!chaser||!chaser.bar||paused)this.sg.gain.setTargetAtTime(0,t,.1);
    if(this.radio&&!paused&&!hush&&!(mode=='story'&&dlg)&&t>this.nx-.15){const b=.26,k=this.bt=(this.bt|0)+1,sc=[220,261.6,293.7,329.6,392,440,523.3],w=this.nx=Math.max(this.nx,t)+b;if(k%4==1)this.tone(k%32<16?55:49,.24,'sine',.2,w);if(k%2)this.noise(.03,6500,.05,w);if(k%8==5)this.noise(.12,1700,.09,w);if([1,3,4,6,9,11,14].includes(k%16))this.tone(sc[(k*5+(k>>4)*3)%7]*(k%32>23?2:1),.34,'triangle',.07,w)}},
  tone(f,d,ty='sine',v=.2,at){const c=this.ctx;if(!c)return;const t=at||c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.m);o.start(t);o.stop(t+d)},
  noise(d,f,v,at){const c=this.ctx;if(!c)return;const t=at||c.currentTime,n=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();n.buffer=this.nb;q.type='bandpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(q).connect(g).connect(this.m);n.start(t,Math.random());n.stop(t+d)},
  thud(v){this.noise(.25,240,v*1.4);this.tone(70,.2,'sine',v*.5)},pop(){this.tone(620,.09,'sine',.1)},cash(){this.tone(880,.12,'triangle',.16);setTimeout(()=>this.tone(1318,.25,'triangle',.16),90)},win(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.tone(f,.35,'triangle',.16),i*110))},start(){this.noise(.3,300,.2)},horn(){this.tone(430,.35,'square',.09);this.tone(540,.35,'square',.07)},siren(v){if(!this.ctx)return;this.s.frequency.setTargetAtTime(620+Math.sin(clock*4)*220,this.ctx.currentTime,.03);this.sg.gain.setTargetAtTime(paused?0:v,this.ctx.currentTime,.05)}};
function horn(){sfx.horn();for(const p of peds)if(Math.hypot(p.x-P.x,p.z-P.z)<14&&p.dodge<=0&&!p.down){const d=Math.hypot(p.x-P.x,p.z-P.z)||1;p.dodge=.7;p.dx=(p.x-P.x)/d;p.dz=(p.z-P.z)/d}}

// ---------- words on screen
let tT=0,bT=0,bub=[];const toast=s=>{$('toast').textContent=s;$('toast').classList.add('on');tT=3.6},banner=(a,b,t=3.6)=>{$('ba').textContent=a;$('bb').textContent=b;$('banner').classList.add('on');bT=t};
function say3(p,t){if(bub.length>2)return;const e=document.createElement('i');e.className='bub';e.textContent=t;$('hud').append(e);bub.push({p,e,t:1.6})}
let hudT=0,shown=0;
function hud(dt){
  if((tT-=dt)<0)$('toast').classList.remove('on');if((bT-=dt)<0)$('banner').classList.remove('on');
  for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.t-=dt;_v.set(b.p.x,b.p.y+2.1,b.p.z).project(cam);if(b.t<0||_v.z>1){b.e.remove();bub.splice(i,1);continue}b.e.style.transform=`translate(${(_v.x*.5+.5)*innerWidth}px,${(.5-_v.y*.5)*innerHeight}px) translate(-50%,-100%)`}
  if((hudT-=dt)>0)return;hudT=.06;shown+=Math.abs(save.money-shown)<20?save.money-shown:(save.money-shown)*.25;$('money').textContent=Math.round(shown).toLocaleString('en')+' RWF';$('stars').textContent=save.stars;$('pts').textContent=Math.floor(save.pts).toLocaleString('en');$('mult').textContent='×'+mult;$('mult').hidden=mult<2;{const N=P.car&&!P.car.K.two;$('nos').hidden=!N;if(N)$('nos').style.setProperty('--n',(P.car.nosT===undefined?1:P.car.nosT))}$('time').textContent=String(hour|0).padStart(2,'0')+':'+String((hour%1*60/5|0)*5).padStart(2,'0')+(race?' · Bugesera':area&&mode=='explore'?' · '+area:'');$('auto').hidden=!(target||way)||!P.car||mode=='story'||paused;
  if(AIR){airHud(dt);const c=$('mini'),w=c.clientWidth*Math.min(2,devicePixelRatio)|0;if(c.width!=w)c.width=c.height=w;drawMap(c.getContext('2d'),w,w,AIR.x,AIR.z,w/(AIR.kind=='drone'?600:2400),camYaw+Math.PI,false);$('pads').classList.remove('walk');$('goalbox').hidden=true;return}
  hudRoad();let D='';if(target){let d=Math.hypot(target.x-P.x,target.z-P.z);if(gps){d=0;for(let i=1;i<gps.length;i++)d+=Math.hypot(gps[i][0]-gps[i-1][0],gps[i][1]-gps[i-1][1])}D=d>950?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m'}
  if(timer)D+=(D?' · ':'')+(Math.max(0,timer.t)/60|0)+':'+String(Math.max(0,timer.t)%60|0).padStart(2,'0');if(fare)D+=' · '+(fare.mood>70?'happy':fare.mood>35?'nervous':'terrified');$('dist').textContent=D;$('goalbox').classList.toggle('hot',!!timer&&timer.t<30||caught>.5);
  $('heat').hidden=!chaser;const n=!dlg&&!paused&&(homeNear()?'Go home and sleep':fareNear?`Pick up ${fareNear.name}`:P.car?'':planeNear()?(planeNear().kind=='jet'?'Fly this airliner':'Fly this plane'):(r=>r?r==moto?'Ride your moto':cars.includes(r)?`Take this ${({moto:'moto',car:'car',suv:'jeep',bus:'minibus',pickup:'pickup',coach:'bus',police:'police car',pmoto:'police moto'})[r.kind]}`:'Get in':'')(rideNear()));$('off').hidden=!(P.car&&Math.abs(P.car.v)<4)||mode=='explore'&&trip||paused||!!dlg;
  $('act').hidden=!n;if(n){$('actt').textContent=n;$('act').classList.toggle('big',!!fareNear||!P.car)}$('pads').classList.toggle('walk',!P.car);
  const c=$('mini'),w=c.clientWidth*Math.min(2,devicePixelRatio)|0;if(c.width!=w)c.width=c.height=w;drawMap(c.getContext('2d'),w,w,P.x,P.z,w/(P.car?430:260),camYaw+Math.PI,false);
}

// ---------- main loop
let head,last=0,slow=0,pr=1,flyT=0;
function step(dt){
  clock+=dt;if(playing&&!garage)driveTick(dt);WORLD.time.value=clock;if(!paused&&!dlg){hour=(hour+dt/(story.busy||mode=='explore'?100:60))%24;AIR?airTick(dt):player(dt);if(chaser)chase(dt);if(mode=='story'){fareTick(dt);storyTick(dt)}else if(!race&&!AIR)exploreTick(dt);if(!AIR)policeTick(dt);if(race)raceTick(dt);crashTick(dt)}
  else if(dlg)player(dt);if(!paused){if(!AIR||AIR.y-airH(AIR.x,AIR.z)<140){traffic(dt);walkers(dt)}if(playing&&!AIR)lifeTick(dt)}
  if(garage)garageCam(dt);else if(playing){if(stopS&&stopS.st!='out'&&stopS.st!='back')stopCam(dt);else if(flyS)flyCam(dt);else if(AIR)airCam(dt);else camera(dt);if(!paused){gpsT-=dt;if(target||way){if(gpsT<0){gpsT=1.3;const t=target||way;gps=route(P.x,P.z,t.x,t.z)}}else gps=null;if(way&&Math.hypot(way.x-P.x,way.z-P.z)<18){setAuto(false);way=null;setTarget(null);toast('You’re there')}}}
  else{flyT+=dt;const a=flyT*.035+2.35,x=DOME.x-Math.cos(a)*330,z=DOME.z+Math.sin(a)*330;cam.position.set(x,H(DOME.x,DOME.z)+72+Math.sin(flyT*.1)*8,z);cam.lookAt(DOME.x+(innerWidth>900?-90:0),H(DOME.x,DOME.z)+(innerWidth>900?18:48),DOME.z)}
  const t=target;if(t&&playing){beam.visible=true;beam.position.set(t.x,H(t.x,t.z),t.z);beam.children[0].material.opacity=.3+.08*Math.sin(clock*4);beam.children[1].rotation.y=clock;beam.children[1].position.y=2.6+Math.sin(clock*2.4)*.3}else beam.visible=false;
  if(playing&&mode=='explore'&&!paused&&!garage){questTick(dt);lifeSaveTick(dt);if(QS.taxi&&!QS.on&&!race&&!AIR&&P.z<TZ0)fareTick(dt)}if(TRK){const on=(P.z>TZ0||AIR&&AIR.z>1500)&&(playing||garage);if(WORLD.trkOn!==on){WORLD.trkOn=on;for(const o of WORLD.trk)o.visible=on}}
  for(const p of papers){p.m.rotation.y=clock*2;p.m.position.y=H(p.x,p.z)+1.3+Math.sin(clock*3+p.x)*.15}
  const f=playing||garage?new V3(P.x,P.y,P.z):new V3(DOME.x,H(DOME.x,DOME.z),DOME.z);setTime(hour,cam,f,ren);if(P.car&&(playing||garage)){const v=P.car,s=Math.sin(v.a),c=Math.cos(v.a);head.position.set(v.x+s*1.2,v.y+1.3,v.z+c*1.2);head.target.position.set(v.x+s*22,H(v.x+s*22,v.z+c*22),v.z+c*22);head.intensity=WORLD.night.value*3.2}else head.intensity=0;
  signalTick(dt);cull(cam);tuftTick();fxTick(dt);drawPeople();if(playing&&!paused&&!garage)rules(dt);if(playing&&!garage)hud(dt);sfx.tick()
}
function frame(t){
  requestAnimationFrame(frame);if(window.__hold)return;const raw=(t-last)/1000;last=t;const dt=Math.min(.05,raw||.016);step(dt);ren.render(scene,cam);
  if(raw<.3)slow=slow*.97+raw*.03;if(slow>.036&&clock>6&&ren.shadowMap.enabled&&Q==1){ren.shadowMap.enabled=false;SUN.castShadow=false;scene.traverse(o=>{if(o.material&&o.receiveShadow)o.material.needsUpdate=true});slow=.02}else if(slow>.036&&pr>.6&&clock>6){pr*=.85;ren.setPixelRatio(pr);size();slow=.02}
}
function size(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function play(m,then,trk,quick){
  mode=m;$('hud').hidden=false;$('hud').classList.toggle('exp',m=='explore');$('modeb').textContent=m=='explore'?'Play the story':'Explore freely';sfx.on();sfx.radio=true;P.body=person(Object.assign({skirt:0,helmet:0},WHO[save.who]));P.body.shoe=col('#e9e6df');
  if(m=='story'){if(save.ride=='bike')setRide('moto',save.color);const s=spot(...TALES[Math.min(save.story,4)].at);putPlayer(s.x-70,s.z-45);hour=save.story?17:16.7}else{const s=SPOTS[0];hour=8.8;{const b=nearestRoad(s.sx,s.sz),d=((s.x-b.x)*Math.sin(b.a)+(s.z-b.z)*Math.cos(b.a)<0?1:-1)*26;putPlayer(b.x+Math.sin(b.a)*d,b.z+Math.cos(b.a)*d,0,s.x,s.z)}camYaw=Math.atan2(s.x-P.x,s.z-P.z)}
  camera(.01);for(let i=0;i<NCAR;i++)spawnCar(1);for(let i=0;i<NPED;i++)spawnPed(1);
  if(trk){playing=true;paused=false;cam.fov=60;return startRace()}if(quick){playing=true;paused=false;cam.fov=60;return}
  openGarage(()=>{playing=true;cam.fov=60;if(then)return then();if(mode=='explore'){camYaw=Math.atan2(DOME.x-P.x,DOME.z-P.z);camFree=1.5}toast(mode=='explore'?(MOBILE?'Left thumb steers, right thumb goes.':'W A S D to ride, G for the guide, M for the map.'):(MOBILE?'Left thumb steers. Right thumb: go and brake.':'W A S D to ride. E to get on and off. M for the map.'))})}
function pause(on=!paused){if(!playing||bigMap||garage||!$('guide').hidden)return;paused=on;$('pause').hidden=!on;if(on){$('pmis').textContent=QS.on?'Stop this mission':'Missions';savePos();store()}}

function bindInput(){
  const code=e=>e.code||'';addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;if(e.repeat){if(/Arrow|Space/.test(code(e)))e.preventDefault();return}keys[code(e)]=1;if(!playing){return}if(/Arrow|Space/.test(code(e))&&e.target.tagName!='BUTTON')e.preventDefault();
    if(dlg&&/^(Space|Enter|KeyE)$/.test(code(e))){if(e.target.tagName!='BUTTON'||!dlg.wait){e.preventDefault();dlgNext()}return}
    ({KeyE:interact,KeyM:()=>toggleMap(),KeyH:horn,KeyR:radio,KeyC:()=>setView(view+1),KeyF:()=>$('flym').hidden?openFly():closeFly(),KeyG:()=>$('guide').hidden?openGuide():closeGuide(),Escape:()=>!$('flym').hidden?closeFly():!$('guide').hidden?closeGuide():bigMap?toggleMap(false):pause(),KeyP:()=>pause()})[code(e)]?.()});
  addEventListener('keyup',e=>keys[code(e)]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;touch.gas=touch.brake=0});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!bigMap)pause(true);sfx.ctx&&(document.hidden?sfx.ctx.suspend():sfx.ctx.resume())});
  const cv=ren.domElement;let st=null,lk=null;cv.addEventListener('pointerdown',e=>{if(!playing)return;cv.setPointerCapture(e.pointerId);if(e.pointerType!='mouse'&&e.clientX<innerWidth*.5&&!st){st={id:e.pointerId,x:e.clientX,y:e.clientY};$('knob').hidden=false;$('knob').style.transform=`translate(${e.clientX}px,${e.clientY}px)`}else if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY}});
  cv.addEventListener('pointermove',e=>{if(st&&e.pointerId==st.id){const dx=e.clientX-st.x,dy=e.clientY-st.y,d=Math.hypot(dx,dy),k=Math.min(d,54)/(d||1);stick.x=dx*k/54;stick.y=dy*k/54;stick.m=Math.min(1,d/54);$('kn').style.transform=`translate(${dx*k}px,${dy*k}px)`}else if(lk&&e.pointerId==lk.id){camYaw-=(e.clientX-lk.x)*.0058;camPitch=clamp(camPitch+(e.clientY-lk.y)*.004,-.08,1.15);camFree=1.6;lk.x=e.clientX;lk.y=e.clientY}});
  const up=e=>{if(st&&e.pointerId==st.id){st=null;stick.x=stick.y=stick.m=0;$('knob').hidden=true;$('kn').style.transform=''}if(lk&&e.pointerId==lk.id)lk=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  for(const k of['gas','brake']){const b=$(k);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch[k]=1;b.classList.add('on')});for(const u of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(u,()=>{touch[k]=0;b.classList.remove('on')})}
  addEventListener('contextmenu',e=>e.preventDefault());$('act').onclick=interact;$('horn').onclick=horn;$('mini').onclick=()=>toggleMap(true);$('mapx').onclick=()=>toggleMap(false);$('menu').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);$('radio').onclick=radio;$('dlg').onclick=()=>dlgNext();
  $('unstick').onclick=()=>{if(P.car&&P.car!=moto)loose.push(P.car);putPlayer(P.x,P.z,0);pause(false)};$('again').onclick=()=>{if(story.busy)return toast('Finish this chapter first');if(mode!='story')setMode('story');Object.assign(save,{money:3200,story:0,ending:'',fares:0});store();start=null;setTarget(null);const s=spot(...TALES[0].at);putPlayer(s.x-70,s.z-45);pause(false);toast('New story started')};
  const mc=$('mapc');let md=null;mc.addEventListener('pointerdown',e=>{mc.setPointerCapture(e.pointerId);md={x:e.clientX,y:e.clientY,ox:mv.x,oz:mv.z,m:0}});mc.addEventListener('pointermove',e=>{if(!md)return;const d=devicePixelRatio/mv.s,dx=e.clientX-md.x,dy=e.clientY-md.y;md.m=Math.max(md.m,Math.hypot(dx,dy));if(md.m>6){mv.x=md.ox-dx*d;mv.z=md.oz-dy*d;redrawBig()}});
  mc.addEventListener('pointerup',e=>{if(md&&md.m<=6){const r=mc.getBoundingClientRect(),d=devicePixelRatio/mv.s,x=mv.x+(e.clientX-r.left-r.width/2)*d,z=mv.z+(e.clientY-r.top-r.height/2)*d,hit=SPOTS.concat(atCat!='all'||mv.s/devicePixelRatio>.55?BIZ:[]).filter(s=>atCat=='all'||s.c==atCat).map(s=>[Math.hypot(s.x-x,s.z-z),s]).sort((a,b)=>a[0]-b[0])[0];if(hit&&hit[0]<20*d){md=null;return atShow(hit[1],0)}if(atSel){md=null;return atOff()}if(fare||story.busy){md=null;return}tour=false;auto=false;const q=nearestDrive(x,z);way={x:q.x,z:q.z};setTarget({x:q.x,z:q.z,label:'Your waypoint'});gps=route(P.x,P.z,q.x,q.z);redrawBig()}md=null});
  mc.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.2:.83)},{passive:false});const zoom=k=>{mv.s=clamp(mv.s*k,.06*devicePixelRatio,1.8*devicePixelRatio);redrawBig()};$('zin').onclick=()=>zoom(1.35);$('zout').onclick=()=>zoom(.74);$('mapst').onclick=()=>{way=null;setTarget(null);toggleMap(false)};
}
function radio(){sfx.radio=!sfx.radio;$('radio').textContent=sfx.radio?'Turn radio off':'Turn radio on';toast(sfx.radio?'Radio on':'Radio off')}

async function boot(){
  const bar=(p,s)=>{$('bar').style.width=p+'%';$('state').textContent=s};
  try{
    const r=await fetch('city.json?v=2d267025');if(!r.ok)throw Error('The city map didn’t download. Reload to try again.');const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;bar(Math.min(55,n/3680000*55),`Unfolding the map: ${Math.round(n/1024)} KB`)}C=JSON.parse(await new Blob(parts).text());if(C.hd){const h=C.h,w=C.nx;for(let j=0,r=0;j<C.nz;j++){let v=j?r+h[j*w]:h[0];r=v;h[j*w]=v;for(let i=1;i<w;i++)h[j*w+i]=v+=h[j*w+i]}C.hd=0}RW.y=C.airY;bar(56,'Fetching cars and people');const ar=await fetch('assets.json?v=5b87ce80');if(!ar.ok)throw Error('The cars didn’t download. Reload to try again.');ASSETS=await ar.json();const pr2=await fetch('people.json?v=a4e96be9');if(!pr2.ok)throw Error('The people didn’t download. Reload to try again.');ASSETS.people=await pr2.json();ASSETS.par=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18];bar(58,'Rolling in the clouds');await loadLand();await loadSky();
    const rest=()=>new Promise(r=>setTimeout(r,20));
    ren=new T.WebGLRenderer({antialias:Q>0,powerPreference:'high-performance'});pr=Math.min(devicePixelRatio,[1,1.5,MOBILE?1.6:2][Q]);ren.setPixelRatio(pr);ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=Q>0;ren.shadowMap.type=Q==2?T.PCFSoftShadowMap:T.PCFShadowMap;$('stage').append(ren.domElement);
    scene=new T.Scene();cam=new T.PerspectiveCamera(58,1,.4,14000);size();addEventListener('resize',size);
    bar(60,'Raising the hills');await rest();prepRoads();EDGES.forEach((e,i)=>e.i=i);makeEnv(ren);buildSky(scene);buildTerrain(scene);bar(70,'Laying the roads');await rest();buildRoads(scene);indexRoads();bar(80,`Building ${(C.b.length+C.poly.length).toLocaleString('en')} homes and offices`);await rest();prepCentre();const l=buildBuildings(scene);bar(90,'Planting trees, lighting lamps');await rest();buildLandmarks(scene);await rest();buildDetail(scene,l);buildHomes(scene);buildLand(scene);autoCull();{const n0=scene.children.length;buildTrack(scene);WORLD.trk=scene.children.slice(n0);if(!WORLD.trk.includes(TRK.g)&&TRK.g)WORLD.trk.push(TRK.g)}
    head=new T.SpotLight(0xffe2b0,0,75,.5,.55,1.1);scene.add(head,head.target);beam=new T.Group();const bm=new T.Mesh(new T.CylinderGeometry(3.2,3.2,26,24,1,true),new T.MeshBasicMaterial({color:0xff4f7b,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false,fog:false}));bm.position.y=13;const cone=new T.Mesh(new T.ConeGeometry(.8,1.5,4),new T.MeshBasicMaterial({color:0xff4f7b,fog:false}));cone.rotation.x=Math.PI;beam.add(bm,cone);beam.visible=false;scene.add(beam);
    initBlob();initPeople();initVehicles();initCrash(scene);carParks(scene);buildParked(scene);initFX();initTufts(scene);addTrackEdge();placeCops();initAtlas();f1Dom();if(save.ride=='race')save.ride='gt';prepSpots();prepPlaces();signs();setWeather(WEATHER[save.weather]?save.weather:'wet');WET.uW.value=WET.target;if(!KIND[save.ride])save.ride='moto';setRide(save.ride,save.color);steerMode=save.steer||'wheel';paintMap();bindInput();bindGuide();bindTrip();initControls();bindAtlas();bar(100,'');$('load').hidden=true;$('play').hidden=false;$('ex').onclick=()=>play('explore');lifeDom();$('ex2').onclick=()=>$('ex').onclick();$('pt2').onclick=openPlan;$('ps2').onclick=openPass;$('st').onclick=()=>play('story');$('st').textContent=save.story&&save.story<TALES.length?'Carry on with the story':'Story';requestAnimationFrame(frame);window.__ready=1;
  }catch(e){console.error(e);bar(100,/WebGL/i.test(e.message)?'This browser can’t show 3D graphics. Try an up-to-date Chrome, Edge or Safari.':e.message)}
}
