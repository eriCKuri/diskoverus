import sys
sys.argv=['x','A']
src=open('/home/claude/film/film.py').read().split("    d=g.evaluate(")[0].replace("pv=len(sys.argv)>2 and","pv=True or").replace("(640,360)","(1120,630)")
src+='''
    from PIL import Image
    ims=[]
    def shot():ims.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("()=>{for(let i=0;i<8;i++)step(1/30);FM.cam=null;FM.paint();return ren.domElement.toDataURL('image/jpeg',.9)}").split(',')[1]))))
    print(g.evaluate("""()=>{FM.base(15);const d=DOORS.find(q=>q.id=='audi');P.car=null;P.x=d.x+Math.sin(d.a)*2.4;P.z=d.z+Math.cos(d.a)*2.4;P.y=walkY(P.x,P.z);window.DD=d;const s=Math.sin(d.a),c=Math.cos(d.a);FM.cam=()=>{cam.fov=55;cam.position.set(d.x+s*11+4,P.y+2.4,d.z+c*11);cam.lookAt(d.x,P.y+2,d.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()};return[d.x,d.z,P.y,solidTop(P.x,P.z)]}"""));
    ims.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("()=>{for(let i=0;i<6;i++)step(1/30);FM.paint();return ren.domElement.toDataURL('image/jpeg',.9)}").split(',')[1]))))
    print(g.evaluate("()=>{const L=doorsNear().filter(q=>/audi/.test(q.label));visAt('audi',{x:DD.x,z:DD.z,a:DD.a,n:DD.n});return[L.length,VIS.k,visReach().map(q=>q.label)]}"))
    for c in["r.x+.6,r.y+1.8,r.z+6.6,r.x-1,r.y+2.6,r.z-11","r.x-3,r.y+3,r.z-10,r.x+2,r.y+6,r.z+14","r.x+14,r.y+9,r.z+18,r.x,r.y+3,r.z-8"]:
        ims.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("""c=>{const r=VIS.r,v=eval('['+c+']');cam.near=.2;FM.cam=()=>{};visCam=()=>{};for(let i=0;i<4;i++)step(1/30);cam.fov=62;cam.position.set(...v.slice(0,3));cam.lookAt(...v.slice(3));cam.updateProjectionMatrix();cam.updateMatrixWorld();FM.paint();return ren.domElement.toDataURL('image/jpeg',.9)}""",c).split(',')[1]))))
    print(g.evaluate("()=>{P.x=VIS.r.x;P.z=VIS.r.z-8;const L=visReach();const s=L.find(q=>q.id=='stage');const m0=save.money;s.run();for(let i=0;i<20;i++)step(1/30);const o=[save.money-m0,VIS.r.show];leaveVisit();return[...o,P.y,walkY(P.x,P.z)]}"),g.errs[:3])
    S=Image.new('RGB',(2240,1260));[S.paste(m,(i%2*1120,i//2*630)) for i,m in enumerate(ims)];S.save('/home/claude/w/aud.jpg',quality=88);b.close()
'''
exec(src)
