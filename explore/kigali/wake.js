'use strict';
// The day begins in bed: the alarm rings, you sit up, stretch, and then it's yours. A tap skips it.
const WK={on:0,t:0,cover:null,flat:null};
function buildBed(scene,h,X){const{Y,ry,rect}=X,{mesh,solid}=h,vc=roomMat({vertexColors:true,side:T.DoubleSide}),o=[],U=-4.9,V=-11.38,r=(w,hh,d,c,u,y,v,rd=.05,rx=0,rz=0)=>o.push([rbox(w,hh,d,rd),c,M4(u,y,v,rx,0,rz)]),b=(w,hh,d,c,u,y,v)=>o.push([box(w,hh,d),c,M4(u,y,v)]);
  b(2.7,.02,2.3,'#c2a06a',U+.3,.05,V+.3);for(const s of[-1,1])b(2.7,.022,.12,'#1f1b18',U+.3,.051,V+.3+s*1.0);          // rug
  r(1.74,.26,2.16,'#7a4e2f',U,.24,V,.03);r(1.84,1.12,.1,'#7a4e2f',U,.62,-12.4,.03);r(1.62,.24,2.02,'#f3efe6',U,.46,V,.08);   // frame, headboard, mattress
  for(const s of[-1,1])r(.66,.16,.42,s>0?'#f7f4ec':'#e8dcc4',U+s*.39,.64,-12.08,.07,.14);
  r(.46,.46,.4,'#8a5632',U-1.15,.3,-12.18,.03);r(.16,.09,.07,'#17191c',U-1.2,.58,-12.1,.02);o.push([lathe([[0,0],[.07,0],[.075,.02],[.02,.04],[.018,.24]],14),'#c9a876',M4(U-1.05,.53,-12.24)],[lathe([[.13,.0],[.08,.16]],16),'#f2dfb8',M4(U-1.05,.74,-12.24)]);
  const M=mesh(bake(o),vc,LOT.x,Y,LOT.z,ry);M.castShadow=false;M.receiveShadow=true;solid(rect(U-1.35,-12.5,U+.88,-10.3),Y+1);
  // a cloth panel over the bed and the blanket: zigzags in the imigongo colours, our own drawing
  const zig=(w,hh,n)=>{const t=tex(cvs(w,hh,g=>{g.fillStyle='#efe6d2';g.fillRect(0,0,w,hh);const C=['#1c1917','#9c3420','#efe6d2','#1c1917'],s=w/n,q=hh/8;for(let j=-1;j<9;j++){g.fillStyle=C[(j+4)%4];g.beginPath();g.moveTo(0,j*q+q);for(let i=0;i<=n*2;i++)g.lineTo(i*s/2,j*q+(i%2?0:q));for(let i=n*2;i>=0;i--)g.lineTo(i*s/2,j*q+q+(i%2?0:q));g.closePath();g.fill()}}));return t};
  const art=mesh(new T.PlaneGeometry(1.3,.8),roomMat({map:zig(512,320,6)}),...(k=>[k[0],Y+1.85,k[1]])(LQ(U,-12.44)),ry);art.castShadow=false;
  const cloth=roomMat({map:zig(512,512,5),side:T.DoubleSide}),bl=(bump,z0,z1)=>{const g=new T.PlaneGeometry(1.78,z1-z0,36,18).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.max(0,Math.abs(x)-.78)/.11;p.setY(i,.625-.27*Math.min(1,e*e)+bump*(.31*Math.exp(-((x-.36)**2)/.075))+.008*(1+Math.sin(x*17+z*5)*Math.cos(z*11)))}g.translate(0,0,(z0+z1)/2);g.computeVertexNormals();const m=mesh(g,cloth,...(k=>[k[0],Y,k[1]])(LQ(U,0)),ry);m.castShadow=false;return m};
  WK.cover=bl(1,-11.72,-10.36);WK.flat=bl(0,-11.2,-10.36);WK.cover.layers.set(31);WK.u=U;VILLA.bed=LQ(-3.55,-11.1)}
function wakeStart(end){WK.on=1;WK.t=0;WK.end=end;WK.s=0;WK.cover.layers.set(0);WK.flat.layers.set(31);$('hud').style.visibility='hidden';P.v=0;$('fade').style.transition='none';$('fade').classList.add('on');void $('fade').offsetWidth;$('fade').style.transition='';setTimeout(()=>$('fade').classList.remove('on'),350);
  WK.skip=()=>{if(WK.t>.8)WK.t=Math.max(WK.t,8.2)};setTimeout(()=>{addEventListener('pointerdown',WK.skip);addEventListener('keydown',WK.skip)},400)}
function wakeStop(){removeEventListener('pointerdown',WK.skip);removeEventListener('keydown',WK.skip);WK.on=0;WK.cover.layers.set(31);WK.flat.layers.set(0);$('hud').style.visibility='';const b=P.body;b.reach=0;b.pose='walk';b.hy=0;VILLA.t0=clock;camFree=4;if(WK.end)WK.end()}
// runs in place of the normal camera while you wake up
function wakeTick(dt){const t=WK.t+=dt,b=P.body,F=ROOM.y,put=(u,v,y,a,pose)=>{const p=LQ(u,v);b.x=p[0];b.z=p[1];b.y=y;b.a=a;b.pose=pose;b.v=0;b.base=null;b.hide=false},ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  if(t<8.2)for(const[k,s]of[[.9,0],[1.25,1],[1.9,2],[2.25,3]])if(t>k&&WK.s==s){WK.s++;sfx.tone(980,.12,'sine',.05)}
  const st=LQ(-3.5,-11.0);P.x=st[0];P.z=st[1];P.y=walkY(P.x,P.z);P.a=LOT.a;camYaw=LOT.a-.12;camPitch=.1;
  if(t<3.4)put(WK.u+.36,-10.52,F+.42+.004*Math.sin(t*2),LOT.a,'fall');
  else if(t<5.4){WK.cover.layers.set(31);WK.flat.layers.set(0);put(-4.22,-11.05,F+.66,LOT.a+Math.PI/2,'sit');b.lap=t>=3.4&&t<5.4}
  else{put(-3.5,-11.0,P.y,LOT.a+(1-ease((t-5.4)/.9))*Math.PI/2,'walk');b.reach=t>5.9&&t<7.7?1:0}
  const por=innerHeight>innerWidth,K=t<3.4?[[-2.7+t*.05,-9.35-t*.06,1.75-t*.05],[-4.85,-11.6,.55],por?62:44]:t<5.4?[[-1.75,-9.9,1.35],[-4.1,-11.2,.95],por?64:46]:[[-1.6,-8.7,1.55],[-3.5,-11,1.05],por?66:50];
  const e=LQ(K[0][0],K[0][1]),l=LQ(K[1][0],K[1][1]);cam.up.set(0,1,0);if(t>=7.4){const k=ease((t-7.4)/.8);camera(dt);const cp=cam.position.clone(),cq=cam.quaternion.clone(),cf=cam.fov;cam.position.set(e[0],F+K[0][2],e[1]);cam.lookAt(l[0],F+K[1][2],l[1]);cam.position.lerp(cp,k);cam.quaternion.slerp(cq,k);cam.fov=lerp(K[2],cf,k)}else{cam.position.set(e[0],F+K[0][2],e[1]);cam.lookAt(l[0],F+K[1][2],l[1]);cam.fov=K[2]}cam.updateProjectionMatrix();
  if(t>=8.2)wakeStop()}
