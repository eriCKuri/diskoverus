'use strict';
// Rules of the road, the driver's permit, street names and the steering choices.
let permit=save.permit===undefined?100:save.permit,fines=save.fines||0,cool={},nrT=0,cleanM=0,wrongT=0,paveT=0,lastS=null,overT=0;
function infringe(k,msg,pts,fine){if(race||chaser||story.lock&&k!='hit'||cool[k]>clock||auto)return;cool[k]=clock+(k=='speed'?6:5);permit=Math.max(0,permit-pts);if(fine&&mode=='story'){save.money=Math.max(0,save.money-fine/10)}if(mode!='story'&&fine)fine=Math.max(500,Math.round(fine/50));fines+=fine||0;if(fine&&mode=='explore'&&k!='stop'){ENF.fine(msg,fine);save.unpaid=ENF.unpaid}brokeClean();if(trip&&fine)trip.fine++;Object.assign(save,{permit,fines});store();cleanM=0;$('permit').classList.add('hit');setTimeout(()=>$('permit').classList.remove('hit'),900);toast(msg+(fine?` Fine logged: ${fine.toLocaleString('en')} francs.`:''));sfx.tone(196,.3,'square',.06);
  if(permit<=0){permit=60;save.permit=60;store();P.fallT=2.6;if(P.car)P.car.v=0;banner('Permit suspended','Take a breath. Slow down, keep right, and give way to people.',5)}}
function rules(dt){
  if((nrT-=dt)<0){nrT=.12;P.nr=nearestRoad(P.x,P.z)}const v=P.car,r=P.nr;if(!v||!r||paused||dlg||race)return;const e=r.e,sp=Math.abs(v.v),k=sp*3.6,on=roadAt(v.x,v.z),q=at(e,r.s),fw=Math.sin(v.a)*q[2]+Math.cos(v.a)*q[3],dir=fw>0?1:-1,lat=(-(v.x-q[0])*q[3]+(v.z-q[1])*q[2]);
  P.lim=e.lim;P.over=k>e.lim+4;
  for(const c of CAMS)if((c.cool||0)<clock&&Math.hypot(c.x-v.x,c.z-v.z)<17&&Math.sin(v.a)*(c.qx=at(c.e,c.s)[2])*c.dir+Math.cos(v.a)*at(c.e,c.s)[3]*c.dir>.4){c.cool=clock+12;if(k>c.e.lim+6){$('flash').classList.remove('on');void $('flash').offsetWidth;$('flash').classList.add('on');sfx.shutter();infringe('speed',`Speed camera: ${Math.round(k)} km/h in a ${c.e.lim} zone.`,8,MOD.Enforcement.speedFine(k,c.e.lim))}else if(k>12){if(!auto){save.st.cams++;save.pts+=50*mult}toast('Speed camera passed. Well driven. +50')}}
  if(sp>2.5&&e.k==2&&on==2&&!e.ow&&Math.abs(fw)>.8&&r.s>e.t0+4&&r.s<e.t1-4&&lat*dir<-1.5)wrongT+=dt;else wrongT=Math.max(0,wrongT-dt*2);if(wrongT>3.2){wrongT=0;infringe('side','Keep right. You’re on the wrong side.',6,10000)}
  if(on==3&&sp>3.5)paveT+=dt;else paveT=0;if(paveT>1){paveT=0;r.e.ped&&r.d<9?infringe('ped','This street is car-free. Only people on foot.',12,20000):infringe('pave','Pavements are for people walking.',6,10000)}
  if(lastS&&lastS.e==e&&sp>1.5){for(const[n,st]of[[e.b,e.t1-7],[e.a,e.t0+7]])if(SIGNALS.has(n)&&(n==e.b)==(dir>0)&&(lastS.s-st)*(r.s-st)<0&&sigState(n,e.i)=='r'){infringe('red','You went through a red light.',15,25000);witness('You went through a red light.')};
    for(const z of e.zeb)if((lastS.s-z)*(r.s-z)<0&&sp>2.5&&peds.some(p=>p.cross&&p.cross.w<=0&&p.e==e&&Math.abs(p.s-z)<2.5&&Math.sign(p.lat||1)==Math.sign(lat||1)))infringe('zeb','Give way to people on the crossing.',10,15000)}
  lastS={e,s:r.s};if(sp>2&&!P.over){cleanM+=sp*dt;if(cleanM>180){cleanM=0;if(permit<100){permit++;save.permit=permit}}}
  
}
let lastN='';
function hudRoad(){const v=P.car,r=P.nr;$('dash').hidden=!v;if(v){const k=Math.round(Math.abs(v.v)*3.6);$('speed').textContent=k;$('gear').textContent=v.kind=='bike'?'':v.v<-.4?'R':k<1?'N':Math.min(7,1+Math.floor(k/(v.K.max*3.6/6.4)));$('lim').textContent=P.lim||'';$('dash').classList.toggle('over',!!P.over);{const g=v.K.max/6.4,q=Math.abs(v.v)%g/g;$('dash').style.setProperty('--rv',(k<1?.08:.18+.82*q).toFixed(2))}$('pv').textContent='Permit '+permit}
  const n=r&&r.d<14&&r.e.n>=0?C.names[r.e.n]:'';if(n!=lastN){lastN=n;$('street').textContent=n;$('street').hidden=!n}}
const VIEWS=['Behind','High','Driver’s eyes','On board','Driver close-up'],nView=()=>3;function setView(i){view=i%nView();camD=7;toast('View: '+(AIR?['Behind','Far','From the front seat'][view]:VIEWS[view]))}

// ---------- steering: thumb stick, two buttons, a wheel, or tilting the device
const MODES=[['stick','Thumb stick'],['buttons','Buttons'],['wheel','Wheel'],['tilt','Tilt']];if(window.claude)MODES.pop();let tiltOn=false,tiltSeen=0;
function onTilt(e){if(e.gamma==null)return;tiltSeen=performance.now();if(steerMode!='tilt')return;const o=(screen.orientation&&screen.orientation.angle!==undefined?screen.orientation.angle:window.orientation)||0,a=o==90?e.beta:o==270||o==-90?-e.beta:o==180?-e.gamma:e.gamma,d=Math.abs(a)<2.5?0:a-Math.sign(a)*2.5;steerIn=clamp(-d/24,-1,1)}
async function startTilt(){
  try{
    const D=window.DeviceOrientationEvent;if(!D)return false;if(D.requestPermission&&await D.requestPermission()!='granted')return false;if(!tiltOn){addEventListener('deviceorientation',onTilt);tiltOn=true}await new Promise(r=>setTimeout(r,1000));return performance.now()-tiltSeen<1500}catch(e){return false}}
async function setSteer(m){steerIn=0;steerMode=m;drawSteer();if(m=='tilt'){toast('Checking the motion sensor…');if(!await startTilt()){steerMode='buttons';toast('Tilt isn’t available here. Using buttons for now.')}else toast('Tilt your device to steer')}save.steer=steerMode;store();drawSteer()}
function drawSteer(){for(const w of document.querySelectorAll('.steer')){w.textContent='';for(const[k,n]of MODES){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',steerMode==k);b.onclick=()=>setSteer(k);w.append(b)}}$('pads').dataset.m=steerMode;layoutCtl()}
function bindControls(){
  drawSteer();if(steerMode=='tilt'){steerMode='buttons';drawSteer()}
  for(const[id,v]of[['sl',1],['sr',-1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);steerIn=v;b.classList.add('on')});for(const u of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(u,()=>{if(steerIn==v)steerIn=0;b.classList.remove('on')})}
  const w=$('wheel');let wa=null,rot=0;const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)},set=()=>{w.style.transform=`rotate(${rot}rad)`;steerIn=clamp(-rot/1.5,-1,1)};
  w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);wa=ang(e);w.style.transition='none'});w.addEventListener('pointermove',e=>{if(wa===null)return;const a=ang(e);rot=clamp(rot+Math.atan2(Math.sin(a-wa),Math.cos(a-wa)),-2.3,2.3);wa=a;set()});for(const u of['pointerup','pointercancel'])w.addEventListener(u,()=>{wa=null;rot=0;w.style.transition='transform .22s';set()});
  const h=$('hand');h.addEventListener('pointerdown',e=>{e.preventDefault();h.setPointerCapture(e.pointerId);touch.hand=1;h.classList.add('on')});for(const u of['pointerup','pointercancel'])h.addEventListener(u,()=>{touch.hand=0;h.classList.remove('on')});
  $('flyb').onclick=()=>openFly();$('flyx').onclick=closeFly;$('camb').onclick=()=>setView(view+1);$('fixc').onclick=()=>{$('pause').hidden=true;paused=false;fixCar(0)};$('crsh').value=save.crash===0?'0':'1';$('crsh').onchange=e=>{save.crash=+e.target.value;store()};$('sens').value=String(sens());$('sens').onchange=e=>{save.sens=+e.target.value;store()};$('dhelp').value=String(save.aid===undefined?2:save.aid);$('dhelp').onchange=e=>{save.aid=+e.target.value;store()};
}
boot();
