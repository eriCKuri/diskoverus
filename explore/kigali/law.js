'use strict';
// The law in three steps, the way Kigali does it: cameras log a fine, an officer at a junction waves you down to settle it,
// and only hurting people, crash after crash or driving away from an officer brings a pursuit. The counting is in src/modules/city/enforcement.ts.
const ENF=new MOD.Enforcement();if(save.unpaid>0){ENF.unpaid=save.unpaid;ENF.count=1}let WD=null,wdCool=0,panT=0;
const money=n=>Math.round(n).toLocaleString('en')+' francs';
function crime(k,why){if(story.lock||race||auto||AIR||P.z>TZ0||chaser||stopS)return;if(ENF.crime(k)){wdEnd();heat=1;happen('pursuit',1);startChase('police',why)}else if(k=='person')ENF.flag('You hit somebody on the road.')}
function wdEnd(){const w=WD;if(!w)return;WD=null;wdCool=clock+50;w.c.p.talk=0;w.c.p.wave=0;w.c.back=w.st=='wave'?0:1}
function lawTick(dt){ENF.tick(dt);if(chaser&&(panT-=dt)<0){panT=2;happen('pursuit',.9)}
  for(const c of cops){const p=c.p;p.role='traffic_police';if(!c.back||WD&&WD.c==c)continue;const dx=c.at[0]-p.x,dz=c.at[1]-p.z,d=Math.hypot(dx,dz);if(d<.4){c.back=0;p.v=0;p.a=c.at[2]}else lawWalk(p,dx/d,dz/d,d,dt,1.7)}
  const v=P.car,sp=carSp();if(!WD){
    if(!v||clock<wdCool||ENF.wanted!=1||chaser||stopS||mode!='explore'||QS.on||alone()||sp<2.5||auto)return;
    for(const c of cops){const x=c.p.x-P.x,z=c.p.z-P.z,d=Math.hypot(x,z);if(d>46||d<9||c.back||(x*Math.sin(v.a)+z*Math.cos(v.a))/d<.35)continue;clearRe(c.p);WD={c,st:'wave',t:0,w:0,min:d};sfx.whistle();say3(c.p,'Stop, please!');tip('Pull over next to the officer');break}return}
  const W=WD,p=W.c.p,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);W.t+=dt;if(chaser||stopS||race||AIR||QS.on||!v)return wdEnd();
  const turn=a=>{const e=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));p.a+=e*Math.min(1,dt*7)};
  const away=()=>{wdEnd();toast('You drove away from an officer');crime('evade','You drove away from a police stop.')};
  if(W.st=='wave'){turn(Math.atan2(dx,dz));p.wave=1;p.v=0;if((W.w+=dt)>2.6&&d<60){W.w=0;sfx.whistle()}W.min=Math.min(W.min,d);
    if(sp<1.2&&d<44&&W.t>.6){W.st='walk';W.t=0;p.wave=0;lawPath(W)}else if(d>62&&W.t>3.2){if(W.min<34)away();else wdEnd()}}
  else if(W.st=='walk'){if(sp>3.2&&d>5)return away();const q=W.path[0];if(q){const a=q[0]-p.x,b=q[1]-p.z,l=Math.hypot(a,b);if(l<.25)W.path.shift();else lawWalk(p,a/l,b/l,l,dt,l>6?4.4:2);if(W.t>12&&W.path.length){const e=W.path[W.path.length-1];p.x=e[0];p.z=e[1];p.y=walkY(p.x,p.z);W.path=[]}}
    else{p.v=0;turn(Math.atan2(dx,dz));v.v=0;if((W.k=(W.k||0)+dt)>.45){W.st='talk';lawTalk(W)}}}
  else if(W.st=='talk'){v.v=0;p.v=0;turn(Math.atan2(P.x-p.x,P.z-p.z))}
  else if(W.st=='refused'){turn(Math.atan2(dx,dz));p.wave=1;if(d>9)away();else if(W.t>12){W.st='talk';W.t=0;p.wave=0;lawTalk(W,1)}}
}
function lawWalk(p,ux,uz,d,dt,sp){p.v=lerp(p.v||0,sp,Math.min(1,dt*6));const w=Math.atan2(ux,uz),e=Math.atan2(Math.sin(w-p.a),Math.cos(w-p.a));p.a+=e*Math.min(1,dt*8);const m=Math.min(d,p.v*dt);p.x+=ux*m;p.z+=uz*m;p.y=walkY(p.x,p.z);p.ph+=p.v*dt*3.9;p.wave=0}
function lawPath(W){const v=P.car,p=W.c.p,two=v.K.two,q=(f,l)=>{const o=LFT(v.a,f,l);return[v.x+o[0],v.z+o[1]]},side=(p.x-v.x)*Math.cos(v.a)-(p.z-v.z)*Math.sin(v.a),win=q(.15,two?1.15:1.72);W.path=side<.6&&!two?[q(v.K.len+1.3,-1.1),q(v.K.len+1.2,1.7),win]:[win]}
async function lawTalk(W,again){const p=W.c.p,h=hour%24,due=ENF.unpaid,n=ENF.count,why=ENF.minor;p.talk=1;const T1=[];
  if(!again)T1.push(['Officer',(h<12?'Mwaramutse':'Mwiriwe')+'. Thank you for stopping.']);
  if(!due){await talk([...T1,['Officer',(why||'You were driving a little fast.')+' No fine this time. Please take care, there are children about.']],['I will. Murakoze']);permit=Math.max(0,permit-3);save.permit=permit;ENF.clear();store();p.talk=0;return wdEnd()}
  let i=await talk([...T1,['Officer',`The system shows ${n==1?'one unpaid fine':n+' unpaid fines'}: ${money(due)}.`]],['Pay by phone now','What are they for?','I’m not paying']);
  if(i==1)i=await talk([...ENF.log.slice(-3).map(l=>['Officer',l.what.replace(/\.$/,'')+': '+money(l.francs)+'.']),...(ENF.log.length?[]:[['Officer','These are from the last time you drove.']])],['Pay by phone now','I’m not paying'])*2;
  if(WD!==W)return;if(i==0){payFines();const s=payFines.r;await talk([['Officer',s.short?`I see ${money(s.paid)}. For the rest I take ten points from your permit. Drive carefully.`:'It’s in the system. All clear now. Drive carefully, and murakoze.']]);if(s.short){permit=Math.max(5,permit-10);save.permit=permit;store()}STREET.add('police',.4);p.talk=0;return wdEnd()}
  await talk([['Officer','Then please wait here. If you drive off now, my colleagues will come after you.']]);p.talk=0;if(WD===W){W.st='refused';W.t=0}}
function payFines(){payFines.r=ENF.settle(Math.max(0,save.money));save.money-=payFines.r.paid;save.unpaid=0;sfx.cash();store()}
function payBtn(){const b=$('payf');b.hidden=mode!='explore'||!(ENF.unpaid>0);if(b.hidden)return;b.disabled=save.money<ENF.unpaid;b.textContent=b.disabled?`Unpaid fines: ${money(ENF.unpaid)}`:`Pay my fines: ${money(ENF.unpaid)}`;b.onclick=()=>{payFines();b.hidden=true;toast('Your fines are paid')}}

// ---------- people with a job to do: sellers under their umbrellas in Remera and downtown, visitors with a camera near the Convention Centre
const POSTS=[];let POSTM=null,postT=0;
function postTick(dt){if((postT-=dt)>0)return;postT=1.3;const off=race||AIR||P.z>TZ0;
  for(const h of HUBS){if(h.done||off||Math.hypot(h.x-P.x,h.z-P.z)>h.r+160)continue;const sell=/remera|cbd/.test(h.id),want=sell?5:h.id=='kcc'?4:0;h.done=1;let n=0;for(let i=0;i<160&&n<want;i++){const q=nearEdge(h.x,h.z,10,h.r*.75,true);if(!q||q.e.ow||q.e.ped||q.e.pv||q.e.k!=2||q.s<q.e.t0+9||q.s>q.e.t1-9||q.e.zeb.some(z=>Math.abs(z-q.s)<7))continue;const sd=i%2?1:-1,o=(halfW(q.e)+2.75)*sd,x=q.q[0]-q.q[3]*o,z=q.q[1]+q.q[2]*o,a=Math.atan2(q.q[3]*o,-q.q[2]*o);if(POSTS.some(s=>Math.hypot(s.x-x,s.z-z)<26)||![[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([u,w])=>freeAt(x+u,z+w,.3)))continue;
      const S={x,z,a,k:sell?'street_vendor':'tourist',p:null};if(sell){if(!POSTM)postMesh();const m=new T.Mesh(POSTM.g[POSTS.length%3],POSTM.m),y=walkY(x,z);m.position.set(x,y,z);m.rotation.y=a;m.castShadow=true;scene.add(m);S.m=m;S.gd=goodsAt([[-.38,.76,.12,.62],[.36,.76,.12,.62],[1.05,.02,.35,.72],[-1.05,.02,.3,.72]].map(([u,h,v,k])=>[x+Math.cos(a)*u+Math.sin(a)*v,y+h,z-Math.sin(a)*u+Math.cos(a)*v,k]));prop(x,z,.62,0)}POSTS.push(S);n++}}
  for(const s of POSTS){const d=Math.hypot(s.x-P.x,s.z-P.z),open=!off&&hour>7&&hour<(s.k=='tourist'?19:21);if(s.m){s.m.visible=d<[140,240,420][Q]&&open;if(s.gd)s.gd.visible=s.m.visible&&d<120}if(!s.p&&open&&d<FAR2*.8&&d>8){const b=s.k=='street_vendor'?-1.05:0,p=person({model:s.k=='tourist'?pick(['mCasual','wCasual','mWhite','wOchre']):pick(['wKnit','wCoral','wShirt','mShirt']),bag:s.k=='tourist'?'#c08a2e':0});Object.assign(p,{x:s.x+Math.sin(s.a)*b,z:s.z+Math.cos(s.a)*b,a:s.a,v:0,umb:0,load:0,phone:0,role:s.k});p.y=walkY(p.x,p.z);s.p=p}else if(s.p&&(!open||d>FAR2)){freeBody(s.p);people.splice(people.indexOf(s.p),1);s.p=null}
    if(s.p&&!s.p.re&&s.k=='tourist'){s.p.selfie=(clock*.12+s.x)%2<1.1?1:0;const w=Math.atan2(HUBS[0].x-s.x,HUBS[0].z-s.z);if(s.p.selfie)s.p.a+=Math.atan2(Math.sin(w-s.p.a),Math.cos(w-s.p.a))*.4}}}
function postMesh(){const g=[['#d8432f','#f0a52b','#7fae3a'],['#2f7d5c','#f2c43a','#d8432f'],['#e0792b','#8f3a6e','#f0d04a']].map(([u,f1,f2],k)=>{const L=[[box(1.25,.06,.62),'#8a5c36',M4(0,.72,.1)],[box(1.27,.34,.02),'#e9dcc0',M4(0,.55,.41)],[cylAB([0,0,-.12],[0,2.28,-.12],.025,.025,8),'#d5d8d8'],[(()=>{const c=new T.ConeGeometry(1.15,.42,10,1,true);return c})(),u,M4(0,2.3,-.12)],[(()=>{const c=new T.ConeGeometry(1.12,.4,10,1,true);c.index.array.reverse();c.computeVertexNormals();return c})(),'#e8e2d4',M4(0,2.285,-.12)]];for(const x of[-.56,.56])for(const z of[-.15,.35])L.push([box(.05,.7,.05),'#6d4628',M4(x,.36,z)]);for(let i=0;i<3;i++)for(let j=0;j<7;j++)L.push([ball(.055,-.42+i*.42+(j%3-1)*.09,.8+(j>5?.07:0),.1+((j/3|0)-1)*.1,1,.95,1,6),i==1?f2:j%2?f1:['#e8b23a','#c9532f','#8fae3f'][k]]);return bake(L)});POSTM={g,m:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})}}

// ---------- drivers stuck behind you say so
let blkT=0;function blockTick(dt){const v=P.car;if(!v||carSp()>1){blkT=0;return}const s=Math.sin(v.a),c=Math.cos(v.a),e=P.nr&&P.nr.e;if(!e||P.nr.d>halfW(e))return;const o=cars.find(o=>{if(o.v>.6||o.rb)return false;const x=o.x-v.x,z=o.z-v.z,f=x*s+z*c;return f<-3&&f>-11&&Math.abs(x*c-z*s)<1.8&&Math.cos(o.a-v.a)>.7});blkT=o?blkT+dt:0;if(blkT>4.5&&!(SIGNALS.size&&P.nr&&redAhead())){blkT=-3;sfx.horn2();say3(o,pick(['Can we go?','Please move a little!','Eh, my friend!']))}}
const redAhead=()=>{const e=P.nr.e,q=at(e,P.nr.s),f=Math.sin(P.a)*q[2]+Math.cos(P.a)*q[3]>0,n=f?e.b:e.a,D=f?e.len-P.nr.s:P.nr.s;return SIGNALS.has(n)&&D<45&&sigState(n,e.i)!='g'};
