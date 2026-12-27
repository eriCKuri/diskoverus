'use strict';
// Kigali Genocide Memorial, Gisozi. Laid out after Kuri's photographs: car park above, steps, brick court, the house with
// four wings, and the burial gardens on the valley side. Quiet on purpose. Heights and small distances are estimates.
// u runs towards the main road, v runs east along the car park.
const MEM={x:-2594.7,z:-2683.3,a:2.183,y:61,up:65.3},MQ=(u,v)=>[MEM.x+Math.cos(MEM.a)*u+Math.sin(MEM.a)*v,MEM.z-Math.sin(MEM.a)*u+Math.cos(MEM.a)*v],MP=p=>p.map(k=>MQ(...k)),
  MEMP={court:[[-19,-24],[19,-24],[19,20],[5,28],[5,41],[7,43],[7,68],[-10,68],[-19,40]],park:[[13,29],[10.5,43],[10.5,112],[14,112],[17,98],[20,78],[20,50],[18.5,29]],r1a:[[-20.5,-14],[-20.5,33],[-31,33],[-31,-14]],r1b:[[-20.5,38],[-20.5,76],[-31,76],[-31,38]],r2a:[[-34,-14],[-34,33],[-46,33],[-46,-14]],r2b:[[-34,38],[-34,76],[-46,76],[-46,38]]};
function memPlot(){const all=MP([[24,-26],[24,20],[22,60],[18,118],[-14,118],[-50,80],[-66,60],[-66,-26]]),n=C.b.length;C.b=C.b.filter(b=>!inPoly(all,b[0],b[1]));C.real-=n-C.b.length;if(C.walls)C.walls=C.walls.filter(w=>!(Math.hypot(w[0]+2503,w[1]+2700)<72||inPoly(all,w[0],w[1])))}
function memLevel(){             // cut the terraces into the hillside, and leave the roads as they are
  const ox=C.W+160,oz=C.H+160,sd=(p,x,z)=>{let m=1e9;for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],dx=B[0]-A[0],dz=B[1]-A[1],t=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz||1),0,1);m=Math.min(m,Math.hypot(x-A[0]-dx*t,z-A[1]-dz*t))}return m},
    rd=EDGES.filter(e=>e.p.some(q=>Math.hypot(q[0]-MEM.x,q[1]-MEM.z)<190));
  const road=(x,z)=>{let m=1e9;for(const e of rd)for(let i=1;i<e.p.length;i++)m=Math.min(m,sd([e.p[i-1],e.p[i]],x,z)-(e.k==2?11:6.5));return m};
  const flat=(k,y,R)=>{const p=MP(MEMP[k]);for(let j=Math.floor((MEM.z-150+oz)/FD);j<(MEM.z+110+oz)/FD;j++)for(let i=Math.floor((MEM.x-90+ox)/FD);i<(MEM.x+170+ox)/FD;i++){const x=i*FD-ox,z=j*FD-oz,d=inPoly(p,x,z)?0:sd(p,x,z);if(d>=R)continue;FH[j*FX+i]=lerp(FH[j*FX+i],y,(1-sst(1,R,d))*sst(0,5,road(x,z)))}};
  flat('r2b',53.6,14);flat('r2a',56,13);flat('r1b',57,9);flat('r1a',59,9);flat('court',MEM.y,8);flat('park',MEM.up,6);
  // once more, exactly level inside each terrace; the ground under the steps climbs with them
  for(let j=Math.floor((MEM.z-150+oz)/FD);j<(MEM.z+110+oz)/FD;j++)for(let i=Math.floor((MEM.x-90+ox)/FD);i<(MEM.x+170+ox)/FD;i++){const x=i*FD-ox,z=j*FD-oz,dx=x-MEM.x,dz=z-MEM.z,u=dx*Math.cos(MEM.a)-dz*Math.sin(MEM.a),v=dx*Math.sin(MEM.a)+dz*Math.cos(MEM.a),c=j*FX+i;
    for(const[k,y]of[['r2b',53.6],['r2a',56],['r1b',57],['r1a',59],['court',MEM.y],['park',MEM.up]])if(inPoly(MP(MEMP[k]),x,z)&&road(x,z)>5)FH[c]=y;
    if(u>1&&u<15&&v>27&&v<43)FH[c]=lerp(MEM.y,MEM.up,clamp((u-5.4)/7.4,0,1))-.1}}
function buildMemorial(scene,h){
  const{mesh,add,wall,cap,flatC,solid,sign,lat,tree,uv,lawn,letters3,letters,fence,line}=h,f=MEM.a,two=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),Y=MEM.y+.12,U=MEM.up,rect=(u0,u1,v0,v1)=>MP([[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
  (WORLD.clear=WORLD.clear||[]).push(MP([[-19,-24],[19,-24],[19,29],[20,50],[20,78],[15,112],[8,112],[8,68],[-19,68]]),MP([[-20,-16],[-20,78],[-47,78],[-47,-16]]));
  const brick=mapMat(TEX.paver,-2);brick.color=col('#d98a63');const st=stoneMat();st.side=T.DoubleSide;const W='#f1eee7',cream='#e6d6bf',slate='#5b5a5b',white=flatC(W),grey=flatC('#8f8f8c'),conc=flatC('#c4beb0');speckle(conc,.7,.5);
  const at=(P,u,v,y,ry=0)=>add(P,...MQ(u,v),y,f+ry);
  // paving: the court, the car park, the drive up to the main road
  const pave=(p,l=.12,k=4)=>uv(drape(MP(p),l,brick,k),2.4);pave([[-18,20.5],[-18,38],[-9,45],[-9,67],[6.6,67],[6.6,42],[4.6,40.5],[4.6,28.5],[17,20.5]]);pave([[13,29],[10.7,43],[10.7,111],[14,111],[17,98],[19.6,78],[19.6,50],[18,29]]);pave([[10.7,111],[10.7,117],[19,117],[17.5,106],[14.5,106]],.14,2);
  // glass that shows the sky by day and a warm room at night
  const gl=(n,r)=>facade(256,192,1,1,(g,w,hh)=>{const k=g.createLinearGradient(0,0,0,hh);k.addColorStop(0,'#6d8493');k.addColorStop(.5,'#2c3c46');k.addColorStop(1,'#1c262c');g.fillStyle=k;g.fillRect(0,0,w,hh);g.fillStyle='rgba(222,214,196,.35)';g.fillRect(8,6,20,hh);g.fillRect(w-30,6,20,hh);g.fillStyle='#17191a';for(let i=0;i<=n;i++)g.fillRect(i*w/n-4,0,8,hh);for(let j=0;j<=r;j++)g.fillRect(0,j*hh/r-4,w,8)},(g,w,hh)=>{g.fillStyle='#ffcf8a';g.fillRect(8,8,w-16,hh-16)},{glow:.7,sky:1.5}),G4=gl(4,2),G2=gl(2,3);
  const pane=(w,hh,m,u,v,y,ry)=>{const o=mesh(new T.PlaneGeometry(w,hh),m,...(k=>[k[0],y,k[1]])(MQ(u,v)),f+ry);o.castShadow=false};
  // ---- the house: four wings with angled ends under tiled hip roofs
  const tile=tex(cvs(128,128,(g,w,hh)=>{g.fillStyle='#454447';g.fillRect(0,0,w,hh);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const c=58+((i*37+j*61)%20);g.fillStyle=`rgb(${c+4},${c+1},${c})`;g.fillRect(i*16+(j%2)*8,j*16,15,13)}g.fillStyle='rgba(20,20,24,.5)';for(let j=0;j<8;j++)g.fillRect(0,j*16+13,w,3)}));tile.wrapS=tile.wrapT=T.RepeatWrapping;const roofM=new T.MeshLambertMaterial({map:tile,side:T.DoubleSide});
  const roof=(tris)=>{const P=[],V=[];for(const t of tris){const w=t.map(k=>{const q=MQ(k[0],k[1]);return new T.Vector3(q[0],k[2],q[1])}),n=w[1].clone().sub(w[0]).cross(w[2].clone().sub(w[0])).normalize();if(n.y<0){w.reverse();n.negate()}const s=new T.Vector3(0,1,0).cross(n).normalize(),d=n.clone().cross(s);for(const k of w){P.push(k.x,k.y,k.z);V.push(k.dot(s)/2.6,k.dot(d)/2.6)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.computeVertexNormals();return mesh(g,roofM,0,0,0)};
  const E=Y+6.4,R=Y+10.6,wings=[-1,1].flatMap(i=>[-1,1].map(j=>[i,j]));
  for(const[i,j]of wings){const a=j>0?(i>0?1:-1)*1.02:(i>0?1:-1)*2.2,L=(x,w)=>[Math.cos(a)*x+Math.sin(a)*w,-Math.sin(a)*x+Math.cos(a)*w],o=[[5.8,2],[5.8,12.6],[2.7,17.6],[-2.7,17.6],[-5.8,12.6],[-5.8,2]];
    const p=MP(o.map(k=>L(...k)));wall(p,Y-7,Y+1,st);wall(p,Y+1,E,white);solid(p,R-2);
    const e=[[6.9,0],[6.9,13],[3.2,18.8],[-3.2,18.8],[-6.9,13],[-6.9,0]].map(k=>[...L(...k),E]),r0=[0,0,R],r1=[...L(0,12.6),R];roof([[e[0],e[1],r1],[e[0],r1,r0],[e[1],e[2],r1],[e[2],e[3],r1],[e[3],e[4],r1],[e[4],e[5],r0],[e[4],r0,r1]]);
    wall(MP(e.map(k=>[k[0],k[1]])),E-.28,E+.04,flatC('#eceae4'));cap(MP(e.map(k=>[k[0],k[1]])),E-.28,flatC('#d9d5cb'));
    // tall windows in pairs, upstairs and down
    const win=(x,w,b,k)=>{const q=L(x+Math.sin(b)*.06,w+Math.cos(b)*.06);for(const y of[2.5,4.95])pane(1.15,y>3?1.9:1.5,G2,q[0],q[1],Y+y,a+b)};for(const w of[6.4,8,10.6])for(const s of[-1,1])if(!(j>0&&w<8&&s*i<0))win(s*5.8,w,s*Math.PI/2);for(const x of[-1,1])win(x,17.6,0);for(const s of[-1,1])win(s*4.25,15.1,s*1.016)}
  // the front: two white walls that meet in a point, with the big windows and the door
  {const pr=[[-7.2,12.6,7.3],[0,17.4,10.2],[7.2,12.6,7.3]],bk=3,P=[],N=[],tri=(a,b,c)=>{for(const k of[a,b,c]){const q=MQ(k[0],k[1]);P.push(q[0],Y+k[2],q[1])}};
    for(const[a,b]of[[pr[0],pr[1]],[pr[1],pr[2]]]){tri([a[0],a[1],-6],[b[0],b[1],-6],b);tri([a[0],a[1],-6],b,a)}for(const a of[pr[0],pr[2]]){tri([a[0],a[1],-6],[a[0],bk,-6],[a[0],bk,a[2]]);tri([a[0],a[1],-6],[a[0],bk,a[2]],a)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();mesh(g,white,0,0,0);
    const o=[[-8,12.7,7.15+Y],[0,18.2,10.3+Y],[8,12.7,7.15+Y]],b=[[-8,bk,7.15+Y],[0,bk,10.3+Y],[8,bk,7.15+Y]];roof([[o[0],o[1],b[1]],[o[0],b[1],b[0]],[o[1],o[2],b[2]],[o[1],b[2],b[1]]]);
    const s=Math.atan2(4.8,7.2),len=Math.hypot(7.2,4.8);for(const d of[-1,1]){const fr=[],m=[d*3.6,15],n=[Math.sin(d*s),Math.cos(d*s)],off=k=>[m[0]+n[0]*k,m[1]+n[1]*k],up=off(.07),lo=off(.07);pane(5,2.5,G4,up[0],up[1],Y+5.55,d*s);pane(5,2.9,G4,lo[0],lo[1],Y+1.55,d*s);
      const c=off(.04);at([[box(5.3,.16,.22),'#f7f5ef',M4(0,6.88,0)],[box(5.3,.16,.22),'#f7f5ef',M4(0,4.24,0)],[box(5.3,.16,.22),'#f7f5ef',M4(0,3.06,0)]],c[0],c[1],Y,d*s);
      // white edge that follows the roof
      const t=Math.atan2(2.9,len);at([[box(Math.hypot(2.9,len)+1.1,.42,.35),'#faf8f3',M4(0,8.78,.45,0,0,-d*t)]],m[0],m[1],Y,d*s)}
    solid(MP([[-7.2,3],[-7.2,12.6],[0,17.4],[7.2,12.6],[7.2,3]]),R-2);
    for(let i=0;i<3;i++){const k=1.2+(2-i)*.45;const pt=MP([[-7.4-k*.5,12.6],[-7-k*.4,13+k],[0,17.6+k*1.2],[7+k*.4,13+k],[7.4+k*.5,12.6]]);wall(pt,Y-.4,Y+.13*(i+1),grey);cap(pt,Y+.13*(i+1),grey)}}
  // the round terrace on the garden side, with its low hedge
  {const c=[-Math.sin(1.02)*12.6,Math.cos(1.02)*12.6],ar=(r)=>[...Array(33)].map((_,i)=>{const t=i/32*3.9-1.95-1.02;return MQ(c[0]+Math.sin(t)*r,c[1]+Math.cos(t)*r)});const p=ar(9.4);wall(p,Y-7,Y+1,flatC('#d9cdb6'),1);cap(ar(9.4),Y+1,flatC('#d9b48c'));for(let i=0;i<32;i++){const t=(i+.5)/32*3.9-1.95-1.02;at([[box(1.2,.75,.42),'#4d7a35',M4(0,1.35,0)]],c[0]+Math.sin(t)*9.2,c[1]+Math.cos(t)*9.2,Y,t)}solid(ar(9.6),Y+1.7)}
  // steps down from the car park, low grey walls that step with them, and the big pots
  {const n=14,u0=4.8,u1=12.6,r=(U-MEM.y)/n;for(let i=0;i<n;i++){const a=lerp(u0,u1,i/n);at([[box((u1-u0)/n+.02,r*(i+1)+.6,9),'#bdb9b0',M4((u1-u0)/n/2,(r*(i+1)-.6)/2,0)],[box(.05,.06,9),'#8e8b84',M4(.02,r*(i+1)+.01,0)]],a,35,Y)}
    for(const s of[-1,1])for(let i=0;i<4;i++){const a=lerp(u0-1,u1,i/4),y=(U-MEM.y)*(i+.6)/4+.8;at([[box((u1-u0+1)/4,y+1.2,1.7),'#97978f',M4((u1-u0+1)/8,y/2-.6,0)]],a,35+s*5.4,Y)}
    for(const s of[-1,1]){const p=[2.4,35+s*6.2];at([[lat([[.35,0],[.95,.55],[1,.9],[.78,1.15],[.86,1.25],[.7,1.25],[.6,1.05]],20),'#7a4632'],[new T.CylinderGeometry(.62,.62,.1,16),'#3f3326',M4(0,1.08,0)],...[...Array(9)].map((_,i)=>[cylAB([0,1.1,0],[Math.cos(i*.7)*(.7+i%3*.25),2.1+i%2*.4,Math.sin(i*.7)*(.7+i%3*.25)],.07,.02,5),i%2?'#4f8238':'#66983f'])],p[0],p[1],Y)}
    for(const s of[-1,1])at([[box(1.6,.08,.5),'#3a3d3f',M4(0,.5,0)],[box(1.6,.5,.06),'#3a3d3f',M4(0,.75,-.25)],[box(.06,.5,.5),'#2a2c2e',M4(-.7,.25,0)],[box(.06,.5,.5),'#2a2c2e',M4(.7,.25,0)]],10*s+2,24-s,Y,Math.PI)}
  // stone walls that hold the car park and the bank behind the house
  const bar=(l,y0,y1,th,m)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),o=new T.BoxGeometry(th,y1-y0,L+th*.5);const c=MQ((a[0]+b[0])/2,(a[1]+b[1])/2);const w=mesh(o,m,c[0],(y0+y1)/2,c[1],f+Math.atan2(b[0]-a[0],b[1]-a[1]));const uvs=o.attributes.uv,nn=o.attributes.normal;for(let k=0;k<uvs.count;k++){const hz=Math.abs(nn.getY(k))>.5;uvs.setXY(k,uvs.getX(k)*(hz?th:Math.abs(nn.getX(k))>.5?L:th),uvs.getY(k)*(hz?L:y1-y0))}solid(rectL(a,b,th),y1)}},rectL=(a,b,t)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,x=-dz/l*t/2,z=dx/l*t/2;return MP([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]])};
  bar([[8.6,41.5],[8.6,97]],MEM.y-2,U+.5,.5,st);bar([[8.6,41.5],[8.6,97]],U+.5,U+.62,.62,grey);bar([[9.6,28.8],[18.4,20.6]],MEM.y-2,U-.6,.5,st);bar([[19.4,20],[19.4,-10]],MEM.y-2,MEM.y+2.6,.5,st);
  const rail=(l,y)=>{const p=[];for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/1.6);for(let k=0;k<=n;k++){const q=MQ(lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n));p.push([box(.08,1,.08),'#f6f5f1',M4(q[0],y+.5,q[1])])}const c=MQ((a[0]+b[0])/2,(a[1]+b[1])/2);for(const v of[.5,.98])p.push([box(.06,.06,L),'#f6f5f1',M4(c[0],y+v,c[1],0,f+Math.atan2(b[0]-a[0],b[1]-a[1]))])}mesh(bake(p),flatM('#ffffff',{vertexColors:true}),0,0,0)};
  rail([[8.6,41.5],[8.6,97]],U+.6);
  // ---- Kwibuka: the flame and the letters, on the valley side of the court
  {const v=30,u=-13.5,y=Y+.35;const base=MP([[-12.2,20.5],[-12.2,40],[-15.4,41],[-15.4,20]]);wall(base,Y-3,y,grey);cap(base,y,grey);solid(base,y+3);const q=MQ(u,v+1.2);letters3('Kwibuka 32',15.4,3.1,.5,'#d9dcde',q[0],y+1.55,q[1],f+Math.PI/2,'#a9adb0');
    const s=new T.Shape();s.moveTo(-.2,0);s.bezierCurveTo(-1.5,.2,-1.7,1.7,-.9,2.6);s.bezierCurveTo(-.5,3.1,-.2,3.6,-.15,4.3);s.bezierCurveTo(1.1,3.2,1.5,1.6,.75,.6);s.bezierCurveTo(.55,1.4,.3,1.7,.05,2);s.bezierCurveTo(.1,1.2,.1,.5,-.2,0);const g=new T.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false,curveSegments:14});at([[g,'#d3d7d9',M4(0,.35,0)]],u,40.6-1.4,Y,Math.PI/2)}
  // ---- the low hall beside the court
  {const o=[[-8,46],[-8,64],[1,67],[6,60],[6,46]],e=[[-10,43.5],[-10,65.5],[1.5,69.5],[7.8,61],[7.8,44.5]],p=MP(o);wall(p,Y-6,Y+3.4,flatC(cream));solid(p,Y+5);roof([[0,1,2],[0,2,3],[0,3,4]].map(t=>t.map(i=>[...e[i],Y+3.5+(e[i][0]+10)*.085])));wall(MP(e),Y+3.1,Y+3.5,flatC('#4b4b4e'));cap(MP(e),Y+3.2,flatC('#cfc9bc'));for(let i=0;i<3;i++)pane(3.2,2.3,G4,-3.5+i*3.6,45.94,Y+1.4,Math.PI)}
  // ---- the way in: arch, gatehouse and the small house under creepers
  {const v=101,u=13.2,y=U+.12,Wd=9,Hh=5.2,pic=tex(cvs(1024,592,(g,w,hh)=>{g.clearRect(0,0,w,hh);const cx=w/2,cy=hh+250,r=700;g.lineWidth=104;g.strokeStyle='#f7f5ef';g.beginPath();g.arc(cx,cy,r,-Math.PI/2-.78,-Math.PI/2+.78);g.stroke();g.fillStyle='#23262a';g.font='600 64px Georgia,serif';g.textAlign='center';g.textBaseline='middle';const t='KIGALI GENOCIDE MEMORIAL';for(let i=0;i<t.length;i++){const a=(i-(t.length-1)/2)*.0565;g.save();g.translate(cx+Math.sin(a)*r,cy-Math.cos(a)*r);g.rotate(a);g.fillText(t[i],0,3);g.restore()}}));
    for(const s of[0,1]){const o=mesh(new T.PlaneGeometry(Wd,Hh),new T.MeshLambertMaterial({map:pic,alphaTest:.5,side:T.FrontSide}),...(k=>[k[0],y+4.2,k[1]])(MQ(u-1.6,v+(s?.16:-.16))),f+(s?0:Math.PI));o.castShadow=!!s}
    const c=u-1.6;at([[box(.5,3.6,.5),W,M4(-4.4,1.8,0)],[box(.5,3.6,.5),W,M4(4.4,1.8,0)]],c,v,y);for(const s of[-4.4,4.4])prop(...MQ(c+s,v),.35,0);
    // white gate, standing open
    for(const s of[-1,1]){const g=[];for(let i=0;i<9;i++)g.push([box(.07,1.9,.07),'#f7f6f2',M4(0,1.05,-.2-i*.4)]);g.push([box(.08,.08,3.5),'#f7f6f2',M4(0,.2,-1.8)],[box(.08,.08,3.5),'#f7f6f2',M4(0,1.95,-1.8)]);at(g,c+s*4,v,y)}
    const gh=rect(-1.5,6.4,97.5,109),gy=Y-4;wall(gh,gy,U+5.2,flatC(cream));solid(gh,U+7);const e=[[-2.7,96.2],[7.4,96.2],[7.4,110.3],[-2.7,110.3]].map(k=>[...k,U+5.1]),r0=[2.35,100.5,U+7.6],r1=[2.35,106,U+7.6];roof([[e[0],e[1],r0],[e[1],e[2],r1],[e[1],r1,r0],[e[2],e[3],r1],[e[3],e[0],r0],[e[3],r0,r1]]);cap(MP(e.map(k=>[k[0],k[1]])),U+5.05,flatC('#eceae4'));for(const w of[100,103.2,106.4])pane(1.5,1.4,G2,6.46,w,U+2.2,Math.PI/2);for(const w of[1,4])pane(1.5,1.4,G2,w,109.06,U+2.2,0);
    }
  // cars along the bank, noses in, as on the photographs
  {const P=(WORLD.parked=WORLD.parked||[]);for(let i=0;i<13;i++){const v=52+i*3.05;if(i==4||i==9)continue;const e=v<78?17:lerp(17,14.6,(v-78)/14);P.push([...MQ(e,v),f+Math.PI/2+(rnd()-.5)*.05])}}
  rail([[20.2,50],[20.4,78],[17.6,97]],U+.1);
  // ---- burial gardens: plain slabs, brick paths, low hedges. Nobody can walk or drive on them
  const bed=(u0,u1,v0,v1,y)=>{const p=rect(u0,u1,v0,v1);for(let i=0;i<=6;i++)for(let j=0;j<=6;j++)y=Math.max(y,H(...MQ(lerp(u0,u1,i/6),lerp(v0,v1,j/6)))-.12);wall(p,y-4,y+.42,conc);cap(p,y+.42,conc);solid(p,y+1.6);const g=[];for(const[a,b,w,d]of[[0,(v1-v0)/2+.7,Math.abs(u1-u0)+1.8,.55],[0,-(v1-v0)/2-.7,Math.abs(u1-u0)+1.8,.55]])g.push([rbox(w,.55,d,.12),'#a9ae3c',M4(a,.25,b)]);at(g,(u0+u1)/2,(v0+v1)/2,y)};
  for(const[k,y,l]of[['r1a',59,[[-13,1],[4,17],[20,32]]],['r1b',57,[[40,55],[58,74]]],['r2a',56,[[-13,0],[3,16],[19,32]]],['r2b',53.6,[[40,53],[56,74]]]]){pave(MEMP[k],.1,4);const u=MEMP[k][0][0];for(const[a,b]of l)bed(u-2.2,u-9.2,a,b,y+.12)}
  bar([[-32.4,-14],[-32.4,34]],52,59.7,.5,st);bar([[-32.4,37],[-32.4,76]],50,57.7,.5,st);bar([[-19.6,-14],[-19.6,34]],54,61.5,.45,st);bar([[-19.6,37],[-19.6,76]],52,61.5,.45,st);bar([[-19.6,34.6],[-31,34.6]],52,59.3,.4,st);rail([[-32.4,-14],[-32.4,34]],59.7);rail([[-32.4,37],[-32.4,76]],57.7);rail([[-19.6,20],[-19.6,34]],61.5);rail([[-19.6,37],[-19.6,76]],61.5);
  // the open-air theatre, with stone rows
  {const m=C.lm.memAmph,c=m.reduce((a,q)=>[a[0]+q[0]/m.length,a[1]+q[1]/m.length],[0,0]),hi=Math.max(...m.map(q=>H(...q))),lo=Math.min(...m.map(q=>H(...q)));for(let i=0;i<6;i++){const k=1-i*.13,p=m.map(q=>[lerp(c[0],q[0],k),lerp(c[1],q[1],k)]),n=m.map(q=>[lerp(c[0],q[0],k-.13),lerp(c[1],q[1],k-.13)]),y=hi+.5-i*.45;wall(p,i?y-.1:lo-2,y,i?conc:st);cap(p,y,conc,i<5?n:0);wall(n,y-.45,y,conc)}solid(m,hi+.5)}
  // green everywhere: palms by the court, tall trees behind and below
  for(const[u,v,k,s]of[[4.2,21.6,3,1.05],[-9.5,22,3,1.1],[-17.3,24,3,1.35],[-17.3,30,3,1.5],[-17.3,36,3,1.3],[-16.6,41,3,1.2],[13.5,22.5,3,1],[15.5,17,5,1.1],[17,8,5,1.2],[17.5,-2,6,1.2],[16,-14,5,1.2],[-12,-22,5,1.3],[0,-24,6,1.3],[10,-23,5,1.2],[7.6,72,5,1.2],[2,76,5,1.2],[-4,80,6,1.2],[4,88,5,1.1],[-6,90,5,1.2],[-14,72,3,1.2],[-14,84,5,1.2]])tree(...MQ(u,v),k,s);
  for(let i=0;i<70;i++){const u=-50-rnd()*42,v=-30+rnd()*120;tree(...MQ(u,v),[5,6,5,2][i%4],1+rnd()*.5)}for(let i=0;i<34;i++){const u=-46+rnd()*66,v=-28-rnd()*34;tree(...MQ(u,v),[5,6,6][i%3],1+rnd()*.5)}
}
