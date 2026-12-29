# python3 ks.py out.jpg hour "x,y,z,tx,ty,tz,fov" ...   (y is height above ground at x,z; ty above ground at target; T,x,z,h = straight down)
import sys,io,base64
sys.argv_=sys.argv[:];args=sys.argv[1:];sys.argv=['x','A']
src=open('/home/claude/film/film.py').read().split("    d=g.evaluate(")[0].replace("pv=len(sys.argv)>2 and","pv=True or").replace("(640,360)","(1120,630)")
src+='''
    from PIL import Image
    g.evaluate("""async h=>{FM.base(h);if(typeof openTown=='function'){await m3('town');await openTown();await m3('tree');growTrees()}m3T=-1}""",float(args[1]))
    ims=[]
    for a in args[2:]:
        u=g.evaluate("""a=>{const h=(x,z)=>walkY(x,z);FM.cam=null;let f;if(a[0]=='T'){const[x,z,w]=a.slice(2).split(',').map(Number);P.x=x;P.z=z;f=()=>{cam.near=20;cam.far=3000;cam.fov=20;cam.position.set(x,H(x,z)+w/2/Math.tan(10*Math.PI/180)/cam.aspect,z+.01);cam.up.set(0,0,-1);cam.lookAt(x,H(x,z),z);cam.up.set(0,1,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()}}else{const[x,y,z,tx,ty,tz,fv]=a.split(',').map(Number);P.x=x;P.z=z;f=()=>{cam.near=.3;cam.fov=fv||50;cam.position.set(x,H(x,z)+y,z);cam.lookAt(tx,H(tx,tz)+ty,tz);cam.updateProjectionMatrix();cam.updateMatrixWorld()}}P.car=null;P.body.hide=true;P.y=H(P.x,P.z);window.KC=f;FM.cam=f;if(a[0]=='T'&&scene.fog)scene.fog.far=scene.fog.near=1e6,scene.fog.density=0;for(let i=0;i<5;i++)step(1/30);FM.paint?FM.paint():paint();const u=ren.domElement.toDataURL('image/jpeg',.9);return u}""",a)
        ims.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))))
    n=len(ims);W=1120;Hh=630;c=1 if n==1 else 2
    S=Image.new('RGB',(W*c,Hh*((n+c-1)//c)));[S.paste(m,(i%c*W,i//c*Hh)) for i,m in enumerate(ims)];S.save(args[0],quality=88);print('ok',g.errs[:4]);b.close()
'''
exec(src)
