'use strict';
// Trips, stars and rewards: choose a start and a destination, drive it, get rated, unlock things.
const DEFS={stars:0,pts:0,best:{},who:'w',weather:'dry',daily:{},st:{km:0,clean:0,trips:0,cams:0,night:0,far:0,perfect:0}};
for(const k in DEFS)if(save[k]===undefined)save[k]=DEFS[k];save.st=Object.assign({},DEFS.st,save.st);if(!save.v3){save.v3=1;save.ride='sport';save.color='#c4161c'}
const UNLOCK=[[5,'paint','#1b1550','Midnight paint'],[10,'gold','wheels','Gold wheels'],[20,'paint','#b98a1e','Gold paint'],[30,'ride','bus','Drive a minibus'],[45,'glow','glow','Neon underglow']];
const has=k=>{const u=UNLOCK.find(u=>u[2]==k);return !u||save.stars>=u[0]||!!save.own[k]};
const GOALS=[['km','Drive 25 km in total',25,'km'],['clean','Drive 5 km without a crash',5,'km'],['trips','Finish 10 trips',10,''],['perfect','Get three stars on 5 trips',5,''],['cams','Pass 10 speed cameras within the limit',10,''],['night','Finish a trip after dark',1,''],['far','Finish a trip longer than 8 km',1,'']];
let TP=[],trip=null,routeMode='main',cleanRun=0,mult=1,lastPlan=null;
function prepPlaces(){TP=SPOTS.map(s=>({n:s.n,a:s.a,x:s.sx,z:s.sz,fx:s.x,fz:s.z})).concat(PLACES.map(([n,o,l])=>{const[x,z]=geo2(o,l),m=nearestRoad(x,z,1),q=m.d<450&&!m.e.ow?m:nearestDrive(x,z);return{n,a:'Neighbourhood',x:q.x,z:q.z,fx:q.x+Math.sin(q.a)*50,fz:q.z+Math.cos(q.a)*50}})).sort((a,b)=>a.n<b.n?-1:1)}
const tpI=n=>TP.findIndex(p=>p.n==n),km=m=>m<950?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km',plen=r=>{let d=0;for(let i=1;i<r.length;i++)d+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return d};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function daily(){let h=9;for(const c of today())h=(h*31+c.charCodeAt(0))%99991;let i=h%TP.length,j=(h*7+3)%TP.length,g=0;while((i==j||Math.hypot(TP[i].x-TP[j].x,TP[i].z-TP[j].z)<2200)&&g++<60)j=(j+1)%TP.length;return[TP[i],TP[j]]}
function star(n,all=3){return'<span class="stars" aria-label="'+n+' of '+all+' stars">'+[...Array(all)].map((_,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}"><path d="M12 1.800l3.100 6.600 7.100.900-5.200 5 1.300 7.100L12 17.900l-6.300 3.500L7 14.300l-5.200-5 7.100-.900z"/></svg>`).join('')+'</span>'}

// ---------- the planner
const plan={a:0,b:0};
function openPlan(){
  if(!TP.length)return;if(!plan.set){plan.a=tpI('Kicukiro');plan.b=tpI('Gisozi');plan.set=1}paused=true;$('title').hidden=true;$('pause').hidden=true;$('done').hidden=true;$('plan').hidden=false;$('hud').hidden=false;$('hud').classList.add('dim');
  for(const k of['pa','pb']){const s=$(k);if(!s.options.length)for(const[l,f]of[['Places to see',p=>p.a!='Neighbourhood'],['Neighbourhoods',p=>p.a=='Neighbourhood']]){const g=document.createElement('optgroup');g.label=l;TP.forEach((p,i)=>{if(!f(p))return;const o=document.createElement('option');o.value=i;o.textContent=p.n;g.append(o)});s.append(g)}}
  const d=daily(),done=save.daily.d==today();$('daily').innerHTML='';const b=document.createElement('b'),t=document.createElement('span');b.textContent=done?'Today’s trip is done':'Today’s trip: double stars';t.textContent=`${d[0].n} to ${d[1].n}`+(save.daily.run>1?`. ${save.daily.run} days in a row`:'');$('daily').append(b,t);$('daily').onclick=()=>{plan.a=TP.indexOf(d[0]);plan.b=TP.indexOf(d[1]);drawPlan()};drawPlan()}
function chips(id,L,cur,f){const w=$(id);w.textContent='';for(const[k,n]of L){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',cur==k);b.onclick=()=>{f(k);drawPlan()};w.append(b)}}
function drawPlan(){
  $('pa').value=plan.a;$('pb').value=plan.b;const A=TP[plan.a],B=TP[plan.b],same=plan.a==plan.b,r=same?[[A.x,A.z],[A.x,A.z]]:route(A.x,A.z,B.x,B.z),L=plen(r);plan.r=r;plan.L=L;
  chips('proute',[['main','Main roads'],['short','Shortest way']],routeMode,k=>routeMode=k);chips('ptime',[[9.5,'Morning'],[17.4,'Sunset'],[20,'Night']],plan.h===undefined?9.5:plan.h,k=>plan.h=+k);chips('pweather',Object.keys(WEATHER).map(k=>[k,WEATHER[k][0]]),save.weather,setWeather);
  const bk=bestKey(A,B),bs=save.best[bk];$('pinfo').innerHTML=same?'Choose two different places.':`<b>${km(L)}</b> about ${Math.max(1,Math.round(L/11/60))} min of driving`+(bs?` <span>Your best: ${star(bs.s)}</span>`:'');$('pgo').disabled=same;
  const c=$('pmap'),d=Math.min(2,devicePixelRatio),w=c.width=c.clientWidth*d,h=c.height=c.clientHeight*d,g=c.getContext('2d');let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of r){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}const s=Math.min((w-90*d)/Math.max(600,x1-x0),(h-76*d)/Math.max(400,z1-z0));plan.v={x:(x0+x1)/2,z:(z0+z1)/2-14*d/s,s,d};
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#23272a';g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.scale(s,s);g.translate(-plan.v.x,-plan.v.z);g.drawImage(mapImg,-C.W,-C.H,C.W+C.E,C.H+C.S);const u=d/s;
  if(!same){g.lineJoin=g.lineCap='round';for(const[cw,cc]of[[8,'#111'],[5,'#ffc93c']]){g.strokeStyle=cc;g.lineWidth=cw*u;g.beginPath();r.forEach(q=>g.lineTo(...q));g.stroke()}}
  g.font=`700 ${14*u}px Inter,sans-serif`;g.textAlign='center';for(const[p,cc,t]of[[A,'#fff','A'],[B,'#e0262c','B']]){g.beginPath();g.arc(p.x,p.z,10*u,0,7);g.fillStyle=cc;g.fill();g.lineWidth=2.5*u;g.strokeStyle='#111';g.stroke();g.fillStyle=t=='A'?'#111':'#fff';g.fillText(t,p.x,p.z+5*u);g.lineWidth=4*u;g.strokeText(p.n,p.x,p.z-17*u);g.fillStyle='#fff';g.fillText(p.n,p.x,p.z-17*u)}
}
const bestKey=(a,b)=>a.n+'>'+b.n;
function closePlan(){$('plan').hidden=true;if(P.body&&playing){$('hud').classList.remove('dim');paused=false}else{$('hud').hidden=true;$('hud').classList.remove('dim');$('title').hidden=false}}

// ---------- driving a trip
function beginTrip(A,B,h){
  leaveRace();leave();endChase();tour=false;setAuto(false);way=null;target=null;for(const c of cars.splice(0))drop(c);for(const p of peds.splice(0)){if(p.body)freeBody(p);people.splice(people.indexOf(p),1)}if(mode!='explore')setMode('explore');
  if(P.car&&P.car!=moto)P.car=moto;const r=route(A.x,A.z,B.x,B.z),k=Math.min(r.length-1,3);putPlayer(A.x,A.z,0,r[k][0],r[k][1]);if(h!==undefined)hour=h;
  trip={A,B,L:plen(r),t:0,crash:0,fine:0,top:0,auto:false,h,p0:save.pts,daily:(d=>d[0]==A&&d[1]==B&&save.daily.d!=today())(daily())};cleanRun=0;mult=1;lastPlan=[A,B,h];setTarget({x:B.x,z:B.z,label:B.n});gps=r;permit=Math.max(permit,60);
  for(let i=0;i<NCAR*.7;i++)spawnCar(1);for(let i=0;i<NPED;i++)spawnPed(1);camera(.01);banner(B.n,`From ${A.n}. ${km(trip.L)}`,3.4)}
function startPlan(){const A=TP[plan.a],B=TP[plan.b],h=plan.h===undefined?9.5:plan.h;$('plan').hidden=true;$('hud').classList.remove('dim');paused=false;if(!P.body){play('explore',()=>beginTrip(A,B,h))}else{openGarage(()=>beginTrip(A,B,h))}}
function retry(){if(lastPlan=='race'){$('done').hidden=true;$('pause').hidden=true;$('hud').classList.remove('dim');paused=false;return startRace()}if(!lastPlan)return toast('Plan a trip first');$('done').hidden=true;$('pause').hidden=true;$('hud').classList.remove('dim');paused=false;beginTrip(...lastPlan)}
function addStars(n,why){if(!n)return;const o=save.stars;save.stars+=n;store();sfx.win();const u=UNLOCK.find(u=>o<u[0]&&save.stars>=u[0]);$('stars').classList.add('pop');setTimeout(()=>$('stars').classList.remove('pop'),600);if(why)toast(u?`Unlocked: ${u[3]}`:why);return u}
function brokeClean(){if(cleanRun>250)tip(`Clean streak over at ${km(cleanRun)}`);cleanRun=0;mult=1}
function driveTick(dt){        // points and streaks, for driving yourself only
  const v=P.car;if(!v||paused||dlg||race){if(v&&race)v.nosT=v.nosT===undefined?1:v.nosT;return}const sp=Math.abs(v.v);v.nosT=v.nosT===undefined?1:v.nosT;
  if(trip){trip.t+=dt;trip.top=Math.max(trip.top,sp*3.6);if(auto)trip.auto=true}
  if(!auto&&sp>1.5&&roadAt(v.x,v.z)){const m=sp*dt,o=cleanRun;cleanRun+=m;save.st.km+=m/1000;save.pts+=m*.1*mult*(P.over?.3:1);save.st.clean=Math.max(save.st.clean,cleanRun/1000);const M=Math.min(5,1+Math.floor(cleanRun/500));if(M>mult){mult=M;tip(`Clean driving: points ×${M}`);sfx.pop()}if(Math.floor(cleanRun/1000)>Math.floor(o/1000)){addStars(1,`${Math.floor(cleanRun/1000)} km without a crash or fine. +1 star`)}}
  if(trip&&!trip.over&&Math.hypot(trip.B.x-v.x,trip.B.z-v.z)<17&&sp<5)finish()}
function finish(){
  const t=trip;t.over=1;payDrive();const s=1+(t.crash?0:1)+(t.fine?0:1),n=t.auto?0:s*(t.daily?2:1),k=bestKey(t.A,t.B),b=save.best[k],nb=!t.auto&&(!b||s>b.s||s==b.s&&t.t<b.t);
  if(!t.auto){save.st.trips++;if(s==3)save.st.perfect++;if(WORLD.night.value>.5){save.st.night++;passHit('@night')}if(t.L>8000)save.st.far++;save.pts+=s*100;if(nb)save.best[k]={s,t:Math.round(t.t)};if(t.daily){const y=new Date(Date.now()-864e5),ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();save.daily={d:today(),run:save.daily.d==ys?(save.daily.run||0)+1:1}}}
  const u=addStars(n)||null;store();setTarget(null);setAuto(false);trip=null;paused=true;$('hud').classList.add('dim');$('done').hidden=false;$('dt').textContent=t.B.n;$('ds').innerHTML=star(t.auto?0:s);const next=UNLOCK.find(u=>save.stars<u[0]&&!has(u[2]));
  $('dn').textContent=t.auto?'Auto-ride did the driving, so no stars this time.':s==3?'Three stars. No crashes and no fines.':t.crash&&t.fine?'You arrived. Avoid crashes and fines for the other two stars.':t.crash?'Drive it without a crash for the third star.':'Drive it without a fine for the third star.';
  $('dl').innerHTML='';for(const[a,x]of[['Distance',km(t.L)],['Time',(t.t/60|0)+' min '+String(Math.round(t.t%60)).padStart(2,'0')+' s'],['Top speed',Math.round(t.top)+' km/h'],['Crashes',t.crash],['Fines',t.fine],['Francs earned',((DR.auto?0:DR.pay||0)+DR.got).toLocaleString('en')]]){const d=document.createElement('div'),e=document.createElement('b');e.textContent=x;d.append(e,a);$('dl').append(d)}
  $('du').textContent=u?`Unlocked: ${u[3]}`:nb&&b?'New best for this route':next?`${next[0]-save.stars} more star${next[0]-save.stars==1?'':'s'} until ${next[3].toLowerCase()}`:''}
function openRewards(){
  if(playing)paused=true;$('rewards').hidden=false;$('rs').textContent=save.stars;const w=$('rl');w.textContent='';const row=(a,p,done,r)=>{const d=document.createElement('div'),t=document.createElement('span'),b=document.createElement('i'),e=document.createElement('b');d.className=done?'ok':'';t.textContent=a;e.textContent=r;b.style.setProperty('--p',clamp(p,0,1)*100+'%');d.append(t,e,b);w.append(d)},hd=x=>{const h=document.createElement('h3');h.textContent=x;w.append(h)};
  hd('Unlock with stars');for(const u of UNLOCK)row(u[3],has(u[2])?1:save.stars/u[0],has(u[2]),has(u[2])?'Unlocked':`${save.stars} of ${u[0]}`);hd('Goals');for(const[k,n,m,un]of GOALS){const v=save.st[k];row(n,v/m,v>=m,v>=m?'Done':`${un?v.toFixed(1):v} of ${m}${un?' '+un:''}`)}row('Visit every place',seenSpots.size/SPOTS.length,seenSpots.size>=SPOTS.length,`${seenSpots.size} of ${SPOTS.length}`)}

// ---------- who is driving
const WHO={w:{model:'wCasual',style:'braids',top:'#ff4f7b',bot:'#27303f',skin:'#6f4630',h:.98},m:{model:'mCasual',style:'short',top:'#2f7dc0',bot:'#27303f',skin:'#754c34',h:1.0},k:{model:'mKit',style:'short',top:'#2f7dc0',bot:'#27303f',skin:'#754c34',h:1.0},d:{model:'wKit',style:'braids',top:'#ff4f7b',bot:'#27303f',skin:'#6f4630',h:.98}};
for(const k of DRIVERS2){const c=CAST[k];WHO[k]={model:isF(k)?'wCasual':'mCasual',style:isF(k)?'braids':'short',top:c[3],bot:c[4],skin:c[2],h:1,n:c[0]}}save.who=mapWho(save.who);const CFACE={Sofia:'sofia'};loadCast(save.who);
function freeBody(p){if(p.body){p.body.p=null;p.body.m.visible=false;p.body=null}}
function setWho(k){k=mapWho(k);const old=save.who;save.who=k;store();const b=P.body;if(!b)return;const put=()=>{if(save.who!=k||!P.body)return;if(RIG[k])wear(P.body,k)};if(RIG[k])put();else{if(!RIG[b.model]||!RIG[b.model].cast){freeBody(b);Object.assign(b,WHO[k],{skirt:0});b.bag=0}loadCast(k).then(put)}if(old!=k)unloadCast(old)}
const nm=s=>{const w=WHO[save.who];s=s.replace(/Keza/g,w&&w.n||'Keza');return isF(save.who)?s:s.replace('sensible girl','sensible boy')};
FACE.Ganza=['#5f3d2b','#2f7dc0','short'];
function bindTrip(){
  bindPass();
  $('pt').onclick=openPlan;$('pgo').onclick=startPlan;$('px').onclick=closePlan;$('pa').onchange=e=>{plan.a=+e.target.value;drawPlan()};$('pb').onchange=e=>{plan.b=+e.target.value;drawPlan()};$('pswap').onclick=()=>{[plan.a,plan.b]=[plan.b,plan.a];drawPlan()};$('prand').onclick=()=>{plan.a=Math.random()*TP.length|0;do plan.b=Math.random()*TP.length|0;while(plan.b==plan.a||Math.hypot(TP[plan.a].x-TP[plan.b].x,TP[plan.a].z-TP[plan.b].z)<1200);drawPlan()};
  $('pmap').onclick=e=>{const r=$('pmap').getBoundingClientRect(),v=plan.v,x=v.x+(e.clientX-r.left-r.width/2)*v.d/v.s,z=v.z+(e.clientY-r.top-r.height/2)*v.d/v.s;let b=0,bd=1e9;TP.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.z-z);if(d<bd&&i!=plan.a){bd=d;b=i}});plan.b=b;drawPlan()};
  $('dagain').onclick=retry;$('dnew').onclick=openPlan;$('trk').onclick=()=>{$('title').hidden=true;$('hud').hidden=false;if(!P.body)play('explore',0,1);else{$('plan').hidden=true;$('hud').classList.remove('dim');paused=false;startRace()}};$('totrack').onclick=()=>{if(story.busy||fare)return toast('Finish this trip first');$('pause').hidden=true;paused=false;startRace()};$('dfree').onclick=()=>{$('done').hidden=true;$('hud').classList.remove('dim');paused=false};$('newtrip').onclick=()=>{if(story.busy||fare)return toast('Finish this trip first');$('pause').hidden=true;openPlan()};$('retry').onclick=()=>{if(story.busy||fare)return toast('Finish this trip first');retry()};
  for(const b of document.querySelectorAll('[data-rew]'))b.onclick=openRewards;$('rx').onclick=()=>{$('rewards').hidden=true;if(playing&&$('pause').hidden&&$('plan').hidden&&$('done').hidden&&!garage)paused=false};
  const n=$('nos');n.addEventListener('pointerdown',e=>{e.preventDefault();n.setPointerCapture(e.pointerId);touch.nos=1;if(P.car){if(race&&P.car.kind=='race')drsPress(P.car);else if((P.car.nosT===undefined?1:P.car.nosT)>.12)P.car.nosU=clock+1.3;else toast('Boost is still filling up')}});for(const u of['pointerup','pointercancel','lostpointercapture'])n.addEventListener(u,()=>touch.nos=0);$('off').onclick=interact}
