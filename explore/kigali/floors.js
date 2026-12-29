'use strict';
// Floors above and below the ground: lobbies, stairs, terraces, roof decks, and water you can swim in. The ground itself has one height per
// spot, so a floor is an outline with a height of its own (a number, or a function for stairs). Walls made with addWall only count between two heights.
const FLOORS=[],POOLS=[];
const fBox=p=>{const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return{p,x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z)}},fIn=(f,x,z)=>x>=f.x0&&x<=f.x1&&z>=f.z0&&z<=f.z1&&inPoly(f.p,x,z);
function addFloor(p,y,o){FLOORS.push(Object.assign(fBox(p),{y:typeof y=='function'?y:()=>y},o))}
function addPool(p,y,o){POOLS.push(Object.assign(fBox(p),{y,deep:1.3},o))}
function addSolid(p,lo,top,o){const f=fBox(p);hashAdd(Object.assign({poly:p,top,lo},o),f.x0,f.z0,f.x1,f.z1)}
function addWall(a,b,lo,hi,t=.12){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*t,nz=dx/l*t;addSolid([[a[0]-nx,a[1]-nz],[b[0]-nx,b[1]-nz],[b[0]+nx,b[1]+nz],[a[0]+nx,a[1]+nz]],lo,hi)}
// does this wall stand at the height we are asking about?
const wallAt=(o,x,z)=>{if(o.lo===undefined)return true;if(o.cam)return false;const y=WORLD.py===undefined?H(x,z):WORLD.py;return o.lo<y+1.6&&o.top>y+.45};
// where the player's feet are
function standY(x,z,dt){const y0=P.y,up=P.wet?1.8:.8;let best=-1e9,low=1e9,any=0;for(const f of FLOORS)if(fIn(f,x,z)){const y=f.y(x,z);any=1;if(y<=y0+up&&y>best)best=y;if(y<low)low=y}
  P.wet=0;for(const w of POOLS)if(fIn(w,x,z)&&!(best>w.y+.25)&&y0<w.y+3){P.wet=1;P.pool=w;return Math.max(w.y-w.deep,y0-dt*5)}
  const t=any?best>-1e8?best:low:walkY(x,z);return t<y0-.05&&y0-t<9?Math.max(t,y0-dt*(y0-t>.8?8:4)):t}
const indoors=()=>!P.car&&FLOORS.some(f=>f.room&&fIn(f,P.x,P.z)&&Math.abs(f.y(P.x,P.z)-P.y)<1);
// a slab between the head and the camera blocks the view; so does looking up through the floor you stand on
function slabCut(x,y,z){for(const f of FLOORS)if(fIn(f,x,z)){const k=f.y(x,z);if(k>P.y+1.5&&k-(f.th||.35)<y&&k>P.y+1.9||k<=P.y+.6&&k>P.y-1.2&&y<k+.25)return true}return false}
