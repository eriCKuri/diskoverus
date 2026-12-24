'use strict';
// Things people do: an officer who walks over to talk, tables of friends eating, and a game at Club Rafiki.
let stopS=null;const parkedCops=[];
FACE.Officer=['#5a3825','#2b4a8a','short'];FACE.You=['#6f4630','#2fd0b5','short'];
const LFT=(a,f,l)=>[Math.sin(a)*f+Math.cos(a)*l,Math.cos(a)*f-Math.sin(a)*l];
function policeStop(v){          // the siren goes off, the officer gets out and comes to your window
  const why=v.why||'You were driving too fast.',old=v;chaser=null;heat=0;caught=0;v.v=0;v.steer=0;if(v.bar)v.bar.material.color.setHex(0x2a62ff);if(P.car)P.car.v=0;if(flyS)land();
  const d=LFT(v.a,.35,1.35),p=person({model:'police',x:v.x+d[0],z:v.z+d[1],a:v.a,v:0,h:1});p.y=ground(p.x,p.z);const b=LFT(P.a,-7.4,.25),bx=P.x+b[0],bz=P.z+b[1];stopS={v,p,t:0,vt:P.car&&!roadBad(bx,bz)?[bx,bz,P.a]:null,why,st:'out',path:[],cam:0};
  sfx.noise(.09,900,.25);toast('Stay in your car. The officer is coming to you.')}
function stopPath(back){const S=stopS,c=P.car,a=c?c.a:P.a,two=!c||c.K.two,w=LFT(a,two?.1:.25,two?1.15:1.62),r=LFT(a,-3.4,2.1),vd=LFT(S.v.a,.35,1.45),vn=LFT(S.v.a,2.6,1.9),W=[P.x+w[0],P.z+w[1]],R=[P.x+r[0],P.z+r[1]],D=[S.v.x+vd[0],S.v.z+vd[1]],N=[S.v.x+vn[0],S.v.z+vn[1]];S.path=back?[R,D]:Math.hypot(N[0]-W[0],N[1]-W[1])>5?[N,R,W]:[W];S.end=back?S.v.a:Math.atan2(P.x-W[0],P.z-W[1])}
const roadBad=(x,z)=>solidTop(x,z)>H(x,z)+.3||!roadAt(x,z);
async function stopTalk(){
  const S=stopS,h=hour%24,hi=h<12?'Mwaramutse':'Mwiriwe',n=save.stops||0;save.stops=n+1;S.p.talk=1;
  const a=await talk([['Officer',`${hi}. ${P.car&&!P.car.K.two?'Switch off the engine, please.':'Stay there a moment, please.'}`],['Officer',S.why+' Do you know the limit on this road?']],['Sorry, I wasn’t paying attention',`It’s ${P.lim||40}. I went over it`,'I did nothing wrong']);
  const lines=[[['Officer','People cross here with children. Look at your speed, not only at the road.']],[['Officer','Then you know better. I like an honest answer.']],[['Officer','The camera and I both say otherwise. Let us keep it calm.']]][a];
  await talk([...lines,['Officer','Your permit, please.']],['Hand over the permit']);sfx.pop();
  const small=a<2&&n%3<2,pts=small?8:15,fine=a==2?25000:small?10000:25000;await talk([['Officer',`${permit} points. I’m taking ${pts}, and the fine is ${fine.toLocaleString('en')} francs. You pay it by phone, never to me in cash.`],['Officer',small?'Drive slowly and arrive well. Murakoze.':'Next time I keep the permit. Murakoze.']]);
  S.p.talk=0;cool={};infringe('stop','The police stopped you.',pts,fine);S.st='back';stopPath(1);sfx.siren(0)}
function stopTick(dt){
  const S=stopS;if(!S)return;S.t+=dt;const p=S.p;if(P.car&&S.st!='back'){P.car.v=0;P.car.lat=0}else if(S.st!='back'&&P.body)P.body.v=0;if(S.v.bar)S.v.bar.material.color.setHex((clock*3|0)%2?0x2a62ff:0x0a1650);
  if(S.st=='out'&&S.vt){const v=S.v,k=Math.min(1,dt*3.4),e=Math.atan2(Math.sin(S.vt[2]-v.a),Math.cos(S.vt[2]-v.a));v.x+=(S.vt[0]-v.x)*k;v.z+=(S.vt[1]-v.z)*k;v.a+=e*k;v.y=-1e9;place(v);const d=LFT(v.a,.35,1.4);p.x=v.x+d[0];p.z=v.z+d[1];p.y=ground(p.x,p.z);p.a=v.a}p.hide=S.st=='out'&&S.t<1.1;if(S.st=='out'&&S.t>1.5){S.st='walk';stopPath(0)}
  const q=S.path[0];if(q&&S.st!='out'){const dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz),e=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));p.a+=e*Math.min(1,dt*8);p.v=lerp(p.v,1.75,Math.min(1,dt*6));p.x+=dx/d*Math.min(d,p.v*dt);p.z+=dz/d*Math.min(d,p.v*dt);p.y=ground(p.x,p.z);p.ph+=p.v*dt*3.9;if(d<.12)S.path.shift()}
  else if(S.st!='out'){p.v=lerp(p.v,0,Math.min(1,dt*8));const e=Math.atan2(Math.sin(S.end-p.a),Math.cos(S.end-p.a));p.a+=e*Math.min(1,dt*7);if(S.st=='walk'){S.st='talk';stopTalk()}else if(S.st=='back'){freeBody(p);people.splice(people.indexOf(p),1);parkedCops.push(S.v);stopS=null}}
  if(S.t>40&&S.st=='walk'){const w=S.path[S.path.length-1];p.x=w[0];p.z=w[1];S.path=[]}}
function stopCam(dt){           // a steady shot across the bonnet: you, the window and the officer
  const S=stopS,c=P.car,a=c?c.a:P.a,por=innerHeight>innerWidth,m=S.st=='talk'||S.path.length<2,o=m?LFT(a,por?4.4:3.7,por?4.2:4.6):LFT(a,6.4,4.2),x=P.x+o[0],z=P.z+o[1],y=Math.max(H(x,z),P.y)+(m?1.75:2.4);if(!S.cp)S.cp=[cam.position.x,cam.position.y,cam.position.z];const k=1-Math.exp(-dt*2.6);S.cp=[lerp(S.cp[0],x,k),lerp(S.cp[1],y,k),lerp(S.cp[2],z,k)];cam.position.set(S.cp[0],Math.max(S.cp[1],H(S.cp[0],S.cp[2])+.8),S.cp[2]);cam.up.set(0,1,0);const f=m?.62:.5;cam.lookAt(lerp(P.x,S.p.x,f),P.y+(por?.95:1.15),lerp(P.z,S.p.z,f));const F=por?60:46;if(Math.abs(cam.fov-F)>.2){cam.fov+=(F-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix()}camYaw=P.a;camFree=0;camD=6}

// ---------- tables: friends eating and talking near you
const diners=[];let dinT=0;const NDIN=[5,10,26][Q];
function dineTick(dt){
  const S=WORLD.eat||[];if((dinT-=dt)<0&&P.z<TZ0){dinT=.7;for(let i=diners.length-1;i>=0;i--){const p=diners[i];if(Math.hypot(p.x-P.x,p.z-P.z)>85||race){freeBody(p);people.splice(people.indexOf(p),1);p.seat.used=0;diners.splice(i,1)}}
    if(!race&&diners.length<NDIN){const L=S.filter(s=>!s.used&&Math.hypot(s[0]-P.x,s[1]-P.z)<62).sort((a,b)=>Math.hypot(a[0]-P.x,a[1]-P.z)-Math.hypot(b[0]-P.x,b[1]-P.z));for(const s of L.slice(0,3)){const n=Math.min(1+((s[2]*7+3)%3),NDIN-diners.length);if(n<1)break;s.used=n;for(let i=0;i<n;i++){const a=(s[4]||0)+i*(n==2?2:1)*1.5708,p=person({x:s[0]+Math.sin(a)*.86,z:s[1]+Math.cos(a)*.86,a:a+Math.PI,pose:'sit'});p.v=0;p.y=(s[3]===undefined?H(s[0],s[1])+LIFT[roadAt(s[0],s[1])]:s[3])+.52;p.eat=1;p.seat=s;s.used=n;diners.push(p)}}}}
  standTick(dt);jogTick(dt);for(const p of diners)p.ph=0;for(let i=parkedCops.length-1;i>=0;i--){const v=parkedCops[i];v.bar.material.color.setHex((clock*3|0)%2?0x2a62ff:0x0a1650);if(Math.hypot(v.x-P.x,v.z-P.z)>120){drop(v);parkedCops.splice(i,1)}}}

// ---------- people standing about: at the bus park, by the shops
const standers=[];let stT=0;const joggers=[];let jgT=0;
function jogTick(dt){for(let i=joggers.length-1;i>=0;i--){const p=joggers[i],r=p.r,l=r.length-1;p.d+=p.dir*p.v*dt/3;if(p.d<1||p.d>l-1){p.dir*=-1;p.d=clamp(p.d,1,l-1)}const k=Math.floor(p.d),t=p.d-k,a=r[k],b=r[k+1],dx=b[0]-a[0],dz=b[1]-a[1],m=Math.hypot(dx,dz)||1;p.x=lerp(a[0],b[0],t)-dz/m*p.o;p.z=lerp(a[1],b[1],t)+dx/m*p.o;p.y=H(p.x,p.z)+.34;p.a=Math.atan2(dx*p.dir,dz*p.dir);p.ph+=dt*p.v*(p.v>2?2.9:4.6);if(Math.hypot(p.x-P.x,p.z-P.z)>110||race){freeBody(p);people.splice(people.indexOf(p),1);joggers.splice(i,1)}}
  if((jgT-=dt)>0||race||P.z>TZ0||joggers.length>=[2,3,7][Q])return;jgT=.6;for(const r of WORLD.runT||[]){const c=[];r.forEach((q,i)=>{if(i>0&&i<r.length-1&&Math.hypot(q[0]-P.x,q[1]-P.z)<75)c.push(i)});if(c.length){const run=Math.random()<.65,p=person({model:pick(['mKit','mKit2','wKit','mCasual','wCasual'])});p.kit=0;p.r=r;p.d=c[Math.random()*c.length|0];p.o=[-1.95,-.65,.65,1.95][Math.random()*4|0];p.dir=p.o>0?1:-1;p.v=run?3+Math.random()*.9:1.5;joggers.push(p);break}}}
function standTick(dt){const S=WORLD.stand||[];if((stT-=dt)>0||P.z>TZ0)return;stT=.8;const N=[6,10,26][Q];for(let i=standers.length-1;i>=0;i--){const p=standers[i];if(Math.hypot(p.x-P.x,p.z-P.z)>80||race){freeBody(p);people.splice(people.indexOf(p),1);p.seat.used=0;standers.splice(i,1)}}
  if(race||standers.length>=N)return;const L=S.filter(s=>!s.used&&Math.hypot(s[0]-P.x,s[1]-P.z)<58&&Math.hypot(s[0]-P.x,s[1]-P.z)>3&&solidTop(s[0],s[1])<-1e8);for(let k=0;k<4&&L.length;k++){const s=L.splice(Math.random()*L.length|0,1)[0],p=person({x:s[0],z:s[1],a:s[2]});p.v=0;p.y=H(s[0],s[1])+LIFT[roadAt(s[0],s[1])]+.04;p.seat=s;s.used=1;standers.push(p)}}

// ---------- three against three at Club Rafiki
let game=null;
function courtTick(dt){
  const K=WORLD.court;if(!K)return;const d=Math.hypot(K.x-P.x,K.z-P.z);if(!game){if(d>95||race||P.z>TZ0)return;game={p:[],h:0,t:1.5,s:1,sc:[0,0],b:new T.Mesh(new T.SphereGeometry(.13,14,10),new T.MeshLambertMaterial({color:col('#d9742b')}))};scene.add(game.b);for(let i=0;i<6;i++){const p=person({model:['mRust','mKit2','mShirt','mHood','mWhite','mCasual'][i],bag:0});Object.assign(p,{u:(i%3-1)*4,w:(i<3?-1:1)*3,tm:i<3?0:1});game.p.push(p)}}
  if(d>125||race){for(const p of game.p){freeBody(p);people.splice(people.indexOf(p),1)}scene.remove(game.b);game=null;return}
  const G=game,c=Math.cos(K.a),s=Math.sin(K.a),W=(u,w)=>[K.x+c*u+s*w,K.z-s*u+c*w],hold=G.p[G.h],side=hold.tm?-1:1;G.t-=dt;
  G.p.forEach((p,i)=>{let tu,tw;const k=i%3;if(i==G.h&&!G.f){tu=Math.sin(clock*.7+i)*3;tw=side*8}else if(p.tm==hold.tm){tu=(k-1)*5+Math.sin(clock*.5+i*2)*1.6;tw=side*(5+k*2.6)}else{const m=G.p[(p.tm?0:3)+k];tu=m.u*.8;tw=m.w+side*1.7}tu=clamp(tu,-6.6,6.6);tw=clamp(tw,-12.6,12.6);const dx=tu-p.u,dz=tw-p.w,l=Math.hypot(dx,dz),v=Math.min(l*1.6,4.6);p.v=lerp(p.v,v>.35?v:0,Math.min(1,dt*5));if(l>.02){p.u+=dx/l*Math.min(l,p.v*dt);p.w+=dz/l*Math.min(l,p.v*dt)}for(const o of G.p)if(o!=p){const a=p.u-o.u,b=p.w-o.w,r=Math.hypot(a,b);if(r<.9&&r>.01){p.u+=a/r*(.9-r)*.5;p.w+=b/r*(.9-r)*.5}}
    const q=W(p.u,p.w);p.x=q[0];p.z=q[1];p.y=K.y+(p.jump>0?Math.sin(p.jump*3.2)*.45:0);p.jump=Math.max(0,(p.jump||0)-dt);const face=p.v>.5?Math.atan2(dx,dz):Math.atan2(hold.u-p.u,(i==G.h?side*13:hold.w)-p.w),a=face+K.a,e=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));p.a+=e*Math.min(1,dt*7);p.ph+=p.v*dt*3.4;p.reach=p.jump>0?1:0});
  if(G.f){const f=G.f;f.t+=dt/f.d;const t=Math.min(1,f.t),q=W(lerp(f.a[0],f.b[0],t),lerp(f.a[1],f.b[1],t));G.b.position.set(q[0],K.y+lerp(f.a[2],f.b[2],t)+Math.sin(t*Math.PI)*f.h,q[1]);if(f.t>=1){if(f.shot){G.sc[hold.tm]+=2;G.h=(hold.tm?0:3)+(Math.random()*3|0);G.t=2.4}else{G.h=f.to;G.t=1.4+Math.random()*1.6}G.f=null}}
  else{const q=W(hold.u+.3,hold.w+side*.35);G.b.position.set(q[0],K.y+.13+Math.abs(Math.sin(clock*7))*.85,q[1]);if(G.t<0){if(Math.abs(hold.w)>6.5&&hold.w*side>0&&Math.random()<.55){hold.jump=.95;G.f={t:0,d:1.05,a:[hold.u,hold.w,2.3],b:[0,side*13.42,3],h:1.7,shot:1}}else{const b=hold.tm*3,to=b+((G.h-b+1+(Math.random()*2|0))%3),r=G.p[to];G.f={t:0,d:.55,a:[hold.u,hold.w,1.4],b:[r.u,r.w,1.3],h:.35,to}}}}}
function lifeTick(dt){stopTick(dt);dineTick(dt);if(!paused)courtTick(dt)}
