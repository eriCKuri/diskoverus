# walks a person through a hotel with the game's own walking rules. python3 walkin.py out.jpg pin|rad
import sys,io,base64
args=sys.argv[1:];HOUR=float(args[2]) if len(args)>2 else 11;sys.argv=['x','A']
src=open('/home/claude/film/film.py').read().split("    d=g.evaluate(")[0].replace("pv=len(sys.argv)>2 and","pv=True or").replace("(640,360)","(1120,630)")
src+='''
    from PIL import Image
    g.evaluate("""async h=>{FM.base(h);const t=await(await fetch('game.js')).text(),i=t.indexOf('function camera(dt){'),nl=String.fromCharCode(10),j=t.indexOf(nl+'}'+nl,i);window.camR=(0,eval)('('+t.slice(i,j+2).replace('function camera','function')+')');FM.real=1}""",HOUR);ims=[]
    WALK="""([pts,py])=>{P.car=null;window.FASTDOOR=1;const out=[];if(py)[P.x,P.z,P.y]=py;for(const[n,x,z,y]of pts){let k=0,st=0,lx=P.x,lz=P.z;while(Math.hypot(x-P.x,z-P.z)>.45&&k<900){k++;const a=Math.atan2(x-P.x,z-P.z);WORLD.py=P.y;const o=pushOut(P.x+Math.sin(a)*.1,P.z+Math.cos(a)*.1,.38);WORLD.py=undefined;P.x=o[0];P.z=o[1];P.a=a;P.y=standY(P.x,P.z,1/30);if(k%30==0){if(Math.hypot(P.x-lx,P.z-lz)<.6){st=1;break}lx=P.x;lz=P.z}}for(let i=0;i<40;i++)P.y=standY(P.x,P.z,1/30);out.push([n,st||k>=900?'STUCK':'ok',+P.x.toFixed(1),+P.z.toFixed(1),+P.y.toFixed(2),y===undefined?'':Math.abs(P.y-y)<.35?'height ok':'HEIGHT '+y,P.wet?'in water':'']);}return out}"""
    def shot(yaw,pitch=.14):
        ims.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("""([a,p])=>{P.car=null;playing=true;paused=false;camYaw=a;FM.cam=()=>{camYaw=a;camPitch=p;camFree=9;player(1/60);camR(1/30);cam.updateMatrixWorld()};camPitch=p;camFree=9;P.body.hide=false;P.body.ph=1;let W=P.wet;P.body.v=0;for(let i=0;i<30;i++){camYaw=a;camPitch=p;camFree=9;step(1/30)}FM.paint?FM.paint():paint();return ren.domElement.toDataURL('image/jpeg',.9)}""",[yaw,pitch]).split(',')[1]))))
'''+open('/home/claude/w/'+args[1]+'_route.py').read()+'''
    n=len(ims)
    if not n:b.close();raise SystemExit
    S=Image.new('RGB',(2240,630*((n+1)//2)));[S.paste(m,(i%2*1120,i//2*630)) for i,m in enumerate(ims)];S.save(args[0],quality=86);print(g.errs[:4]);b.close()
'''
exec(src)
