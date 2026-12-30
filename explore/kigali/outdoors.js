'use strict';
// Life that is simply there: golfers on the course at Nyarutarama, a helicopter over the centre, an airliner on its way to Kanombe.
const KLIFE={golf:[],h:null,j:null,t:0,ready:0};
const GOLF=(u,v)=>[1278+(u-559)*1.2805,-2377.9+(v-431.5)*1.2805];
function clubGeo(){return bake([[cylAB([0,0,0],[0,-.93,0],.008,.006,6),'#c9ced2'],[cylAB([0,.06,0],[0,-.2,0],.014,.012,7),'#1b1d20'],[box(.035,.055,.10),'#aeb5ba',M4(0,-.95,.045,.35)]])}
// the swing: back slowly, down fast, through, and hold the finish; s is -1 at the top, 0 at the ball, 1 at the end
const swingAt=t=>{t=t%7.5;const e=x=>x*x*(3-2*x);if(t<2.2)return Math.sin(t*2.6)*.02;if(t<3.15)return-e((t-2.2)/.95);if(t<3.25)return-1;if(t<3.47){const k=(t-3.25)/.22;return-1+k*k}if(t<3.85)return e(Math.sqrt((t-3.47)/.38));if(t<5.6)return 1;return 1-e(Math.min(1,(t-5.6)/1.3))};
function golfInit(){KLIFE.ready=1;const T1=[[305,490,330,420],[285,345,180,330],[405,440,460,385],[740,45,655,75],[505,262,445,335]],K=[['mWhite','wKnit'],['mCasual','mShirt'],['mShirt','wCasual'],['mRust','mWhite'],['wCasual','mCasual']],m=new T.MeshLambertMaterial({vertexColors:true}),g=clubGeo(),bg=new T.SphereGeometry(.032,10,8),bm=new T.MeshLambertMaterial({color:0xffffff,emissive:0x555555});
  T1.forEach(([u,v,u2,v2],i)=>{const a=GOLF(u,v),b=GOLF(u2,v2),l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ry=Math.atan2(dx,dz)+Math.PI/2,y=H(...a)+.13,px=a[0]-Math.sin(ry)*.78,pz=a[1]-Math.cos(ry)*.78,mk=(o,x,z,w)=>person({model:o,x,z,y:H(x,z)+.13,a:w,v:0,pose:'walk'}),p=mk(K[i][0],px,pz,ry),q=mk(K[i][1],a[0]-dx*3.4-Math.sin(ry)*1.2,a[1]-dz*3.4-Math.cos(ry)*1.2,ry-.5);p.pose='golf';p.gs=0;p.mine=1;
    const C=new T.Mesh(g,m);C.matrixAutoUpdate=false;C.castShadow=true;C.visible=false;scene.add(C);const B=new T.Mesh(bg,bm);B.position.set(a[0],y+.03,a[1]);scene.add(B);KLIFE.golf.push({p,q,C,B,a,y,dx,dz,t:i*1.7,ry})})}
const _gA=new T.Vector3(),_gB=new T.Vector3(),_gC=new T.Vector3(),_gX=new T.Vector3(),_gZ=new T.Vector3();
function golfTick(dt){const near=Math.hypot(P.x-1200,P.z+2380)<900;if(!KLIFE.ready){if(near&&typeof RIG!='undefined'&&Q>=0)golfInit();return}
  for(const G of KLIFE.golf){const d=Math.hypot(G.a[0]-cam.position.x,G.a[1]-cam.position.z);if(d>420){G.C.visible=false;continue}G.t+=dt;G.p.gs=swingAt(G.t);const u=G.t%7.5-3.45;if(u>0&&u<5.2){const s=u*46*(1-u*.075),h=Math.max(0,u*15-u*u*3.9);G.B.position.set(G.a[0]+G.dx*s,Math.max(G.y+.03+h,H(G.a[0]+G.dx*s,G.a[1]+G.dz*s)+.15),G.a[1]+G.dz*s)}else G.B.position.set(G.a[0],G.y+.03,G.a[1])}}
// the club sits in both hands and points away from the shoulders; called once the bodies have their pose
function golfClubs(){for(const G of KLIFE.golf){const b=G.p.body&&G.p.body.b;if(!b||!G.p.body.m.visible){G.C.visible=false;continue}const at4=(i,v)=>v.setFromMatrixPosition(b[i].matrixWorld);at4(9,_gA).add(at4(13,_gB)).multiplyScalar(.5);at4(7,_gB).add(at4(11,_gC)).multiplyScalar(.5);const s=G.p.gs,cock=Math.min(1,Math.abs(s)*1.25);_gX.copy(_gA).sub(_gB).normalize();
    // wrists: the club lags behind the arms on the way back and on the finish
    _gC.set(G.dx,0,G.dz).multiplyScalar(s<0?1:-1);_gX.lerp(_gC,cock*.62).normalize();if(cock<.25){_gC.set(G.a[0],G.y,G.a[1]).sub(_gA).normalize();_gX.lerp(_gC,1-cock*4).normalize()}
    _gX.negate();_gZ.set(G.dx,0,G.dz).cross(_gX).normalize();_gC.crossVectors(_gX,_gZ).normalize();G.C.matrix.makeBasis(_gC,_gX,_gZ).setPosition(_gA);G.C.matrixWorldNeedsUpdate=true;G.C.visible=true}}
{const d0=drawPeople;drawPeople=function(...a){const r=d0.apply(this,a);if(KLIFE.golf.length)golfClubs();return r}}
// up in the air: a slow round over the centre by day and night, and a plane now and then
function skyLife(dt){if(P.z>TZ0||race){if(KLIFE.h)KLIFE.h.visible=false;if(KLIFE.j)KLIFE.j.visible=false;return}KLIFE.t+=dt;
  if(!KLIFE.h&&M3D.air&&M3D.air.o){KLIFE.h=heliG('bird');KLIFE.h.heli.w=1}
  if(KLIFE.h){const t=KLIFE.t*.055,x=900+Math.cos(t)*620,z=-120+Math.sin(t)*430,vx=-Math.sin(t)*620,vz=Math.cos(t)*430,a=Math.atan2(vx,vz),y=Math.max(H(x,z)+88,solidTop(x,z)+30);KLIFE.hy=KLIFE.hy===undefined?y:KLIFE.hy+(y-KLIFE.hy)*Math.min(1,dt*.35);const G=KLIFE.h;G.visible=Math.hypot(x-cam.position.x,z-cam.position.z)<2200;G.position.set(x,KLIFE.hy,z);G.rotation.set(.13,a,.16,'YXZ');heliSpin(G,dt,1)}
  if(!KLIFE.j&&KLIFE.t>8&&Q>0)KLIFE.j=aircraft('jet'),scene.add(KLIFE.j);if(KLIFE.j){const k=(KLIFE.t%95)/60,G=KLIFE.j;G.visible=k<1&&!AIR;if(G.visible){const x=lerp(-3200,4300,k),z=lerp(-900,300,k);G.position.set(x,lerp(620,400,k)+180,z);G.rotation.set(-.03,Math.atan2(7500,1200),0,'YXZ')}}}
function lifeTick(dt){if(!playing)return;golfTick(dt);skyLife(dt)}
{const m0=moreTick;moreTick=function(dt){m0(dt);lifeTick(dt)}}
