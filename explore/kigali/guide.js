'use strict';
// Explorer mode: real places with short notes, ride picker, automatic riding and the tour.
const SPOTS=[
 {n:'Kigali Convention Centre',a:'Rugando',g:[30.09378,-1.95529],t:'The city’s signature. The dome echoes a hut in the old King’s Palace, and the hall inside seats up to 2,600. It was finished in 2016, and since 2024 it has been on the 5,000-franc note.',tip:'Come after dark, when it glows blue, yellow and green.'},
 {n:'Kigali Heights',a:'Kimihurura',g:[30.0928,-1.9527],t:'Shops, cafés and restaurants right across the roundabout from the dome.',tip:'An easy first stop to sit down and get your bearings.'},
 {n:'Inema Arts Center',a:'Kacyiru',g:[30.09083,-1.94429],t:'A gallery opened in 2012 by painter brothers, with working studios for up to ten resident artists. Paintings, sculpture, music and dance.',tip:'It also runs workshops and classes.'},
 {n:'Nyarutarama Lake',a:'Nyarutarama',g:[30.09655,-1.93832],t:'A small lake beside the golf course, with a running and walking track close by.',tip:'Go early or late in the day for soft light and cooler air.'},
 {n:'Kigali Genocide Memorial',a:'Gisozi',g:[30.06005,-1.93135],quiet:1,t:'The resting place of 250,000 victims of the 1994 Genocide against the Tutsi, with exhibitions and gardens. For many visitors it is the most important hour and a half in the city.',tip:'Entry is free. Dress and behave respectfully, and never walk on the graves. Children under 12 are not admitted. Check opening times at kgm.rw first.'},
 {n:'Kandt House Museum',a:'Nyarugenge',g:[30.05322,-1.94663],t:'The former home of Richard Kandt, the first German colonial governor. It shows Rwandan life before and during the colonial period.',tip:'A compact museum, easy to pair with a walk downtown.'},
 {n:'Kigali City Tower',a:'Nyarugenge',g:[30.05957,-1.94381],t:'The tall blue-glass tower in the middle of downtown.',tip:'Use it as your landmark when walking downtown.'},
 {n:'Imbuga City Walk',a:'Nyarugenge',g:[30.0599,-1.9478],t:'A 520-metre street in the city centre with no cars at all, finished in 2021. There are benches, kiosks and room for events.',tip:'Park on KN 3 Avenue and get out to walk it. Bollards keep vehicles out.'},
 {n:'Sainte-Famille Church',a:'Nyarugenge',g:[30.06385,-1.94455],quiet:1,t:'The large red-brick Catholic church on the slope below the city centre roundabout.',tip:'It is an active church, so dress modestly and keep your voice down.'},
 {n:'Hôtel des Mille Collines',a:'Kiyovu',g:[30.0622,-1.9471],t:'The “hotel of a thousand hills” opened in 1973. In 1994, 1,268 people found refuge inside. The film Hotel Rwanda is based on that story. It is still a working hotel.',tip:'Its pool and garden are the best-known corner.'},
 {n:'Nyamirambo and Al-Fat’h Mosque',a:'Biryogo',g:[30.05998,-1.96341],t:'The liveliest part of town: small mosques, painted shopfronts, tailors, and grilled brochettes in the evening.',tip:'The Nyamirambo Women’s Center runs walking tours led by local guides.'},
 {n:'Question Coffee',a:'Gishushu',g:[30.10465,-1.95449],t:'A café serving Rwandan coffee, with classes that show how it is brewed.',tip:'Buy a bag of beans here. They travel well.'},
 {n:'Amahoro Stadium',a:'Remera',g:[30.11442,-1.95502],t:'Amahoro means peace. Rwanda’s national stadium first opened in 1986 and reopened in 2024 with 45,000 seats.',tip:'It stands right beside BK Arena, so you can see both in one stop.'},
 {n:'BK Arena',a:'Remera',g:[30.11562,-1.95315],t:'A 10,000-seat indoor arena opened in 2019 for basketball, concerts and big events.',tip:'See what’s on before you travel.'},
 {n:'Kimironko Market',a:'Kimironko',g:[30.12629,-1.94977],t:'The biggest and busiest market in Kigali: fruit, baskets and walls of bright fabric, with tailors who can sew you something to take home.',tip:'Bargaining is normal. Ask before you photograph anyone.'}];
const TIPS=[['Leave plastic bags at home','They have been banned since 2008 and can be taken from your luggage at the airport.'],['Motos are the quick way around','Agree the fare or use an app, and wear the spare helmet the rider gives you.'],['Last Saturday of the month','Umuganda, the national community work day. Many businesses close for the morning.'],['Drive on the right','Traffic here keeps right, as it does in this game.'],['The week after 7 April','A national week of mourning. The city is quiet and many events stop.'],['Two useful words','Muraho is hello. Murakoze is thank you.'],['Emergency number','112 for the police.']];
let mode='explore',auto=false,tour=false,tourT=0,card=null,garage=false,seenSpots=new Set(save.seen||[]);
const RIDES=[['sport','Sports car','Fast and low'],['car','Hatchback','Easy to park'],['suv','Jeep','Made for hills'],['bus','Minibus','30 stars'],['moto','Moto','How Kigali moves'],['bike','Bicycle','Slow, quiet, close']],COLORS=['#c4161c','#f1f1ec','#1f6fbf','#1b1d21','#f2b51d','#1f9d6b','#1b1550','#b98a1e'];
save.ride=save.ride||'moto';save.color=save.color||COLORS[0];

function prepSpots(){for(const s of SPOTS){const[x,z]=geo2(...s.g),q=nearestDrive(x,z);Object.assign(s,{x,z,sx:q.x,sz:q.z,sa:q.a})}}
function signs(){             // a named post at the kerb of every place
  for(const s of SPOTS){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle=s.quiet?'#3c4a46':'#0f3a33';g.fillRect(0,0,512,160);g.fillStyle=s.quiet?'#d8ded9':'#ffd23f';g.fillRect(0,0,14,160);g.fillStyle='#fff';let f=54;do g.font=`700 ${--f}px Inter,sans-serif`;while(g.measureText(s.n).width>460);g.fillText(s.n,36,84);g.font='500 30px Inter,sans-serif';g.fillStyle='#bfe0d7';g.fillText(s.a,36,130);
    const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const E0=nearestRoad(s.sx,s.sz).e,o=E0.k==2?9.8+E0.x:E0.asp?6.8:4.9,x=s.sx+Math.cos(s.sa)*-o,z=s.sz+Math.sin(s.sa)*o,G=new T.Group(),m=new T.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.25}),d=new T.MeshLambertMaterial({color:col('#22302d')}),b=new T.Mesh(box(3.6,1.12,.1),[d,d,d,d,m,m]);b.position.y=2.7;G.add(b);for(const k of[-1.5,1.5]){const p=new T.Mesh(box(.1,2.3,.1),d);p.position.set(k,1.1,0);G.add(p)}G.position.set(x,H(x,z),z);G.rotation.y=s.sa+Math.PI*.82;scene.add(G)}
}

// ---------- choosing a ride
function setRide(kind,color){
  const o=moto,at=o?{x:o.x,z:o.z,a:o.a}:{x:0,z:0,a:0},on=!o||P.car==o;if(o){if(o.riders)return;drop(o)}
  moto=vehicle(kind,at.x,at.z,at.a,color,true);save.ride=kind;save.color=color;store();if(on&&P.body)P.car=moto;gear()}
function gear(){if(P.body){P.body.helmet=P.car&&P.car.kind!='car'&&KIND[P.car.kind].two?'#2fd0b5':0;if(P.body.helmet)P.body.helmetC=col('#2fd0b5')}}
function openGarage(then){garage=then||(()=>{});paused=true;$('garage').hidden=false;$('hud').classList.add('dim');$('title').hidden=true;drawGarage()}
function drawGarage(){const w=$('rides');w.textContent='';for(const[k,n,d]of RIDES){const b=document.createElement('button'),i=document.createElement('strong'),s=document.createElement('span');i.textContent=n;s.textContent=d;b.append(i,s);b.setAttribute('aria-pressed',save.ride==k);b.dataset.k=k;b.disabled=k=='bike'&&mode=='story'||!has(k);if(!has(k))i.textContent=n+' 30★';b.onclick=()=>{setRide(k,save.color);drawGarage()};w.append(b)}
  const c=$('paints');c.textContent='';{const d=$('driver');d.textContent='';for(const[k,n]of[['w','Woman'],['d','Woman, wax print'],['m','Man'],['k','Man, wax print']]){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',save.who==k);b.onclick=()=>{setWho(k);drawGarage()};d.append(b)}}for(const h of COLORS){const b=document.createElement('button');b.style.background=h;if(!has(h)){b.disabled=true;b.textContent=UNLOCK.find(u=>u[2]==h)[0]+'★'}b.setAttribute('aria-label','Paint '+(COLORS.indexOf(h)+1));b.setAttribute('aria-pressed',save.color==h);b.onclick=()=>{setRide(save.ride,h);drawGarage()};c.append(b)}}
function closeGarage(){P.body.wave=0;const f=garage;garage=false;$('garage').hidden=true;$('hud').classList.remove('dim');paused=false;gear();camFree=0;f()}
let gt=0;function garageCam(dt){gt+=dt;{const b=P.body,s=Math.sin(moto.a),c=Math.cos(moto.a),o=moto.K.r+(moto.K.two?.75:.45);if(b){b.base=null;b.hide=false;b.pose='walk';b.v=0;b.helmet=0;const por2=innerHeight>innerWidth*1.05,fw=moto.K.two?.5:por2?.75:moto.K.len+.55;b.x=moto.x+c*o+s*fw;b.z=moto.z-s*o+c*fw;b.y=ground(b.x,b.z);b.a=Math.atan2(cam.position.x-b.x,cam.position.z-b.z);b.wave=gt<2.2}}const por=innerHeight>innerWidth*1.05,sh=innerHeight<480,a=Math.sin(gt*.22)*.75+.95+moto.a,R=(moto.K.two?4.1:6)*(por?1.95:1.05);const cx=Math.cos(a),sx=Math.sin(a),off=sh?R*.33:innerWidth>=900?-R*.3:0;cam.position.set(moto.x+sx*R,Math.max(H(moto.x+sx*R,moto.z+cx*R)+.5,moto.y+1.35),moto.z+cx*R);cam.fov=42;cam.updateProjectionMatrix();cam.lookAt(moto.x+cx*off,moto.y+(por?-1.05:sh?.55:.1),moto.z-sx*off)}

// ---------- riding by itself
function setAuto(on){auto=on&&!!(target||way);if(auto)camFree=0;if(!on)tour=false;$('auto').setAttribute('aria-pressed',auto)}
let autoStuck=0;
function autoInput(dt){       // steer along the guidance line, slow for bends and traffic
  const v=P.car;if(!v||!gps||!(target||way))return{x:0,y:0,hand:0};const t=target||way,D=Math.hypot(t.x-P.x,t.z-P.z);let bi=1,bd=1e9;for(let i=1;i<gps.length;i++){const d=Math.hypot(gps[i][0]-P.x,gps[i][1]-P.z);if(d<bd){bd=d;bi=i}}
  const look=5.5+v.v*.48;let k=bi;while(k<gps.length-1&&Math.hypot(gps[k][0]-P.x,gps[k][1]-P.z)<look)k++;const q=gps[k],r=gps[Math.min(gps.length-1,k+2)],b=gps[Math.max(0,k-1)],dx=q[0]-b[0],dz=q[1]-b[1],l=Math.hypot(dx,dz)||1,o=k<gps.length-2?(P.nr?laneO(P.nr.e,1):1.2):0;
  const w=Math.atan2(q[0]-dz/l*o-P.x,q[1]+dx/l*o-P.z),da=Math.atan2(Math.sin(w-v.a),Math.cos(w-v.a)),bend=Math.abs(Math.atan2(Math.sin(Math.atan2(r[0]-q[0],r[1]-q[1])-v.a),Math.cos(Math.atan2(r[0]-q[0],r[1]-q[1])-v.a)));
  let lim=Math.min(v.K.max*.9,roadAt(P.x,P.z)==2?(P.nr&&P.nr.e.lim==60?14.5:10.6):8.6)*(Math.max(Math.abs(da),bend*.7)>.4?.5:1);if(D<40)lim=Math.min(lim,Math.max(2.5,D*.32));const s=Math.sin(v.a),c=Math.cos(v.a);let blocker=null;
  for(const u of cars){const x=u.x-v.x,z=u.z-v.z,f=x*s+z*c,g=Math.abs(x*c-z*s);if(f>0&&f<7+v.v*1.1&&g<2){lim=Math.min(lim,Math.max(0,(f-6)*.9));blocker=u}}for(const p of peds){const x=p.x-v.x,z=p.z-v.z,f=x*s+z*c;if(f>0&&f<9&&Math.abs(x*c-z*s)<1.3)lim=Math.min(lim,2)}
  let red=0;if(P.nr&&P.nr.e.k==2){const e=P.nr.e,dir=Math.sin(v.a)*Math.sin(P.nr.a)+Math.cos(v.a)*Math.cos(P.nr.a)>0?1:-1,n=dir>0?e.b:e.a,Dn=dir>0?e.len-P.nr.s:P.nr.s,st=(dir>0?e.len-e.t1:e.t0)+7;if(SIGNALS.has(n)&&Dn>st-2&&Dn<st+6+v.v*v.v/8&&sigState(n,e.i)!='g'){lim=Math.min(lim,Math.max(0,(Dn-st)*.8));red=1}for(const z of e.zeb){const f=(z-P.nr.s)*dir;if(f>2&&f<16&&peds.some(p=>p.cross&&p.e==e&&Math.abs(p.s-z)<2)){lim=Math.min(lim,Math.max(0,(f-5)*.8));red=1}}}
  autoStuck=v.v<1&&D>14&&!red?autoStuck+dt:0;if(autoStuck>4){if(blocker){drop(blocker);cars.splice(cars.indexOf(blocker),1)}else{const n=nearestRoad(P.x,P.z);v.x=n.x;v.z=n.z;v.a=Math.abs(Math.atan2(Math.sin(n.a-w),Math.cos(n.a-w)))<1.6?n.a:n.a+Math.PI;v.lat=0}autoStuck=0}
  return{x:clamp(da*2.4,-1,1),y:D<9?-1*(v.v>.4):v.v<lim-.4?1:v.v>lim+1.2?-.7:0,hand:0}
}

// ---------- arriving, touring, the guide itself
const leave=()=>{if(flyS)land();card=null;$('card').hidden=true};
function showCard(s,big){card=s;$('cn').textContent=s.n;$('ca').textContent=s.a;$('ct').textContent=s.t;$('ck').textContent=s.tip;$('card').hidden=false;$('cg').href=gmap(s);$('next').textContent=tour&&seenSpots.size<SPOTS.length?'Next stop':'Next place'}
function exploreTick(dt){
  let n=null,bd=1e9;for(const s of SPOTS){const d=Math.min(Math.hypot(s.sx-P.x,s.sz-P.z),Math.hypot(s.x-P.x,s.z-P.z)*.62);if(d<bd){bd=d;n=s}}
  hush=n.quiet&&bd<170;if(trip){if(bd<45)passHit(n.n);if(bd<45&&!seenSpots.has(n.n)){seenSpots.add(n.n);save.seen=[...seenSpots];store();toast(`Passing ${n.n}. ${seenSpots.size} of ${SPOTS.length} places seen`)}}else if(bd<38&&card!=n&&n.left!==true){if(!seenSpots.has(n)&&!seenSpots.has(n.n)){seenSpots.add(n.n);save.seen=[...seenSpots];store();if(!n.quiet)sfx.win();toast(`${seenSpots.size} of ${SPOTS.length} places visited`)}n.left=true;showCard(n);passHit(n.n)}
  for(const s of SPOTS)if(s.left&&Math.hypot(s.sx-P.x,s.sz-P.z)>95&&Math.hypot(s.x-P.x,s.z-P.z)>150){s.left=false;if(card==s)leave()}
  const t=target;if(t&&t.spot&&Math.hypot(t.x-P.x,t.z-P.z)<12&&(!P.car||Math.abs(P.car.v)<3)){setTarget(null);const w=tour;auto=false;$('auto').setAttribute('aria-pressed',false);if(w){tour=true;tourT=11}}
  if(tour&&!target){tourT-=dt;if(tourT<0)nextStop()}
  let a='',ad=1100;for(const[m,o,l]of PLACES){const[x,z]=geo2(o,l),d=Math.hypot(x-P.x,z-P.z);if(d<ad){ad=d;a=m}}area=a;
}
let hush=false,area='';
function headTo(s,by){leave();if(!P.car){toast('Get on your ride first');by=false}way=null;setTarget({x:s.sx,z:s.sz,label:s.n,spot:s});gps=route(P.x,P.z,s.sx,s.sz);const t=tour;setAuto(!!by);tour=t}
function jump(s){leave();tour=false;setAuto(false);setTarget(null);s.left=false;const b=nearestRoad(s.sx,s.sz);for(const c of cars.splice(0))drop(c);for(const p of peds.splice(0))people.splice(people.indexOf(p),1);const d=30;putPlayer(b.x-Math.sin(b.a)*d,b.z-Math.cos(b.a)*d,0,s.x,s.z);camYaw=Math.atan2(s.x-P.x,s.z-P.z);camPitch=.16;camFree=3;for(let i=0;i<NCAR*.6;i++)spawnCar(1);for(let i=0;i<NPED;i++)spawnPed(1)}
function nextStop(){if(flyS)land();let b=null,bd=1e9;for(const s of SPOTS){if(seenSpots.has(s.n)||s==card)continue;const d=Math.hypot(s.sx-P.x,s.sz-P.z);if(d<bd){bd=d;b=s}}if(!b){b=pick(SPOTS.filter(s=>s!=card));}const t=tour;headTo(b,true);tour=t;tourT=11;
  if(P.car&&gps&&gps.length>9){let d=0,i=gps.length-1;while(i>1&&d<620){d+=Math.hypot(gps[i][0]-gps[i-1][0],gps[i][1]-gps[i-1][1]);i--}let rest=0;for(let k=1;k<=i;k++)rest+=Math.hypot(gps[k][0]-gps[k-1][0],gps[k][1]-gps[k-1][1]);
    if(rest>500){const q=gps[i],n=gps[i+1],v=P.car;for(const c of cars.splice(0))drop(c);for(const p of peds.splice(0))people.splice(people.indexOf(p),1);Object.assign(v,{x:q[0],z:q[1],a:Math.atan2(n[0]-q[0],n[1]-q[1]),v:6,lat:0});place(v,1);P.x=v.x;P.z=v.z;P.y=v.y;P.a=camYaw=v.a;for(let k=0;k<NCAR*.6;k++)spawnCar(1);for(let k=0;k<NPED;k++)spawnPed(1);gps=route(P.x,P.z,b.sx,b.sz);toast('Skipping ahead to '+b.a)}}}
function startTour(){closeGuide();tour=true;nextStop();tour=true;toast('Sit back. Touch the controls any time to take over.')}
function openGuide(tab='places'){if(!playing||dlg)return;paused=true;$('guide').hidden=false;drawGuide(tab)}
function closeGuide(){$('guide').hidden=true;paused=false}
function drawGuide(tab){
  for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-pressed',b.dataset.t==tab);const w=$('list');w.textContent='';w.scrollTop=0;const el=(t,x,p,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;p.append(e);return e};
  $('count').textContent=`${seenSpots.size} of ${SPOTS.length} visited`;
  if(tab=='tips'){for(const[a,b]of TIPS){const c=el('article',null,w);el('h3',a,c);el('p',b,c)}el('p','Gathered in December 2026. Check prices, opening times and entry rules before you travel.',w,'note');return}
  if(tab=='time'){const g=el('div',null,w,'times');for(const[n,h]of[['Sunrise',6.3],['Morning',9.5],['Sunset',17.75],['Night',20]]){const b=el('button',n,g);b.onclick=()=>{hour=h;closeGuide()}}el('p','Weather',w,'note');{const g=el('div',null,w,'times');for(const k in WEATHER){const b=el('button',WEATHER[k][0],g);b.onclick=()=>{setWeather(k);closeGuide()}}}el('p','A full day passes in about 40 minutes. Kigali sits close to the equator, so the sun rises and sets near six all year.',w,'note');return}
  const D=s=>Math.hypot(s.sx-P.x,s.sz-P.z);for(const s of SPOTS.slice().sort((a,b)=>D(a)-D(b))){const c=el('article',null,w),h=el('h3',s.n,c);if(seenSpots.has(s.n))el('span','Visited',h,'seen');el('small',`${s.a}, ${D(s)>950?(D(s)/1000).toFixed(1)+' km':Math.round(D(s)/50)*50+' m'} away`,c);el('p',s.t,c);el('p',s.tip,c,'tip');const r=el('div',null,c,'row');for(const[n,f]of[['Ride me there',()=>headTo(s,true)],['Show the way',()=>headTo(s)],['See it in 3D',()=>goPlace(s)]])el('button',n,r).onclick=()=>{tour=false;closeGuide();f()};const l=el('a','Real directions',r);l.href=gmap(s);l.target='_blank';l.rel='noopener'}
}
function bindGuide(){bindControls();
  $('go').onclick=closeGarage;$('gd').onclick=()=>openGuide();$('gx').onclick=closeGuide;$('tour').onclick=startTour;$('cx').onclick=leave;$('next').onclick=()=>{tour=true;nextStop();tour=true};
  for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>drawGuide(b.dataset.t);$('auto').onclick=()=>{if(target||way)setAuto(!auto)};
  $('swap').onclick=()=>{if(story.busy||fare)return toast('Finish this trip first');if(P.car!=moto){const q=pushOut(P.x+2,P.z,.9);moto.x=q[0];moto.z=q[1];moto.a=P.a;place(moto,1);P.car=moto;gear()}pause(false);openGarage()};
  $('modeb').onclick=()=>{if(story.busy||fare)return toast('Finish this trip first');pause(false);setMode(mode=='explore'?'story':'explore')};
  const q=$('qual');q.value=String(Q);q.onchange=()=>{save.q=+q.value;store();toast('Reloading with new graphics');setTimeout(()=>location.reload(),500)};
  $('full').hidden=!document.documentElement.requestFullscreen;$('full').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>toast('Full screen isn’t available here'))};
}
function setMode(m){mode=m;trip=null;leave();tour=false;setAuto(false);setTarget(null);way=null;start=null;$('hud').classList.toggle('exp',m=='explore');$('modeb').textContent=m=='explore'?'Play the story':'Explore freely';if(m=='explore'){endChase();while(fares.length)people.splice(people.indexOf(fares.pop().p),1);toast('Explore freely. Open the guide for places to see.')}else{if(save.ride=='bike')setRide('moto',save.color);toast(save.story<TALES.length?'Follow the pink marker to start the next chapter':'You’ve finished the story. Pick up passengers all day long.')}}
