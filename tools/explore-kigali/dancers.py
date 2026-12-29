# The bronze dancers and drummer of the Sonatube roundabout, our own sculpt after Kuri's photographs: smooth round shapes blended together, then thinned out.
#   python3 dancers.py dancer|drummer out.json
import numpy as np,json,sys,math
from skimage.measure import marching_cubes
import fast_simplification as fs
h=.014;X=np.arange(-.95,.96,h);Y=np.arange(-.05,2.25,h);Z=np.arange(-.62,.75,h);gx,gy,gz=np.meshgrid(X,Y,Z,indexing='ij');F=np.full(gx.shape,9.,np.float32)
def smin(a,b,k):q=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*q-k*q*(1-q)
def cut(lo,hi):return tuple(slice(max(0,int((l-o)/h)),max(1,int((u-o)/h)+1)) for l,u,o in zip(lo,hi,(X[0],Y[0],Z[0])))
def cap(a,b,ra,rb,k=.035):
    global F;a,b=np.array(a,float),np.array(b,float);m=max(ra,rb)+.1;s=cut(np.minimum(a,b)-m,np.maximum(a,b)+m);p=[g[s] for g in(gx,gy,gz)];d=b-a;t=np.clip(sum((p[i]-a[i])*d[i] for i in range(3))/(d@d),0,1);D=np.sqrt(sum((p[i]-a[i]-t*d[i])**2 for i in range(3)))-(ra+(rb-ra)*t);F[s]=smin(F[s],D,k)
def ell(c,r,k=.04):
    global F;m=max(r)+.1;s=cut(np.array(c)-m,np.array(c)+m);x,y,z=gx[s]-c[0],gy[s]-c[1],gz[s]-c[2];k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2);k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2);F[s]=smin(F[s],k0*(k0-1)/np.maximum(k1,1e-6),k)
def head(x,y,z,tilt=0):
    cap((x,y-.20,z-.01),(x+tilt*.3,y-.06,z),.050,.048);ell((x+tilt,y+.02,z),(.078,.108,.092),.03);ell((x+tilt,y-.045,z+.035),(.05,.05,.045),.03);ell((x+tilt,y+.012,z+.092),(.013,.026,.018),.012);ell((x+tilt,y-.03,z+.088),(.026,.013,.014),.01);ell((x+tilt,y+.035,z+.078),(.045,.012,.016),.014)
    for s in(-1,1):ell((x+tilt+s*.078,y+.005,z-.005),(.012,.028,.02),.01)
def hand(p,d,up=0):
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d);n=np.cross(d,[0,0,1]);n/=np.linalg.norm(n)+1e-6;e=np.cross(d,n);cap(p,p+d*.06,.026,.032,.02)
    for i in range(4):o=(i-1.5)*.019;cap(p+d*.07+n*o,p+d*.155+n*o*1.6,.011,.0085,.01)
    cap(p+d*.03+n*.03,p+d*.085+n*.07,.012,.009,.01)
kind=sys.argv[1]
if kind=='dancer':                                                    # one arm high like the horns of the inyambo, a wide wrapped skirt, bells at the ankles
    for s,fx,fz,lift in((-1,-.13,.10,0),(1,.16,-.10,.05)):
        cap((s*.09,.94,0),(fx,.52+lift,fz+.09),.092,.062);cap((fx,.52+lift,fz+.09),(fx,.10+lift,fz-.02),.058,.034);ell((fx,.36+lift,fz+.0),(.052,.11,.056));cap((fx,.05+lift,fz-.05),(fx+s*.02,.03,fz+.14),.036,.024,.025)
        for y in(.13,.17):ell((fx,y+lift,fz-.015),(.062,.020,.062),.012)
    ell((0,1.02,0),(.155,.13,.12));ell((0,1.18,.0),(.112,.15,.085));ell((0,1.36,-.005),(.150,.14,.098))
    for s in(-1,1):ell((s*.070,1.36,.075),(.060,.058,.052),.03)
    cap((-.16,1.46,0),(.16,1.46,0),.046,.046,.05)
    cap((-.185,1.455,0),(-.46,1.64,.04),.046,.036);cap((-.46,1.64,.04),(-.60,1.93,.03),.035,.024);hand((-.61,1.95,.03),(-.35,.9,.05))
    cap((.185,1.455,0),(.46,1.60,.05),.046,.036);cap((.46,1.60,.05),(.68,1.84,.07),.035,.024);hand((.69,1.86,.07),(.6,.75,.05))
    head(0,1.70,.01,.02);ell((.03,1.80,-.05),(.085,.055,.085),.02);cap((-.06,1.775,.055),(.10,1.785,.05),.014,.014,.012)
    a=np.arctan2(gz,gx);R=np.sqrt(gx**2+(gz/.86)**2);t=np.clip((1.06-gy)/.56,0,1);R0=.150+.20*t**.8+.016*np.sin(a*9+gy*7)*t+.01*np.sin(a*4);lo=.50+.05*np.sin(a*2+1);sk=np.maximum(np.maximum(R-R0,gy-1.06),lo-gy)*.75;F=np.minimum(F,sk)
    sash=np.abs(gx*.62-(gy-1.30)*.55)-.045;bd=F-.014;F=np.minimum(F,np.maximum(np.maximum(bd,sash),np.maximum(gy-1.50,1.02-gy))*.8)
else:                                                                  # stands behind a tall drum, sticks lifted, a long grass headdress
    for s in(-1,1):
        cap((s*.09,.92,-.12),(s*.17,.50,-.02),.088,.060);cap((s*.17,.50,-.02),(s*.16,.09,-.16),.056,.034);ell((s*.165,.35,-.12),(.05,.11,.055));cap((s*.16,.045,-.19),(s*.20,.03,0),.036,.024,.025)
    ell((0,.98,-.12),(.145,.12,.115));ell((0,1.17,-.09),(.125,.16,.088));ell((0,1.37,-.07),(.178,.155,.108));cap((-.17,1.48,-.08),(.17,1.48,-.08),.05,.05,.05)
    for s in(-1,1):ell((s*.082,1.38,.012),(.085,.058,.045),.025)
    cap((-.20,1.47,-.07),(-.42,1.27,.06),.056,.044);cap((-.42,1.27,.06),(-.34,1.40,.30),.042,.028);cap((.20,1.47,-.07),(.43,1.36,.04),.056,.044);cap((.43,1.36,.04),(.36,1.66,.20),.042,.028)
    ell((-.335,1.41,.32),(.038,.034,.042),.015);ell((.355,1.69,.21),(.038,.042,.036),.015);cap((-.37,1.45,.24),(-.13,1.20,.52),.014,.016,.008);cap((.39,1.76,.12),(.20,1.60,.50),.014,.016,.008)
    head(0,1.72,-.03);cap((-.075,1.785,.03),(.075,1.785,.03),.016,.016,.012)
    for i in range(22):a=math.pi*(i/21);x=math.cos(a);cap((x*.07,1.80,-.06),(x*.27,1.86+.24*math.sin(a),-.13-.16*math.sin(a)),.024,.010,.014)
    a=np.arctan2(gz+.12,gx);R=np.sqrt(gx**2+((gz+.12)/.82)**2);t=np.clip((1.02-gy)/.42,0,1);sk=np.maximum(np.maximum(R-(.152+.06*t+.012*np.sin(a*10)*t),gy-1.02),.62-gy)*.8;F=np.minimum(F,sk)
    r=np.sqrt(gx**2+(gz-.42)**2);prof=.150+.075*np.clip((gy-.05)/1.05,0,1)**.7;dr=np.maximum(np.maximum(r-prof,gy-1.12),-gy)*.9;F=np.minimum(F,dr)
    F=np.minimum(F,np.maximum(np.abs(r-(prof+.006))-.014,np.abs(gy-1.09)-.022)*.9)
    ang=np.arctan2(gz-.42,gx)
    for sg in(-1,1):F=np.minimum(F,np.maximum(np.abs(r-prof)-.012,np.abs(np.sin(ang*6+sg*gy*9))*.10-.012)*np.where((gy>.12)&(gy<1.07),.8,9)+np.where((gy>.12)&(gy<1.07),0,1))
v,f,n,_=marching_cubes(F,0,spacing=(h,)*3);v+=[X[0],Y[0],Z[0]];v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=3600)
t=v2[f2];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
if (fn*(t.mean(1)-v2.mean(0))).sum()<0:f2=f2[:,::-1];fn=-fn
N=np.zeros_like(v2);[np.add.at(N,f2[:,k],fn) for k in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
print(kind,'tris',len(f2),'height',round(float(v2[:,1].max()),2));json.dump({'p':(v2*1000).round().astype(int).ravel().tolist(),'n':(N*100).round().astype(int).ravel().tolist(),'i':f2.ravel().tolist()},open(sys.argv[2],'w'),separators=(',',':'))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;from mpl_toolkits.mplot3d.art3d import Poly3DCollection
g=plt.figure(figsize=(8,7))
for i,az in enumerate((90,30)):
    a=g.add_subplot(1,2,i+1,projection='3d');L=np.array([.4,.6,.7]);L/=np.linalg.norm(L);nn=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-9);c=.35+.6*np.clip(nn@L,0,1);a.add_collection3d(Poly3DCollection(v2[f2][:,:,[0,2,1]],facecolors=np.c_[c*.75,c*.5,c*.3]));a.set_xlim(-1,1);a.set_ylim(-1,1);a.set_zlim(0,2.2);a.set_box_aspect((1,1,1.1));a.view_init(8,az);a.axis('off')
plt.tight_layout();plt.savefig('/home/claude/rec/'+kind+'.jpg',dpi=80)
