# The bronze man of the fountain, our own sculpt: arms held out and down, palms open, head back. Smooth blend of round shapes, then thinned out.
import numpy as np,json,sys,math
from skimage.measure import marching_cubes
import fast_simplification as fs
h=.011;X=np.arange(-.88,.89,h);Y=np.arange(-.05,1.95,h);Z=np.arange(-.32,.36,h);gx,gy,gz=np.meshgrid(X,Y,Z,indexing='ij');F=np.full(gx.shape,9.,np.float32)
def smin(a,b,k):
    q=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*q-k*q*(1-q)
def cut(lo,hi):
    return tuple(slice(max(0,int((l-o)/h)),max(1,int((u-o)/h)+1)) for l,u,o in zip(lo,hi,(X[0],Y[0],Z[0])))
def cap(a,b,ra,rb,k=.03):
    global F;a,b=np.array(a,float),np.array(b,float);m=max(ra,rb)+.09;s=cut(np.minimum(a,b)-m,np.maximum(a,b)+m);p=[g[s] for g in(gx,gy,gz)];d=b-a;t=np.clip(sum((p[i]-a[i])*d[i] for i in range(3))/(d@d),0,1);D=np.sqrt(sum((p[i]-a[i]-t*d[i])**2 for i in range(3)))-(ra+(rb-ra)*t);F[s]=smin(F[s],D,k)
def ell(c,r,k=.035,rx=0):
    global F;m=max(r)+.09;s=cut(np.array(c)-m,np.array(c)+m);x,y,z=gx[s]-c[0],gy[s]-c[1],gz[s]-c[2]
    if rx:cs,sn=math.cos(rx),math.sin(rx);y,z=y*cs+z*sn,-y*sn+z*cs
    k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2);k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2);F[s]=smin(F[s],k0*(k0-1)/np.maximum(k1,1e-6),k)
# x side, y up, z forward
for s in(-1,1):
    cap((s*.085,.92,0),(s*.09,.52,.0),.086,.055);ell((s*.092,.76,.03),(.066,.15,.062));cap((s*.09,.52,0),(s*.092,.09,-.035),.052,.034);ell((s*.094,.36,-.045),(.05,.105,.05));ell((s*.09,.51,.022),(.045,.05,.04))
    cap((s*.095,.045,-.045),(s*.115,.024,.135),.036,.026,.025);ell((s*.112,.022,.12),(.044,.022,.05),.02)
    ell((s*.205,1.455,-.005),(.072,.078,.07));cap((s*.21,1.45,0),(s*.40,1.235,.035),.05,.041);ell((s*.30,1.36,.02),(.055,.07,.05));cap((s*.40,1.235,.035),(s*.60,1.125,.12),.042,.026);ell((s*.46,1.21,.055),(.06,.04,.04))
    ell((s*.665,1.10,.155),(.055,.018,.046),.02)
    for i in range(4):
        o=i-1.5;cap((s*.70,1.098,.158+o*.022),(s*.79-s*.012*abs(o),1.088,.185+o*.036),.0125,.0095,.012)
    cap((s*.645,1.105,.19),(s*.685,1.125,.255),.0135,.010,.012)
    ell((s*.078,1.375,.072),(.088,.06,.05),.02);ell((s*.10,1.33,-.075),(.078,.13,.045));ell((s*.045,1.17,.083),(.04,.04,.022),.012);ell((s*.045,1.085,.08),(.038,.036,.022),.012);ell((s*.045,1.01,.078),(.036,.04,.022),.012);ell((s*.062,.895,-.07),(.075,.085,.07))
ell((0,1.38,-.005),(.165,.16,.10));ell((0,1.20,0),(.128,.15,.083));ell((0,1.04,0),(.122,.12,.082));ell((0,.94,-.005),(.142,.09,.092));cap((-.15,1.50,-.015),(.15,1.50,-.015),.042,.042,.05)
cap((0,1.50,-.01),(0,1.635,-.03),.052,.047);ell((0,1.72,-.05),(.074,.105,.088),.03,-.9);ell((0,1.775,.0),(.05,.06,.045),.03,-.9);ell((0,1.822,.005),(.012,.02,.018),.012);ell((0,1.745,.045),(.03,.03,.026),.02)
for s in(-1,1):ell((s*.075,1.71,-.055),(.012,.03,.022),.01);ell((s*.026,1.807,-.022),(.018,.012,.012),.012)
# cloth round the hips, with folds
ang=np.arctan2(gz,gx);R=np.sqrt((gx/1.0)**2+(gz/.72)**2);top=1.0+.012*np.sin(ang*2);bot=.80+.05*np.abs(np.sin(ang))+.012*np.sin(ang*9);R0=.168+.007*np.sin(ang*13+gy*26)+.02*(1-gy);cl=np.maximum(np.maximum(R-R0,gy-top),bot-gy)*.8;F=np.minimum(F,cl);ell((-.155,.97,.03),(.03,.045,.04),.02)
v,f,n,_=marching_cubes(F,0,spacing=(h,)*3);v+=[X[0],Y[0],Z[0]];v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=5200)
t=v2[f2];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
if (fn*(t.mean(1)-v2.mean(0))).sum()<0:f2=f2[:,::-1];fn=-fn
N=np.zeros_like(v2);[np.add.at(N,f2[:,k],fn) for k in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
print('tris',len(f2),'height',v2[:,1].min(),v2[:,1].max());json.dump({'p':(v2*1000).round().astype(int).ravel().tolist(),'n':(N*100).round().astype(int).ravel().tolist(),'i':f2.ravel().tolist()},open(sys.argv[-1],'w'),separators=(',',':'))
