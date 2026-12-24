# Leaf pictures photographed from real 3D twigs in Blender: a mango-like spray, a palm frond, jacaranda blossom, eucalyptus.
import bpy,math,random,sys,numpy as np
from mathutils import Vector,Matrix
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=False;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=1024;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.95,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.0;o=bpy.data.objects.new('c',c);o.location=(0,0,6);s.collection.objects.link(o);s.camera=o
    l=bpy.data.lights.new('l','SUN');l.energy=2.6;l.angle=.35;o=bpy.data.objects.new('l',l);o.rotation_euler=(.55,-.35,0);s.collection.objects.link(o);return s
def mat(n,c,tr=.35,ro=.45):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=ro
    if tr:
        t=m.node_tree;tn=t.nodes.new('ShaderNodeBsdfTranslucent');tn.inputs[0].default_value=(min(1,c[0]*1.7),min(1,c[1]*1.5),c[2]*.8,1);mx=t.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=tr;out=t.nodes['Material Output'];t.links.new(b.outputs[0],mx.inputs[1]);t.links.new(tn.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],out.inputs[0])
    return m
class M:
    def __init__(s):s.v=[];s.f=[];s.m=[]
    def leaf(s,p,d,up,L,W,mi,curl=.25,fold=.18,n=6):
        d=d.normalized();x=d.cross(up).normalized();z=x.cross(d);b=len(s.v)
        for i in range(n+1):
            t=i/n;w=W*math.sin(math.pi*min(1,t*.92+.05))**.8*(1-.25*t);c=p+d*L*t-z*curl*L*t*t
            for k in(-1,0,1):s.v.append(c+x*w*k+z*abs(k)*w*fold)
        for i in range(n):
            for k in(0,1):a=b+i*3+k;s.f.append((a,a+1,a+4,a+3));s.m.append(mi)
    def twig(s,P,r0,r1,mi,k=6):
        b=len(s.v);n=len(P)
        for i,p in enumerate(P):
            d=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized();x=d.orthogonal().normalized();y=d.cross(x);r=r0+(r1-r0)*i/(n-1)
            for j in range(k):a=j/k*math.tau;s.v.append(p+x*math.cos(a)*r+y*math.sin(a)*r)
        for i in range(n-1):
            for j in range(k):a=b+i*k+j;c=b+i*k+(j+1)%k;s.f.append((a,c,c+k,a+k));s.m.append(mi)
    def obj(s,mats):
        me=bpy.data.meshes.new('m');me.from_pydata(s.v,[],s.f);me.polygons.foreach_set('material_index',s.m);me.polygons.foreach_set('use_smooth',[True]*len(s.f))
        for m in mats:me.materials.append(m)
        o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o)
def rv(R,k=1):return Vector((R.uniform(-k,k),R.uniform(-k,k),R.uniform(-k,k)))
def spray(kind,out,seed=3):
    s=clear();R=random.Random(seed);m=M();Z=Vector((0,0,1));wood=mat('w',(.13,.085,.05),0,.8)
    if kind=='broad':
        ms=[wood]+[mat('l%d'%i,c) for i,c in enumerate([(.055,.13,.022),(.075,.17,.028),(.11,.215,.035),(.16,.25,.05)])]
        for i in range(15):
            a=i/15*math.tau+R.uniform(-.15,.15);l=R.uniform(.58,.80);P=[Vector((math.cos(a+.2*t)*l*t,math.sin(a+.2*t)*l*t,.10+.28*math.sin(t*2.4)*R.uniform(.7,1.2)+R.uniform(-.03,.03))) for t in[j/7 for j in range(8)]];m.twig(P,.014,.004,0)
            for j in range(1,8):
                for q in range(9):
                    d=(P[j]-P[j-1]).normalized();sd=d.cross(Z)*R.choice((-1,1));dr=(d*R.uniform(.1,.9)+sd*R.uniform(.3,1)+Vector((0,0,R.uniform(-.35,.5)))).normalized();p=P[j-1].lerp(P[j],R.random())
                    if p.xy.length>.74:continue
                    m.leaf(p,dr,(Z+rv(R,.45)).normalized(),R.uniform(.13,.21),R.uniform(.026,.040),R.choices((1,2,3,4),(4,5,3,1))[0],R.uniform(.05,.5))
    if kind=='jaca':
        ms=[wood]+[mat('l%d'%i,c,.4,.6) for i,c in enumerate([(.20,.13,.46),(.27,.19,.60),(.36,.27,.70),(.46,.38,.78),(.08,.16,.03)])]
        for i in range(26):
            a=i*2.4;rr=math.sqrt((i+.5)/26)*.66;c=Vector((math.cos(a)*rr,math.sin(a)*rr,.05+.35*(1-rr*rr)));m.twig([c*.35,c*.7+Vector((0,0,.03)),c],.012,.005,0)
            for q in range(60):
                p=c+Vector((R.gauss(0,.075),R.gauss(0,.075),R.gauss(0,.07)));d=(p-c+Vector((0,0,.05))+rv(R,.05)).normalized();m.leaf(p,d,(Z+rv(R,.8)).normalized(),R.uniform(.045,.07),R.uniform(.018,.028),R.choices((1,2,3,4),(3,5,4,2))[0],R.uniform(.1,.6),.5,4)
            for q in range(5):p=c+rv(R,.12);m.leaf(p,rv(R)+Z*.2,Z,R.uniform(.05,.09),.012,5,.2,.1,3)
    if kind=='euca':
        ms=[wood]+[mat('l%d'%i,c) for i,c in enumerate([(.075,.135,.06),(.10,.17,.075),(.14,.21,.10),(.20,.25,.12)])]
        for i in range(19):
            a=i/19*math.tau+R.uniform(-.2,.2);l=R.uniform(.42,.84);P=[Vector((math.cos(a)*l*t,math.sin(a)*l*t-.10*t*t,.06+.25*math.sin(t*2.2))) for t in[j/7 for j in range(8)]];m.twig(P,.010,.003,0)
            for j in range(1,8):
                for q in range(8):
                    d=(P[j]-P[j-1]).normalized();p=P[j-1].lerp(P[j],R.random());dr=(d*.6+rv(R,.8)+Vector((0,-.35,-.1))).normalized()
                    if p.xy.length>.78:continue
                    m.leaf(p,dr,(Z+rv(R,.6)).normalized(),R.uniform(.14,.23),R.uniform(.011,.017),R.choices((1,2,3,4),(3,5,4,1))[0],R.uniform(.1,.5),.1)
    if kind=='frond':
        ms=[mat('w',(.30,.27,.10),0,.6)]+[mat('l%d'%i,c,.3) for i,c in enumerate([(.045,.11,.02),(.065,.145,.025),(.10,.19,.035),(.20,.22,.06)])]
        P=[Vector((0,-1+2*t*.985,.04*math.sin(t*3))) for t in[j/24 for j in range(25)]];m.twig(P,.022,.003,0,8)
        for i in range(74):
            t=.05+.95*i/74;y=-1+2*t*.97;L=(math.sin(min(1,t*1.02+.14)*2.8)*.84+.12)*.98
            for q in(-1,1):d=Vector((q*1.0,.34+.55*t+R.uniform(-.05,.05),.16+R.uniform(-.08,.05)));m.leaf(Vector((0,y,.02)),d,(Z+rv(R,.25)).normalized(),L*R.uniform(.92,1.03),.0155,R.choices((1,2,3,4),(4,5,3,.5))[0],R.uniform(.18,.34),.35,8)
    m.obj(ms);s.render.filepath=out;bpy.ops.render.render(write_still=True)
for k in('broad','frond','jaca','euca'):spray(k,'/home/claude/mk/leaf_%s.png'%k)
