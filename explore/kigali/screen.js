'use strict';
// Loaded first. Keeps the page at its normal size on iPad and iPhone, where Safari ignores "user-scalable=no", and gives every other script the real screen size even if a zoom slips through.
(()=>{
  const own=k=>{const d=Object.getOwnPropertyDescriptor(window,k);return d&&d.get?()=>d.get.call(window):null},W=own('innerWidth'),H=own('innerHeight'),V=window.visualViewport,E=document.documentElement;
  const zoomed=()=>!!V&&V.scale>1.01;
  if(W&&H){const one=(k,get,el)=>Object.defineProperty(window,k,{configurable:true,get:()=>zoomed()&&E[el]||get()});one('innerWidth',W,'clientWidth');one('innerHeight',H,'clientHeight')}
  // two fingers on the glass are two thumbs on the buttons, never a zoom
  for(const k of['gesturestart','gesturechange','gestureend'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
  document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
  // zoomed anyway: ask for normal size again, then let everything measure itself once more
  const M=document.querySelector('meta[name=viewport]'),C=M?M.content:'';let t=0,was=false;
  const look=()=>{const z=zoomed();if(z&&M&&!t){M.content=C.replace('initial-scale=1','initial-scale=1,minimum-scale=1');t=setTimeout(()=>{M.content=C;t=0},400)}if(was&&!z)dispatchEvent(new Event('resize'));was=z};
  if(V)V.addEventListener('resize',look);
})();
