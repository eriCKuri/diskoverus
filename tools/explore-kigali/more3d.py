# Kuri's later uploads (helicopters, food, room pieces, police kit, trees, grass) into three light files for the game.
# python3 more3d.py [air|town|tree]  -> explore/kigali/{air,town,tree}3d.json : one picture sheet per file, one mesh per thing
import sys,json,os,base64,numpy as np
exec(open('/home/claude/w/look.py').read().split("F=sys.argv")[0])
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../explore/kigali/')
R='repo/';X='fixed/'
IN=R+'interior_20.glb';TR=R+'gravel_rally_tree_pack_27_trees_3_seasons-v1.glb'
tree=lambda n,h,keep=.55,b=900:dict(f=TR,sel=f"q.parent.name=='{n}'",yaw=0,high=h,leaf=keep,bark=b)
SETS={'air':dict(tile=512,q=.84,items={
 'bird':dict(f=R+'mh-6_little_bird_low_poly.glb',sel='1',yaw=3.927,size=8.2,tris=9000,rotor='top'),
 'apache':dict(f=R+'ah-64e_with_agm-114k_hellfire.glb',sel='1',yaw=0,size=17.3,tris=17000,rotor='Object_5')}),
'town':dict(tile=512,q=.84,items={
 'rack':dict(f=R+'rustic_vegetable_display_rack_3d_model.glb',sel='1',yaw=1.5708,size=1.7,tris=6500,big=1),
 'case':dict(f=R+'bakery_display_case_3d_model.glb',sel='1',yaw=1.5708,size=1.75,tris=6000,big=1),
 'tray':dict(f=R+'croissant_tray_3d_clay_model.glb',sel='1',yaw=0,size=.62,tris=2600),
 'coffee':dict(f=R+'coffee.glb',sel='1',yaw=0,size=.155,tris=900),
 'espresso':dict(f=X+'delonghi_la_specialista__espresso_machine.glb',sel="!/DeLonghi|Specialista|Cold_Ex/i.test(q.material.name)",yaw=0,size=.44,tris=5200,flat=1),
 'food':dict(f=R+'super_market_asset_low_poly_pixel.glb',sel="!/knife/.test(q.material.name)",yaw=0,size=2.5,tris=5200),
 'stm':dict(f=R+'low-poly_stm-556.glb',sel='!(c.x>.2&&c.y<-.2)',yaw=0,size=.92,tris=1700),
 'hera':dict(f=R+'low-poly_hera_h6.glb',sel="!/^Cyl/.test(q.name)",yaw=0,size=1.12,tris=1500,roll=1),
 'g34':dict(f=R+'low-poly_g34_gen6.glb',sel="!/brass|copper/.test(q.material.name)",yaw=0,size=.2,tris=420),
 'dine':dict(f=IN,sel="c.x>1.5&&c.z>-3&&c.z<3.4&&s.y<2.2&&s.y>1&&s.x<2",yaw=1.5708,size=2.9,tris=5200),
 'lounge':dict(f=IN,sel="(/node/.test(q.parent.name)?0:s.x>6&&s.x<7&&s.y>1&&s.y<2)||(q.material.name=='material_14'&&s.y<1.4&&s.x<3)||(/Cylinder/.test(q.name)&&c.x<-3&&c.z>0&&c.z<1.2)",yaw=0,size=3.6,tris=5200),
 'bed':dict(f=IN,sel="s.x>4.5&&s.x<5.5&&s.y>2&&s.y<2.4",yaw=0,size=2.3,tris=5000)}),
'tree':dict(tile=512,q=.86,alpha=1,items={
 'pine':tree('Pine_(summer)_36',15,.9),'cypress':tree('Cypress_(summer)_35',11,.34),'fruit':tree('Fruit_tree_(summer)_46',6.2,.6),
 'bush':tree('Bush_(summer)_49',1.7,.42,300),'thicket':tree('Thicket_(summer)_48',2.3,.42,300),'locust':tree('Locust_(summer)_33',10.5,.34),
 'grass':dict(f=X+'free_pack_-_stylized_grass.glb',sel='1',yaw=0,high=.55,each=1)})}
JS='''async([it,tile])=>{await S.ready;m.updateMatrixWorld(true);const sel=new Function('q','c','s','return '+it.sel),L=[],bx=new T.Box3(),c=new T.Vector3(),s=new T.Vector3(),cy=Math.cos(it.yaw),sy=Math.sin(it.yaw);
 m.traverse(q=>{if(!q.isMesh)return;bx.setFromObject(q);bx.getCenter(c);bx.getSize(s);if(!sel(q,c,s))return;const G=q.geometry;if(!G.attributes.normal)G.computeVertexNormals();const p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,N=new T.Matrix3().getNormalMatrix(q.matrixWorld),v=new T.Vector3(),P=[],Q=[],U=[],K=[],M=q.material,vc=G.attributes.color,mc=M.color.clone().convertLinearToSRGB();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q.matrixWorld);if(it.roll)v.set(v.y,-v.x,v.z);P.push(v.x*cy-v.z*sy,v.y,v.x*sy+v.z*cy);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();if(it.roll)v.set(v.y,-v.x,v.z);Q.push(v.x*cy-v.z*sy,v.y,v.x*sy+v.z*cy);U.push(u&&M.map?u.getX(i):.5,u&&M.map?u.getY(i):.5);
   if(it.high&&vc&&!it.each){const k=new T.Color(vc.getX(i),vc.getY(i),vc.getZ(i)).convertLinearToSRGB();K.push(k.r,k.g,k.b)}else K.push(mc.r,mc.g,mc.b)}
  let I=G.index?[...G.index.array]:[...Array(p.count).keys()];if(q.matrixWorld.determinant()<0)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];
  if(u&&M.map)for(const a of[0,1]){let lo=1e9,hi=-1e9;for(let i=a;i<U.length;i+=2){lo=Math.min(lo,U[i]);hi=Math.max(hi,U[i])}const f=Math.floor(lo+1e-4),r=hi-f;for(let i=a;i<U.length;i+=2)U[i]=r>1.03?(U[i]-lo)/(hi-lo):Math.min(1,Math.max(0,U[i]-f))}
  L.push({P,Q,U,K,I,n:q.name,pn:q.parent.name,mn:M.name,map:M.map&&!it.flat?M.map.uuid:M.map&&!/PRINTED/.test(M.name)?M.map.uuid:null,x:c.x});if(M.map)(window.TX=window.TX||{})[M.map.uuid]=M.map});
 if(!L.length)throw Error('nothing '+it.sel);
 const parts=[];const run=(A,want)=>{const tot=A.reduce((a,o)=>a+o.I.length/3,0),out={p:[],n:[],u:[],k:[],i:[],m:[]};
  for(const o of A){let I=new Uint32Array(o.I);const leaf=/leaves|needles/.test(o.mn);
   if(leaf){ // keep some of the leaf cards and make those a little bigger
     const at={},Pn=o.P;const par=[...Array(Pn.length/3).keys()],f=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i};for(let i=0;i<I.length;i+=3){par[f(I[i])]=f(I[i+1]);par[f(I[i+1])]=f(I[i+2])}const g={};for(let i=0;i<Pn.length/3;i++)(g[f(i)]=g[f(i)]||[]).push(i);const ks=Object.keys(g),kp=new Set();let z=7;const sc=Math.min(1.5,Math.pow(it.leaf,-.42));for(const k of ks){z=(z*16807)%2147483647;if(z/2147483647>it.leaf)continue;kp.add(+k);const c=[0,0,0];for(const i of g[k])for(let a=0;a<3;a++)c[a]+=Pn[i*3+a]/g[k].length;for(const i of g[k])for(let a=0;a<3;a++)Pn[i*3+a]=c[a]+(Pn[i*3+a]-c[a])*sc}
     const J=[];for(let i=0;i<I.length;i+=3)if(kp.has(f(I[i])))J.push(I[i],I[i+1],I[i+2]);I=new Uint32Array(J)}
   else if(!it.each){const goal=Math.floor(it.high?Math.min(it.bark,I.length/3):Math.max(12,I.length/3*Math.min(1,want/tot)))*3;if(goal<I.length){I=S.simplify(I,new Float32Array(o.P),3,goal,.05,[])[0];if(I.length>goal*1.5){const r=S.simplifySloppy?S.simplifySloppy(I,new Float32Array(o.P),3,null,goal,.08):null;if(r&&r[0].length>goal*.3)I=r[0]}}}
   const mp=new Map();for(const i of I){let j=mp.get(i);if(j===undefined){j=out.p.length/3;mp.set(i,j);out.p.push(o.P[i*3],o.P[i*3+1],o.P[i*3+2]);out.n.push(o.Q[i*3],o.Q[i*3+1],o.Q[i*3+2]);out.u.push(o.U[i*2],o.U[i*2+1]);out.k.push(o.K[i*3],o.K[i*3+1],o.K[i*3+2]);out.m.push(o.map||'')}out.i.push(j)}}return out};
 if(it.each)return L.map(o=>run([o]));
 let rot=null,body=L;if(it.rotor){if(it.rotor!='top'){rot=L.filter(o=>o.n==it.rotor);body=L.filter(o=>o.n!=it.rotor)}else{ // cut the turning blades out by connected pieces, joined where points meet
   rot=[];body=[];for(const o of L){const key=new Map(),id=[];for(let i=0;i<o.P.length;i+=3){const k=o.P.slice(i,i+3).map(v=>v.toFixed(4)).join();if(!key.has(k))key.set(k,key.size);id.push(key.get(k))}const par=[...Array(key.size).keys()],f=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i};for(let i=0;i<o.I.length;i+=3){par[f(id[o.I[i]])]=f(id[o.I[i+1]]);par[f(id[o.I[i+1]])]=f(id[o.I[i+2]])}
    const B={};for(let i=0;i<id.length;i++){const k=f(id[i]),b=B[k]=B[k]||[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let a=0;a<3;a++){b[a*2]=Math.min(b[a*2],o.P[i*3+a]);b[a*2+1]=Math.max(b[a*2+1],o.P[i*3+a])}}
    const isR=k=>{const b=B[k];return b[2]>.17&&(b[1]-b[0]>.35||b[5]-b[4]>.35)&&b[3]-b[2]<.16&&b[4]>-.95};const A=[],D=[];for(let i=0;i<o.I.length;i+=3)(isR(f(id[o.I[i]]))?A:D).push(o.I[i],o.I[i+1],o.I[i+2]);window.DBG=Object.values(B).filter(b=>b[2]>.1).map(b=>b.map(v=>+v.toFixed(2)).join());if(A.length)rot.push({...o,I:A});body.push({...o,I:D})}}}
 const o=[run(body,it.tris)];if(rot)o.push(run(rot,1500));return o}'''
SHEET='''([ids,tile,cols,alpha,q])=>{const r=Math.ceil((ids.length+1)/cols),c=document.createElement('canvas');c.width=cols*tile;c.height=r*tile;const g=c.getContext('2d');if(!alpha){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}else{g.fillStyle='#fff';g.fillRect(0,0,tile,tile)}
 ids.forEach((id,k)=>{const t=TX[id],n=k+1,x=n%cols*tile,y=(n/cols|0)*tile,i=t.image,d=document.createElement('canvas');d.width=d.height=tile;const e=d.getContext('2d');if(!alpha){e.fillStyle='#fff';e.fillRect(0,0,tile,tile)}e.imageSmoothingQuality='high';e.drawImage(i,0,0,tile,tile);
  if(alpha){const D=e.getImageData(0,0,tile,tile),a=D.data;let s=[0,0,0],w=0;for(let j=0;j<a.length;j+=4)if(a[j+3]>128){s[0]+=a[j];s[1]+=a[j+1];s[2]+=a[j+2];w++}for(let j=0;j<a.length;j+=4)if(a[j+3]<30){a[j]=s[0]/w;a[j+1]=s[1]/w;a[j+2]=s[2]/w;a[j+3]=Math.max(a[j+3],1)}e.putImageData(D,0,0)}
  g.drawImage(d,x,y)});return[c.toDataURL('image/webp',q),cols,r]}'''
b64=lambda a:base64.b64encode(a.tobytes()).decode()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.set_default_timeout(280000);g.on('pageerror',lambda e:print('ERR',e));g.goto(f'http://127.0.0.1:{S.server_port}/look.html')
    g.add_script_tag(type='module',content="import{MeshoptSimplifier as s}from './meshopt_simplifier.js';window.S=s;window.okS=1");g.wait_for_function('window.okS')
    for name in (sys.argv[1:] or SETS):
        C=SETS[name];cur=None;ids=[];got={}
        for k,it in C['items'].items():
            if cur!=it['f']:g.evaluate('f=>go(f)',it['f']);cur=it['f']
            r=g.evaluate(JS,[it,C['tile']])
            if it.get('rotor')=='top' and '-v' in sys.argv:print(g.evaluate('DBG'))
            if it.get('each'):
                for n,o in enumerate(r):got[f'{k}{n}']=(it,[o])
            else:got[k]=(it,r)
            for o in r:
                for m in o['m']:
                    if m and m not in ids:ids.append(m)
        cols=4 if len(ids)>3 else 2;pic,cols,rows=g.evaluate(SHEET,[ids,C['tile'] if name!='town' else 512,cols,C.get('alpha',0),C['q']])
        if name=='air':   # no country's name on it, and dark glass
            from PIL import ImageStat;im=Image.open(io.BytesIO(base64.b64decode(pic.split(',')[1]))).convert('RGB');im.paste((14,22,26),(512,0,1024,512))
            for x0,y0,x1,y1 in((120,1892,420,1936),(120,1972,420,2030),(1416,272,1504,308)):
                L=sorted(im.crop((x0,y0,x1,y1)).getdata());im.paste(L[len(L)//2],(x0,y0,x1,y1))
            o=io.BytesIO();im.save(o,'WEBP',quality=84);pic='data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
        J={'pic':pic,'it':{}}
        for k,(it,r) in got.items():
            A=np.array(r[0]['p']).reshape(-1,3);lo,hi=A.min(0),A.max(0);sz=hi-lo
            sc=it['high']/sz[1] if 'high' in it else it['size']/max(sz[0],sz[2])
            if it.get('each'):sc=it['high']/1.0*(1/max(np.array(q[0]['p']).reshape(-1,3).ptp(0)[1] if hasattr(np.ndarray,'ptp') else np.ptp(np.array(q[0]['p']).reshape(-1,3),0)[1] for _,q in got.values() if _.get('each')))
            cx,cz=(lo[0]+hi[0])/2,(lo[2]+hi[2])/2
            if 'bark' in it:t=A[A[:,1]<lo[1]+sz[1]*.03];cx,cz=t[:,0].mean(),t[:,2].mean()
            ax=None
            if len(r)>1:
                q=np.array(r[1]['p']).reshape(-1,3);ax=[(q[:,0].min()+q[:,0].max())/2,q[:,1].mean(),(q[:,2].min()+q[:,2].max())/2]
                if it['rotor']=='top':h=q[q[:,1]>q[:,1].max()-.04];
                cx=ax[0]
            D=[]
            for n,o in enumerate(r):
                P=np.array(o['p']).reshape(-1,3);org=np.array([cx,lo[1],cz]) if n==0 else np.array(ax);P=(P-org)*sc;s=float(np.abs(P).max())/32000
                U=np.array(o['u']).reshape(-1,2);W=np.array([ids.index(m)+1 if m else 0 for m in o['m']]);k_=np.array(o['k']).reshape(-1,3)
                if name=='air':k_[W==0]=k_[W==0]*.12
                o['k']=k_.ravel().tolist();e=.004;U=e+U*(1-2*e);U=np.stack([(W%cols+U[:,0])/cols,(W//cols+U[:,1])/rows],1)
                assert len(P)<65536;D.append({'s':s,'p':b64((P/s).round().astype(np.int16)),'n':b64((np.array(o['n'])*127).round().clip(-127,127).astype(np.int8)),'u':b64((U*65535).round().astype(np.uint16)),'c':b64((np.array(o['k'])*255).round().clip(0,255).astype(np.uint8)),'i':b64(np.array(o['i'],np.uint16))})
            J['it'][k]=D
            if ax is not None:D[1]['at']=[0,round((ax[1]-lo[1])*sc,3),round((ax[2]-cz)*sc,3)]
            print(k,'size',(sz*sc).round(2).tolist(),'tris',[len(o['i'])//3 for o in r],D[-1].get('at',''))
        json.dump(J,open(OUT+name+'3d.json','w'),separators=(',',':'));print(name,len(ids),'pictures',os.path.getsize(OUT+name+'3d.json')//1024,'KB')
    b.close()
