'use strict';
// Models: people, car, jeep, minibus, moto and bicycle. All shapes are built here from code; no brand designs.
let ENV=null;const SHINY=[];
function makeEnv(ren){        // soft sky and ground for reflections in paint and glass
  if(WORLD.envT){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{m:{value:WORLD.envT}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D m;float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec3 q=normalize(d);float a=atan(q.x,q.z)/6.2831853;vec3 c=texture2D(m,vec2(a+.5,asin(clamp(q.y,-1.,1.))/3.14159+.5)).rgb;c=c*c*c*12.;float b=a*46.,k=.05+.13*h(floor(b))*step(.35,h(floor(b)+7.));vec3 w=mix(vec3(.30,.24,.18),vec3(.12,.2,.08),step(.55,h(floor(b)+3.)));if(q.y<k)c=w*(.5+q.y*4.);if(q.y<0.)c=mix(vec3(.20,.2,.2),vec3(.045),smoothstep(0.,.45,-q.y));gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`})));const g2=new T.PMREMGenerator(ren);ENV=g2.fromScene(s,.004).texture;g2.dispose();return}
  const s=new T.Scene(),g=new T.SphereGeometry(50,32,24),c=[],p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i)/50,k=y>.02?mixc('#f4e9d8','#5c96d8',Math.pow(y,.45)):mixc('#8a8474','#3f4138',Math.min(1,-y*2.5));k.convertSRGBToLinear();const b=y>.02?1.5:.7;c.push(k.r*b,k.g*b,k.b*b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  const l=new T.Mesh(new T.BoxGeometry(26,2,12),new T.MeshBasicMaterial({color:new T.Color(4.5,4.2,3.8)}));l.position.set(12,34,8);s.add(l);
  const g2=new T.PMREMGenerator(ren);ENV=g2.fromScene(s,.03).texture;g2.dispose();
}
function shiny(o){const m=new T.MeshStandardMaterial(Object.assign({envMap:ENV},o));SHINY.push(m);return m}
const cylAB=(a,b,r,r2=r,n=8)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)));return g};
const tube=(pts,r,n=20,k=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,k);
const ball=(r,x,y,z,sx=1,sy=1,sz=1,n=12)=>{const g=new T.SphereGeometry(r,n,Math.max(6,n*.7|0));g.scale(sx,sy,sz);g.translate(x,y,z);return g};
const lathe=(pts,n=16)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
function rbox(w,h,d,r=.03){const s=new T.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-y-r);s.lineTo(x,-y-r);s.quadraticCurveTo(x+r,-y-r,x+r,-y);s.lineTo(x+r,y);s.quadraticCurveTo(x+r,y+r,x,y+r);s.lineTo(-x,y+r);s.quadraticCurveTo(-x-r,y+r,-x-r,y);s.lineTo(-x-r,-y);s.quadraticCurveTo(-x-r,-y-r,-x,-y-r);const b=Math.min(r,d*.3),g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.6,bevelOffset:-b*.6,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const at3=(g,x,y,z,rx=0,ry=0,rz=0)=>{g.applyMatrix4(M4(x,y,z,rx,ry,rz));return g};
function curve(k,x){let i=1;while(i<k.length-1&&k[i][0]<x)i++;const a=k[i-1],b=k[i],t=clamp((x-a[0])/(b[0]-a[0]),0,1);return lerp(a[1],b[1],t*t*(3-2*t))}
function grid(rows,quad){     // skin a grid of points, returning one geometry per class of quad
  const out={},n=rows[0].length;for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const k=quad(i,j);if(k===null)continue;(out[k]=out[k]||[]).push(i*n+j,(i+1)*n+j,i*n+j+1,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1)}
  const g=new T.BufferGeometry(),all=[];for(const k in out)all.push(...out[k]);g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));g.setIndex(all);g.computeVertexNormals();
  const r={};for(const k in out){const q=g.clone();q.setIndex(out[k]);r[k]=q}return r;
}

// ---------- cars, lofted from curves along the body
function carModel(o){
  const {L,W,belt,floor,plan,roof,cowl,rf,rr,back,wr,wb,pillars,tuck}=o,h=L/2,rows=[],N=30,J=MOBILE?20:30;
  for(let i=0;i<=N;i++){const t=i/N*2-1,z=t*h,ends=Math.pow(Math.abs(t),14),w=W/2*curve(plan,t)*(1-ends*.06),top=curve(belt,t)-ends*.05,bot=floor+ends*.06,my=(top+bot)/2,hh=(top-bot)/2,row=[];
    for(let j=0;j<=J;j++){const a=j/J*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=2/5.2,x=Math.sign(c)*Math.pow(Math.abs(c),e)*w,yy=Math.sign(s)*Math.pow(Math.abs(s),e);row.push([-x*(1-.035*Math.max(0,yy)),my+yy*hh,z])}rows.push(row)}
  const body=grid(rows,()=>'b').b,cap=[-1,1].map(d=>{const r=rows[d<0?0:N],p=[];let cy=(curve(belt,d)+floor)/2;for(let j=0;j<J;j++){const a=r[j],b=r[j+1],c=[0,cy,d*(h+.035)];(d<0?[a,b,c]:[b,a,c]).forEach(q=>p.push(...q))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g});
  // glasshouse: side up to the roof edge, over, and down the other side
  const gz=[],prof=[[0,0],[.35,.03],[.7,.075],[.88,.105],[.965,.15],[1,.24],[1.018,.5]],M=34,g0=back,g1=cowl,gr=[];
  for(let i=0;i<=M;i++){let z=lerp(g0,g1,i/M);gz.push(z);const f=z<rr?sst(g0,rr,z)*.35+(z-g0)/(rr-g0)*.65:z>rf?1-(z-rf)/(g1-rf):1,by=curve(belt,z/h)-.035,ry=curve(roof,z/h),w=W/2*curve(plan,z/h)*.955,row=[],pr=[...prof,...prof.slice(0,-1).reverse().map(p=>[p[0],1-p[1]])];
    for(const[v,u]of pr)row.push([-(w*(1-2*u))*(1-tuck*.0*v),by+(ry-by)*v*clamp(f,.0,1),z]);gr.push(row)}
  const nP=prof.length,G=grid(gr,(i,j)=>{const z=(gz[i]+gz[i+1])/2,side=j<3||j>=gr[0].length-4,edge=j==3||j==gr[0].length-5;if(z>rf||z<rr)return side||edge?'p':'g';if(!side)return'p';return pillars.some(p=>Math.abs(z-p)<.055)?'p':'g'});
  const paint=[[body,'#fff'],[cap[0],'#fff'],[cap[1],'#fff'],[G.p,'#fff']],dark=[[G.g,'#0b1116']],light=[],side=(y,z)=>W/2*curve(plan,z/h);
  for(const s of[-1,1]){
    paint.push([ball(.1,s*(W/2+.09),curve(belt,cowl/h)+.06,cowl-.42,.95,.72,.55),'#fff']);dark.push([cylAB([s*(W/2-.05),curve(belt,cowl/h)-.03,cowl-.38],[s*(W/2+.06),curve(belt,cowl/h)+.03,cowl-.41],.025),'#15181b'],[ball(.085,s*(W/2+.09),curve(belt,cowl/h)+.06,cowl-.45,.9,.7,.5),'#8fa3b0']);
    for(const z of o.doors)dark.push([rbox(.012,curve(belt,z/h)-floor-.2,.014,.004),'#0d0f11'].concat(M4(s*(side(0,z)*.998),(curve(belt,z/h)+floor)/2+.05,z)));
    for(const z of o.handles)dark.push([rbox(.03,.035,.17,.012),'#c6cacd',M4(s*(side(0,z)*.995),curve(belt,z/h)-.13,z)]);
    dark.push([rbox(.05,.09,L*.5,.02),'#191b1d',M4(s*(W/2-.03),floor+.06,0)]);
    for(const z of wb)dark.push([at3(new T.CylinderGeometry(wr+.055,wr+.055,.05,30),s*(side(0,z)-.02),wr+.02,z,0,0,Math.PI/2),'#0b0c0d']);
    const zf=h-.115,fw=W/2*curve(plan,.94);
    dark.push([at3(rbox(.4,.15,.12,.055),s*(fw-.235),o.lampY,zf+.045,0,s*.3,-s*.06),'#101417']);light.push([at3(ball(.052,0,0,0,1.25,1,.5,12),s*(fw-.31),o.lampY,zf+.125,0,s*.2),'#fff8e6'],[at3(ball(.046,0,0,0,1.25,1,.5,12),s*(fw-.17),o.lampY+.006,zf+.085,0,s*.45),'#fff8e6'],[at3(rbox(.34,.017,.03,.006),s*(fw-.235),o.lampY-.055,zf+.1,0,s*.3,-s*.06),'#eaf3ff']);
    light.push([at3(rbox(.34,.125,.1,.045),s*(W/2*curve(plan,-.95)-.2),o.lampY+.12,-h+.045,0,-s*.24),'#e0231a'],[at3(rbox(.13,.05,.03,.012),s*(W/2*curve(plan,-.95)-.25),o.lampY+.12,-h-.012),'#fff1e8']);
  }
  dark.push([rbox(W*.5,.13,.08,.04),'#101315',M4(0,o.lampY,h-.005)],[rbox(W*.72,.13,.1,.05),'#141719',M4(0,floor+.17,h-.03)],[rbox(W*.72,.12,.1,.05),'#1c1f21',M4(0,floor+.13,-h+.03)],[rbox(.46,.11,.02,.01),'#efe9d2',M4(0,floor+.34,h+.045)],[rbox(.46,.11,.02,.01),'#efcf4a',M4(0,o.lampY-.12,-h-.035)],[cylAB([W*.28,floor+.04,-h+.25],[W*.28,floor+.04,-h-.04],.035),'#aab0b4']);
  for(let i=-1;i<=1;i++)dark.push([rbox(W*.47,.012,.02,.005),'#b9bfc4',M4(0,o.lampY+i*.036,h+.04)]);
  const wheels=[];for(const z of wb)for(const s of[-1,1])wheels.push([s*(side(0,z)-.052),wr,z,z>0]);
  return{paint:bake(paint),dark:bake(dark),light:bake(light),wheels,wheel:carWheel(wr,.21)};
}
function carWheel(r,w){const p=[],tire=lathe([[r*.66,-w/2],[r*.92,-w/2],[r*.985,-w*.36],[r,-w*.16],[r,w*.16],[r*.985,w*.36],[r*.92,w/2],[r*.66,w/2]],26);tire.rotateZ(Math.PI/2);p.push([tire,'#17181a'],[at3(new T.CylinderGeometry(r*.68,r*.68,w*.72,24),0,0,0,0,0,Math.PI/2),'#303336']);
  for(const s of[-1,1]){p.push([at3(new T.TorusGeometry(r*.65,r*.035,6,26),s*w*.44,0,0,0,Math.PI/2),'#dfe3e6'],[at3(new T.CylinderGeometry(r*.17,r*.2,.03,14),s*w*.43,0,0,0,0,Math.PI/2),'#c5cace']);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;for(const d of[-.13,.13])p.push([cylAB([s*w*.41,Math.sin(a)*r*.14,Math.cos(a)*r*.14],[s*w*.43,Math.sin(a+d)*r*.63,Math.cos(a+d)*r*.63],r*.05,r*.04,5),'#cfd4d8'])}}return bake(p)}
function lightWheel(r,w,s){const p=[],t=lathe([[r*.62,-w/2],[r*.93,-w/2],[r,-w*.3],[r,w*.3],[r*.93,w/2],[r*.62,w/2]],16);t.rotateZ(Math.PI/2);p.push([t,'#17181a'],[at3(new T.CircleGeometry(r*.64,14),s*w*.3,0,0,0,s*Math.PI/2),'#1c1e21'],[at3(new T.RingGeometry(r*.56,r*.66,16),s*w*.47,0,0,0,s*Math.PI/2),'#c9ced2'],[at3(new T.CircleGeometry(r*.17,8),s*w*.46,0,0,0,s*Math.PI/2),'#b4babf']);for(let i=0;i<5;i++){const a=i/5*6.2832,g=new T.PlaneGeometry(r*.15,r*.5);g.translate(0,r*.35,0);g.rotateZ(a);p.push([at3(g,s*w*.45,0,0,0,s*Math.PI/2),'#cdd2d6'])}return bake(p)}
function bikeWheel(r,t,spk,rim){const p=[[at3(new T.TorusGeometry(r-t,t,8,32),0,0,0,0,Math.PI/2),'#161719'],[at3(new T.TorusGeometry(r-t*2.1,t*.42,6,32),0,0,0,0,Math.PI/2),rim],[at3(new T.CylinderGeometry(t*.9,t*.9,.09,10),0,0,0,0,0,Math.PI/2),'#a9afb4']];for(let i=0;i<spk;i++){const a=i/spk*Math.PI*2;p.push([cylAB([(i%2?1:-1)*.03,0,0],[0,Math.sin(a)*(r-t*2),Math.cos(a)*(r-t*2)],spk>10?.0035:.016,undefined,4),spk>10?'#c9ced2':rim])}return bake(p)}
function motoModel(){
  const S='#15171a',M='#aeb4b9',p=[],d=[],l=[];
  p.push([ball(.2,0,.86,.17,.78,.74,1.5,18),'#fff'],[at3(rbox(.045,.2,.42,.02),.135,.68,-.43,.12),'#fff'],[at3(rbox(.045,.2,.42,.02),-.135,.68,-.43,.12),'#fff'],[at3(rbox(.17,.07,.34,.03),0,.79,-.76,.22),'#fff'],[tube([[0,.58,.94],[0,.665,.76],[0,.66,.56],[0,.56,.42]],.06,12,8),'#fff'],[ball(.13,0,1.03,.55,1.05,1.05,.62,14),'#fff']);
  d.push([tube([[0,.95,-.02],[0,.93,-.3],[0,.97,-.62],[0,.99,-.88]],.105,14,8),S],[ball(.115,0,.95,-.36,1.15,.5,3,12),S],
    [tube([[0,.98,.5],[0,.72,.36],[0,.4,.26],[0,.33,-.1],[0,.5,-.34],[0,.86,-.44]],.026),'#1d2023'],[cylAB([0,.95,.48],[0,.82,-.4],.026),'#1d2023'],
    [at3(rbox(.2,.24,.28,.03),0,.43,.02),'#7d848a'],[at3(new T.CylinderGeometry(.085,.09,.24,14),0,.62,.13,.35),'#5c6268'],...[0,1,2,3].map(i=>[at3(new T.CylinderGeometry(.115,.115,.012,14),0,.55+i*.05,.105+i*.018,.35),'#90979d']),[at3(new T.CylinderGeometry(.1,.1,.25,16),0,.41,-.06,0,0,Math.PI/2),'#8d9499'],
    [tube([[.06,.6,.24],[.13,.42,.3],[.15,.24,.12],[.16,.25,-.25],[.17,.34,-.6]],.028),M],[cylAB([.17,.335,-.5],[.175,.42,-.98],.048,.056,12),'#c3c8cc'],[rbox(.03,.05,.26,.01),'#33373b',M4(.225,.39,-.72,.18)]);
  for(const s of[-1,1])d.push([cylAB([s*.095,.3,.72],[s*.095,.62,.61],.032),M],[cylAB([s*.095,.6,.62],[s*.09,1.02,.47],.022),'#d3d7da'],[cylAB([s*.09,.3,-.62],[s*.08,.34,-.05],.024),'#2a2d30'],[cylAB([s*.12,.34,-.55],[s*.12,.84,-.42],.02),S],...[0,1,2,3,4].map(i=>[at3(new T.TorusGeometry(.036,.008,5,12),s*.12,.45+i*.07,-.52+i*.018,Math.PI/2+.25),'#d8322f']),
    [tube([[0,1.06,.46],[s*.14,1.12,.44],[s*.3,1.13,.36],[s*.4,1.1,.28]],.013,12,6),'#c9cdd1'],[cylAB([s*.29,1.13,.365],[s*.41,1.1,.275],.022),S],[cylAB([s*.25,1.13,.38],[s*.3,1.36,.34],.007),S],[ball(.062,s*.32,1.385,.33,1.25,.8,.35,10),S],[ball(.055,s*.32,1.385,.318,1.2,.75,.2,10),'#a9c0cf'],[cylAB([s*.08,.33,.02],[s*.24,.32,.02],.016),S],[cylAB([s*.08,.4,-.42],[s*.2,.42,-.46],.014),S],[cylAB([s*.12,.94,-.72],[s*.12,.98,-.98],.012),M]);
  d.push([cylAB([-.12,.98,-.98],[.12,.98,-.98],.012),M],[ball(.105,0,1.03,.585,1,1,.5,14),'#2b2f33'],[at3(rbox(.19,.11,.012,.01),0,.62,-1.0,.25),'#efcf4a'],[at3(rbox(.12,.08,.07,.02),0,1.14,.46,-.5),S]);
  l.push([ball(.088,0,1.03,.625,1,1,.35,14),'#fff4da'],[at3(rbox(.14,.055,.04,.015),0,.82,-.95),'#ff2418']);for(const s of[-1,1])l.push([ball(.03,s*.15,.99,.55),'#ffb52e'],[ball(.028,s*.13,.8,-.92),'#ffb52e']);
  return{paint:bake(p),dark:bake(d),light:bake(l),wheels:[[0,.31,.73,true],[0,.31,-.62,false]],wheel:bikeWheel(.31,.055,10,'#cfd3d7')};
}
function sportWheel(){const R=.31,S='#141517',G='#c79a4b',o=[],pr=[];for(let i=0;i<=14;i++){const a=(i/14-.5)*2.5;pr.push([R-.062+Math.cos(a)*.062,Math.sin(a)*.066])}const q=pr.map(([r,x])=>new T.Vector2(r,x));o.push([new T.LatheGeometry(q,40).rotateZ(Math.PI/2),S]);for(const s of[-1,1])o.push([new T.TorusGeometry(.236,.009,6,36).rotateY(Math.PI/2).translate(s*.046,0,0),G]);o.push([new T.CylinderGeometry(.238,.238,.09,36,1,true).rotateZ(Math.PI/2),'#2a2c2f'],[new T.CylinderGeometry(.034,.034,.1,16).rotateZ(Math.PI/2),G]);
  for(let i=0;i<5;i++){const a=i/5*6.28319;for(const d of[-.19,.19])o.push([cylAB([0,Math.cos(a)*.03,Math.sin(a)*.03],[0,Math.cos(a+d)*.232,Math.sin(a+d)*.232],.011,.009,7),G])}return bake(o.map(([g,c])=>[g.index?g.toNonIndexed():g,c]))}
function bikeModel(){         // a sturdy town bicycle with a rear carrier
  const S='#17191b',C='#c3c8cc',bb=[0,.29,-.03],st=[0,.82,-.2],hd=[0,.86,.38],hl=[0,.7,.42],ra=[0,.34,-.52],fa=[0,.34,.58],p=[],d=[],l=[];
  p.push([cylAB(hd,[0,.8,-.19],.017),'#fff'],[cylAB(hl,bb,.02),'#fff'],[cylAB(bb,st,.018),'#fff'],[cylAB([0,.89,.37],[0,.67,.43],.022),'#fff']);for(const s of[-1,1])p.push([cylAB(bb,[s*.055,.34,-.52],.011),'#fff'],[cylAB([0,.78,-.185],[s*.055,.34,-.52],.009),'#fff'],[tube([[s*.02,.67,.43],[s*.05,.6,.45],[s*.05,.42,.53],[s*.05,.34,.58]],.012,12,6),'#fff']);
  for(const[z,a,b]of[[.58,.35,2.1],[-.52,1.05,2.9]]){const q=[];for(let i=0;i<=8;i++){const t=lerp(a,b,i/8);q.push([0,.34+Math.sin(t)*.375,z+Math.cos(t)*.375])}p.push([tube(q,.019,16,6),'#fff'])}
  d.push([cylAB(st,[0,.95,-.24],.012),C],[ball(.09,0,.985,-.27,.95,.35,1.45,12),S],[ball(.05,0,.98,-.13,.6,.45,1.7,10),S],[cylAB([0,.88,.37],[0,1.02,.33],.012),C]);
  for(const s of[-1,1])d.push([tube([[0,1.02,.33],[s*.12,1.04,.34],[s*.25,1.05,.27],[s*.29,1.05,.14]],.011,12,6),C],[cylAB([s*.283,1.05,.2],[s*.291,1.05,.09],.018),S],[cylAB([s*.055,.74,-.72],[s*.055,.36,-.53],.006),C],[cylAB([s*.055,.75,-.3],[s*.055,.75,-.78],.008),C],[cylAB([s*.24,1.055,.29],[s*.3,1.02,.2],.005),C]);
  for(let i=0;i<4;i++)d.push([cylAB([-.055,.75,-.38-i*.12],[.055,.75,-.38-i*.12],.006),C]);
  d.push([at3(new T.TorusGeometry(.085,.008,5,26),.05,.29,-.03,0,Math.PI/2),C],[at3(new T.TorusGeometry(.035,.008,5,14),.05,.34,-.52,0,Math.PI/2),C],[cylAB([.05,.375,-.03],[.05,.375,-.52],.004),'#555'],[cylAB([.05,.205,-.03],[.05,.305,-.52],.004),'#555'],[ball(.026,.1,1.07,.31),C]);
  l.push([ball(.04,0,.93,.45,1,1,.8),'#fff4da'],[ball(.026,0,.7,-.8),'#ff2418']);
  const crank=bake([[cylAB([.07,0,0],[.075,0,.165],.011),C],[cylAB([-.07,0,0],[-.075,0,-.165],.011),C],[rbox(.09,.022,.075,.008),S,M4(.125,0,.165)],[rbox(.09,.022,.075,.008),S,M4(-.125,0,-.165)],[cylAB([-.07,0,0],[.07,0,0],.02),C]]);
  return{paint:bake(p),dark:bake(d),light:bake(l),wheels:[[0,.34,.58,true],[0,.34,-.52,false]],wheel:bikeWheel(.34,.02,24,'#c3c8cc'),crank,bb};
}

// ---------- people, drawn as instanced parts
function peopleParts(){
  const n=MOBILE?9:14,W=(g,c='#fff')=>[g,c],flat=(g,z)=>{g.scale(1,1,z);return g},limb=(p)=>lathe(p.map(q=>[q[0],-q[1]]).reverse(),n-2),
    head=[W(ball(.125,0,.015,0,.86,1.08,.98,n+2)),W(ball(.09,0,-.062,.03,.86,.78,.88,n)),W(at3(new T.ConeGeometry(.021,.05,6),0,-.012,.122,-.35)),W(ball(.016,0,-.03,.123,1.5,.8,.9,6)),W(ball(.03,.107,-.005,-.005,.4,1,.7,6)),W(ball(.03,-.107,-.005,-.005,.4,1,.7,6)),W(cylAB([0,-.24,-.02],[0,-.07,-.005],.058,.052,n))],
    face=[];for(const s of[-1,1])face.push([ball(.0195,s*.044,.018,.102,1.15,.78,.6,8),'#f4efe8'],[ball(.0115,s*.044,.018,.113,1,1,.5,8),'#20120c'],[at3(rbox(.044,.009,.012,.004),s*.046,.05,.111,0,s*.3,-s*.1),'#1a110d']);face.push([ball(.03,0,-.063,.106,.98,.3,.45,8),'#8f4a3e'],[at3(rbox(.042,.0035,.006,.0015),0,-.063,.1195),'#5a2a24']);
  const cap=(r,a=.56)=>{const g=new T.SphereGeometry(r,n+2,8,0,Math.PI*2,0,Math.PI*a);g.scale(.93,1.08,1.05);g.rotateX(-.42);g.translate(0,.022,-.008);return g},
    braid=[W(cap(.133,.58))];for(let i=0;i<9;i++){const a=(i/8-.5)*2.9;braid.push(W(tube([[Math.sin(a)*.118,.03,-Math.cos(a)*.118],[Math.sin(a)*.135,-.09,-Math.cos(a)*.135],[Math.sin(a)*.125,-.25,-Math.cos(a)*.13-.01]],.0165,5,5)))}
  const tor=flat(lathe([[.0,-.02],[.15,-.02],[.158,.1],[.168,.24],[.19,.38],[.196,.46],[.172,.53],[.1,.575],[.062,.6],[.0,.6]],n+4),.64),
    vest=flat(lathe([[.172,.02],[.176,.1],[.186,.24],[.208,.38],[.208,.46],[.176,.54],[.09,.585]],n+4),.68),
    skirt=[];{const k=12,rows=[[.165,.08],[.2,-.06],[.215,-.25],[.235,-.45],[.25,-.6]];for(let r=0;r<4;r++)for(let i=0;i<k;i++){const g=new T.BufferGeometry(),P=(a,q)=>[Math.sin(a/k*6.2832)*q[0],q[1],Math.cos(a/k*6.2832)*q[0]*.78],a=P(i,rows[r]),b=P(i+1,rows[r]),c=P(i,rows[r+1]),d=P(i+1,rows[r+1]);g.setAttribute('position',new T.Float32BufferAttribute([...a,...c,...b,...c,...d,...b],3));g.computeVertexNormals();skirt.push([g,['#ffffff','#5a6ea0','#ffd9a0','#a04a3a'][(i*2+r*3)%4]])}}
  return{torso:[W(tor),W(ball(.075,.186,.485,0,1,1,.95,n)),W(ball(.075,-.186,.485,0,1,1,.95,n))],vest:[[vest,'#fff'],[at3(rbox(.24,.035,.004,.002),0,.3,-.128),'#f4f6e2'],[at3(rbox(.24,.035,.004,.002),0,.3,.128),'#f4f6e2']],hips:[W(ball(.16,0,0,0,1.02,.78,.74,n))],head,face,short:[W(cap(.131,.53))],afro:[W(ball(.17,0,.075,-.03,1,.92,.98,n+2))],braids:braid,wrap:[W(cap(.146,.56)),W(ball(.06,.02,.15,-.09,1.3,.8,1))],
    helmet:[W((()=>{const g=new T.SphereGeometry(.178,n+6,14,0,Math.PI*2,0,Math.PI*.74);g.scale(.90,1,1.06);g.rotateX(-.42);g.translate(0,.012,-.006);return g})()),W((()=>{const g=new T.TorusGeometry(.128,.05,10,n+4,Math.PI*1.12);g.rotateZ(-Math.PI*.06);g.rotateX(Math.PI/2);g.scale(1,1.25,1.06);g.translate(0,-.098,.018);return g})())],visor:[W((()=>{const g=new T.SphereGeometry(.181,n+6,8,Math.PI*.14,Math.PI*.72,Math.PI*.40,Math.PI*.21);g.scale(.90,1,1.07);g.translate(0,.012,0);return g})())],
    thigh:[W(limb([[.0,-.03],[.085,-.02],[.088,.08],[.075,.25],[.062,.4],[.058,.45],[0,.47]]))],shin:[W(limb([[.0,-.03],[.058,-.02],[.063,.09],[.052,.24],[.038,.39],[.04,.43],[0,.44]]))],foot:[[ball(.055,0,-.425,.045,.9,.72,1.95,10),'#fff'],[at3(rbox(.098,.026,.235,.012),0,-.462,.045),'#e9e4da']],
    arm:[W(limb([[.0,-.04],[.058,-.02],[.058,.06],[.05,.2],[.047,.27],[0,.28]]))],fore:[W(limb([[.0,-.02],[.039,0],[.041,.06],[.031,.2],[.026,.25],[0,.26]])),W(ball(.036,0,-.285,.006,.72,1.35,1,8)),W(ball(.014,0,-.27,.04,.8,2,1,6))],skirt,bag:[[at3(rbox(.29,.37,.13,.05),0,0,-.19),'#fff'],[at3(rbox(.2,.14,.05,.03),0,-.07,-.265),'#d9d9d9'],[tube([[.1,.17,-.13],[.12,.26,0],[.11,.1,.125],[.13,-.12,.05]],.016,10,5),'#5a5a5a'],[tube([[-.1,.17,-.13],[-.12,.26,0],[-.11,.1,.125],[-.13,-.12,.05]],.016,10,5),'#5a5a5a']]};
}

