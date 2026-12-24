'use strict';
// Where the day starts: a house in Kigali with a yard, a carport and a few things to drive. The house is ours, not a real one.
const LOT={x:-179,z:-197,a:1.422},YARD=[],LQ=(u,v)=>[LOT.x+Math.cos(LOT.a)*u+Math.sin(LOT.a)*v,LOT.z-Math.sin(LOT.a)*u+Math.cos(LOT.a)*v];
const lotUV=(x,z)=>{const dx=x-LOT.x,dz=z-LOT.z,c=Math.cos(LOT.a),s=Math.sin(LOT.a);return[dx*c-dz*s,dx*s+dz*c]};
const VILLA={on:0,v1:0,t0:-99},gateLift=v=>.1+.36*clamp((v-13)/.7,0,1)*clamp((VILLA.v1-v)/.6,0,1)+.1*clamp((v-14)/2,0,1);
function villaPlot(){C.b=C.b.filter(b=>{const[u,v]=lotUV(b[0],b[1]),r=Math.max(b[2],b[3])/2;return Math.abs(u)>18.5+r||v>14+r||v<-14.5-r});C.lot=1}
// [kind, u, v, heading in the yard, paint]
const BAYS=[['gt',7.9,-7.6,0,'#c4161c'],['ev',11.5,-7.6,0,'#f1f1ec'],['sport',15.1,-7.6,0,'#1f6fbf'],['suv',14.6,2.2,-.9,'#1b1d21'],['sbike',.2,.6,.5,'#c4161c'],['moto',2.1,.7,.5,'#1f6fbf'],['bike',3.8,.9,.5,'#1f8f5a']];
function buildVilla(scene,h){
  const{mesh,wall,cap,flatC,solid,sign,tree,uv,line}=h,q=(...p)=>p.map(k=>LQ(...k)),c0=[LOT.x,LOT.z],Y=H(...c0)+.16,ry=LOT.a,rect=(u0,v0,u1,v1)=>q([u0,v0],[u1,v0],[u1,v1],[u0,v1]),two=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  (WORLD.clear=WORLD.clear||[]).push(rect(-19,-15,19,15));
  const pl=picTex('plaster');pl.repeat.set(.32,.32);const W=new T.MeshLambertMaterial({map:pl,color:col('#fbf9f3'),side:T.DoubleSide}),wood=flatC('#7a4e2f'),st=stoneMat();st.side=T.DoubleSide;
  // ground: stone paving in the yard, a lawn, the drive out through the gate
  const pv=mapMat(TEX.paver,-2),lawn=overM('#5d8737',{polygonOffsetFactor:-1});speckle(lawn,.55,.7);uv(drape(rect(-18,-13.6,18,13.4),.1,pv,4),2.4);uv(drape(rect(5.6,13,13.4,15.2),.12,pv,2),2.4);{const n=nearestRoad(...LQ(9.5,16));VILLA.v1=lotUV(n.x,n.z)[1]-halfW(n.e)+.75;const v1=VILLA.v1,P=[],U=[],vs=[13,13.7,v1-.6,v1];for(let i=0;i<3;i++)for(let k=0;k<6;k++){const u0=5.9+k*1.2,u1=u0+1.2,g=(u,v)=>{const p=LQ(u,v);return[p[0],H(p[0],p[1])+gateLift(v)+.012,p[1]]},a=g(u0,vs[i]),b=g(u1,vs[i]),c=g(u1,vs[i+1]),d=g(u0,vs[i+1]);P.push(...a,...d,...c,...a,...c,...b);for(const[x,y]of[[u0,vs[i]],[u0,vs[i+1]],[u1,vs[i+1]],[u0,vs[i]],[u1,vs[i+1]],[u1,vs[i]]])U.push(x/2.4,y/2.4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();const m=new T.Mesh(g,mapMat(TEX.paver,-6));m.receiveShadow=true;scene.add(m)}drape(rect(-17.6,3.4,-1.2,13),.17,lawn,3);uv(drape(rect(-4.9,-2,-2.9,3.6),.2,mapMat(colTex('apron'),-3),2),3);uv(drape(rect(-16.5,-2.2,5,1.6),.15,mapMat(colTex('apron'),-3),2),3.2);
  const slab=(u0,v0,u1,v1,y0,y1,m,top,hard=1)=>{const p=rect(u0,v0,u1,v1);wall(p,Y+y0,Y+y1,m);cap(p,Y+y1,top||m);if(y0>.2)cap(p,Y+y0,top||m);if(hard)solid(p,Y+y1)};
  const day=(g,Wd,Hh,n)=>{const k=g.createLinearGradient(0,0,0,Hh);k.addColorStop(0,'#3b5566');k.addColorStop(.55,'#22323c');k.addColorStop(1,'#1a2329');g.fillStyle=k;g.fillRect(0,0,Wd,Hh);g.fillStyle='rgba(226,214,188,.5)';for(let i=0;i<n;i++){g.fillRect(i*Wd/n+4,0,Wd/n*.16,Hh);g.fillRect((i+1)*Wd/n-4-Wd/n*.1,0,Wd/n*.1,Hh)}g.fillStyle='rgba(196,150,92,.4)';g.fillRect(Wd*.3,Hh*.62,Wd*.3,Hh*.2);g.fillStyle='#14181b';for(let i=0;i<=n;i++)g.fillRect(i*Wd/n-3,0,6,Hh);g.fillRect(0,0,Wd,7);g.fillRect(0,Hh-9,Wd,9)},glow=(g,Wd,Hh,n)=>{const k=g.createLinearGradient(0,0,0,Hh);k.addColorStop(0,'#ffcf8a');k.addColorStop(1,'#9c6a37');g.fillStyle=k;for(let i=0;i<n;i++)g.fillRect(i*Wd/n+4,8,Wd/n-8,Hh-16)},gl=(w,hh,n)=>facade(512,256,w,hh,(g,a,b)=>day(g,a,b,n),(g,a,b)=>glow(g,a,b,n),{glow:.8,sky:1.7});
  // ground floor set back behind glass, a white upper floor resting on it and on a stone wall
  slab(-16,-12.6,4.4,-2.6,0,3.1,W,W);wall(q([-12.6,-2.52],[-5.2,-2.52]),Y+.12,Y+2.85,gl(7.4,2.73,4),1);wall(q([-2.7,-2.52],[3.9,-2.52]),Y+.12,Y+2.85,gl(6.6,2.73,3),1);
  slab(-16.6,-12.6,-13.2,-1.2,0,6.9,st,flatC('#cfcac0'));slab(-13.4,-12.9,5.6,-.9,3.1,6.6,W,flatC('#d9d6cd'));
  wall(q([-12,-.82],[-6.6,-.82]),Y+3.75,Y+6.1,gl(5.4,2.35,3),1);wall(q([.2,-.82],[4.8,-.82]),Y+3.75,Y+6.1,gl(4.6,2.35,3),1);wall(q([5.68,-2.4],[5.68,-7.4]),Y+3.75,Y+6.1,gl(5,2.35,3),1);
  {const o=[],b=(w,hh,d,c,u,y,v,rx=0,r=0,rz=0)=>o.push([box(w,hh,d),c,M4(u,y,v,rx,r,rz)]),WD=['#8a5a37','#7d5030','#93623d'];
    b(19.6,.16,12.7,'#efece4',-3.9,6.72,-6.9);b(19.9,.1,13,'#3a3d40',-3.9,6.84,-6.9);b(20,.1,1.6,'#e9e6de',-5.6,3.08,-1.9);
    for(let i=0;i<30;i++)b(.06,2.9,.12,WD[i%3],-6.35+i*.215,5,-.82);                    // timber screen upstairs
    b(1.2,2.5,.07,'#5b3a24',-3.95,1.33,-2.5);b(.03,1.1,.05,'#c9a876',-3.5,1.35,-2.44);b(1.5,.1,1.1,'#d6d1c6',-3.95,.16,-2);for(const s of[-1,1])b(.08,2.6,.1,'#2a2d30',-3.95+s*.66,1.4,-2.5);
    // carport: slender posts, slatted timber roof, strip lights
    for(const[u,v]of[[6.1,-3.2],[17.3,-3.2],[6.1,-12.4],[17.3,-12.4],[11.7,-12.4]])b(.14,2.9,.14,'#2a2d30',u,1.5,v);for(const v of[-3.2,-7.8,-12.4])b(11.6,.22,.14,'#2a2d30',11.7,3.0,v);for(let i=0;i<44;i++)b(11.8,.05,.11,WD[i%3],11.7,3.16,-12.6+i*.222);b(12,.05,10,'#8d9396',11.7,3.24,-7.8);
    // garden: table, chairs, planters, steps in the grass, a tap and a tool cupboard
    b(1.9,.07,.95,WD[0],-9.5,.92,.4);for(const[x,z]of[[-.8,-.35],[.8,-.35],[-.8,.35],[.8,.35]])b(.06,.75,.06,'#2a2d30',-9.5+x,.53,.4+z);for(const[u,v,r]of[[-10.2,-.6,0],[-8.8,-.6,0],[-10.2,1.4,Math.PI],[-8.8,1.4,Math.PI]]){b(.5,.06,.48,'#ddd8cc',u,.62,v,0,r);b(.5,.5,.05,'#ddd8cc',u,.92,v-Math.cos(r)*.23,0,r);for(const[x,z]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])b(.035,.46,.035,'#2a2d30',u+x,.38,v+z)}
    for(let i=0;i<5;i++)b(1.1,.08,.6,'#cfcac0',-3.9,.2,4.6+i*1.5);for(const[u,v]of[[-14.4,.9],[-1.6,-1.7],[-6.2,-1.7],[5,-1.6],[4.9,3]]){b(.62,.62,.62,'#3c4043',u,.46,v);o.push([ball(.42,0,0,0,1,.95,1,9),'#4c7a34',M4(u,1.05,v)],[ball(.27,0,0,0,1,1,1,8),'#6b9a45',M4(u+.12,1.35,v+.08)])}
    b(2.6,1.9,.5,'#5b6064',16.2,1.1,-12.9);b(1.6,.9,.55,WD[1],8.6,.6,-12.9);b(.5,1.1,.5,'#c43a2c',10.3,.7,-12.9);
    // wall lamps and a lit house number
    add2(o)}
  function add2(o){const m=mesh(bake(o),two,LOT.x,Y,LOT.z,ry);m.castShadow=true}
  const lp=[],lm=new T.MeshLambertMaterial({color:col('#fff3dc'),emissive:col('#ffd9a0'),emissiveIntensity:0});WORLD.glowers.push([lm,2.2]);for(const[u,y,v,w]of[[-2.7,2.1,-2.45,.1],[-5.2,2.1,-2.45,.1],[8.2,3.05,-6,1.6],[11.7,3.05,-6,1.6],[15.2,3.05,-6,1.6],[5.2,2.35,13.2,.24],[13.8,2.35,13.2,.24]])lp.push([box(w,.09,.16),'#ffffff',M4(u,y,v)]);mesh(bake(lp),lm,LOT.x,Y,LOT.z,ry).castShadow=false;
  // walls round the plot with an open gate
  const cw=(a,b,hh=2.1,m=W)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*.11,nz=dx/l*.11,p=q([a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]);wall(p,Y-1.2,Y+hh,m);cap(p,Y+hh+.02,flatC('#b9b3a6'));solid(p,Y+hh)};
  cw([-18,-13.6],[18,-13.6]);cw([-18,-13.6],[-18,13.3]);cw([18,-13.6],[18,13.3]);cw([-18,13.3],[5.2,13.3],1.5,st);cw([13.8,13.3],[18,13.3],2.1,W);cw([4.9,13.3],[5.6,13.3],2.3,st);cw([13.4,13.3],[14.1,13.3],2.3,st);
  {const o=[];for(let i=0;i<22;i++)o.push([box(.1,1.75,.05),i%2?'#7d5030':'#8a5a37',M4(-2.9+i*.36,1.05,12.9)]);o.push([box(8,.1,.08),'#2a2d30',M4(1,.25,12.92)],[box(8,.1,.08),'#2a2d30',M4(1,1.9,12.92)]);add2(o)}   // the gate, slid open along the wall
  sign('HOME',1.5,.42,...(k=>[k[0],Y+1.85,k[1]])(LQ(14.75+1.1,13.45)),ry,'#c9a876');
  for(const[u,v,k,s]of[[-15.4,10.6,0,.9],[-8.4,11.2,7,.85],[-15,5.6,3,.7],[-2.6,11.4,3,.62],[16.6,11.2,7,.9]]){const p=LQ(u,v);tree(p[0],p[1],k,s)}
  VILLA.y=Y;VILLA.door=LQ(-3.95,-.7);VILLA.gate=LQ(9.5,11);VILLA.on=1}

// ---------- the vehicles in the yard: walk up to one and take it
function yardFill(){if(!VILLA.on)return;for(const[k,u,v,t,c]of BAYS){if(moto&&moto.kind==k&&!(moto.yard))continue;if(YARD.some(q=>q.kind==k))continue;const[x,z]=LQ(u,v),q=vehicle(k,x,z,LOT.a+t,c,true);q.yard=1;q.color=c;q.y=-1e9;place(q,1);YARD.push(q)}}
function yardEmpty(){for(const q of YARD.splice(0))drop(q)}
let yT=0;function yardTick(dt){if((yT-=dt)>0)return;yT=.6;const d=Math.hypot(P.x-LOT.x,P.z-LOT.z),want=VILLA.on&&!race&&!AIR&&P.z<TZ0&&d<130;if(want&&YARD.length<BAYS.length-1)yardFill();else if(!want&&YARD.length&&d>170)yardEmpty()}
const yardNear=()=>{if(P.car||!YARD.length)return null;let b=null,bd=2.4;for(const v of YARD){const d=Math.hypot(v.x-P.x,v.z-P.z)-(v.K.two?-.2:v.K.r*.7);if(d<bd){bd=d;b=v}}return b};
function yardTake(v){const old=moto,at=[v.x,v.z,v.a],i=YARD.indexOf(v);if(old.riders)return;drop(v);YARD.splice(i,1);const was=[old.kind,save.color];P.car=null;setRide(v.kind,v.color);Object.assign(moto,{x:at[0],z:at[1],a:at[2],v:0,lat:0,steer:0,yr:0,y:-1e9});place(moto,1);P.car=moto;gear();camFree=0;camYaw=moto.a;sfx.start();toast(v.K.two?'Helmet on. The gate is open.':'Seatbelt on. The gate is open.');yT=1.2}
const inYard=(x,z)=>{const[u,v]=lotUV(x,z);return Math.abs(u)<18&&v>-14&&v<14};
function atDoor(){if(P.car&&P.car!=moto)P.car=null;P.x=VILLA.door[0];P.z=VILLA.door[1];const k=LQ(16.6,9);Object.assign(moto,{x:k[0],z:k[1],a:LOT.a+Math.PI,v:0,lat:0,steer:0,y:-1e9});place(moto,1);P.car=null;gear();P.y=walkY(P.x,P.z);P.a=LOT.a+.55;camYaw=LOT.a+1.02;camPitch=.12;camFree=5;VILLA.t0=clock;yardEmpty();yardFill();camera(.01)}
// ---------- the start: you step out of the front door on foot
function startHome(){$('title').hidden=true;const go=()=>{hour=8.2;const w=LQ(3.2,60);for(const c of cars.splice(0))drop(c);for(const p of peds.splice(0)){freeBody(p);people.splice(people.indexOf(p),1)}atDoor();for(let i=0;i<NCAR*.6;i++)spawnCar(1);for(let i=0;i<NPED;i++)spawnPed(1);banner('Good morning, Kigali','Walk to the parking and pick something to drive.',5);setTimeout(()=>toast(MOBILE?'Left thumb walks. Slide your right thumb to look around.':'W A S D to walk, Shift to run, drag the mouse to look around, E to get in.'),2600)};
  if(!P.body)play('explore',0,0,1);playing=true;paused=false;go()}
