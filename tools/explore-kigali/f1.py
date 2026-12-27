# The grand prix car, modelled from zero: one blended body, thin wings, real suspension, soft shadows baked in.
import numpy as np,json,base64,sys
from skimage.measure import marching_cubes
import fast_simplification as fs
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.interpolate import PchipInterpolator as PC
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
A=lambda *a:np.array(a,float)
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
smin=lambda a,b,k:np.minimum(a,b)-np.maximum(k-np.abs(a-b),0)**2/(4*k)
smax=lambda a,b,k:np.maximum(a,b)+np.maximum(k-np.abs(a-b),0)**2/(4*k)
# Kuri's sheet, in metres. y=0 is the road; the sheet measures heights from the underside of the car, which rides GC above the road.
GC=.030;SPEC=dict(wheelbase=3.400,length=5.630,width=1.900,height=.950,front_wing=1.950,floor=1.400,rear_wing=1.230,rear_wing_top=.910,front_overhang=1.225,rear_overhang=1.005,clearance=GC,tyre_f=.305,tyre_r=.405,tyre_d=.720)
CAMB=(.040,.018)      # front and rear camber, in radians: must match racecar.js
WH=[(.950-.1525-.36*np.sin(CAMB[0]),.36,1.70,.305),(.950-.2025-.36*np.sin(CAMB[1]),.36,-1.70,.405)]
class F1:
    def __init__(s,h=.0095,lite=0):
        s.h=h;s.lite=lite;s.o=A(-.04,-.01,-2.55);n=[int(1.0/h),int(1.08/h),int(5.45/h)];s.ax=[(s.o[i]+np.arange(n[i])*h).astype(np.float32) for i in range(3)];s.B=np.full(n,9,np.float32);s.parts=[];s.dep={}
    # a tube of changing cross section along z: rows of z, centre x, half width, bottom, top, squareness
    def loft(s,R,k=.03,sq2=None):
        R=np.array(sorted(R),float);x,y,z=s.ax;zz=np.clip(z,R[0,0],R[-1,0]);c=[PC(R[:,0],R[:,i])(zz).astype(np.float32) for i in range(1,6)];xc,a,y0,y1,n=c;b=(y1-y0)/2;yc=(y0+y1)/2
        X=np.abs((x[:,None]-xc[None])/a[None])[:,None,:];Y=np.abs((y[:,None]-yc[None])/b[None])[None,:,:];q=(np.maximum(X,1e-5)**n+np.maximum(Y,1e-5)**n)**(1/n);m=np.minimum(a,b);f=(q-1)*m
        e=np.maximum(R[0,0]-z,z-R[-1,0]);return smax(f.astype(np.float32),np.broadcast_to(e,f.shape).astype(np.float32),k)
    def add(s,P,N,I,k=None,c=None,l='paint',uv=None,both=False):
        P=np.asarray(P,float);N=np.asarray(N,float);N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);I=np.asarray(I).reshape(-1,3)
        f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);ok=np.linalg.norm(f,axis=1)>1e-10;I=I[ok];f=f[ok];bad=(f*N[I].sum(1)).sum(1)<0;I[bad]=I[bad][:,[0,2,1]]
        uv=np.full((len(P),2),-1.) if uv is None else np.asarray(uv,float);K=np.broadcast_to(np.asarray(1 if k is None else k,float),(len(P),)).copy()
        s.parts.append([l,P,N,I,K,c,uv])
        if both:
            u=uv.copy();s.parts.append([l,P*[-1,1,1],N*[-1,1,1],I[:,[0,2,1]],K,c,u])
    def grid(s,G,closed_u=False,flip=False,**kw):      # a sheet of points m x n x 3
        G=np.asarray(G,float);m,n=G.shape[:2]
        du=np.gradient(G,axis=0) if m>1 else 0
        if closed_u:du=np.roll(G,-1,0)-np.roll(G,1,0)
        dv=np.gradient(G,axis=1);N=np.cross(du,dv).reshape(-1,3);N=-N if flip else N;I=[]
        for i in range(m if closed_u else m-1):
            for j in range(n-1):a=i*n+j;b=((i+1)%m)*n+j;I+=[[a,b,a+1],[a+1,b,b+1]]
        s.add(G.reshape(-1,3),N,I,**kw)
    def tube(s,P,r,n=10,up=(0,1,0),both=False,cap=True,**kw):   # r = radius, or (across, up) for a flat aero section; may change along the way
        P=np.asarray(P,float);n=max(4,n//2) if s.lite else n
        if len(P)>2:
            t=np.linspace(0,1,len(P));u=np.linspace(0,1,(len(P)*2 if s.lite else len(P)*5));from scipy.interpolate import CubicSpline as CS;d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];d/=d[-1];Q=CS(d,P)(u)
        else:Q=P;u=A(0,1)
        r=np.asarray(r,float);r=np.broadcast_to(r,(len(P),2)) if r.ndim<2 else r;r=np.stack([np.interp(u,np.linspace(0,1,len(r)),r[:,i]) for i in(0,1)],1)
        T=np.gradient(Q,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);U=np.asarray(up,float)[None]-T*(T@np.asarray(up,float))[:,None];U/=np.linalg.norm(U,axis=1,keepdims=True)+1e-9;S=np.cross(T,U);an=np.arange(n)/n*2*np.pi
        G=np.array([Q+S*(np.cos(a)*r[:,:1])+U*(np.sin(a)*r[:,1:]) for a in an]);M=np.array([S*(np.cos(a)/np.maximum(r[:,:1],1e-4))+U*(np.sin(a)/np.maximum(r[:,1:],1e-4)) for a in an]);I=[];m=len(Q)
        for i in range(n):
            for j in range(m-1):a=i*m+j;b=((i+1)%n)*m+j;I+=[[a,b,a+1],[a+1,b,b+1]]
        s.add(G.reshape(-1,3),M.reshape(-1,3),I,both=both,**kw)
        if cap:
            for e,g in((0,-T[0]),(-1,T[-1])):s.add(np.vstack([Q[e:e+1] if e==0 else Q[-1:],G[:,e]]),np.repeat(g[None],n+1,0),[[0,i+1,(i+1)%n+1] for i in range(n)],both=both,**kw)
    def box(s,cc,sz,r=.004,rot=(0,0,0),both=False,**kw):
        h=np.array(sz)/2;r=min(r,h.min()*.9);cx,cy,cz=np.cos(rot);sx,sy,sz_=np.sin(rot);R=np.array([[cz,-sz_,0],[sz_,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);P=[];N=[];I=[];t=A(-1,-1,1,1) if not s.lite else A(-1,1);w=np.array([-1,-.72,.72,1])
        for ax in range(3):
            for g in(-1,1):
                u,v=(ax+1)%3,(ax+2)%3;b=len(P);L=[(-1,1),(-1,0),(1,0),(1,1)] if not s.lite else[(-1,0),(1,0)];m=len(L)
                for a,ea in L:
                    for e,ee in L:
                        p=np.zeros(3);n=np.zeros(3);p[ax]=g*(h[ax]-(r*.35 if ea or ee else 0));n[ax]=g;p[u]=a*(h[u]-(0 if ea else r));p[v]=e*(h[v]-(0 if ee else r))
                        if s.lite:p[ax]=g*h[ax];p[u]=a*h[u];p[v]=e*h[v]
                        if ea:n[u]=a*.8
                        if ee:n[v]=e*.8
                        P.append(R@p+A(*cc));N.append(R@n)
                for i in range(m-1):
                    for j in range(m-1):q=b+i*m+j;I+=[[q,q+m,q+1],[q+1,q+m,q+m+1]]
        s.add(P,N,I,both=both,**kw)
    def plate(s,O,x,th,uvf=None,n=8,flat=False,**kw):    # an upright blade; x may be a function of (z,y). O is a smooth outline in (z,y)
        O=np.asarray(O,float);from shapely.geometry import Polygon,Point
        X=x if callable(x) else (lambda z,y:np.full(np.shape(z),float(x)))
        if not flat:
            q=[];M=len(O);k=2 if s.lite else n
            for i in range(M):
                a,b,c,d=O[i-1],O[i],O[(i+1)%M],O[(i+2)%M]
                for j in range(k):t=j/k;q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            O=np.array(q)
        S=Polygon(O).buffer(0);g=.12 if s.lite else .045;x0,y0,x1,y1=S.bounds;In=S.buffer(-g*.4);from scipy.spatial import Delaunay
        G=[(a,b) for a in np.arange(x0+g/2,x1,g) for b in np.arange(y0+g/2,y1,g) if In.contains(Point(a,b))];U=np.vstack([O,G]) if G else O;T=Delaunay(U+np.random.RandomState(2).randn(*U.shape)*1e-6).simplices;T=T[[S.buffer(1e-4).contains(Point(*c)) for c in U[T].mean(1)]]
        xx=X(U[:,0],U[:,1]);e=1e-3;gz=(X(U[:,0]+e,U[:,1])-X(U[:,0]-e,U[:,1]))/(2*e);gy=(X(U[:,0],U[:,1]+e)-X(U[:,0],U[:,1]-e))/(2*e);N=np.stack([np.ones(len(U)),-gy,-gz],1);N/=np.linalg.norm(N,axis=1,keepdims=True);P=np.stack([xx,U[:,1],U[:,0]],1);uv=None if uvf is None else uvf
        s.add(P+N*th/2,N,T,uv=None if uv is None else uv(U,1),**kw)
        if kw.get('both') and uv is not None:s.parts[-1][6]=uv(U,-1);s.add(P-N*th/2,-N,T,**kw)
        else:s.add(P-N*th/2,-N,T,uv=None if uv is None else uv(U,-1),**kw)
        m=len(O);t=np.roll(O,-1,0)-np.roll(O,1,0);nn=np.stack([np.zeros(m),-t[:,0],t[:,1]],1);ar=np.sum(O[:,0]*np.roll(O[:,1],-1)-np.roll(O[:,0],-1)*O[:,1]);nn*=np.sign(ar) or 1
        Pm=P[:m];Nm=N[:m];G2=np.vstack([Pm+Nm*th/2,Pm-Nm*th/2]);s.add(G2,np.vstack([nn,nn])@np.eye(3),[[i,(i+1)%m,i+m] for i in range(m)]+[[(i+1)%m,(i+1)%m+m,i+m] for i in range(m)],**kw)
    def blade(s,span,ch,Y,Z,Al,th=.10,cam=.09,x0=0.,uvf=None,both=True,nn=None,**kw):   # wing element, half span, mirrored
        n=nn or (5 if s.lite else 22);S=A(0,.03,.10,.22,.40,.62,.82,1.);tk=np.sqrt(S)*1.48-.63*S-1.76*S**2+1.42*S**3-.507*S**4;cm=4*cam*S*(1-S)*(1+.35*S);  # leading edge first
        if s.lite:q=[0,3,5,7];S,tk,cm=S[q],tk[q],cm[q]
        up=np.stack([S,-cm+tk*th],1);lo=np.stack([S,-cm-tk*th*.75],1);L=np.vstack([up[::-1],lo[1:]]);u=np.linspace(x0/span,1,n);G=np.zeros((n,len(L),3))
        for i,k in enumerate(u):
            c,a=ch(k),Al(k);f,h=L[:,0]*c,L[:,1]*c;G[i,:,0]=k*span;G[i,:,1]=Y(k)+f*np.sin(a)+h*np.cos(a);G[i,:,2]=Z(k)-f*np.cos(a)+h*np.sin(a)
        l0=len(s.parts);uv=None
        if uvf:uv=uvf(G.reshape(-1,3))
        d=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));ref=G-G.mean(1,keepdims=True);fl=(d*ref).sum()<0
        s.grid(G,flip=fl,uv=uv,both=both,**kw)
        for i,g in((0,-1),(-1,1)):
            m=len(L)
            if i==0 and x0==0:continue
            s.add(np.vstack([G[i].mean(0),G[i]]),np.repeat(A([g,0,0])[0:1],m+1,0),[[0,j+1,(j+1)%m+1] for j in range(m)],both=both,**kw)
        if uvf and both:s.parts[l0+1][6]=uvf(s.parts[l0+1][1])
    def at(s,P,F):
        c=[(np.abs(P[:,i]) if i==0 else P[:,i])/s.h-s.o[i]/s.h for i in range(3)];return map_coordinates(F,c,order=1,mode='nearest')
    def nor(s,P,F,e=.012):
        g=np.stack([s.at(P+np.eye(3)[i]*e,F)-s.at(P-np.eye(3)[i]*e,F) for i in range(3)],-1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
# where things sit in the picture that carries the names: 2048 x 1536
def uvside(z,y,left):   # rows 0..512 left, 512..1024 right
    u=(1.3-z)/3.4 if left else (z+2.1)/3.4;v=(.98-y)/.85;return np.stack([u,(np.clip(v,0,1)*512+(0 if left else 512))/1536],1)
def uvtop(x,z):return np.stack([(2.75-z)/2.25*1400/2048,(1024+(x+.4)/.8*512)/1536],1)   # nose: tip on the left
def cell(a,b,x,y,w,h):return np.stack([(x+np.clip(a,0,1)*w)/2048,(y+np.clip(b,0,1)*h)/1536],1)
def body(s,tris):
    # tub and nose
    N=s.loft([[2.735,0,.075,.185,.235,2.6],[2.68,0,.118,.172,.262,3.0],[2.55,0,.136,.168,.300,3.4],[2.3,0,.140,.185,.372,3.6],[1.95,0,.150,.21,.455,3.7],[1.6,0,.172,.215,.522,3.6],[1.2,0,.205,.2,.585,3.8],[.8,0,.25,.16,.632,3.8],[.4,0,.30,.13,.658,3.6],[0,0,.325,.12,.665,3.4],[-.5,0,.32,.12,.66,3.0],[-.62,0,.31,.12,.65,3]],.03)
    # padded sides of the cockpit
    rim=s.loft([[.50,.235,.07,.54,.652,2.4],[.1,.285,.066,.56,.70,2.4],[-.2,.270,.085,.56,.745,2.4],[-.5,.20,.14,.55,.80,2.3],[-.7,.14,.16,.5,.80,2.2]],.03);B=smin(N,rim,.05)
    # engine cover: a narrow spine over a broad shoulder
    sp=s.loft([[-.36,0,.118,.70,.968,2.3],[-.46,0,.135,.60,.978,2.4],[-.70,0,.15,.5,.970,2.3],[-1.0,0,.135,.4,.935,2.1],[-1.4,0,.102,.33,.815,2.0],[-1.8,0,.075,.3,.655,2.0],[-2.15,0,.05,.3,.53,2.0],[-2.36,0,.038,.33,.45,2.0]],.02);B=smin(B,sp,.10)
    sh=s.loft([[-.35,0,.32,.12,.64,2.8],[-.7,0,.32,.12,.64,2.5],[-1.05,0,.27,.13,.585,2.3],[-1.45,0,.19,.15,.50,2.2],[-1.85,0,.115,.17,.42,2.2],[-2.2,0,.07,.2,.37,2.2]],.03);B=smin(B,sh,.09)
    # sidepods: high square mouth, cut away below, sliding down to the tail
    pod=s.loft([[.66,.455,.235,.41,.622,3.8],[.50,.445,.245,.375,.632,3.5],[.25,.435,.254,.315,.628,3.0],[-.1,.41,.268,.255,.605,2.7],[-.45,.37,.275,.205,.558,2.5],[-.8,.315,.270,.165,.498,2.4],[-1.15,.26,.255,.145,.435,2.3],[-1.5,.175,.205,.14,.37,2.3],[-1.85,.10,.13,.15,.32,2.2],[-2.05,.06,.09,.17,.30,2.2]],.035);B=smin(B,pod,.085)
    # a channel between pod and cover so light rolls over it
    g=s.loft([[-.15,.30,.05,.60,.70,2],[-.5,.275,.075,.555,.70,2],[-.9,.225,.075,.49,.65,2],[-1.4,.16,.06,.41,.55,2],[-1.7,.12,.045,.37,.47,2]],.05);B=smax(B,-g,.06)
    s.full=B.copy()
    # mouths, cockpit, air box
    m=s.loft([[1.0,.470,.197,.452,.600,4],[.62,.470,.197,.452,.600,4],[.45,.455,.18,.45,.585,3.6],[.30,.43,.135,.44,.55,3]],.01);B=smax(B,-m,.010)
    ck=s.loft([[.605,0,.150,.50,.95,2.8],[.50,0,.215,.40,.95,3],[.30,0,.2625,.33,.95,3.2],[.0,0,.2625,.33,.95,3.2],[-.15,0,.215,.38,.95,3.2],[-.245,0,.16,.45,.95,3]],.02);B=smax(B,-ck,.016);fw=s.loft([[1.35,0,.15,.28,.47,3],[.80,0,.21,.25,.555,3],[.50,0,.245,.25,.60,3],[.30,0,.25,.30,.60,3]],.02);B=smax(B,-fw,.012)
    ab=s.loft([[-.2,0,.094,.790,.951,2.3],[-.45,0,.088,.80,.945,2.3],[-.60,0,.05,.83,.93,2.2]],.01);B=smax(B,-ab,.008)
    # exhaust hole
    ex=s.loft([[-2.6,0,.026,.375,.43,2],[-2.2,0,.026,.375,.43,2]],.004);B=smax(B,-ex,.004)
    s.F=gaussian_filter(B,.7);v,f,_,_=marching_cubes(s.F,0,spacing=(s.h,)*3);v=v+s.o;f=f[v[f][:,:,0].mean(1)>-1e-3];v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=1-tris/2/len(f),agg=3);v2=v2.astype(float);v2[:,0]=np.where(v2[:,0]<.012,0,v2[:,0]);u,j=np.unique(f2,return_inverse=True);v2=v2[u];f2=j.reshape(-1,3)
    n=s.nor(v2,s.F,.010 if not s.lite else .03);C=v2[f2].mean(1);fn=np.cross(v2[f2[:,1]]-v2[f2[:,0]],v2[f2[:,2]]-v2[f2[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9;mn=n[f2].mean(1);fn*=np.sign((fn*mn).sum(1,keepdims=True));ins=s.at(C,s.full)<-.010
    side=(np.abs(mn[:,0])>.42)&(C[:,2]<1.3)&(C[:,2]>-2.1);top=(~side)&(C[:,2]>.55)&(mn[:,1]>.25);low=(mn[:,1]<-.55)|(C[:,1]<.15)
    for sg in(1,-1):
        near=np.abs(s.at(C,s.full))<.03
        for M,kind in((~low&side&~ins,'side'),(~low&top&~ins,'top'),(~low&~side&~top&~ins|ins,None),(~ins&low,'low')):
            i=f2[M];u,j=np.unique(i,return_inverse=True);p=v2[u]*[sg,1,1];uv=None
            if kind=='side':uv=uvside(p[:,2],p[:,1],sg>0)
            if kind=='top':uv=uvtop(p[:,0],p[:,2])
            s.add(p,n[u]*[sg,1,1],j.reshape(-1,3),k=0 if kind=='low' else 1,uv=uv);s.dep[len(s.parts)-1]=np.clip((-s.at(v2[u],s.full)-.002)/.024,0,1)
def fit(s,ref=None):   # the rough model is drawn round axles at 1.75 and -1.65; this puts every part exactly where the sheet wants it
    ref=ref or s
    if not hasattr(ref,'zm'):
        Z=np.concatenate([p[1][:,2] for p in ref.parts]);X=np.concatenate([np.abs(p[1][:,0]) for p in ref.parts]);a,b=Z.min(),Z.max()
        if ref is not s:0
        ref.zm=PC([a,-2.10,-1.65,-1.30,.60,1.20,1.75,2.05,b],[-1.70-SPEC['rear_overhang'],-1.70-(2.10-1.65)*SPEC['rear_overhang']/(-1.65-a),-1.70,-1.35,.55,1.15,1.70,1.70+.30*SPEC['front_overhang']/(b-1.75),1.70+SPEC['front_overhang']]);fw=X[Z>2.03].max();ref.fx=(SPEC['front_wing']/2-.30)/(fw-.30)
    for p in s.parts:
        P=p[1];z=P[:,2].copy();x=np.abs(P[:,0]);m=(z>2.03)&(x>.30);P[m,0]=np.sign(P[m,0])*(.30+(x[m]-.30)*ref.fx);P[:,2]=ref.zm(z)
def make(lite=0):
    s=F1(.0125 if lite else .0095,lite);D='#121417';C2='#1a1d20';body(s,5200 if lite else 30000);L=lite
    P=lambda k:dict(k=k);K=lambda c=D:dict(c=c,l='dark');q3=lambda *p:np.array(p,float)
    f0=len(s.parts)
    # front wing: four thin elements, drooping towards the middle, hung on two pylons
    dip=lambda k:.026*np.cos(np.minimum(k,1)*np.pi*1.15);s.blade(.90,lambda k:.27-.045*k,lambda k:.085+dip(k)+.018*k**4,lambda k:2.83-.20*k**1.6,lambda k:.03+.02*k,.075,.05,**P(3))
    s.blade(.895,lambda k:.165-.02*k,lambda k:.118+dip(k)*.75+.026*k**2,lambda k:2.60-.155*k**1.6,lambda k:.22+.08*k,.08,.06,**P(5));fu=lambda G:cell((G[:,0]*np.where(True,1,1)+.9)/1.8,(2.52-G[:,2])/.24,1416,1040,16,16)*0-1
    s.blade(.89,lambda k:.15-.01*k,lambda k:.158+dip(k)*.4+.042*k**2,lambda k:2.455-.13*k**1.6,lambda k:.42+.08*k,.08,.07,.10,**P(2));s.blade(.885,lambda k:.125+.01*k,lambda k:.212+.058*k**2,lambda k:2.335-.10*k**1.6,lambda k:.62+.09*k,.08,.07,.12,**P(9))
    if not L:
        for x in(.30,.55,.76):s.box((x,.175+.05*x*x,2.36),(.006,.10,.24),.002,(.45,0,0),both=True,**P(3))
    s.plate([[2.68,.105],[2.70,.215],[2.50,.215],[2.47,.10]],lambda z,y:.062+0*z,.012,both=True,flat=True,**P(3))
    # end plate: a sheet that curls outwards at the foot
    ep=lambda z,y:.905+.05*np.clip((.16-y)/.1,0,1)**2+.018*(2.7-z)*1.2;s.plate([[2.66,.052],[2.60,.115],[2.42,.225],[2.22,.30],[2.115,.305],[2.10,.18],[2.12,.055],[2.4,.048]],ep,.012,both=True,uvf=lambda U,g:cell((2.68-U[:,0])/.6 if g>0 else (U[:,0]-2.08)/.6,(.32-U[:,1])/.28,1416,1204 if g>0 else 1370,320,160),**P(4))
    s.box((.935,.054,2.36),(.12,.010,.52),.004,both=True,**P(3))
    if not L:
        s.tube([(.925,.16,2.50),(.955,.19,2.38),(.965,.235,2.22)],[(.018,.004),(.026,.004),(.03,.004)],8,both=True,**P(3));0
    if not L:
        for q in s.parts[f0:]:q[0]='fwing'
    if not L:
        s.tube([(.155,.375,2.12),(.225,.38,2.08),(.225,.38,2.02)],[(.03,.012),(.03,.018),(.03,.018)],10,both=True,**P(3));s.box((.225,.385,2.03),(.07,.05,.14),.012,both=True,**P(3))
        s.plate([[2.60,.135],[2.44,.165],[2.05,.20],[1.70,.205],[1.72,.185],[2.1,.165],[2.5,.105]],lambda z,y:.125+0*z,.010,both=True,**P(3));s.box((0,.150,2.1),(.27,.008,.75),.003,(.07,0,0),**P(3))
        s.plate([[.84,.12],[.82,.47],[.78,.52],[.58,.52],[.55,.47],[.60,.12]],lambda z,y:.676+.012*np.sin((z-.55)*8),.010,both=True,**K(C2));s.tube([(.680,.505,.68),(.62,.50,.66),(.55,.47,.66)],[(.06,.006)],8,both=True,**K(C2))
        for z in(1.02,.90):s.plate([[z,.12],[z-.01,.40],[z-.05,.43],[z-.12,.42],[z-.14,.12]],lambda Z,y,z=z:.55+(1.02-z)*.50+.05*(z-Z),.007,both=True,**K(C2))
        for i in range(6):s.box((.610,.118,-.72-i*.075),(.12,.010,.018),.003,(0,.75,0),both=True,**K('#4a5056'))
        s.tube([(0,.455,-2.0),(0,.465,-2.2),(0,.470,-2.40)],.050,20,**K('#6d6258'));s.tube([(0,.470,-2.37),(0,.470,-2.405)],.043,20,**K('#050505'))
    # suspension arms: thin and wing shaped
    ar=lambda a,b,w=.030,h=.0095:s.tube([a,b],(w,h),10,up=(0,1,0),both=True,cap=False,**K('#15171a'))
    for a,b in(((.155,.46,2.02),(.665,.475,1.78)),((.19,.485,1.38),(.665,.475,1.74)),((.13,.245,2.00),(.665,.225,1.77)),((.18,.23,1.40),(.665,.225,1.73)),((.16,.33,2.03),(.665,.335,1.88)),((.60,.25,1.755),(.20,.525,1.60))):ar(a,b)
    for a,b in(((.12,.42,-1.18),(.60,.475,-1.60)),((.07,.43,-2.02),(.60,.475,-1.69)),((.13,.215,-1.25),(.60,.225,-1.62)),((.07,.22,-2.05),(.60,.225,-1.68)),((.08,.36,-1.80),(.60,.36,-1.80)),((.55,.25,-1.64),(.15,.46,-1.50))):ar(a,b)
    s.tube([(.09,.345,-1.66),(.62,.36,-1.65)],.028,12,both=True,**K('#1d2023'))
    # brake drums and their ducts
    s.tube([(.575,.36,1.75),(.70,.36,1.75)],.215,28,up=(0,0,1),both=True,**K('#17191c'));s.tube([(.52,.36,-1.65),(.66,.36,-1.65)],.215,28,up=(0,0,1),both=True,**K('#17191c'))
    if not L:
        s.box((.575,.42,1.99),(.05,.22,.12),.02,both=True,**K(C2));s.box((.572,.42,2.052),(.034,.18,.004),.001,both=True,**K('#030404'));s.box((.52,.44,-1.40),(.05,.24,.12),.02,both=True,**K(C2));s.box((.517,.44,-1.338),(.034,.2,.004),.001,both=True,**K('#030404'))
        for y,l in((.60,.30),(.24,.24),(.17,.22)):s.box((.535,y,-1.68),(.09,.007,l),.003,both=True,**K(C2))
        for y in(.16,.24):s.box((.60,y,1.70),(.075,.006,.24),.002,both=True,**K(C2))
        t=np.linspace(.5,2.0,14);G=np.array([[(x,.36+np.sin(a)*r,1.75-np.cos(a)*r) for a in t] for x,r in((.632,.402),(.655,.410),(.678,.402))]);s.grid(G,both=True,flip=True,**K(C2));s.grid(G*1.0,both=True,**K(C2))
    # floor: raised sculpted edge, fences, little wings, plank and diffuser
    fl=[(1.20,.10,.10),(1.05,.30,.115),(.95,.50,.13),(.80,.62,.135),(.4,.687,.112),(-.3,.699,.10),(-.9,.692,.10),(-1.22,.64,.105),(-1.38,.52,.115),(-1.9,.50,.20),(-2.30,.50,.33)]
    zz=np.linspace(1.20,-2.30,12 if L else 64);fa=np.array(sorted(fl));wx=PC(fa[:,0],fa[:,1])(zz);yy=PC(fa[:,0],fa[:,2])(zz);uu=np.linspace(0,1,3 if L else 14)
    top=np.array([[(w*u,y+.018*max(0,(u-.86)/.14)**1.5-.03*(1-u)*(z<-1.3),z) for u in uu] for z,w,y in zip(zz,wx,yy)]);s.grid(top,flip=False,both=True,**K('#14171a'));b=top.copy();b[...,1]-=.016;s.grid(b,flip=True,both=True,**K('#0c0d0f'))
    e=np.stack([top[:,-1],b[:,-1]],1);s.grid(e,both=True,**K('#23272b'));s.grid(e,flip=True,both=True,**K('#23272b'))
    s.box((0,GC+.025,-.15),(.32,.05,2.6),.006,**K('#4b3a2b'))
    for x,z,h in(((.29,1.02,.36),(.38,.98,.33),(.47,.92,.29),(.55,.84,.24)) if not L else((.38,.98,.33),)):
        s.plate([[z,.10],[z-.01,h*.8],[z-.05,h],[z-.24,h*.80],[z-.30,.11]],lambda Z,y,x=x,z=z:x+.10*np.clip((z-Z)/.3,0,1)**1.5+.03*np.clip((y-.15)/.2,0,1),.007,both=True,**K(C2))
    s.plate([[.58,.13],[.52,.205],[-.35,.205],[-.95,.185],[-1.02,.12],[-.3,.115]],lambda z,y:.680+.014*np.clip((y-.12)/.08,0,1),.008,both=True,**K(C2))
    if not L:
        for z in np.linspace(.42,-.85,6):s.box((.650,.135,z),(.07,.05,.006),.002,both=True,**K(C2))
        for i in range(5):s.plate([[-1.55,.09],[-2.28,.12],[-2.30,.31-.0*i],[-1.95,.20],[-1.55,.105]],.09+i*.095,.006,both=True,flat=True,**K(C2))
    # rear crash box, light, beam wings
    s.tube([(0,.335,-2.05),(0,.34,-2.36),(0,.345,-2.52)],[(.07,.06),(.055,.05),(.045,.045)],14,**K('#1a1d20'));s.box((0,.335,-2.53),(.095,.135,.022),.008,**K('#0b0c0d'));
    if L:s.box((0,.335,-2.543),(.07,.11,.006),.002,c='#ff2414',l='light')
    else:
        for i in range(5):
            for j in(-1,0,1):s.box((j*.026,.288+i*.0235,-2.543),(.018,.016,.006),.004,c='#ff2414',l='light')
    s.blade(.552,lambda k:.15,lambda k:.44+.05*k*k,lambda k:-2.12,lambda k:.32,.08,.08,**K(C2));s.blade(.552,lambda k:.12,lambda k:.505+.05*k*k,lambda k:-2.23,lambda k:.58,.08,.08,**K(C2))
    # rear wing: main plane with a gentle bow, end plates that turn under, two posts
    r0=len(s.parts)
    s.blade(.602,lambda k:.275,lambda k:.762+.030*k**3,lambda k:-2.10,lambda k:.12+.05*k,.075,.09,**P(3))
    FY,FZ=.800,-2.335;F=F1(.5,lite);F.lite=L;F.blade(.596,lambda k:.20,lambda k:FY+.016*k**3,lambda k:FZ,lambda k:.62,.07,.07,both=True,k=1,uvf=lambda G:np.where((np.arange(len(G))%(7 if lite else 15)>=(4 if lite else 8))[:,None],cell((.58-G[:,0])/1.16,(FY+.135-G[:,1])/.15,1416,1040,632,150),-1))
    ex=lambda z,y:.609-.05*np.clip((.66-y)/.18,0,1)**2;s.plate([[-2.05,.70],[-2.03,.885],[-2.06,.930],[-2.30,.939],[-2.40,.937],[-2.54,.925],[-2.565,.890],[-2.47,.56],[-2.42,.50],[-2.24,.47],[-2.13,.56]],ex,.012,both=True,uvf=lambda U,g:cell((-2.05-U[:,0])/.53 if g>0 else (U[:,0]+2.58)/.53,(1.0-U[:,1])/.53,1416,1210+0,0,0)*0+cell((-2.05-U[:,0])/.53 if g>0 else (U[:,0]+2.58)/.53,(1.0-U[:,1])/.53,1744,1200,304,304),**P(4))
    for x in(.075,):s.tube([(x,.48,-2.13),(x,.66,-2.055),(x,.785,-2.085),(x,.815,-2.18)],[(.008,.045),(.008,.038),(.008,.034),(.008,.03)],8,up=(0,0,1),both=True,**K('#15181b'))
    if not L:
        for q in s.parts[r0:]:q[0]='rwing' if q[0]=='paint' else q[0]
    s.tube([(0,.815,-2.16),(0,.880,-2.27),(0,.900,-2.36)],[(.016,.014)],10,**K('#24282c'));s.box((.609,.77,-2.52),(.012,.17,.014),.004,both=True,c='#ff2414',l='light')
    # halo: titanium hoop, thin front leg, its little fairing
    H=[(.262,.60,-.70),(.281,.72,-.55),(.279,.80,-.42),(.275,.882,-.16),(.247,.932,.08),(.150,.951,.265),(0,.956,.335)];s.tube(H+[(-a,b,c) for a,b,c in H[-2::-1]],[(.030,.024)],18,**P(6))
    s.tube([(0,.950,.340),(0,.885,.405),(0,.79,.485),(0,.70,.575),(0,.632,.70)],[(.025,.030),(.019,.036),(.0165,.040),(.019,.050),(.025,.085)],16,up=(0,0,1),**P(6))
    if not L:
        s.tube([(.085,.952,.318),(.030,.937,.345),(0,.905,.385)],[(.012,.022),(.018,.020),(.012,.018)],10,both=True,**P(6));s.box((0,.905,.352),(.030,.040,.010),.004,**K('#050606'))
    # fin, roll hoop camera, antennas, mirrors
    s.plate([[-.86,.955],[-1.02,.965],[-1.20,.955],[-1.90,.735],[-1.93,.70],[-1.94,.54],[-1.6,.62],[-1.2,.80]],0.,.010,uvf=lambda U,g:np.stack([uvside(U[:,0],U[:,1],g>0)[:,0],uvside(U[:,0],U[:,1],g>0)[:,1]],1),**P(1))
    s.box((0,.948,-.66),(.36,.030,.072),.012,**K('#d7e021'));s.box((.171,.948,-.622),(.022,.022,.006),.003,both=True,**K('#050606'))
    if not L:
        for x,z in((0,1.42),(.05,1.06)):s.tube([(x,.55,z),(x,.70,z-.015)],.0035,6,**K('#2b2f33'))
        s.tube([(0,.70,1.405),(0,.70,1.45)],.0045,6,**K('#8d9498'))
    s.box((.750,.700,.845),(.150,.050,.075),.018,both=True,**P(2));s.tube([(.26,.628,.80),(.42,.672,.835),(.58,.694,.848),(.69,.700,.850)],[(.030,.0065)],10,both=True,**K('#15171a'));s.tube([(.640,.590,.66),(.700,.650,.77),(.715,.690,.835)],[(.022,.006)],10,both=True,**K('#15171a'))
    if not L:s.box((.750,.700,.8065),(.138,.040,.004),.001,both=True,**K('#0a0c0e'))
    # cooling slots on the pods
    if not L:
        for i in range(7):
            z=-.02-i*.105;x=.455-i*.018;y=np.interp(z,[-.8,-.45,-.1,.25],[.478,.541,.595,.623]);s.box((x,y+.006,z),(.20-i*.006,.007,.030),.003,(.55,0,-.10-i*.025),both=True,**K('#08090a'))
    # driver
    S=[(-.255,.055,.80,.865,2.2),(-.225,.095,.765,.895,2.2),(-.17,.118,.738,.915,2.2),(-.10,.127,.722,.922,2.2),(-.03,.122,.712,.913,2.3),(.02,.108,.708,.892,2.4),(.055,.085,.712,.855,2.5),(.078,.05,.722,.80,2.4)]
    def ov(R,n,m,**kw):
        R=np.array(R,float);R=R[np.argsort(R[:,0])];z=np.linspace(R[0,0],R[-1,0],m);c=[PC(R[:,0],R[:,i])(z) for i in range(1,5)];an=np.arange(n)/n*2*np.pi;G=np.zeros((n,m,3));e=2/c[3]
        for i,a in enumerate(an):ca,sa=np.cos(a),np.sin(a);G[i,:,0]=c[0]*np.sign(ca)*np.abs(ca)**e;G[i,:,1]=(c[1]+c[2])/2+(c[2]-c[1])/2*np.sign(sa)*np.abs(sa)**e;G[i,:,2]=z
        M=G-np.stack([0*z,(c[1]+c[2])/2,0*z+np.clip(z,-.12,-.02)*0-.08],1)[None];I=[]
        for i in range(n):
            for j in range(m-1):a=i*m+j;b=((i+1)%n)*m+j;I+=[[a,b,a+1],[a+1,b,b+1]]
        f0=len(s.parts);s.add(np.vstack([G.reshape(-1,3),G[:,0].mean(0)[None],G[:,-1].mean(0)[None]]),np.vstack([M.reshape(-1,3),[[0,0,-1],[0,0,1]]]),I+[[n*m,i*m,((i+1)%n)*m] for i in range(n)]+[[n*m+1,i*m+m-1,((i+1)%n)*m+m-1] for i in range(n)],**kw)
    h0=len(s.parts);ov(S,12 if L else 40,7 if L else 26,**P(7))
    if not L:
        t=np.linspace(-1.95,1.95,40);V=[]
        for y,dz in((.795,.0),(.815,.004),(.84,.002),(.862,-.006)):
            V.append([(np.sin(a)*(.1325 if y<.85 else .1305),y,-.078+np.cos(a)*(.158+dz)) for a in t*.80])
        s.grid(np.array(V),**K('#05070a'));s.grid(np.array(V),flip=True,**K('#05070a'))
        s.tube([(.128,.868,-.07),(.09,.873,.035),(0,.875,.075),(-.09,.873,.035),(-.128,.868,-.07)],[(.004,.006)],8,**P(2));s.box((0,.735,.066),(.075,.022,.018),.006,**K('#0c0e10'))
        for x in(.03,-.03):s.box((x,.755,.074),(.03,.008,.01),.003,**K('#0c0e10'))
    if not L:
        for q in s.parts[h0:]:q[0]='helm' if q[0]=='paint' else 'helmd'   # hidden while you look out through the visor
    ov([(-.40,.20,.45,.66,2.8),(-.22,.215,.45,.695,2.7),(-.08,.21,.45,.68,2.7),(.04,.16,.45,.62,2.6)],10 if L else 26,5 if L else 14,**P(8));ov([(-.25,.115,.62,.735,2.4),(-.12,.12,.62,.73,2.4),(-.01,.10,.62,.71,2.4)],8 if L else 18,4 if L else 8,**K('#14171a'))
    if not L:s.parts[-1][0]='helmd'
    s.tube([(.165,.625,-.16),(.205,.585,-.02),(.218,.525,.13)],[(.056,.056),(.050,.050),(.043,.043)],16,both=True,**P(8))
    n0=len(s.parts);s.tube([(.218,.525,.115),(.214,.522,.20),(.186,.520,.33),(.158,.520,.435)],[(.044,.044),(.045,.046),(.039,.040),(.033,.034)],18,both=True,**P(8))
    if not L:
        s.parts[n0][0]='armP';s.parts[n0+2][0]='armP';s.parts[n0+4][0]='armP';s.parts[n0+1][0]=s.parts[n0+3][0]=s.parts[n0+5][0]='armN';n1=len(s.parts);g=P(10)
        # cuff, back of the hand, four fingers round the grip, thumb on the face
        s.tube([(.164,.520,.405),(.152,.521,.445),(.146,.523,.475)],[(.043,.041),(.041,.040),(.036,.036)],18,both=True,**g)
        s.tube([(.148,.523,.470),(.146,.526,.505),(.145,.530,.535),(.142,.533,.560)],[(.034,.040),(.031,.046),(.027,.046),(.020,.041)],18,both=True,**g)
        for i in range(4):
            y=.572-i*.0245;f=.92 if i in(0,3) else 1;s.tube([(.152,y,.548),(.158,y+.002,.582),(.146,y+.003,.606),(.120,y+.003,.606),(.106,y+.002,.592)],[(.0125*f,.0118*f),(.0125*f,.0118*f),(.0118*f,.0112*f),(.0112*f,.0106*f),(.0095*f,.009*f)],10,both=True,**g)
        s.tube([(.138,.560,.520),(.124,.583,.535),(.107,.594,.540),(.098,.596,.541)],[(.0165,.015),(.0140,.0128),(.0120,.0112),(.010,.0095)],12,both=True,**g)
        for q in s.parts[n1:]:q[0]='glove'
        for x in(.07,):s.tube([(x,.735,-.02),(x*.9,.66,.055),(x*.7,.58,.10)],[(.021,.004)],8,both=True,**K('#d9dbd6'))
        s.tube([(.100,.39,.02),(.112,.395,.22),(.108,.392,.44),(.090,.36,.70)],[(.078,.066),(.072,.062),(.064,.055),(.052,.048)],16,both=True,**P(8))
        s.tube([(0,.52,.585),(0,.50,.70),(0,.46,.95)],[(.032,.032),(.019,.019)],12,**K('#1c1f22'))
    ov([(-.42,.17,.60,.86,3),(-.33,.175,.6,.84,3),(-.27,.14,.62,.80,3)],8 if L else 20,3 if L else 8,**K('#1a1c1f'))
    fit(s);fit(F,s);s.flap=F;s.fp=(FY,float(s.zm(FZ)));return s
def ao(s,flap=True,n=56):
    V=[];I=[];k=0
    for p in s.parts:V.append(p[1]);I.append(p[3]+k);k+=len(p[1])
    for x,y,z,w in WH:
        for sg in(1,-1):
            m=trimesh.creation.cylinder(.36,w,sections=24);m.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[0,1,0]));V.append(m.vertices+[sg*x,y,z]);I.append(m.faces+k);k+=len(m.vertices)
    g=np.array([[-9,0,-9],[9,0,-9],[9,0,9],[-9,0,9.]]);V.append(g);I.append(np.array([[0,2,1],[0,3,2]])+k);R=RayMeshIntersector(trimesh.Trimesh(np.vstack(V),np.vstack(I),process=False));rs=np.random.RandomState(4);i=np.arange(n)+.5;ph=i*2.39996;ct=np.sqrt(1-i/n);d0=np.stack([np.cos(ph)*np.sqrt(1-ct**2),np.sin(ph)*np.sqrt(1-ct**2),ct],1)
    for part in s.parts+[p for p in s.flap.parts]:
        P,N=part[1],part[2];T=np.where(np.abs(N[:,:1])<.9,[[1,0,0]],[[0,1,0]]);U=np.cross(N,T);U/=np.linalg.norm(U,axis=1,keepdims=True);W=np.cross(N,U);D=(U[:,None]*d0[None,:,:1]+W[:,None]*d0[None,:,1:2]+N[:,None]*d0[None,:,2:]).reshape(-1,3);O=np.repeat(P+N*.006,n,0);h,r=R.intersects_id(O,D,multiple_hits=False,return_locations=False)[:2];hit=np.zeros(len(O));loc=None
        tri,ray,pt=R.intersects_id(O,D,multiple_hits=False,return_locations=True);dist=np.linalg.norm(pt-O[ray],axis=1);hit[ray]=np.exp(-dist/.55)
        part.append(1-hit.reshape(-1,n).mean(1)*.95)
def pack(s):
    b=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();o={}
    def grp(parts,name,dep=None):
        if not parts:return
        P=np.vstack([p[1] for p in parts]);N=np.vstack([p[2] for p in parts]);K=np.concatenate([p[4] for p in parts]);U=np.vstack([p[6] for p in parts]);a=np.concatenate([p[7] for p in parts]);I=[];k=0
        for p in parts:I.append(p[3]+k);k+=len(p[1])
        I=np.vstack(I);q={'p':b((P*4000).round().clip(-32767,32767).astype(np.int16)),'n':b((N*127).round().clip(-127,127).astype(np.int8)),'i':b(I.astype(np.uint16 if len(P)<65536 else np.uint32)),'w':int(len(P)>=65536)};a=np.clip(a,0,1)
        if name in('paint','flap','fwing','rwing','glove','armP','armN','helm'):q['a']=b((a*255).astype(np.uint8));q['k']=b(K.astype(np.uint8));q['d']=b(np.concatenate([(dd*255).astype(np.uint8) if dd is not None else np.zeros(len(p[1]),np.uint8) for p,dd in zip(parts,dep or [None]*len(parts))]));q['u']=b((np.where(U<0,1.02,U)*30000).round().astype(np.uint16))
        else:q['c']=b((np.vstack([np.repeat(hexc(p[5])[None],len(p[1]),0) for p in parts])*(1 if name=='light' else a[:,None])*255).round().astype(np.uint8))
        o[name]=q;print(name,len(P),'v',len(I),'t')
    for l in('paint','dark','light','fwing','rwing','glove','armP','armN','helm','helmd'):grp([p for p in s.parts if p[0]==l],l,[s.dep.get(i) for i,p in enumerate(s.parts) if p[0]==l])
    [p.__setitem__(1,p[1]-A(0,*s.fp)) for p in s.flap.parts];grp(s.flap.parts,'flap');o['f']=s.fp;return o
def measure(s):
    P=np.vstack([p[1] for p in s.parts+s.flap.parts]);W=[]
    for (x,y,z,w),cb in zip(WH,CAMB):
        c=np.array([(sx*w/2,.36*np.cos(a),.36*np.sin(a)) for sx in(-1,1) for a in np.linspace(0,6.2832,181)]);X=c[:,0]*np.cos(cb)-c[:,1]*np.sin(cb)*1;W.append((np.max(x+X),z))
    bm=np.vstack([p[1] for p in s.parts if p[0]=='dark']);mid=(np.abs(P[:,2])<1.2);rw=P[P[:,2]<-2.0];r=lambda v:round(float(v)*1000)
    return dict(length=r(np.ptp(P[:,2])),front_overhang=r(P[:,2].max()-WH[0][2]),rear_overhang=r(WH[1][2]-P[:,2].min()),wheelbase=r(WH[0][2]-WH[1][2]),front_wing=r(2*np.abs(P[P[:,2]>2.0][:,0]).max()),width=r(2*max(w for w,_ in W)),height=r(P[:,1].max()-GC),rear_wing=r(2*np.abs(rw[:,0]).max()),rear_wing_top=r(rw[:,1].max()-GC),floor=r(2*np.abs(P[(P[:,1]<.22)&(P[:,2]>-1.1)&(P[:,2]<.75)][:,0]).max()),clearance=r(P[:,1].min()))
if __name__=='__main__':
    out={}
    for n,l in(('hi',0),('lo',1)):s=make(l);D=measure(s);print(n,D);[print('  OFF',k,D[k],SPEC[k]*1000) for k in D if abs(D[k]-SPEC[k]*1000)>4];ao(s,n=24 if l else 56);out[n]=pack(s)
    json.dump(out,open(sys.argv[1] if len(sys.argv)>1 else 'f1.json','w'),separators=(',',':'))
