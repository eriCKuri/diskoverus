'use strict';
// Market goods from Kuri's picture sheet: crates of tomatoes, bananas, baskets, fabric, water cans. Flat pictures that turn to face you,
// sixteen kinds, chosen by where they stand.
const WARES=[];let _wgeo=null;const _wmat={};
const goodsG=()=>_wgeo=_wgeo||new T.PlaneGeometry(1,1).translate(0,.485,0);
// tinted: the pieces that move with you carry a colour each, so they need a material of their own
const goodsM=(tinted=0)=>_wmat[tinted]=_wmat[tinted]||(()=>{const m=new T.MeshLambertMaterial({map:colTex('goods'),alphaTest:.5,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
{vec3 o=instanceMatrix[3].xyz;float k=floor(fract(sin(dot(floor(o.xz*4.),vec2(12.9898,78.233)))*437.5853)*15.99);vUv=(vec2(mod(k,4.),3.-floor(k/4.))+clamp(uv,.006,.994))*.25;}`).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <project_vertex>',`vec3 gw=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;vec2 gd=normalize((-viewMatrix[3].xyz*mat3(viewMatrix)).xz-gw.xz+1e-4);float gs=length(instanceMatrix[0].xyz);vec4 mvPosition=viewMatrix*vec4(gw+vec3(gd.y*transformed.x,transformed.y,-gd.x*transformed.x)*gs,1.);gl_Position=projectionMatrix*mvPosition;`)};return m})();
function goodsAt(l){const I=new T.InstancedMesh(goodsG(),goodsM(),l.length);l.forEach((q,i)=>I.setMatrixAt(i,M4(q[0],q[1],q[2],0,0,0,q[3],q[3],q[3])));I.frustumCulled=false;scene.add(I);return I}
function buildGoods(){const c={};for(const q of WARES){const k=Math.floor(q[0]/200)+','+Math.floor(q[2]/200);(c[k]=c[k]||[]).push(q)}for(const k in c){const l=c[k],I=goodsAt(l),x=l.reduce((a,q)=>a+q[0],0)/l.length,z=l.reduce((a,q)=>a+q[2],0)/l.length;WORLD.chunks.push({g:I,s:new T.Sphere(new T.Vector3(x,l[0][1],z),130),far:[70,130,240][Q]})}}
