'use strict';
// More of the city's real places, drawn from photographs on their mapped positions.
function buildPlaces(scene,h){
  const{mesh,add,plaza,flag,sign,solid,ring,lat,two,L,cen,scale,smooth,ground,flatC,wall,cap,block,frame,grid,lit,seat,put,disc,roof,white,dark,beige,grass}=h;
  const F2={
    band:facade(512,512,20,18,(g,W,Hh)=>{g.fillStyle='#2c3338';g.fillRect(0,0,W,Hh);for(let f=0;f<5;f++){const y=f*102;for(let i=0;i<10;i++){g.fillStyle=['#5b7480','#465c66','#6d8894'][(i+f)%3];g.fillRect(i*51+2,y+34,47,66)}g.fillStyle='#eceae5';g.fillRect(0,y,W,32);g.fillStyle='#4e7a35';for(let i=0;i<14;i++)if((i*7+f*3)%5<2)g.fillRect(i*37,y+22,30,20)}},lit(512,512,10,5,.06,.2,.7),{glow:.8}),
    shop:facade(512,128,22,6,(g,W,Hh)=>{g.fillStyle='#d9d6cf';g.fillRect(0,0,W,Hh);for(let i=0;i<8;i++){g.fillStyle='#3b4a50';g.fillRect(i*64+3,18,58,110);g.fillStyle='#7d98a2';g.fillRect(i*64+6,22,25,104)}},g=>{g.fillStyle='#ffd08a';for(let i=0;i<8;i++)g.fillRect(i*64+3,18,58,110)},{glow:.95}),
    rdb:facade(512,512,26,30,(g,W,Hh)=>{g.fillStyle='#6fa0c4';g.fillRect(0,0,W,Hh);for(let j=0;j<20;j++)for(let i=0;i<20;i++){const v=rnd();g.fillStyle=v<.12?'#b9d6e6':v<.5?'#47789f':'#5b8fb5';g.fillRect(i*25.6+1,j*25.6+1,23.5,23.5)}},lit(512,512,20,20,.05,.05,.25),{glow:.55}),
    rdbTop:facade(512,256,22,11,grid('#e3d5b8','#4d7ea2',512,256,5,3,.08,.18),lit(512,256,5,3,.08,.18,.5),{glow:.6}),
    brick:facade(256,256,6,6,g=>{g.fillStyle='#b4623c';g.fillRect(0,0,256,256);for(let j=0;j<32;j++)for(let i=0;i<9;i++){g.fillStyle=rnd()<.5?'#c06d44':'#a75834';g.fillRect(i*30+(j%2)*15,j*8,28,6)}}),
    mosq:facade(512,256,18,9,(g,W,Hh)=>{g.fillStyle='#efece2';g.fillRect(0,0,W,Hh);g.fillStyle='#1f5134';g.fillRect(0,0,W,20);g.fillRect(0,Hh-14,W,14);for(let i=0;i<8;i++){g.fillStyle='#1f5134';g.beginPath();g.arc(i*64+32,110,22,Math.PI,0);g.rect(i*64+10,110,44,100);g.fill();g.fillStyle='#46606a';g.beginPath();g.arc(i*64+32,112,16,Math.PI,0);g.rect(i*64+16,112,32,92);g.fill()}},(g)=>{g.fillStyle='#ffdb9a';for(let i=0;i<8;i++)g.fillRect(i*64+16,112,32,92)},{glow:.6}),
    orange:facade(256,256,10,9,grid('#c96a35','#33424a',256,256,4,3,.14,.2),lit(256,256,4,3,.14,.2,.6),{glow:.7})};
  const side=(p,rx,rz)=>{const c=cen(p),f=Math.atan2(rx-c[0],rz-c[1]);let b=null;p.forEach((a,i)=>{const q=p[(i+1)%p.length],m=[(a[0]+q[0])/2,(a[1]+q[1])/2],l=Math.hypot(q[0]-a[0],q[1]-a[1]),n=Math.atan2(m[0]-c[0],m[1]-c[1]);let nx=(q[1]-a[1])/l,nz=-(q[0]-a[0])/l;if(nx*(m[0]-c[0])+nz*(m[1]-c[1])<0){nx=-nx;nz=-nz}const s=nx*Math.sin(f)+nz*Math.cos(f);if(!b||s>b.s)b={s,m,l,a:Math.atan2(nx,nz)}});return b};

  // ---- Inzovu Mall, beside the Convention Centre
  {const p=L.inzovu,[y0,y]=seat(p),r=L.dome[0],b=side(p,r[0],r[1]),c=cen(p),P1=smooth(p,2);
    wall(P1,y0,y+5.6,F2.shop);wall(scale(P1,1.05),y+5.6,y+7.2,white);cap(scale(P1,1.05),y+7.25,roof);cap(scale(P1,1.05),y+5.6,white);wall(scale(P1,.95),y+7.2,y+11.6,F2.shop);wall(scale(P1,1.02),y+11.6,y+14.4,white);cap(scale(P1,1.02),y+14.4,roof);put(P1,y+14.4);
    const q=frame(c[0],c[1],b.a),T=(u0,u1,v0,v1)=>smooth([q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)],1),t1=T(-34,-8,-16,12),t2=T(-6,34,-16,8);block(t1,y+14.4,y+43,F2.band,white,1.2);block(t2,y+14.4,y+28.5,F2.band,white,1.2);
    const s=(t,w,hh,u,v,Y,co)=>{const X=q(u,v);sign(t,w,hh,X[0],Y,X[1],b.a,co)};sign('inzovu mall',20,2.4,b.m[0]+Math.sin(b.a)*1.6,y+13,b.m[1]+Math.cos(b.a)*1.6,b.a,'#e2632b');s('hotel',7,2,-21,13,y+42,'#ffffff');
    const tr=[];for(let i=0;i<9;i++){const X=q(-30+i*7.5,30);if(solidTop(X[0],X[1])<-1e8&&!roadAt(X[0],X[1]))tr.push(X)}for(const X of tr)add([[cylAB([0,0,0],[0,3,0],.12,.1,5),'#6b5442'],[ball(1.6,0,4,0,1,1.1,1,8),'#5d8a3a']],X[0],X[1])}

  // ---- the former RDB building in Gishushu
  {const p=L.rdb,[y0,y]=seat(p),c=cen(p),j=nearestDrive(c[0],c[1]),b=side(p,j.x,j.z),q=frame(c[0],c[1],b.a),cream=flatC('#e3d5b8'),R=(u0,u1,v0,v1)=>[q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)];
    block(R(-23,23,-18,17),y0,y+34,F2.rdbTop,cream,1);block(R(-24,18,17,20),y0,y+33,cream,cream,.6);const gl=R(-19,13,19.5,20.5);wall(gl,y+4,y+29,F2.rdb);block(R(-22,22,-16,16),y+35,y+46,F2.rdbTop,cream,1);block(R(-12,-2,15,18.5),y+37,y+45,F2.rdb,cream,.4);block(R(8,16,15,18.5),y+37,y+45,F2.rdb,cream,.4);block(R(-25,24,-19,18.5),y+33.4,y+34.8,cream,cream,.2);put(R(-24,23,-18,20.5),y+46);flag(...q(-6,30),10);flag(...q(-2,30),10)}
  // ---- RDB's present office on KN 69 Street (seen only from the street name, so kept plain)
  {const p=L.rdbnew,[y0,y]=seat(p);block(p,y0,y+22,F2.rdbTop,roof);put(p,y+22)}

  // ---- Saint-Michel Cathedral: brick walls, a long red roof and a glazed gable
  {const p=L.cath,[y0,y]=seat(p),c=cen(p),w=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),d=Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),f=-Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]);wall(p,y0,y+5,F2.brick);const X=w/2+1.5,Z=d/2+2,v=(...a)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.flat(),3));g.computeVertexNormals();return g},A=[-X,5,Z],B=[X,5,Z],C2=[X,5,-Z],D=[-X,5,-Z],E=[-X,15,-Z*.2],G2=[X*.55,15,-Z*.2];
    add([[v(A,B,G2,A,G2,E),'#b8442a'],[v(C2,D,E,C2,E,G2),'#a93c25'],[v(D,A,E),'#8d9ba3'],[box(w+4,.6,d+5),'#3a3d40',M4(0,4.9,0)]],c[0],c[1],y,f,two);mesh(v(B,C2,G2),h.glass,c[0],y,c[1],f);put(p,y+12)}

  // ---- mosques of Nyamirambo: white, dark green trim, stepped minarets
  const minaret=(x,z,y,k,H1)=>{const o=[],w=2.3*k;for(let i=0;i<3;i++){const y0=i*H1/3,s=1-i*.1;o.push([box(w*s,H1/3,w*s),'#f1eee5',M4(0,y0+H1/6,0)]);for(const a of[-1,1])for(const b of[-1,1])o.push([box(.45*k,H1/3,.45*k),'#1f4a31',M4(a*w*s/2,y0+H1/6,b*w*s/2)]);o.push([box(w*1.75*s,.55*k,w*1.75*s),'#1f4a31',M4(0,y0+H1/3,0)],[box(w*1.8*s,.5*k,w*1.8*s),'#f1eee5',M4(0,y0+H1/3+.5*k,0)])}o.push([ball(w*.42,0,H1+.9*k,0,1,1.1,1,12),'#2f6b45'],[cylAB([0,H1+k,0],[0,H1+2.6*k,0],.07,.05,5),'#d8c25a']);add(o,x,z,y)};
  for(const[k,sz,ht]of[['mosque',1,6.5],['mosque2',1.5,8.5]]){const p=L[k],[y0,y]=seat(p),c=cen(p);block(p,y0,y+ht,F2.mosq,white,1);add([[lat([[4.4*sz,0],[4.4*sz,1.6],[4.7*sz,2.6],[4*sz,4.6],[2.2*sz,6.3],[0,7.2]],24),'#3a7a50'],[ball(.4,0,7.6,0),'#d8c25a']],c[0],c[1],y+ht);for(const i of[0,1])minaret(lerp(p[i][0],c[0],.06),lerp(p[i][1],c[1],.06),y,sz*.9,17+sz*4);put(p,y+ht)}

  // ---- Zaria Court: teal folded roof and an orange block

  // ---- Kigali Pelé Stadium: pitch, banked rows, a long steel canopy on one side
  {const[x,z]=L.pele[0];let y=-1e9;for(let a=0;a<6.3;a+=.3)y=Math.max(y,H(x+Math.cos(a)*50,z+Math.sin(a)*50));const f=.22,q=frame(x,z,f),g=flatC('#4f9a45'),pt=tex(cvs(256,384,g=>{for(let i=0;i<12;i++){g.fillStyle=i%2?'#4f9a45':'#58a64c';g.fillRect(0,i*32,256,32)}g.strokeStyle='#f3f3ee';g.lineWidth=4;g.strokeRect(12,12,232,360);g.beginPath();g.moveTo(12,192);g.lineTo(244,192);g.moveTo(170,192);g.arc(128,192,42,0,7);g.stroke();g.strokeRect(62,12,132,56);g.strokeRect(62,316,132,56)}),0),trk=ring(50,60,40)(x,z);
    const el=(a,b,n=44)=>[...Array(n)].map((_,i)=>{const t=i/n*6.2832,k=Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.7)*a,m=Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),.7)*b;return q(k,m)});cap(el(43,58),y+.1,flatC('#9c5238'));const o=mesh(new T.PlaneGeometry(62,94).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:pt}),x,y+.22,z,f);o.castShadow=false;
    for(let r=0;r<5;r++){const A=el(44+r*2.2,59+r*2.2),B=el(46.2+r*2.2,61.2+r*2.2);cap(B,y+.6+r*.7,flatC(['#2f79b5','#e6b72f','#3f8f55'][r%3]),A);wall(A,y-1,y+.6+r*.7,flatC('#cfccc2'))}wall(el(55,70),y-5,y+4.2,flatC('#d7d2c4'));
    const parts=[];for(let i=-4;i<=4;i++){parts.push([cylAB([-55,0,i*11],[-55,11,i*11],.22,.18,6),'#e9ece8'],[cylAB([-55,10.8,i*11],[-40,12.6,i*11],.15,.12,5),'#e9ece8'])}parts.push([box(17,.3,98),'#dfe6e2',M4(-47.5,12.2,0,0,0,.12)]);for(const s of[[-52,-64],[52,-64],[-52,64],[52,64]])parts.push([cylAB([s[0],0,s[1]],[s[0],24,s[1]],.35,.22,6),'#b9c0c4'],[box(5,3,.6),'#eef2f4',M4(s[0],25,s[1],0,Math.atan2(-s[0],-s[1]))]);add(parts,x,z,y,f);solid(el(56,71),y+4);
    const P=L.peleP[0];parkRows(P[0],P[1],f,4,34)}

  // ---- Kigali Genocide Memorial, Gisozi. Quiet, simple and accurate: four rounded wings, gardens, the arch
  {const p=L.mem,[y0,y]=seat(p),c=L.memC[0],q=frame(c[0],c[1],.32),slate='#4a4d55',o=[],lobe=(u,v,r)=>{const W=[...Array(20)].map((_,i)=>[u+Math.cos(i*.314)*r,v+Math.sin(i*.314)*r].reverse()&&[u+Math.cos(i*.314)*r,v+Math.sin(i*.314)*r]);o.push([new T.CylinderGeometry(r,r,4.6,28).translate(u,2.3,v),'#f2efe6'],[new T.ConeGeometry(r+1.3,4.6,28).translate(u,6.9,v),slate],[new T.CylinderGeometry(r+2.8,r+2.8,.5,28).translate(u,.2,v),'#c9b48e']);for(let i=0;i<14;i++)o.push([box(.5,3.4,.25),'#dcd8cc',M4(u+Math.sin(i*.449)*(r+.1),2.3,v+Math.cos(i*.449)*(r+.1),0,i*.449)])};
    lobe(0,10,7);lobe(0,-10,7);lobe(10,0,7);lobe(-10,0,7);o.push([box(15,4.6,15),'#f2efe6',M4(0,2.3,0)],[new T.ConeGeometry(12.5,7.4,4).rotateY(Math.PI/4).translate(0,8.2,0),slate],[box(3,3.2,.5),'#5a4334',M4(0,1.6,17.2)]);add(o,c[0],c[1],y,.32);put(p,y+8);
    // terraces of the burial places: plain stone set in green
    const G=L.graves;cap(G,Math.max(...G.map(a=>H(a[0],a[1])))+.05,flatC('#54793f'));for(const[a,b]of[[G[0],G[5]],[G[1],G[2]]])for(let i=1;i<7;i++){const t=i/7,X=lerp(a[0],b[0],t),Z=lerp(a[1],b[1],t),m=[lerp(X,cen(G)[0],.12),lerp(Z,cen(G)[1],.12)],yy=Math.max(...G.map(a=>H(a[0],a[1])));add([[box(12,.7,4.4),'#b9b4a8',M4(0,.35,0)],[box(12.4,.12,4.8),'#d8d4c9',M4(0,.75,0)]],m[0],m[1],yy,-Math.atan2(b[1]-a[1],b[0]-a[0]))}
    const gt=L.memGate[0],R=nearestRoad(gt[0],gt[1]),ry=Math.atan2(R.x-gt[0],R.z-gt[1]),A=[];for(let i=0;i<=14;i++){const t=i/14*Math.PI;A.push([box(1.5,1.3,.4),'#f4f2ec',M4(Math.cos(t)*5.4,3.6+Math.sin(t)*2.7,0,0,0,t+Math.PI/2)])}add([[box(7,5.2,6),'#d9bfae',M4(-9,2.6,-1)],[box(7.6,.4,6.6),'#8d8a80',M4(-9,5.4,-1)],[box(4.6,3.6,4),'#d9bfae',M4(7.9,1.8,0)],[box(5.2,.5,4.8),'#5c6b3c',M4(7.9,3.9,0)],...A,[box(9.8,2.6,.1),'#eceae4',M4(0,1.3,-1.4)]],gt[0],gt[1],H(gt[0],gt[1]),ry);sign('KIGALI GENOCIDE MEMORIAL',10,1.1,gt[0]+Math.sin(ry)*.5,H(gt[0],gt[1])+7.4,gt[1]+Math.cos(ry)*.5,ry,'#2a2d30')
    const m=L.memAmph,[my0,my]=seat(m);wall(m,my0,my+4,flatC('#c7b79a'));cap(m,my+4,flatC('#e9e4d8'));put(m,my+4)}

  function parkRows(x,z,f,rows,w){const l=[],q=frame(x,z,f),g=new T.PlaneGeometry(rows*11,w*1.4,6,6).rotateX(-Math.PI/2),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=q(a.getX(i),a.getZ(i));a.setXYZ(i,X[0],H(X[0],X[1])+.13,X[1])}const m=mesh(g,flatC('#55585b'),0,0,0);m.castShadow=false;for(let r=0;r<rows;r++)for(let i=0;i<w/2.7;i++)if(rnd()<.5){const X=q((r-(rows-1)/2)*11,(i-w/5.4)*2.9);if(!roadAt(X[0],X[1]))l.push([X[0],X[1],f+Math.PI/2])}parked(l)}
  function parked(l){(WORLD.parked=WORLD.parked||[]).push(...l)}
  // stadium and market car parks
  parkRows(...geo2(30.1168,-1.9533),.1,5,70);parkRows(...geo2(30.1128,-1.9559),.5,4,44);
}
// parked cars, one simple shared body
function buildParked(scene){const RB=Q>1?rbox:(a,b,c)=>box(a,b,c);const l=(WORLD.parked||[]).filter(p=>solidTop(p[0],p[1])<-1e8),geo=bake([[RB(1.72,.62,4.1,.2),'#ffffff',M4(0,.62,0)],[RB(1.5,.56,2.2,.22),'#2a3339',M4(0,1.16,-.15)],[RB(1.36,.1,1.6,.04),'#ffffff',M4(0,1.44,-.15)],...[-1,1].flatMap(s=>[1.3,-1.3].map(z=>[new T.CylinderGeometry(.32,.32,.22,Q>1?10:7).rotateZ(Math.PI/2),'#17191b',M4(s*.8,.32,z)]))]);
  chunked(scene,l.map(p=>[p[0],p[1],p[2],1,.16,col(PAINT[rnd()*PAINT.length|0])]),geo,shiny({vertexColors:true,color:0xffffff,roughness:.35,metalness:.2}),[220,450,1200][Q],500,true,p=>prop(p[0],p[1],1.3,0))}
