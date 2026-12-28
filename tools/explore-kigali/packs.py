# Turns pieces from Kuri's furniture and street packs into two light files for the game.
# python3 packs.py  -> explore/kigali/home3d.json (furniture, with pictures) and kit.js (street things, plain colours)
import sys,json,os
exec(open('/home/claude/w/look.py').read().split("F=sys.argv")[0])
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../explore/kigali/')
# name: [file, nodes, target length of the long side in metres, point it faces in the pack, long side along x?]
HOME={'sofa':['vintage_living_room_furniture_pack_game-ready.glb',['SM_Koltuk_1_4'],2.45,[-1,3],1],'chair':['vintage_living_room_furniture_pack_game-ready.glb',['SM_Koltuk_2_5'],1.45,[0,3.6],1],
'tv':['vintage_living_room_furniture_pack_game-ready.glb',['SM_Tv_0'],1.45,[-2,2.5],1],'drawers':['vintage_living_room_furniture_pack_game-ready.glb',['SM_Sifonyer_1'],1.35,[0,3.4],1],'lamp':['vintage_living_room_furniture_pack_game-ready.glb',['Cube.544_3','Cube544_3'],.52,[-3,3],0],
'stand':['furniture_set.glb',['TV_Stand_1'],2.3,[-6,13],1],'plant':['furniture_set.glb',['Flower_1','Flowerport_1'],.72,[-6,9],0],'table':['furniture_set.glb',['Table_legs','Tabletop_1','Book','Book_4','Candle_4','Candle_5'],.72,[-5,9],0],'seat':['furniture_set.glb',['Chair_1','Pillow'],.52,[-5.8,5.1],0],'arc':['furniture_set.glb',['Lamp','Lamp_Base_1','Lamp_Base'],.72,[-6,6],2]}
KIT=['Park_Bench_Wood','Street_Recycling_Station','Planter_Box_Flowers','Bollard_Reflective','EV_Charging_Station','Traffic_Cone','Roadwork_Tripod_Beacon','Water_Barrier_Plastic','Bike_Rack_With_Bike','Drinking_Fountain','Electrical_Utility_Box']
JS='''([nodes,len,face,mode])=>{m.updateMatrixWorld(true);const want=n=>nodes.some(q=>q.replace(/[.:]/g,'')==n.replace(/[.:]/g,'')),L=[];m.traverse(q=>{if(!q.isMesh)return;let k=q,ok=0;while(k){if(want(k.name)){ok=1;break}k=k.parent}if(!ok)return;const G=q.geometry,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,N=new T.Matrix3().getNormalMatrix(q.matrixWorld),v=new T.Vector3(),P=[],Q=[],U=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();Q.push(v.x,v.y,v.z);const mp=q.material.map;if(mp&&u){const t=new T.Vector2(u.getX(i),u.getY(i));if(mp.matrixAutoUpdate)mp.updateMatrix();t.applyMatrix3(mp.matrix);U.push(t.x,t.y)}else U.push(0,0)}
 const I=G.index?[...G.index.array]:[...Array(p.count).keys()];if(q.matrixWorld.determinant()<0)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];const M=q.material;L.push({P,Q,U,I,tx:M.map?M.map.uuid:null,mt:M,c:'#'+M.color.clone().convertLinearToSRGB().getHexString(),g:M.emissive&&M.emissive.getHex()?1:0})});if(!L.length)throw Error('nothing: '+nodes);
 // straighten: the turn with the smallest box, then the side that looks at the given point becomes +z
 const box=a=>{const c=Math.cos(a),s=Math.sin(a);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9;for(const o of L)for(let i=0;i<o.P.length;i+=3){const X=o.P[i]*c-o.P[i+2]*s,Z=o.P[i]*s+o.P[i+2]*c;x0=Math.min(x0,X);x1=Math.max(x1,X);z0=Math.min(z0,Z);z1=Math.max(z1,Z);y0=Math.min(y0,o.P[i+1])}return[x0,x1,z0,z1,y0]};
 let ba=0,bs=1e9;if(mode!==2)for(let k=0;k<180;k++){const a=k*Math.PI/360,b=box(a),S=(b[1]-b[0])*(b[3]-b[2]);if(S<bs-1e-5){bs=S;ba=a}}let best=null;for(let k=0;k<4;k++){const a=ba+k*Math.PI/2,b=box(a);if(mode==1&&b[1]-b[0]<b[3]-b[2]-1e-4)continue;const c=Math.cos(a),s=Math.sin(a),fz=face[0]*s+face[1]*c-(b[2]+b[3])/2,fx=face[0]*c-face[1]*s-(b[0]+b[1])/2,sc=fz/Math.hypot(fx,fz);if(!best||sc>best[0])best=[sc,a,b]}
 const[,a,b]=best,c=Math.cos(a),s=Math.sin(a),k=len?len/Math.max(b[1]-b[0],b[3]-b[2]):1,ox=(b[0]+b[1])/2,oz=(b[2]+b[3])/2;for(const o of L){for(let i=0;i<o.P.length;i+=3){const x=o.P[i],z=o.P[i+2],nx=o.Q[i],nz=o.Q[i+2];o.P[i]=(x*c-z*s-ox)*k;o.P[i+1]=(o.P[i+1]-b[4])*k;o.P[i+2]=(x*s+z*c-oz)*k;o.Q[i]=nx*c-nz*s;o.Q[i+2]=nx*s+nz*c}}
 window.TX=window.TX||{};for(const o of L){if(o.tx)TX[o.tx]=o.mt.map;delete o.mt}return{L,size:[(b[1]-b[0])*k,(b[3]-b[2])*k]}}'''
PIC='''([id,s])=>{const i=TX[id].image,k=Math.min(1,s/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return[c.toDataURL('image/jpeg',.82),TX[id].flipY]}'''
import base64,numpy as np
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def pk(o,uv=True):
    P=np.array(o['P']);d={'p':b64((P*4000).round().clip(-32767,32767).astype(np.int16)),'n':b64((np.array(o['Q'])*127).round().clip(-127,127).astype(np.int8)),'i':b64(np.array(o['I'],np.uint16))};assert len(P)//3<65536
    if uv:d['u']=b64(np.array(o['U'],np.float32))
    return d
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.set_default_timeout(200000);g.on('pageerror',lambda e:print('ERR',e));g.goto(f'http://127.0.0.1:{S.server_port}/look.html')
    R={'pic':[],'it':{}};ids={};cur=None
    for k,(f,n,l,fc,md) in HOME.items():
        if cur!=f:g.evaluate('f=>go(f)','repo/'+f);cur=f
        r=g.evaluate(JS,[n,l,fc,md]);parts=[]
        for o in r['L']:
            t=-1
            if o['tx']:
                if o['tx'] not in ids:ids[o['tx']]=len(R['pic']);R['pic'].append(g.evaluate(PIC,[o['tx'],1024 if 'vintage' in f else 512])[0])
                t=ids[o['tx']]
            d=pk(o,t>=0);d['t']=t;d['c']=o['c'];parts.append(d)
        R['it'][k]=parts;print(k,[round(v,2) for v in r['size']],'high',round(max(max(o['P'][1::3]) for o in r['L']),2),'tris',sum(len(o['I'])//3 for o in r['L']),{o['c'] for o in r['L'] if not o['tx']})
    json.dump(R,open(OUT+'home3d.json','w'),separators=(',',':'));print('home3d',os.path.getsize(OUT+'home3d.json')//1024,'KB')
    g.evaluate('f=>go(f)','repo/modular_city_street_pack_-_low_poly.glb');K={}
    for n in KIT:
        r=g.evaluate(JS,[[n],0,[0,50],0]);A={'p':[],'n':[],'i':[],'c':[]};k=0
        for o in r['L']:
            h=o['c'];rgb=[int(h[i:i+2],16) for i in(1,3,5)];m=len(o['P'])//3;A['p']+=o['P'];A['n']+=o['Q'];A['i']+=[i+k for i in o['I']];A['c']+=rgb*m;k+=m
        K[n]={'p':b64((np.array(A['p'])*4000).round().astype(np.int16)),'n':b64((np.array(A['n'])*127).round().astype(np.int8)),'c':b64(np.array(A['c'],np.uint8)),'i':b64(np.array(A['i'],np.uint16))};print(n,[round(v,2) for v in r['size']],len(A['i'])//3,{o['c'] for o in r['L']})
    open(OUT+'kit.js','w').write("'use strict';\n// Street furniture from \"Modular City Street Pack - Low Poly\" by Aghasonic, CC BY 4.0. Made by tools/explore-kigali/packs.py, see street.js of the game for where it stands.\nconst KITM="+json.dumps(K,separators=(',',':'))+';\n');print('kit',os.path.getsize(OUT+'kit.js')//1024,'KB');b.close()
