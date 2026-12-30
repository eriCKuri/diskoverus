'use strict';
// Kuri's own 3D cars (.glb), fetched from his GitHub repository through jsDelivr.
// Only the car you drive is in memory. Until it has arrived, or when it can't be loaded, the game's own car stands in.
const GLB_BASE=window.GLB_HOME||'https://cdn.jsdelivr.net/gh/eriCKuri/Game-Assets@main/';          // where the cars are
const GLB_DRACO=window.GLB_DRACO_HOME||'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';        // Google's official Draco decoder
const GLB_LIVE=/(^|\.)diskoverus\.com$/.test(location.hostname);
// len: real length in metres. yaw: turn so the nose points forward. wheels: front and rear [side, along, radius, width], as part of the length.
// paint: material the garage colours change. spin: only these parts may turn with the wheels. skip: things in the file that aren't car. free: licence cleared for the public site.
const GLB_CARS={
  f1:{url:'cars3d/du26.glb?v=1',file:'du26.glb',len:5.43,wheels:[[.1475,.2706,.0658,.060],[.1395,-.3594,.0658,.076]],paint:/^FRONT_NOSE/,fine:/Rubber|FRONT_NOSE/,zones:[[2.09,9,-1,9],[-9,-2.12,.5,9]],free:1},
  sf90:{file:'2020_ferrari_sf90_stradale.glb',len:4.71,wheels:[[.181,.240,.075,.064],[.174,-.324,.076,.075]],paint:/ROSSO/,spin:/Wheel1A|_Disk_|_Hub_/i,free:1,like:'gt',n:'SF90 Stradale',d:'Hybrid supercar, 2020',k:{r:1,len:2.3,acc:10.4,pow:350,drag:.00058,wb:2.65,st:.6,max:88},kg:1570},
  // taken from the game Need for Speed No Limits (its logo is on the number plate): never on the public site
  m3:{file:'bmw_m3_g80_L0.glb',len:4.79,wheels:[[.167,.322,.071,.060],[.164,-.275,.0715,.062]],paint:/^paint_shader/,spin:/^wheel_|rotor/i,free:0,like:'gt',n:'M3 G80',d:'Sports saloon',k:{r:.98,len:2.34,acc:8.8,pow:235,drag:.00066,wb:2.86,st:.6,max:76},kg:1730},
  maybach:{file:'mercedes-benz_maybach_2022-v1.glb',len:5.47,yaw:Math.PI/2,wheels:[[.1475,.333,.067,.056],[.1475,-.275,.067,.056]],paint:/^Car_Paint_With_Flakes/,spin:/Car_chrome|plastic_dark|2125663092/,join:1,skip:/^Material\.00[45]$/,free:1,like:'gt',n:'Maybach S',d:'Long, heavy and very quiet',k:{r:1,len:2.68,acc:7.2,pow:225,drag:.0007,wb:3.33,st:.6,max:69},kg:2290},
  cobra:{file:'2000_ford_mustang_svt_cobra_r.glb',len:4.65,wheels:[[.158,.267,.0735,.066],[.168,-.282,.0735,.067]],paint:/2000Paint_/,spin:/3DWheel1A/,free:1,like:'muscle',n:'Mustang Cobra R',d:'V8 with a big rear wing, 2000',k:{r:.97,len:2.28,acc:7.8,pow:200,drag:.00078,wb:2.55,st:.6,max:74},kg:1630},
  gsx:{file:'1970_buick_gsx.glb',len:5.14,wheels:[[.158,.298,.0655,.054],[.158,-.252,.0655,.054]],paint:/^body$/,spin:/_wheel_wheel|_wheel_tire|drum|disc/i,free:1,like:'muscle',n:'Buick GSX',d:'American classic, 1970',k:{r:1,len:2.52,acc:6.6,pow:180,drag:.00098,wb:2.83,st:.6,max:58},kg:1640},
  e92:{file:'2008_bmw_m3_e92.glb',len:4.62,wheels:[[.164,.325,.071,.056],[.164,-.272,.071,.056]],paint:/^body$/,spin:/_wheel_wheel|_wheel_tire|rotor/i,free:1,like:'gt',n:'M3 Coupe',d:'V8 coupe with a carbon roof, 2008',k:{r:.98,len:2.3,acc:8.6,pow:232,drag:.00068,wb:2.76,st:.6,max:74},kg:1580},
  // the upload in the repository is 27 KB short, so this one comes repaired from our own site
  q6:{url:'cars3d/q6waj.glb',file:'q6waj.glb',len:4.7,pl:[.98,.98],wheels:[[.240,.356,.131,.100],[.240,-.343,.131,.100]],free:1,like:'suv',n:'Desert 4x4',d:'Big tyres, goes anywhere',k:{r:1,len:2.3,acc:5.4,pow:115,drag:.0014,wb:2.8,st:.6,max:42},kg:2400}
};
const GLB={have:new Map(),busy:null,bad:{},max:MOBILE?1:2,budget:[60000,90000,220000][Q],n:0};
for(const id in GLB_CARS){const c=GLB_CARS[id];if(!c.k||c.off||GLB_LIVE&&!c.free)continue;KIND[id]=Object.assign({glb:id},c.k);KG[id]=c.kg;RIDES.splice(RIDES.findIndex(r=>r[0]=='bus'),0,[id,c.n,c.d])}
if(!KIND[save.ride])save.ride='sport';
function glbInit(){for(const id in KIND)if(KIND[id].glb)VG[id]=VG[GLB_CARS[id].like]}          // the stand-ins, called at the end of initVehicles()

// ---------- loading: loadCar(id, progress) gives a promise of {group, wheels, mats}
const glbScript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error('could not fetch '+u));document.head.append(s)});
function glbLoader(){return GLB.loader=GLB.loader||(async()=>{await glbScript('lib/DRACOLoader.js');await glbScript('lib/GLTFLoader.js');const d=new T.DRACOLoader();d.setDecoderPath(GLB_DRACO);d.setWorkerLimit(MOBILE?1:2);const l=new T.GLTFLoader();l.setCrossOrigin('anonymous');l.setDRACOLoader(d);return l})().catch(e=>{GLB.loader=null;throw e})}
function glbWork(msg,buf){return new Promise((ok,no)=>{const w=new Worker('glbwork.js?v=4',{type:'module'});w.onmessage=e=>{w.terminate();e.data.error?no(Error(e.data.error)):ok(e.data)};w.onerror=e=>{w.terminate();no(Error(e.message||'the worker could not start'))};w.postMessage(msg,buf)})}
async function loadCar(id,progress=()=>{}){
  const c=GLB_CARS[id];if(!c)throw Error('there is no car called '+id);const l=await glbLoader();
  const gltf=await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('no answer after 90 seconds')),90000);l.load(c.url||GLB_BASE+c.file,g=>{clearTimeout(t);ok(g)},e=>progress(e.total?e.loaded/e.total:0),e=>{clearTimeout(t);no(e instanceof Error?e:Error(e&&e.target?'the server answered '+e.target.status:'the file could not be read'))})});
  const parts=[],buf=[],mats=[],keys=new Map();gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position||c.skip&&c.skip.test(o.material.name.replace(/_(?=\d)/,'.')))return;const p=glbPart(o,c);if(!p)return;const m=o.material;if(!keys.has(m)){keys.set(m,mats.length);mats.push(m)}p.mat=keys.get(m);p.paint=!!(c.paint&&(c.paint.test(m.name)||id=='f1'&&c.paint.test(o.name)));p.rgb=m.color.toArray();p.fine=!!(c.fine&&(c.fine.test(o.name)||c.fine.test(m.name)));parts.push(p);buf.push(p.pos.buffer,p.nor.buffer,p.idx.buffer);if(p.uv)buf.push(p.uv.buffer);o.geometry.dispose()});
  if(id=='f1'){const k=mats.findIndex(m=>c.paint.test(m.name));if(k>=0)for(const p of parts)if(p.paint)p.mat=k}
  if(!parts.length)throw Error('there is no 3D shape in the file');
  const r=await glbWork({id,parts,cfg:{len:c.len,yaw:c.yaw||0,wheels:c.wheels,zones:c.zones,join:c.join},jobs:[{budget:GLB.budget}].concat(id=='f1'?[{budget:[9000,20000,45000][Q],flat:1,min:.12},{budget:[2500,5000,9000][Q],flat:1,min:.4}]:[])},buf),R0=r.out[0],G=new T.Group(),zones=(c.zones||[]).map(()=>{const z=new T.Group();G.add(z);return z}),wheels=r.hubs.map(h=>{const w=new T.Group();w.position.set(h.x,h.r,h.z);w.rotation.order='YXZ';w.front=h.front;w.side=Math.sign(h.x);G.add(w);return w});
  const J=gltf.parser.json.materials||[];mats.forEach(m=>{const j=J.find(q=>q.name==m.name)||{};if(j.normalTexture&&j.normalTexture.texCoord)m.normalMap=null;if(j.emissiveTexture&&j.emissiveTexture.texCoord)m.emissiveMap=null,m.emissive.setScalar(0);glbMat(m,c)});
  const paint=id=='f1'?f1Skin(1):0;if(paint)mats.forEach((m,i)=>{if(m.isPaint){const k=SHINY.indexOf(m);if(k>=0)SHINY.splice(k,1);m.dispose();mats[i]=paint}});for(const g of R0.groups){const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(g.pos,3));b.setAttribute('normal',new T.BufferAttribute(g.nor,3));if(g.uv)b.setAttribute('uv',new T.BufferAttribute(g.uv,2));b.setIndex(new T.BufferAttribute(g.idx,1));const m=new T.Mesh(b,mats[g.mat]);m.castShadow=!mats[g.mat].transparent;m.renderOrder=mats[g.mat].transparent?8:6;(g.wheel<0?G:g.wheel<wheels.length?wheels[g.wheel]:zones[g.wheel-wheels.length]).add(m)}
  if(id!='f1'&&id!='m3')glbPlate(G,c.pl);G.name='glb:'+id;const M={id,group:G,wheels,zones,mats,paint,stat:R0.stat};if(id=='f1'){M.dark=shiny({vertexColors:true,roughness:.55,metalness:.25});M.dark.k=.7;M.skins=new Map();M.lods=r.out.slice(1).map(o=>o.groups.map(g=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(g.pos,3));b.setAttribute('normal',new T.BufferAttribute(g.nor,3));if(g.col)b.setAttribute('color',new T.BufferAttribute(g.col,3));b.setIndex(new T.BufferAttribute(g.idx,1));return{geo:b,mat:g.mat,wheel:g.wheel}}));M.stat.others=r.out.slice(1).map(o=>o.stat.after).join(' and ')}return M;
}
function glbPlate(G,ty){G.updateMatrixWorld(true);const m=new T.Mesh(plateGeo(plateSpots(G.children.filter(o=>o.isMesh),G.matrixWorld,ty)),plateMat());m.renderOrder=7;m.plate=1;G.add(m)}
// one mesh as plain numbers in world space; bones are baked in, because cars don't bend
function glbPart(o,c){const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=P.count,pos=new Float32Array(n*3),nor=new Float32Array(n*3),v=new V3(),bones=o.isSkinnedMesh&&g.attributes.skinIndex,M=new Map(),mat=b=>{if(!M.has(b)){const m=new T.Matrix4();if(b<0)m.copy(o.matrixWorld);else m.multiplyMatrices(o.skeleton.bones[b].matrixWorld,o.skeleton.boneInverses[b]).multiply(o.bindMatrix);M.set(b,[m,new T.Matrix3().getNormalMatrix(m),m.determinant()<0])}return M.get(b)};
  if(!N)g.computeVertexNormals();const N2=g.attributes.normal,W=g.attributes.skinWeight,S=g.attributes.skinIndex;let flip=false;for(let i=0;i<n;i++){let b=-1;if(bones){const w=[W.getX(i),W.getY(i),W.getZ(i),W.getW(i)],q=w.indexOf(Math.max(...w));b=[S.getX(i),S.getY(i),S.getZ(i),S.getW(i)][q]}const k=mat(b);flip=k[2];v.fromBufferAttribute(P,i).applyMatrix4(k[0]);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;v.fromBufferAttribute(N2,i).applyMatrix3(k[1]).normalize();nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z}
  const uv=U?new Float32Array(n*2):null;if(U)for(let i=0;i<n;i++){uv[i*2]=U.getX(i);uv[i*2+1]=U.getY(i)}const idx=new Uint32Array(g.index?g.index.count:n);for(let i=0;i<idx.length;i++)idx[i]=g.index?g.index.getX(i):i;
  return{pos,nor,uv,idx,flip,still:!!(c.spin&&!c.spin.test(o.name)&&!c.spin.test(o.material.name))}}
// materials: reflections from our sky, cheap glass instead of the slow see-through pass
function glbMat(m,c){m.envMap=SHOW.on?SHOW.env:ENV;m.k=.95;m.vertexColors=false;m.aoMap=m.lightMap=null;if(m.vertexTangents){m.vertexTangents=false;m.normalScale.y*=-1}const gl=/glass|window/i.test(m.name);if(m.transmission>0||gl&&m.transparent){m.transmission=0;m.transparent=true;m.opacity=Math.min(m.opacity,/red/i.test(m.name)?.75:.38);m.depthWrite=false;m.roughness=Math.min(m.roughness,.08)}else if(m.transparent&&!m.alphaTest)m.depthWrite=false;m.isPaint=!!(c.paint&&c.paint.test(m.name));if(m.isPaint){{const q=Math.max(m.color.r,m.color.g,m.color.b),l=Math.min(m.color.r,m.color.g,m.color.b);if(q>.42&&l<q*.4)m.color.multiplyScalar(.42/q)}m.k=.62;m.c0=m.color.clone();m.roughness=Math.min(m.roughness,.32);if(m.metalness>.6)m.metalness=.45}SHINY.push(m);m.needsUpdate=true}
function glbDrop(M){if(M.on)glbOff(M);if(M.lods)f1Free(M);if(M.paint&&M.paint.lv.lT.value)M.paint.lv.lT.value.dispose();glbStraight(M);M.group.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const m of M.mats){const i=SHINY.indexOf(m);if(i>=0)SHINY.splice(i,1);for(const k in m)if(m[k]&&m[k].isTexture&&k!='envMap'){m[k].dispose();if(m[k].image&&m[k].image.close)m[k].image.close()}m.dispose()}}

// ---------- showing: runs once a frame, before the picture is drawn
const glbHide=(v,on)=>{for(const o of v.g.children){if(o.name.startsWith('glb:')||o.geometry===BLOB.g||v.helm&&v.helm.includes(o))continue;o.traverse(q=>q.layers.set(on?31:0))}v.glbN=v.g.children.length};
function glbOn(M,v){if(M.on)glbOff(M);M.on=v;if(!v.dmg)glbStraight(M);v.g.add(M.group);glbHide(v,true);M.group.traverse(o=>{if(o.material&&o.material.envMap){o.material.envMap=SHOW.on?SHOW.env:ENV;if(SHOW.on)o.material.envMapIntensity=1.05}})}
// bodywork that crashes may dent, and how it gets straight again
function glbBody(v){for(const M of GLB.have.values())if(M.on==v)return M.group.children.filter(o=>o.isMesh&&!o.plate);return[]}
function glbStraight(M){for(const m of M.group.children)if(m.userData.own){m.geometry.dispose();m.geometry=m.userData.first;m.userData.own=0}}
function glbOff(M){const v=M.on;M.on=null;if(M.group.parent)M.group.parent.remove(M.group);if(v)glbHide(v,false)}
function glbTick(){
  const v=SHOW.on?moto:P.car&&P.car.K?P.car:moto,id=!v?0:v.kind=='race'?race?'f1':0:v.K.glb||0,M=id&&GLB.have.get(id);
  for(const O of GLB.have.values())if(O.on&&(O.on!=v||O!=M))glbOff(O);
  if(M&&M.lods&&race)f1Rivals(M);if(!id)return;if(!M){if(!GLB.busy&&!GLB.bad[id])glbGet(id);return}
  // the helmet view uses the game's own model, because it has a cockpit
  const show=!(v.kind=='race'&&view>1&&view<5&&!v.rb&&race.st!='set'&&race.st!='podium');if(!show){if(M.on)glbOff(M);return}
  if(M.on!=v)glbOn(M,v);else if(v.glbN!=v.g.children.length)glbHide(v,true);
  M.use=++GLB.n;if(M.paint){const L=f1Look(save.team,1),k=JSON.stringify(L);if(M.tint!==k){M.tint=k;f1Wear(M.paint,L,[.4,.6,1][Q])}M.zones[0].visible=!(v.off&&v.off.fw);M.zones[1].visible=!(v.off&&v.off.rw)}
  else{const c=(save.gc||{})[id]||'';if(M.tint!==c){M.tint=c;for(const m of M.mats)if(m.isPaint){if(c)m.color.copy(col(c));else m.color.copy(m.c0)}}}
  for(const w of M.wheels){const o=v.wh.find(q=>q&&!q.sw&&!!q.front==w.front&&Math.sign(q.position.x)==w.side);if(!o)continue;w.rotation.x=o.rotation.x;w.rotation.y=o.rotation.y;w.visible=o.visible;if(M.lods)f1Ring(w,race.me?race.me.ty:race.cmp)}
}
async function glbGet(id){GLB.busy=id;const t=performance.now(),say=s=>{const e=$('grd');if(e&&garage&&moto&&moto.kind==id)e.textContent=s};say('Loading the car…');
  try{const M=await loadCar(id,p=>say(p?`Loading the car, ${Math.round(p*100)}%`:'Loading the car…'));while(GLB.have.size>=GLB.max){const O=[...GLB.have.values()].sort((a,b)=>a.use-b.use)[0];GLB.have.delete(O.id);glbDrop(O)}M.use=++GLB.n;GLB.have.set(id,M);say(GLB_CARS[id].d||'');console.info(`[cars] ${GLB_CARS[id].file}: ${M.stat.before} to ${M.stat.after} triangles${M.stat.others?` (other cars ${M.stat.others})`:''}, ${M.stat.parts} parts, ${M.stat.size.join(' x ')} m, ${Math.round(performance.now()-t)} ms`)}
  catch(e){GLB.bad[id]=1;console.warn(`[cars] ${GLB_CARS[id].file} did not load: ${e.message||e}. The stand-in car is used.`);say('This car didn’t load. You’re seeing a stand-in.');if(!garage&&id!='f1')toast('Your car didn’t load, so here’s a stand-in')}
  GLB.busy=null}
function glbPaint(kind,color){if(!KIND[kind].glb)return;save.gc=save.gc||{};save.gc[kind]=color}       // a colour chosen in the garage
addEventListener('online',()=>{GLB.bad={}});
