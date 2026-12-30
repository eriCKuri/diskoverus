'use strict';
// Touch controls: sized for the device, then moved and resized however the player likes. Layouts are kept per orientation.
const CTL={wheel:['L',0,0,148,148],sl:['L',0,8,84,84],sr:['L',118,8,84,84],gas:['R',0,0,74,136],brake:['R',98,0,96,72],hand:['R',116,90,60,60],nos:['R',6,166,62,62],horn:['L',0,162,50,50],auto:['L',60,162,50,50],off:['L',120,162,50,50],ersb:['R',94,166,62,62],gdn:['L',226,0,58,58],gup:['L',226,66,58,58]};
let arr=null;
const ctlKey=()=>innerWidth>innerHeight?'l':'p',ctlSave=()=>{const c=save.ctl=save.ctl||{size:1};return c[ctlKey()]=c[ctlKey()]||{}};
const inset=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n))||0;
let SAFE=null;function safe(){const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;padding:var(--T) var(--R) var(--B) var(--L)';document.body.append(d);const s=getComputedStyle(d);SAFE={t:parseFloat(s.paddingTop),r:parseFloat(s.paddingRight),b:parseFloat(s.paddingBottom),l:parseFloat(s.paddingLeft)};d.remove()}
function ctlUnit(){const W=innerWidth,H=innerHeight,m=Math.min(W,H),s=(save.ctl||{}).size||1,room=(W-SAFE.l-SAFE.r-10)/(steerMode=='buttons'?358:328),tall=(H-SAFE.b-SAFE.t-128)/212;const base=m<560?.7+clamp((m-320)/110,0,1)*.13:1.08+clamp((m-740)/290,0,1)*.2;return clamp(Math.min(base*s,room,tall),.6,2.4)}
function layoutCtl(){
  if(!MOBILE)return;safe();const u=ctlUnit();document.documentElement.style.setProperty('--dx',Math.round(SAFE.l+(steerMode=='buttons'?222:steerMode=='wheel'?162:20)*u)+'px');document.documentElement.style.setProperty('--dy',Math.round(222*u)+'px');const W=innerWidth,H=innerHeight,mine=ctlSave();
  for(const k in CTL){const[sd,x,y,w,h]=CTL[k],e=$(k),o=mine[k]||{},s=u*(o.s||1),w2=w*s,h2=h*s;let cx=sd=='L'?SAFE.l+x*u+w*u/2:W-SAFE.r-x*u-w*u/2,cy=H-SAFE.b-y*u-h*u/2;if(o.x!==undefined){cx=o.x*W;cy=o.y*H}cx=clamp(cx,w2/2+2,W-w2/2-2);cy=clamp(cy,h2/2+2,H-h2/2-2);
    e.style.cssText=`left:${(cx-w2/2).toFixed(1)}px;top:${(cy-h2/2).toFixed(1)}px;right:auto;bottom:auto;width:${w2.toFixed(1)}px;height:${h2.toFixed(1)}px;position:absolute;font-size:${(k=='auto'?16*s:k=='sl'||k=='sr'?30*s:16).toFixed(1)}px`+(k=='nos'?`;--n:${e.style.getPropertyValue('--n')||1}`:'')}
}
function arrange(){            // edit mode: drag to move, buttons to resize
  if(!playing||arr)return;$('pause').hidden=true;$('hud').classList.remove('dim');$('hud').classList.add('arr');paused=true;$('arrange').hidden=false;arr={sel:null,ptr:new Map()};layoutCtl();pickCtl(steerMode=='buttons'?'sl':steerMode=='wheel'?'wheel':'gas')
}
function pickCtl(k){arr.sel=k;for(const q in CTL)$(q).classList.toggle('sel',q==k)}
function endArrange(){for(const q in CTL)$(q).classList.remove('sel');arr=null;$('hud').classList.remove('arr');$('arrange').hidden=true;store();layoutCtl();pause(false)}
function sizeCtl(f){if(!arr||!arr.sel)return;const m=ctlSave(),o=m[arr.sel]=m[arr.sel]||{};if(o.x===undefined){const r=$(arr.sel).getBoundingClientRect();o.x=(r.left+r.width/2)/innerWidth;o.y=(r.top+r.height/2)/innerHeight}o.s=clamp((o.s||1)*f,.5,2.6);layoutCtl();pickCtl(arr.sel);store()}
function sizeAll(v){save.ctl=save.ctl||{};save.ctl.size=v;store();layoutCtl();drawSizes()}
function drawSizes(){for(const w of document.querySelectorAll('.csize')){w.textContent='';for(const[v,n]of[[.8,'Small'],[1,'Medium'],[1.25,'Large']]){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',((save.ctl||{}).size||1)==v);b.onclick=()=>sizeAll(v);w.append(b)}}}
function initControls(){
  if(!MOBILE)return;layoutCtl();drawSizes();addEventListener('resize',()=>{layoutCtl();setTimeout(layoutCtl,250)});$('arrb').onclick=arrange;$('ardone').onclick=endArrange;$('arplus').onclick=()=>sizeCtl(1.12);$('arminus').onclick=()=>sizeCtl(1/1.12);$('arreset').onclick=()=>{if(save.ctl)delete save.ctl[ctlKey()];layoutCtl();store()};
  const a=$('arrange'),hit=(x,y)=>{let b=null,bd=1e9;for(const k in CTL){const r=$(k).getBoundingClientRect();if(!r.width)continue;const g=10;if(x>r.left-g&&x<r.right+g&&y>r.top-g&&y<r.bottom+g){const d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);if(d<bd){bd=d;b=k}}}return b};
  a.addEventListener('pointerdown',e=>{if(e.target!=a)return;e.preventDefault();a.setPointerCapture(e.pointerId);if(arr.ptr.size==1&&arr.sel){arr.ptr.set(e.pointerId,[e.clientX,e.clientY]);const p=[...arr.ptr.values()];arr.pin=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);return}const k=hit(e.clientX,e.clientY);if(!k)return;pickCtl(k);const r=$(k).getBoundingClientRect();arr.off=[r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY];arr.ptr.set(e.pointerId,[e.clientX,e.clientY]);arr.id=e.pointerId});
  a.addEventListener('pointermove',e=>{if(!arr||!arr.ptr.has(e.pointerId))return;arr.ptr.set(e.pointerId,[e.clientX,e.clientY]);if(arr.ptr.size==2){const p=[...arr.ptr.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(arr.pin>20)sizeCtl(d/arr.pin);arr.pin=d;return}if(e.pointerId!=arr.id)return;const m=ctlSave(),o=m[arr.sel]=m[arr.sel]||{};o.x=clamp((e.clientX+arr.off[0])/innerWidth,0,1);o.y=clamp((e.clientY+arr.off[1])/innerHeight,0,1);layoutCtl();pickCtl(arr.sel)});
  for(const u of['pointerup','pointercancel'])a.addEventListener(u,e=>{if(!arr)return;arr.ptr.delete(e.pointerId);store()})
}
