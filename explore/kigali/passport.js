'use strict';
// The Kigali Passport: a reason to go somewhere next. Six parts of the city, four stops in each, one stamp per part.
const PASS=[
 {k:'nyar',n:'Nyarugenge',s:'The city centre on its hill',c:'#c9a876',w:[
  ['City Hall and Gorilla Statue','Find the gorillas in front of City Hall',['What is the small roundabout with the gorillas called?','Independence Square','Convention Roundabout','Sopetrad']],
  ['Imbuga City Walk','Leave the traffic behind at Imbuga City Walk',['How long is the walk, with no cars at all?','520 metres','90 metres','5 kilometres']],
  ['Kigali City Tower','Climb the road to Kigali City Tower',0],
  ['Nyabugogo Bus Park','Follow the road down to the Nyabugogo buses',['Where can the buses from Nyabugogo take you?','All over Rwanda, and across the border','Only to the airport','Only inside the city centre']]]},
 {k:'nyam',n:'Nyamirambo',s:'The liveliest part of town',c:'#e08a4a',w:[
  ['Biryogo Car-Free Street','Reach the painted street in Biryogo',['When were the Biryogo streets painted?','2022','1962','2008']],
  ['Nyamirambo and Al-Fat’h Mosque','Drive into Nyamirambo',0],
  ['Kigali Pelé Stadium','Find the football ground',['When was the ground renamed after Pelé?','2023','1994','2012']],
  ['Mount Kigali','Take the climb to Mount Kigali',['How high is Mount Kigali?','1,856 metres','856 metres','4,507 metres']]]},
 {k:'kimi',n:'Kimihurura and Kacyiru',s:'Coffee, art and the dome',c:'#8fa8d6',w:[
  ['Kigali Convention Centre','Drive up to the dome',['What does the dome echo?','A hut in the old King’s Palace','A coffee bean','A volcano']],
  ['Kigali Heights','Cross the roundabout to Kigali Heights',0],
  ['Kimihurura café streets','Find the café streets on the hill',0],
  ['Inema Arts Center','Visit the painters at Inema',['When did the gallery open?','2012','1973','2024']]]},
 {k:'reme',n:'Remera and Kimironko',s:'Sport, music and the big market',c:'#d9a0b4',w:[
  ['Amahoro Stadium','Drive to the national stadium',['What does amahoro mean?','Peace','Victory','Thunder']],
  ['BK Arena','Go next door to BK Arena',['When did BK Arena open?','2019','1986','2005']],
  ['Zaria Court','Meet at Zaria Court',0],
  ['Kimironko Market','Finish at Kimironko Market',0]]},
 {k:'green',n:'Green Kigali',s:'Lakes, ponds and birds',c:'#7fb069',w:[
  ['Nyarutarama Lake','Find the lake',0],
  ['Kigali Golf Course','Pass the golf course',['How many holes does the course have?','18','9','36']],
  ['Gikondo Wetland Park','Visit the restored wetland in Gikondo',['What stood on this wetland before it was restored?','Factories and warehouses','An airport','A palace']],
  ['Nyandungu Eco-Park','Cross the city to Nyandungu',['When did Nyandungu open to visitors?','2022','1999','2012']]]},
 {k:'sky',n:'Speed and sky',s:'For after the sightseeing',c:'#e06c6c',w:[
  ['Kanombe Airport','Drive to the airport',0],
  ['@fly','Take off in a plane or a drone',0],
  ['@race','Finish a race in the top three',0],
  ['@night','Finish a trip after dark',0]]}];
save.pass=save.pass||{};
const passN=p=>p.w.filter((_,i)=>save.pass[p.k+i]).length,passDone=p=>passN(p)==4,passCur=()=>PASS.find(p=>!passDone(p)),passStep=p=>p.w.findIndex((_,i)=>!save.pass[p.k+i]),passSpot=n=>SPOTS.find(s=>s.n==n);
let passOn=null;
function passBtn(){const p=passCur(),b=$('psb'),t=PASS.reduce((a,q)=>a+passN(q),0);if(b)b.textContent=!t?'Start your Kigali Passport':p?`Kigali Passport: ${t} of 24`:'Kigali Passport: complete'}
function stampSvg(p,on){const id='sp'+p.k;return`<svg viewBox="0 0 120 120" class="${on?'on':''}" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="54" stroke-width="3.5"/><circle cx="60" cy="60" r="37" stroke-width="1.8"/></g><path id="${id}" d="M60 60m-43.500 0a43.500 43.500 0 1 1 87 0a43.500 43.500 0 1 1-87 0" fill="none"/><text font-size="11.500" font-weight="700" letter-spacing="1.600" fill="currentColor"><textPath href="#${id}">${p.n.toUpperCase().replace(' AND ',' · ')} · KIGALI</textPath></text><path d="${{nyar:'M42 78V50h12v28M56 78V40h12v38M70 78V54h9v24M38 78h45',nyam:'M40 78h41M44 78V60h32v18M60 60c-9 0-11-7-9-11 3-5 9-7 9-13 0 6 6 8 9 13 2 4 0 11-9 11zM60 36v-5',kimi:'M38 76h44M42 76c0-22 8-34 18-34s18 12 18 34M46 64h28M50 53h20',reme:'M38 62c0-10 10-17 22-17s22 7 22 17-10 15-22 15-22-5-22-15zM49 62c0-4 5-7 11-7s11 3 11 7-5 6-11 6-11-2-11-6',green:'M60 80V52M60 58c-14 0-18-9-18-18 12 0 18 6 18 18zM60 66c12 0 17-8 17-16-11 0-17 6-17 16z',sky:'M82 42c-3-3-7-1-9 1L64 52 42 45l-4 4 18 10-8 9-7-1-3 3 9 4 4 9 3-3-1-7 9-8 10 18 4-4-7-22 9-9c3-3 5-5 0-6z'}[p.k]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
function openPass(){if(playing)paused=true;$('pass').hidden=false;if(!playing){$('title').hidden=true;$('hud').hidden=false;$('hud').classList.add('dim')}const w=$('psl');w.textContent='';const el=(t,x,p,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;p.append(e);return e},cur=passCur();
  $('psh').textContent=cur?'Four stops earn a stamp. Answer the question at a stop for an extra star.':'Every stamp collected. You know Kigali better than most visitors.';
  for(const p of PASS){const n=passN(p),d=n==4,a=el('article',null,w,'ps'+(d?' ok':'')+(p==cur?' cur':''));a.style.setProperty('--pc',p.c);const h=el('div',null,a,'psi');h.innerHTML=stampSvg(p,d);const b=el('div',null,a,'psb');el('h3',p.n,b);el('small',d?'Stamped':p.s,b);const o=el('ol',null,b);p.w.forEach((q,i)=>{const l=el('li',q[1],o);if(save.pass[p.k+i])l.className='ok'});if(!d){const c=el('button',n?'Carry on':'Start here',b,p==cur?'cta':'');c.onclick=()=>passGo(p)}}
  w.querySelector('.cur')?.scrollIntoView({block:'nearest'})}
function closePass(){$('pass').hidden=true;if(!playing){$('hud').hidden=true;$('hud').classList.remove('dim');$('title').hidden=false}else if(playing&&$('pause').hidden&&$('done').hidden&&$('plan').hidden&&!garage)paused=false;passBtn()}
function passGo(p,near){const i=passStep(p);if(i<0)return openPass();const q=p.w[i];$('pass').hidden=true;$('title').hidden=true;$('done').hidden=true;$('pause').hidden=true;$('hud').hidden=false;$('hud').classList.remove('dim');passOn=p.k;
  const run=()=>{paused=false;if(q[0][0]=='@'){if(q[0]=='@fly')return openFly();if(q[0]=='@race')return startRace();plan.h=20;return openPlan()}
    const s=passSpot(q[0]);if(!s)return;if(AIR)endFly(true);if(mode!='explore')setMode('explore');if(near||Math.hypot(s.sx-P.x,s.sz-P.z)>1700)passNear(s,520);headTo(s);banner(p.n,q[1],3.6)};
  if(!P.body){play('explore',run)}else run()}
function passNear(s,d){      // set the player down a short drive away, on the way there
  if(!P.car)return;const r=route(P.x,P.z,s.sx,s.sz);if(!r||r.length<4)return;let i=r.length-1,l=0;while(i>1&&l<d){l+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);i--}const q=r[i],n=r[i+1],v=P.car;for(const c of cars.splice(0))drop(c);for(const o of peds.splice(0))people.splice(people.indexOf(o),1);Object.assign(v,{x:q[0],z:q[1],a:Math.atan2(n[0]-q[0],n[1]-q[1]),v:0,lat:0,y:-1e9});place(v,1);P.x=v.x;P.z=v.z;P.y=v.y;P.a=camYaw=v.a;camFree=0;for(let k=0;k<NCAR*.6;k++)spawnCar(1);for(let k=0;k<NPED;k++)spawnPed(1)}
function passHit(name){      // called when a place is reached or a task is done
  for(const p of PASS)for(let i=0;i<4;i++)if(p.w[i][0]==name&&!save.pass[p.k+i]){save.pass[p.k+i]=1;store();passBtn();const on=passOn==p.k,full=passDone(p);if(on||full)setTimeout(()=>passAsk(p,i,full),name[0]=='@'?1400:900);else toast(`Kigali Passport: ${p.n} ${passN(p)} of 4`);return}}
function passAsk(p,i,full){  // a question about what the note on the place just said, then where to go next
  if(race||dlg)return;if(QS.on){if(full){addStars(3);toast(`${p.n}: stamped. Three stars`)}return}const q=p.w[i][2],w=$('pqb');paused=true;$('pq').hidden=false;w.textContent='';$('pqs').textContent='';const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;w.append(e);return e};
  const end=()=>{w.textContent='';if(full){$('pqh').textContent=`${p.n}: stamped`;const d=el('div',null,'psi big');d.style.color=p.c;d.innerHTML=stampSvg(p,1);const u=addStars(3);el('p',u?`Three stars, and you unlocked: ${u[3]}`:'Three stars for the stamp.');sfx.win();const n=passCur();if(n){el('button','Next: '+n.n,'cta').onclick=()=>{$('pq').hidden=true;passGo(n)}}}
    else{const n=p.w[passStep(p)];$('pqh').textContent='Next stop';el('p',n[1]+'.');el('button','Show the way','cta').onclick=()=>{$('pq').hidden=true;passGo(p)};if(n[0][0]!='@')el('button','Start closer').onclick=()=>{$('pq').hidden=true;passGo(p,1)}}
    el('button','Look around first').onclick=()=>{$('pq').hidden=true;paused=false}};
  if(!q)return end();$('pqh').textContent=q[0];const o=[1,2,3].sort(()=>Math.random()-.5);for(const k of o)el('button',q[k]).onclick=e=>{for(const b of w.querySelectorAll('button')){b.disabled=true;if(b.textContent==q[1])b.classList.add('right')}const ok=k==1;if(!ok)e.target.classList.add('wrong');if(ok){addStars(1);sfx.win()}$('pqs').textContent=ok?'Right. One star.':`It’s ${q[1]}.`;setTimeout(end,ok?1300:2200)}}
function bindPass(){$('psb').onclick=openPass;$('psx').onclick=closePass;$('pspause').onclick=openPass;passBtn()}
