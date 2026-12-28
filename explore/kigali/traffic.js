'use strict';
// How traffic and people move. A car follows a smooth line through each junction, steers with its front wheels and turns only while
// it rolls. Wheels, pedals and riders move with the road speed. People walk where they look and turn with a few steps.
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---------- the line to follow
const laneAt=(v,e)=>laneO(e,v.lane)+(v.kind=='bike'?(e.k==2?1.75:e.ow?.6:e.asp?1.15:.75):v.K.two?.35:0)+(v.pl||0);
function railEdge(v,r,s){const q=at(r.e,s),o=laneAt(v,r.e)*r.dir;return[q[0]-q[3]*o,q[1]+q[2]*o,q[2]*r.dir,q[3]*r.dir]}
function pickNext(v,e=v.e,dir=v.dir){const n=dir>0?e.b:e.a,h=(g,a)=>{const o=g.a==n,q=at(g,a?(dir>0?e.len-3:3):o?Math.min(6,g.len):Math.max(0,g.len-6)),d=a?dir:o?1:-1;return Math.atan2(q[2]*d,q[3]*d)},h0=h(e,1),far=g=>g.a==n?g.b:g.a;
  let opt=ADJ[n].filter(i=>{const g=EDGES[i];return g!=e&&!g.ped&&!(g.ow&&g.b==n)&&!(g.pv&&!e.pv&&(!guest(v)||g.pv==6))});const good=opt.filter(i=>{const g=EDGES[i];return g.len>7&&Math.abs(wrapA(h(g)-h0))<2.3&&ADJ[far(g)].some(j=>EDGES[j]!=g&&!EDGES[j].ped)});if(good.length)opt=good;
  if(!opt.length)return-1;const main=opt.filter(i=>EDGES[i].k==2),ring=e.ow?opt.find(i=>EDGES[i].ow):undefined;return ring!==undefined&&Math.random()<.45?ring:main.length&&Math.random()<.8?pick(main):pick(opt)}
function planTurn(v,r){          // one smooth curve from this lane into the next
  const e=r.e,i=pickNext(v,e,r.dir),u=i<0,g=u?e:EDGES[i],n=r.dir>0?e.b:e.a,dir=u?-r.dir:g.a==n?1:-1,cut=(q,d,len)=>clamp(d,q.ow?3:2.5,Math.min(len*.46,22)),
    dA=cut(e,(r.dir>0?e.len-e.t1:e.t0)+.5,e.len),dB=u?dA:cut(g,(dir>0?g.t0:g.len-g.t1)+.5,g.len),s0=r.dir>0?e.len-dA:dA,s1=dir>0?dB:g.len-dB,pl=v.pl;v.pl=0;const A=railEdge(v,r,s0),B=railEdge(v,{e:g,dir},s1);v.pl=pl;
  const ta=u?Math.PI*.99:wrapA(Math.atan2(B[2],B[3])-Math.atan2(A[2],A[3])),ch=Math.hypot(B[0]-A[0],B[1]-A[1]),k=u?Math.max(6,ch):ch*(.33+.34*(ta/Math.PI)**2),p=[],L=[0];let R=1e9;
  for(let j=0;j<=20;j++){const t=j/20,m=1-t,a=m*m*m,b=3*m*m*t,c=3*m*t*t,d=t*t*t;p.push([a*A[0]+b*(A[0]+A[2]*k)+c*(B[0]-B[2]*k)+d*B[0],a*A[1]+b*(A[1]+A[3]*k)+c*(B[1]-B[3]*k)+d*B[1]]);if(j)L.push(L[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]))}
  for(let j=2;j<=18;j+=2){const a=p[j-2],b=p[j],c=p[j+2],h=wrapA(Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]));if(Math.abs(h)>.02)R=Math.min(R,(L[j+2]-L[j-2])/2/Math.abs(h))}
  return{g,dir,s0,s1,p,L,len:L[20],ta,vm:clamp(Math.sqrt(2.3*R),2.3,14)}}
function railPt(v,r){if(!r.cv)return railEdge(v,r,r.s);const c=r.cv,s=clamp(r.cs,0,c.len);let i=1;while(i<20&&c.L[i]<s)i++;const a=c.p[i-1],b=c.p[i],l=c.L[i]-c.L[i-1]||1,t=(s-c.L[i-1])/l;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]}
function railOn(v,r,d){          // move the aiming point forward along the line
  if(r.cv){r.cs+=d;if(r.cs>=r.cv.len){r.e=r.cv.g;r.dir=r.cv.dir;r.s=r.cv.s1+r.dir*(r.cs-r.cv.len);r.cv=null}return}
  if(!r.cp)r.cp=planTurn(v,r);r.s+=r.dir*d;const o=(r.s-r.cp.s0)*r.dir;if(o>=0){r.cv=r.cp;r.cp=null;r.cs=o;v.ta=r.cv.ta;(v.tq=v.tq||[]).push({g:r.cv.g,dir:r.cv.dir,s:r.cv.s1-r.cv.dir*r.cv.len*.5,d:r.cv.len*.5+v.K.wb*.5+1.5})}}
function railStart(v){           // where on its street is this car? also used after a crash
  let b=v.s,bd=1e9;for(let s=0;s<=v.e.len;s+=2){const q=at(v.e,s),d=(q[0]-v.x)**2+(q[1]-v.z)**2;if(d<bd){bd=d;b=s}}v.s=b;v.r={e:v.e,dir:v.dir,s:clamp(b+v.dir*v.K.wb*.5,0,v.e.len)};v.tq=[];v.ta=0;v.dl=0;v.pl=0}
const railCap=v=>{const r=v.r;if(!r)return 1e9;if(r.cv)return r.cv.vm;const c=r.cp;return c?Math.sqrt(c.vm**2+2*1.6*Math.max(0,(c.s0-r.s)*r.dir-1)):1e9};
function laneGo(v,dt,speed){
  if(!v.r)railStart(v);const r=v.r,wb=v.K.wb,free=Math.min(1,v.v/2.5);if(v.pull>0){v.pull-=dt;v.pl=Math.min(1.7,(v.pl||0)+dt*3*free);speed*=.45}else if(v.pl>0)v.pl=Math.max(0,v.pl-dt*free);
  if(v.ia!==undefined){const cap=Math.max(2.2,speed*1.08);v.acc=lerp(v.acc||0,v.v>cap?Math.min(v.ia,-2.6):v.ia,Math.min(1,dt*(v.ia<-3?12:4)));v.v=Math.max(0,v.v+v.acc*dt)}else v.v+=clamp(speed-v.v,-8*dt,3*dt);
  const ds=v.v*dt;let fx=v.x+Math.sin(v.a)*wb*.5,fz=v.z+Math.cos(v.a)*wb*.5;const LA=1.5+v.v*.24;let C=railPt(v,r);
  for(let i=0;i<60&&(C[0]-fx)*C[2]+(C[1]-fz)*C[3]<LA;i++){railOn(v,r,.25);C=railPt(v,r)}
  if(!r.cp&&!r.cv)r.cp=planTurn(v,r);if(!r.cv&&r.cp&&(r.cp.s0-r.s)*r.dir<34)v.ta=r.cp.ta;else if(!r.cv&&!v.tq.length)v.ta=0;
  // the front wheels turn towards the line, the back wheels follow
  const mx=v.K.two?.75:.62,want=clamp(wrapA(Math.atan2(C[0]-fx,C[1]-fz)-v.a),-mx,mx);v.dl=v.dl===undefined?want:v.dl+(want-v.dl)*(1-Math.exp(-dt*(v.v<.2?0:9)));const da=ds*Math.sin(v.dl)/wb;fx+=Math.sin(v.a+v.dl)*ds;fz+=Math.cos(v.a+v.dl)*ds;v.a+=da;v.x=fx-Math.sin(v.a)*wb*.5;v.z=fz-Math.cos(v.a)*wb*.5;
  v.steer=v.dl/mx;v.kap=Math.sin(v.dl)/wb;v.yr=(v.yr||0)+((dt>0?da/dt:0)-(v.yr||0))*Math.min(1,dt*7);v.spin+=ds;v.ap=(v.ap||0)+(clamp(-(v.acc||0)*.0055,-.02,.035)*(v.v>.3||v.acc<0&&v.v>.05?1:0)-(v.ap||0))*Math.min(1,dt*5);
  if(v.kind=='bike'&&(v.acc||0)>-.6)v.ped=(v.ped||0)+ds/.34/1.9;
  v.s=clamp(v.s+v.dir*ds,0,v.e.len);for(const q of v.tq)q.d-=ds;while(v.tq.length&&v.tq[0].d<=0){const q=v.tq.shift();v.e=q.g;v.dir=q.dir;v.s=clamp(q.s-q.dir*q.d,0,q.g.len);if(!v.tq.length&&!r.cv)v.ta=0}}

// ---------- wheels of everyone else's cars: one shared shape per kind, so they can all turn cheaply
const ROLL=[],ROLLM={};
function rollers(k,key){if(ROLLM[key])return ROLLM[key];const two=!k.wheels[1]||k.wheels.length==2,w0=k.wheels[0],big=/truck|bus|coaster|coach|hool|touring/.test(key),mk=g=>{const m=new T.InstancedMesh(g,k.wm&&two?k.wm:VG.dm,NCAR*6+24);m.frustumCulled=false;m.castShadow=Q>0;m.count=0;m.visible=false;m.renderOrder=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m};
  return ROLLM[key]={two,r:w0[1],R:mk(two?k.wheel:big?steelWheel(w0[1],.24):lightWheel(w0[1],.22*(w0[4]||1),1)),L:two?null:mk(big?steelWheel(w0[1],.24):lightWheel(w0[1],.22*(w0[4]||1),-1)),C:k.crank?mk(k.crank):null}}
const _w1=new T.Matrix4(),_w2=new T.Matrix4(),_we=new T.Euler(0,0,0,'YXZ'),_wq=new T.Quaternion(),_wp=new T.Vector3(),_ws=new T.Vector3();
function rollTick(){for(const k in ROLLM)for(const s of['R','L','C'])if(ROLLM[k][s])ROLLM[k][s].count=0;const put=(m,b,x,y,z,ry,rx,s)=>{if(m.count>=m.instanceMatrix.count)return;_w1.compose(_wp.set(x,y,z),_wq.setFromEuler(_we.set(rx,ry,0)),_ws.set(1,s,s));m.setMatrixAt(m.count++,_w2.multiplyMatrices(b,_w1))};
  for(let i=ROLL.length-1;i>=0;i--){const v=ROLL[i];if(!v.g.parent){ROLL.splice(i,1);continue}if(!v.g.visible)continue;const k=VG[v.wk],o=rollers(k,v.wk),st=v.dl!==undefined?v.dl:(v.steer||0)*v.K.st/(1+Math.abs(v.v)*.07);
    for(const w of k.wheels)put(o.two||w[0]>0?o.R:o.L,v.g.matrix,w[0],w[1],w[2],w[3]?st:0,v.spin/w[1],w[1]/o.r);if(o.C)put(o.C,v.g.matrix,k.bb[0],k.bb[1],k.bb[2],0,v.ped||0,1)}
  for(const k in ROLLM)for(const s of['R','L','C']){const m=ROLLM[k][s];if(m){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}}}

// ---------- people on the pavement
function pedPos(p){const q=at(p.e,p.s);p.x=q[0]-q[3]*p.lat;p.z=q[1]+q[2]*p.lat;p.a=Math.atan2(q[2]*p.dir,q[3]*p.dir);p.y=walkY(p.x,p.z,p.e,p.lat)}
function pedStep(p,dt,face){     // turn first, then walk that way; feet follow what the body really does
  if(p.lat===undefined)p.lat=pedLat(p);const q=at(p.e,p.s),gx=q[0]-q[3]*p.lat-p.x,gz=q[1]+q[2]*p.lat-p.z,far=Math.hypot(gx,gz);if(far>30){pedPos(p);return 0}
  const w=face!==undefined?face:far>.12?Math.atan2(gx,gz):p.a,d=wrapA(w-p.a),mx=(p.v>.4?2.3:3)*dt,t=clamp(d*Math.min(1,dt*6),-mx,mx);p.a=wrapA(p.a+t);const go=face!==undefined?0:(p.cross?1.55:p.want)*clamp((Math.cos(d)-.25)/.6,0,1)*Math.min(1,far/.35);
  p.v+=(go-p.v)*Math.min(1,dt*5);p.x+=Math.sin(p.a)*p.v*dt;p.z+=Math.cos(p.a)*p.v*dt;p.hd=(p.hd||0)+(clamp(d*.55,-.7,.7)-(p.hd||0))*Math.min(1,dt*5);p.tr=Math.abs(t)/Math.max(dt,.001);
  const Y=walkY(p.x,p.z,p.e,(p.z-q[1])*q[2]-(p.x-q[0])*q[3]);p.y=p.y===undefined||Math.abs(Y-p.y)>1?Y:p.y+(Y-p.y)*Math.min(1,dt*12);return far}
function pedCorner(p){           // at a corner, follow the pavement round without stepping into the road
  const n=p.dir>0?p.e.b:p.e.a,ang=e=>{const o=e.a==n,q=at(e,o?Math.min(10,e.len):Math.max(0,e.len-10));return Math.atan2(q[1]-C.nodes[n][1],q[0]-C.nodes[n][0])},out=p.e.a==n,sO=out?p.side:-p.side,a0=ang(p.e);let b=null,bd=9;
  for(const i of ADJ[n]){const e=EDGES[i];if(e==p.e||e.t1-e.t0<4||e.ow)continue;let d=(ang(e)-a0)*sO;d=((d%6.2832)+6.2832)%6.2832;if(d<bd){bd=d;b=e}}
  if(!b||Math.random()<.12){p.dir*=-1;p.off=1-p.off;p.lat=pedLat(p);return}const o=b.a==n;p.e=b;p.dir=o?1:-1;p.s=o?b.t0+.5:b.t1-.5;p.side=o?-sO:sO;p.lat=pedLat(p)}
