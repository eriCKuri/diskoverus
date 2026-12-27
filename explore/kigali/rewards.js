'use strict';
// Francs: coins to collect on the way, pay for arriving well, and something to spend it on. Game money only: it can't be bought, sold or cashed in.
save.own=save.own||{};save.vis=save.vis||{};
const CN={m:null,L:[],key:'',row:0,flash:0},DR={key:'',L:0,clean:1,auto:0,got:0};
function earn(n,quiet){if(!n)return;save.money=Math.max(0,save.money+n);store();const e=$('money');e.classList.remove('up','dn');void e.offsetWidth;e.classList.add(n>0?'up':'dn');if(!quiet)n>0?sfx.cash():sfx.pop()}
const rwf=n=>Math.round(n).toLocaleString('en')+' francs',r50=n=>Math.round(n/50)*50;
function coinInit(){
  const f=cvs(128,128,g=>{const k=g.createRadialGradient(50,44,8,64,64,64);k.addColorStop(0,'#fff0b8');k.addColorStop(.55,'#e9b949');k.addColorStop(1,'#b07f1f');g.fillStyle=k;g.fillRect(0,0,128,128);g.strokeStyle='#8a5f12';g.lineWidth=5;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#7a5210';g.textAlign='center';g.textBaseline='middle';g.font='800 54px Inter,Arial';g.fillText('50',64,60);g.font='700 15px Inter,Arial';g.fillText('FRANCS',64,95)}),t=new T.CanvasTexture(f);t.encoding=T.sRGBEncoding;
  const face=new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35}),rim=new T.MeshLambertMaterial({color:col('#d9a637'),emissive:col('#8a5f12'),emissiveIntensity:.5}),g=new T.CylinderGeometry(.72,.72,.13,28);g.rotateX(Math.PI/2);
  CN.m=new T.InstancedMesh(g,[rim,face,face],90);CN.m.frustumCulled=false;CN.m.count=0;CN.m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(CN.m)}
// little rows of five along the way, on your side of the road
function layCoins(){const w=gps,O=[];if(!w||w.length<3)return O;const L=plen(w);let s=0,next=70,i=1;const pt=d=>{while(i<w.length-1&&s+Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1])<d){s+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);i++}const a=w[i-1],b=w[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=clamp((d-s)/l,0,1);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]};
  const gap=Math.max(150,L/16);while(next<L-45&&O.length<85){for(let k=0;k<5&&next+k*8<L-30;k++){const q=pt(next+k*8),n=nearestRoad(q[0],q[1]);if(!n.e||n.d>9)continue;const o=laneO(n.e,1),x=q[0]-q[3]*o,z=q[1]+q[2]*o;if(solidTop(x,z)<-1e8)O.push([x,z,H(x,z)+LIFT[roadAt(x,z)]+1.05,1])}next+=gap}return O}
function coinTick(dt){
  if(!CN.m)coinInit();const t=target||way,on=t&&mode=='explore'&&!race&&!AIR&&!VIS&&!QS.on&&!chaser,key=on?Math.round(t.x)+','+Math.round(t.z):'';
  if(!on){CN.m.count=0;if(!t){CN.key=DR.key='';CN.L=[]}return}
  if(gps&&DR.key!=key){Object.assign(DR,{key,L:plen(gps),clean:1,auto:0,got:0,t:t});CN.key=key;CN.L=layCoins();CN.row=0}
  if(auto)DR.auto=1;const D=Math.hypot(t.x-P.x,t.z-P.z),sp=P.car?Math.abs(P.car.v):0;let n=0;
  for(const c of CN.L){if(!c[3])continue;const d=Math.hypot(c[0]-P.x,c[1]-P.z);if(d>230)continue;if(!auto&&d<(P.car?P.car.K.r+1.7:1.5)){c[3]=0;CN.row++;DR.got+=50;earn(50,1);sfx.tone(880+Math.min(CN.row,10)*60,.09,'triangle',.07);if(CN.row%10==0){DR.got+=250;earn(250);tip('Ten coins in a row. 250 extra')}continue}
    if(n<90&&!auto){_e.set(0,clock*2.6+c[0],0);CN.m.setMatrixAt(n++,_a.compose(_v.set(c[0],c[2]+Math.sin(clock*2+c[1])*.12,c[1]),_q.setFromEuler(_e),_s.set(1,1,1)))}}
  CN.m.count=n;CN.m.instanceMatrix.needsUpdate=true;
  if(!trip&&D<14&&sp<3){const p=payDrive();if(way){way=null;setAuto(false)}if(t.deliver)return deliverDone(t);if(!t.spot)setTarget(null);if(p)toast(p)}}
// arriving pays by distance; a careful drive pays double
function payDrive(){const d=DR;if(!d.key||d.L<250)return'';d.key='';d.pay=0;if(d.auto)return'You’re there. Drive it yourself next time and it pays.';const base=r50(300+d.L*.22),n=base*(d.clean?2:1);d.pay=n;earn(n);return d.clean?`You’re there. ${rwf(n)}, doubled for a careful drive`:`You’re there. ${rwf(n)}. No bumps and no fines pays double`}
{const old=brokeClean;brokeClean=function(){old();DR.clean=0;CN.row=0}}
// what is locked can be earned with stars, or bought with francs
const COST={'#1b1550':8000,wheels:15000,'#b98a1e':25000,bus:35000,glow:45000};
function buyUnlock(k){const c=COST[k],u=UNLOCK.find(u=>u[2]==k);if(!c||!u||has(k))return true;if(save.money<c){toast(`${u[3]}: ${rwf(c)}, or ${u[0]} stars. You have ${rwf(save.money)}`);return false}earn(-c);save.own[k]=1;store();toast(`${u[3]} is yours`);return true}
