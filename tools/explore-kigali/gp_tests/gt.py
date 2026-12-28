import sys,json,struct,math
sys.path.insert(0,'/home/claude/w')
from t import *
lat,lon,h=math.radians(-1.9555),math.radians(30.0835),1450.
a=6378137.;e2=6.69437999014e-3;N=a/math.sqrt(1-e2*math.sin(lat)**2);sl,cl,so,co=math.sin(lat),math.cos(lat),math.sin(lon),math.cos(lon)
pos=[(N+h)*cl*co,(N+h)*cl*so,(N*(1-e2)+h)*sl];E=[-so,co,0,0];Nn=[-sl*co,-sl*so,cl,0];U=[cl*co,cl*so,sl,0]
TR=E+Nn+U+pos+[1]
def quad(x0,x1,z0,z1,y):return[x0,y,z0,x0,y,z1,x1,y,z1,x0,y,z0,x1,y,z1,x1,y,z0]
V=[quad(-1500,1500,-1500,1500,0),quad(90,110,-10,10,30),quad(-10,10,-110,-90,30)];C=[[.3,.6,.3,1],[1,0,0,1],[0,0,1,1]]
bin_=b''.join(struct.pack('<%df'%len(v),*v) for v in V);acc=[];bv=[];o=0
for v in V:
    xs=[v[i::3] for i in range(3)];acc.append(dict(bufferView=len(bv),componentType=5126,count=len(v)//3,type='VEC3',min=[min(q) for q in xs],max=[max(q) for q in xs]));bv.append(dict(buffer=0,byteOffset=o,byteLength=len(v)*4));o+=len(v)*4
g_=dict(asset=dict(version='2.0',copyright='Test Maps Data'),scene=0,scenes=[dict(nodes=[0,1,2])],nodes=[dict(mesh=i,name=n) for i,n in enumerate(('ground','east','north'))],meshes=[dict(primitives=[dict(attributes=dict(POSITION=i),material=i)]) for i in range(3)],materials=[dict(pbrMetallicRoughness=dict(baseColorFactor=c),doubleSided=True) for c in C],accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(bin_))])
j=json.dumps(g_).encode();j+=b' '*(-len(j)%4);glb=struct.pack('<III',0x46546C67,2,28+len(j)+len(bin_))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bin_),0x004E4942)+bin_
root=dict(asset=dict(version='1.0'),geometricError=1e6,root=dict(boundingVolume=dict(sphere=[0,0,0,6e3]),transform=TR,geometricError=10,refine='REPLACE',content=dict(uri='/v1/3dtiles/a.glb?session=S1')))
seen=[]
def fake(r):
    u=r.request.url;seen.append(u.split('googleapis.com')[1]);hd={'access-control-allow-origin':'*'}
    if BAD:return r.fulfill(status=403,headers=hd,body='{}')
    r.fulfill(status=200,headers=hd,content_type='application/json' if 'root.json' in u else 'model/gltf-binary',body=json.dumps(root).encode() if 'root.json' in u else glb)
with sync_playwright() as p:
    for case in('nokey','good','bad'):
        BAD=case=='bad';seen.clear();b,g=start(p,1000,700);g.route('**/tile.googleapis.com/**',fake)
        if case!='nokey':g.route('**/tiles-key.txt',lambda r:r.fulfill(status=200,body='TESTKEY_not_a_real_one_000'));g.reload()
        g.wait_for_function("window.__ready",timeout=240000);g.evaluate("()=>{window.requestAnimationFrame=f=>{if(f.name=='frame'){window.__f=f;return 1}return setTimeout(f,16)}}");g.wait_for_timeout(700)
        g.evaluate("()=>{play('explore',null,0,1);$('title').style.display='none';putPlayer(0,0);step(.03)}")
        print(case,'button',g.evaluate("()=>!!document.getElementById('g3d')"),'bundle loaded',g.evaluate("()=>!!window.GTILES"),'google calls',len(seen))
        if case=='nokey':b.close();continue
        g.evaluate("()=>{$('g3d').onclick()}")
        for i in range(40):g.evaluate("()=>{step(.05);TILES||0}");g.wait_for_timeout(250);
        # tiles need updates while starting
        print(g.evaluate("""()=>{const o={on:!!TILES,toast:$('toast').textContent,btn:$('g3d').textContent,credit:$('gcred').textContent,show:!$('gcred').hidden};if(TILES){step(.05);const q={};scene.traverse(m=>{if(m.name=='east'||m.name=='north'||m.name=='ground'){m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new V3());m.updateWorldMatrix(true,false);c.applyMatrix4(m.matrixWorld);q[m.name]=c.toArray().map(v=>+v.toFixed(1))}});o.q=q;o.H=[H(0,0),H(P.x,P.z),P.x,P.z]}return o}"""),seen[:3])
        if case=='good':
            g.evaluate("()=>{$('hud').style.display='none';paint()}");g.screenshot(path='/home/claude/w/gt.jpg',type='jpeg',quality=80)
            g.evaluate("()=>{$('g3d').onclick();step(.05)}");print('off again',g.evaluate("()=>[!!TILES,$('gcred').hidden,LOCAL[0].layers.mask]"))
        print('errors',g.errs[:4]);b.close()
