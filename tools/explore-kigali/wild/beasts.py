# Animals sculpted as smooth solids: rounded limbs blended together, coat painted by rule, soft shade baked in, joints marked for walking.
import numpy as np,json,base64,sys
from skimage.measure import marching_cubes
import fast_simplification as fs
from scipy.ndimage import map_coordinates,gaussian_filter
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def cap(P,a,b,ra,rb,sq=(1,1,1)):      # a rounded limb from a to b, thickness ra to rb; sq squashes it
    a=np.array(a,float)/sq;b=np.array(b,float)/sq;Q=P/np.array(sq,np.float32);d=b-a;L=d@d+1e-9;t=np.clip(((Q-a)@d)/L,0,1);return (np.linalg.norm(Q-(a+t[...,None]*d),axis=-1)-(ra+(rb-ra)*t))*min(sq)
def ell(P,c,r):
    q=(P-np.array(c,np.float32))/np.array(r,np.float32);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/np.array(r,np.float32),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def vn(P,s,sd=0):                    # cheap smooth noise
    q=P*s+sd*7.3;i=np.floor(q).astype(int);f=q-i;f=f*f*(3-2*f);h=lambda x,y,z:np.modf(np.abs(np.sin(x*127.1+y*311.7+z*74.7)*43758.5453))[0];r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):r=r+h(i[...,0]+dx,i[...,1]+dy,i[...,2]+dz)*np.abs(1-dx-f[...,0])*np.abs(1-dy-f[...,1])*np.abs(1-dz-f[...,2])
    return r
def vor(P,s):                        # distance to the nearest and second nearest scattered points: patches with borders
    q=P*s;i=np.floor(q).astype(int);d1=np.full(len(P),9.);d2=d1.copy();h=lambda c,k:np.modf(np.abs(np.sin(c[:,0]*12.9+c[:,1]*78.2+c[:,2]*37.7+k*4.1)*43758.5453))[0]
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                c=i+[dx,dy,dz];p=c+np.stack([h(c,0),h(c,1),h(c,2)],1)*.85;d=np.linalg.norm(p-q,axis=1);n=np.minimum(d2,np.maximum(d,d1));d2=np.where(d<d1,d1,n);d1=np.minimum(d1,d)
    return d1,d2
# part numbers: 0 body, 1 front leg left, 2 front right, 3 back left, 4 back right, 5 neck and head, 6 tail or trunk, 7 ears or wings
class A:
    def __init__(s,box,h):s.lo=np.array(box[0],float);s.n=[int((box[1][i]-box[0][i])/h)+1 for i in range(3)];s.h=h;g=np.meshgrid(*[s.lo[i]+np.arange(s.n[i])*h for i in range(3)],indexing='ij');s.P=np.stack(g,-1).astype(np.float32);s.D=None;s.parts=[]
    def add(s,part,f,k=.05):
        s.parts.append((part,f));s.D=f if s.D is None else np.minimum(s.D,f)-np.maximum(k-np.abs(s.D-f),0)**2/(4*k)
    def limb(s,part,pts,k=.05,both=False,sq=(1,1,1)):        # pts: x,y,z,r along the limb
        for a,b in zip(pts,pts[1:]):
            s.add(part,cap(s.P,a[:3],b[:3],a[3],b[3],sq),k)
            if both:m=lambda p:(-p[0],p[1],p[2]);s.add(both,cap(s.P,m(a),m(b),a[3],b[3],sq),k)
    def ball(s,part,c,r,k=.05,both=False):
        s.add(part,ell(s.P,c,r),k)
        if both:s.add(both,ell(s.P,(-c[0],c[1],c[2]),r),k)
    def cut(s,f,k=.01):s.D=np.maximum(s.D,-f)+np.maximum(k-np.abs(s.D+f),0)**2/(4*k)
    def dent(s,c,r,k=.01,both=False):
        s.cut(ell(s.P,c,r),k)
        if both:s.cut(ell(s.P,(-c[0],c[1],c[2]),r),k)
    def done(s,tris,paint,eyes=(),extra=(),fur=None):
        F=gaussian_filter(s.D,.6);v,f,_,_=marching_cubes(np.pad(F,1,constant_values=1.),0,spacing=(s.h,)*3);v=v-s.h;
        if len(f)>tris:v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=1-tris/len(f),agg=3)
        v=v.astype(float);at=lambda G,p:map_coordinates(G,[p[:,i]/s.h for i in range(3)],order=1,mode='nearest');n=np.stack([at(F,v+np.eye(3)[i]*s.h)-at(F,v-np.eye(3)[i]*s.h) for i in range(3)],1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(fn*n[f].sum(1)).sum(1)<0;f=f.copy();f[bad]=f[bad][:,[0,2,1]]
        W=np.stack([at(d,v) for _,d in s.parts],1);best=W.argmin(1);PT=np.array([p for p,_ in s.parts]);pt=PT[best];sz=(np.array(s.n)*s.h).max()*.028
        g=lambda ps:W[:,np.isin(PT,ps)].min(1) if np.isin(PT,ps).any() else np.full(len(v),9.)
        wt=np.ones(len(v));core=g([0,5]);lg=np.stack([g([q]) for q in(1,2,3,4)],1);bl=lg.argmin(1);dl=lg.min(1);w1=np.clip(.5+(core-dl)/(2*sz),0,1);L=((pt==0)|(pt==5)&(v[:,1]+s.lo[1]<v[:,1].max()*.8)|(pt<5)&(pt>0))&(w1>0)&(dl<core+sz);L=L&(pt!=5);pt=np.where(L,bl+1,pt);wt=np.where(L,w1,wt);pt=np.where((pt>0)&(pt<5)&~L,0,pt)
        nk=(pt==0)|(pt==5);w5=np.clip(.5+(g([0,1,2,3,4])-g([5]))/(2*sz),0,1);N5=nk&(w5>0);pt=np.where(N5,5,np.where(pt==5,0,pt));wt=np.where(N5,w5,wt)
        s.wt=wt;ao=np.ones(len(v))
        for d in(.5,1.2,2.5):e=d*s.h*6;ao=np.minimum(ao,np.clip(at(F,v+n*e)/e,0,1)*.6+.4)
        P=v+s.lo;ao*=.80+.20*np.clip(n[:,1]*.5+.6,0,1);c=np.clip(paint(P,n,pt),0,1)*ao[:,None];s.V=[P,n,c,pt,f]
        # soft joint: how far a leg vertex swings grows with its distance below the hip
        s.fl=np.clip(fur(P,n,pt),0,.15) if fur else np.zeros(len(P))
        for e in eyes:
            x,y,z,r=e[:4];col=e[4] if len(e)>4 else '#1c0f08';look=np.array(e[5] if len(e)>5 else (.85,.05,.5),float)
            for sg in(1,-1):
                d=look*[sg,1,1];d/=np.linalg.norm(d);c0=np.array([sg*x,y,z]);s.blob(c0,r,col,5);s.blob(c0+d*r*.42,r*.66,'#050303',5);s.blob(c0+d*r*.80+np.array([0,r*.42,0]),r*.20,'#ffffff',5)
        for e in extra:s.blob(*e)
        return s
    def blob(s,c,r,col,part,sq=(1,1,1)):
        u=[];ix=[];N=6 if r>.006 else 4
        for i in range(N+1):
            for j in range(9):a=np.pi*i/N;b=2*np.pi*j/8;u.append((np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)))
        for i in range(N):
            for j in range(8):q=i*9+j;ix+=[[q,q+1,q+9],[q+1,q+10,q+9]]
        u=np.array(u);P=np.array(c)+u*r*np.array(sq);P0,n0,c0,p0,f0=s.V;s.V=[np.vstack([P0,P]),np.vstack([n0,u]),np.vstack([c0,np.repeat(hx(col)[None],len(P),0)]),np.r_[p0,np.full(len(P),part)],np.vstack([f0,np.array(ix)+len(P0)])]
    def leafear(s):        # great ears, a leaf of their own so the skin behind never stretches
        N,M=12,40;O=np.array([(1.62,2.98),(1.45,3.28),(1.10,3.42),(.68,3.36),(.32,3.10),(.17,2.72),(.27,2.32),(.52,2.02),(.82,1.74),(1.06,1.50),(1.22,1.62),(1.36,1.98),(1.52,2.36),(1.62,2.68)]);C0=np.array([1.02,2.62]);m=len(O);U=np.arange(M)/M*m;K=U.astype(int);t=(U-K)[:,None];p0,p1,p2,p3=(O[(K+q)%m] for q in(-1,0,1,2));O=.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)
        for sg in(1,-1):
            P=[];n=[];ix=[]
            for i in range(N+1):
                r=i/N
                for j in range(M):
                    z,y=C0+(O[j]-C0)*r;x=.40+.27*(1-np.clip((z-1.15)/.47,0,1)**2)+.05*np.clip(1.15-z,0,1)+(.035*np.sin(y*4.2+z*3)+.03*np.sin(j/M*31.4)*r)*r-.10*np.clip(2.1-y,0,1)
                    for side in(1,-1):P.append((sg*(x+side*.024*np.sqrt(max(0,1-r**4))),y,z));n.append((sg*side,.1*(y-C0[1]),.15*(z-C0[0])))
            idx=lambda i,j,k:(i*M+j%M)*2+k
            for i in range(N):
                for j in range(M):
                    for k in(0,1):q=[idx(i,j,k),idx(i,j+1,k),idx(i+1,j,k),idx(i+1,j+1,k)];ix+=[[q[0],q[1],q[2]],[q[1],q[3],q[2]]]
            P=np.array(P);n=np.array(n,float);n/=np.linalg.norm(n,axis=1,keepdims=True);ix=np.array(ix);fn=np.cross(P[ix[:,1]]-P[ix[:,0]],P[ix[:,2]]-P[ix[:,0]]);bad=(fn*n[ix].sum(1)).sum(1)<0;ix[bad]=ix[bad][:,[0,2,1]]
            c=np.repeat(hx('#6b625a')[None],len(P),0)*(.85+.3*vn(P*[1,2,3],3))[:,None];r=np.repeat(np.repeat(np.arange(N+1)/N,M),2);c=mix(c,hx('#8d7468')[None],ss(.6,1,r)*.45)*(.72+.28*ss(0,.5,r))[:,None]
            P0,n0,c0,p0,f0=s.V;s.V=[np.vstack([P0,P]),np.vstack([n0,n]),np.vstack([c0,c]),np.r_[p0,np.full(len(P),7)],np.vstack([f0,ix+len(P0)])]
    def cone(s,pts,col,part,n=7,both=True):                  # horns, tusks, ears: a tapered tube along points x,y,z,r
        pts=np.array(pts,float)
        for sg in((1,-1) if both else (1,)):
            q=pts.copy();q[:,0]*=sg;T=np.gradient(q[:,:3],axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;U=np.cross(T,[.01,.02,1.]);U/=np.linalg.norm(U,axis=1,keepdims=True)+1e-9;V=np.cross(T,U);an=np.arange(n)/n*2*np.pi;R=np.cos(an)[None,:,None]*U[:,None]+np.sin(an)[None,:,None]*V[:,None];P=(q[:,None,:3]+R*q[:,None,3:4]).reshape(-1,3);ix=[]
            for i in range(len(q)-1):
                for j in range(n):a=i*n+j;b=i*n+(j+1)%n;ix+=[[a,b,a+n],[b,b+n,a+n]]
            ix=np.array(ix);P0,n0,c0,p0,f0=s.V;fn=np.cross(P[ix[:,1]]-P[ix[:,0]],P[ix[:,2]]-P[ix[:,0]]);bad=(fn*R.reshape(-1,3)[ix].sum(1)).sum(1)<0;ix[bad]=ix[bad][:,[0,2,1]]
            s.V=[np.vstack([P0,P]),np.vstack([n0,R.reshape(-1,3)]),np.vstack([c0,np.repeat(hx(col)[None],len(P),0)]),np.r_[p0,np.full(len(P),part)],np.vstack([f0,ix+len(P0)])]
        return s
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[:,None]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Z={}
def beast(f):Z[f.__name__]=f;return f
def quad(s,hf,hb,L,W,r,k=.06):      # four legs: r=(top, knee, ankle, hoof) thickness, hf/hb hip heights
    zf,zb=L
    s.limb(1,[(W,hf,zf,r[0]),(W*.98,hf*.50,zf+.02,r[1]),(W*.96,hf*.12,zf,r[2]),(W*.96,.03,zf+.03,r[3])],k,2)
    s.limb(3,[(W,hb,zb,r[0]*1.12),(W*.98,hb*.58,zb+.05,r[1]*1.12),(W*.96,hb*.40,zb-.07,r[2]*1.2),(W*.96,hb*.10,zb-.02,r[2]),(W*.96,.03,zb+.02,r[3])],k,4)
@beast
def elephant():
    s=A([(-1.35,-.05,-2.3),(1.35,3.5,2.9)],.045);s.ball(0,(0,2.05,-.35),(.86,.92,1.55),.2);s.ball(0,(0,2.20,-.9),(.72,.80,.85),.3);s.ball(0,(0,2.15,.55),(.70,.82,.80),.3)
    s.limb(1,[(.45,1.75,.62,.36),(.47,.95,.66,.25),(.47,.18,.64,.24),(.47,.06,.66,.26)],.16,2);s.limb(3,[(.45,1.75,-1.15,.42),(.47,.95,-1.02,.27),(.47,.18,-1.14,.24),(.47,.06,-1.12,.25)],.16,4)
    s.ball(5,(0,2.72,1.52),(.52,.60,.56),.28);s.ball(5,(0,3.0,1.45),(.40,.32,.40),.2);s.limb(5,[(0,2.45,1.9,.34),(0,2.05,2.15,.24)],.16);s.limb(6,[(0,2.05,2.15,.24),(0,1.45,2.27,.185),(0,.85,2.27,.135),(0,.42,2.36,.10),(0,.30,2.52,.085)],.09)
    s.limb(0,[(0,2.35,-1.78,.07),(0,1.6,-2.02,.045),(0,1.05,-2.0,.03)],.05)
    def p(P,n,pt):c=mix(np.repeat(hx('#6f6860')[None],len(P),0),hx('#7d7166')[None],vn(P,1.6));c=c*(.82+.30*vn(P*[1,3.5,1],7))[:,None]*(.86+.22*vn(P,3))[:,None];return mix(c,hx('#8a6a4c')[None],ss(1.1,.0,P[:,1])*.45)
    s.done(9000,p,[(.405,2.74,1.86,.036,'#3a2210',(.95,0,.3))],[((sg*(x0+d*.8),.10,z0+.24-abs(d)*.5),.050,'#b3a48c',pt,(1,1.1,.5)) for sg in(1,-1) for x0,z0,pt in((.47,.64,1 if sg>0 else 2),(.47,-1.13,3 if sg>0 else 4)) for d in(-.13,0,.13)],fur=lambda P,n,pt:np.where((P[:,1]<1.2)&(P[:,2]<-1.9),.09,0));s.leafear();s.cone([(.24,2.16,1.98,.070),(.27,1.96,2.12,.068),(.295,1.80,2.29,.062),(.31,1.70,2.48,.053),(.31,1.66,2.66,.040),(.295,1.68,2.82,.024),(.28,1.73,2.92,.006)],'#e6dabb',5,12);return s,dict(h=[1.75,1.75],z=[.62,-1.1],neck=[2.5,1.2],tail=[2.3,2.05])
@beast
def giraffe():
    s=A([(-.55,-.05,-1.5),(.55,4.9,1.9)],.036);s.ball(0,(0,2.45,-.25),(.40,.46,.85),.12);s.ball(0,(0,2.62,.42),(.36,.52,.46),.2);s.ball(0,(0,2.28,-.72),(.36,.42,.45),.2)
    s.limb(1,[(.20,2.25,.55,.20),(.20,1.25,.57,.095),(.19,.25,.55,.062),(.19,.05,.58,.085)],.09,2);s.limb(3,[(.21,2.05,-.78,.24),(.20,1.35,-.70,.11),(.19,.95,-.84,.085),(.19,.22,-.80,.060),(.19,.05,-.77,.085)],.09,4)
    s.limb(5,[(0,2.75,.62,.30),(0,3.45,.98,.185),(0,4.15,1.28,.135),(0,4.42,1.36,.135)],.14);s.ball(5,(0,4.48,1.46),(.13,.15,.20),.08);s.limb(5,[(0,4.45,1.52,.115),(0,4.30,1.80,.075)],.07);s.limb(6,[(0,2.5,-1.05,.04),(0,1.75,-1.22,.025),(0,1.35,-1.24,.04)],.03)
    s.limb(5,[(.05,4.58,1.38,.03),(.06,4.76,1.35,.032)],.03,5);s.limb(7,[(.13,4.52,1.36,.03),(.26,4.56,1.33,.012)],.04,7)
    def p(P,n,pt):
        d1,d2=vor(P*[1,.95,1],3.6);e=ss(.045,.11,d2-d1);c=mix(np.repeat(hx('#e6cfa0')[None],len(P),0),hx('#8f5423')[None]*(.8+.4*vn(P,2))[:,None],e*ss(.75,1.25,P[:,1]));c=mix(c,hx('#e3cfaa')[None],ss(-.55,-.9,n[:,1])*.8);c=mix(c,hx('#4a3626')[None],ss(.13,.06,P[:,1])+ss(1.45,1.38,P[:,1])*(pt==6)+ss(4.70,4.75,P[:,1]));return c
    s.done(6500,p,[(.122,4.50,1.55,.025)],fur=lambda P,n,pt:np.where((np.abs(P[:,0])<.07)&(n[:,2]<-.45)&(pt==5)&(P[:,1]<4.4),.045,np.where((pt==6)&(P[:,1]<1.6),.07,0)));return s,dict(h=[2.2,2.0],z=[.55,-.78],neck=[2.75,.6],tail=[2.5,-1.05])
@beast
def zebra():
    s=A([(-.42,-.05,-1.25),(.42,1.75,1.35)],.022);s.ball(0,(0,1.02,-.10),(.29,.32,.72),.08);s.ball(0,(0,1.05,-.55),(.27,.30,.34),.12);s.ball(0,(0,1.04,.42),(.23,.31,.30),.12)
    quad(s,.95,1.0,(.45,-.62),.15,(.115,.055,.035,.055),.05);s.limb(5,[(0,1.15,.52,.21),(0,1.42,.80,.125),(0,1.50,.90,.11)],.09);s.limb(5,[(0,1.52,.92,.115),(0,1.32,1.18,.068),(0,1.27,1.25,.062)],.05);s.limb(6,[(0,1.12,-.86,.04),(0,.75,-1.0,.022),(0,.45,-1.0,.045)],.03);s.limb(7,[(.055,1.62,.86,.030),(.085,1.74,.84,.014)],.02,7)
    s.limb(5,[(0,1.40,.60,.045),(0,1.62,.80,.045),(0,1.66,.90,.035)],.02)
    def p(P,n,pt):
        w=.35*vn(P,5)+.2*vn(P,11);neck=(pt==5);leg=(pt>=1)&(pt<=4);a=np.where(neck,(P[:,2]*.65+P[:,1]*.75)*52,np.where(leg,P[:,1]*62,P[:,2]*36+ss(-.2,-.75,P[:,2])*P[:,1]*30));st=np.sin(a+w*5);c=mix(np.repeat(hx('#efe9dc')[None],len(P),0),hx('#17130f')[None],ss(-.15,.15,st));c=mix(c,hx('#efe9dc')[None],ss(-.6,-.85,n[:,1])*(~leg));c=mix(c,hx('#15110e')[None],ss(1.18,1.24,P[:,2])+ss(.07,.03,P[:,1])+ss(.62,.55,P[:,1])*(pt==6)+(neck&(np.abs(P[:,0])<.03)&(P[:,1]>1.30)&(P[:,2]<.86))*.9);return c
    s.done(7800,p,[(.096,1.46,1.02,.0165)],fur=lambda P,n,pt:np.where((np.abs(P[:,0])<.045)&(n[:,1]-n[:,2]*.8>.45)&(pt==5)&(P[:,2]<.98),.050,np.where((pt==6)&(P[:,1]<.62),.05,0)));return s,dict(h=[.95,1.0],z=[.45,-.62],neck=[1.15,.5],tail=[1.12,-.86])
@beast
def buffalo():
    s=A([(-.75,-.05,-1.5),(.75,1.9,1.75)],.028);s.ball(0,(0,1.12,-.10),(.44,.46,1.0),.12);s.ball(0,(0,1.25,.45),(.40,.46,.45),.2);s.ball(0,(0,1.10,-.72),(.38,.42,.42),.15);quad(s,.98,1.02,(.62,-.82),.22,(.19,.095,.062,.085),.08)
    s.limb(5,[(0,1.25,.80,.32),(0,1.22,1.05,.22)],.12);s.limb(5,[(0,1.25,1.10,.19),(0,.98,1.42,.12),(0,.95,1.47,.12)],.08);s.limb(6,[(0,1.3,-1.12,.045),(0,.8,-1.22,.025),(0,.55,-1.22,.05)],.03);s.limb(7,[(.18,1.18,1.05,.05),(.42,1.02,1.0,.03)],.03,7)
    def p(P,n,pt):c=mix(np.repeat(hx('#2a221d')[None],len(P),0),hx('#4a3a2e')[None],vn(P,4)*.8);return mix(c,hx('#6b5138')[None],ss(.35,.8,n[:,1])*vn(P,2)*.7+ss(.5,.1,P[:,1])*.3)
    s.done(6000,p,[(.158,1.20,1.22,.022)],fur=lambda P,n,pt:np.where((pt==5)&(P[:,2]>1.3),0,np.where(P[:,2]<-1.18,.045,.014))*(P[:,1]>.10));s.cone([(.02,1.42,1.13,.10),(.18,1.44,1.12,.105),(.36,1.30,1.08,.08),(.55,1.18,1.04,.058),(.66,1.30,1.02,.04),(.62,1.50,1.04,.010)],'#2b2724',5);return s,dict(h=[.98,1.02],z=[.62,-.82],neck=[1.25,.75],tail=[1.3,-1.12])
@beast
def impala():
    s=A([(-.30,-.03,-.80),(.30,1.62,1.0)],.017);s.ball(0,(0,.74,-.05),(.155,.18,.46),.05);s.ball(0,(0,.75,-.34),(.15,.18,.20),.06);s.ball(0,(0,.75,.26),(.13,.19,.18),.06);quad(s,.68,.72,(.28,-.40),.085,(.070,.030,.018,.028),.03)
    s.limb(5,[(0,.85,.34,.10),(0,1.10,.50,.055),(0,1.16,.55,.055)],.05);s.limb(5,[(0,1.18,.56,.062),(0,1.08,.74,.032)],.03);s.limb(6,[(0,.80,-.52,.025),(0,.58,-.58,.022)],.02);s.limb(7,[(.045,1.22,.52,.02),(.13,1.30,.47,.008)],.02,7)
    def p(P,n,pt):c=mix(np.repeat(hx('#9c5a2b')[None],len(P),0),hx('#c08a55')[None],ss(.80,.66,P[:,1])*(pt==0));c=mix(c,hx('#f0e6d4')[None],ss(-.35,-.7,n[:,1])*(pt!=5)+ss(.64,.60,P[:,1])*(pt==6));c=mix(c,hx('#c49a6c')[None],((pt>0)&(pt<5))*ss(.6,.3,P[:,1])*.7);return mix(c,hx('#16110d')[None],ss(.04,.02,P[:,1])+ss(.72,.75,P[:,2])*(pt==5))
    s.done(4200,p,[(.055,1.17,.62,.0125)],fur=lambda P,n,pt:np.where((pt==5)&(P[:,2]>.68),0,.006)*(P[:,1]>.06));s.cone([(.035,1.23,.52,.016),(.07,1.34,.46,.015),(.15,1.44,.44,.012),(.17,1.54,.48,.009),(.13,1.61,.54,.003)],'#2a221c',5,6);return s,dict(h=[.68,.72],z=[.28,-.40],neck=[.85,.32],tail=[.8,-.52])
def cat(mane):
    s=A([(-.42,-.03,-1.38),(.42,1.38,1.25)],.0155);B=s.ball;Lm=s.limb
    B(0,(0,.78,-.14),(.185,.215,.62),.06);B(0,(0,.82,.36),(.195,.26,.27),.1);B(0,(0,.80,-.56),(.18,.21,.25),.08);B(0,(0,.93,.30),(.12,.12,.20),.08)
    Lm(1,[(.135,.80,.44,.115),(.135,.46,.44,.072),(.13,.14,.47,.048),(.13,.07,.49,.050)],.05,2);B(1,(.13,.045,.545),(.062,.045,.085),.03,2)
    Lm(3,[(.13,.76,-.58,.145),(.135,.48,-.47,.088),(.13,.30,-.68,.046),(.13,.10,-.63,.042)],.05,4);B(3,(.13,.042,-.575),(.056,.040,.08),.03,4)
    for x in(.095,.12,.145,.168):B(1,(x,.035,.615-.9*abs(x-.13)),(.016,.026,.028),.008,2);B(3,(x,.030,-.510-.9*abs(x-.13)),(.014,.022,.024),.008,4)
    Lm(5,[(0,.90,.54,.165),(0,.99,.76,.125)],.08);B(5,(0,1.055,.885),(.112,.108,.135),.05);B(5,(.066,1.005,.915),(.050,.062,.075),.04,5)
    Lm(5,[(0,1.080,.955,.050),(0,1.035,1.080,.034)],.03);B(5,(.026,.985,1.060),(.040,.036,.062),.02,5);B(5,(0,.945,1.035),(.040,.028,.055),.025);B(5,(0,1.030,1.105),(.029,.017,.016),.010)
    s.dent((.013,1.026,1.121),(.0065,.006,.009),.004,True);s.dent((0,.963,1.10),(.050,.0045,.050),.006);s.dent((.052,1.068,1.010),(.026,.016,.018),.012,True)
    B(7,(.094,1.150,.850),(.040,.048,.017),.02,7);s.dent((.096,1.152,.872),(.026,.032,.014),.008,True)
    Lm(6,[(0,.84,-.78,.040),(0,.58,-1.03,.026),(0,.44,-1.22,.022),(0,.45,-1.30,.030)],.03)
    if mane:B(5,(0,.97,.70),(.20,.25,.20),.06);Lm(5,[(0,.76,.62,.13),(0,.66,.52,.07)],.06)
    def ring(P):return np.linalg.norm((P-[0,1.045,1.03])/[.128,.150,.175],axis=1)
    def p(P,n,pt):
        c=mix(np.repeat(hx('#b08a58')[None],len(P),0),hx('#dcc6a0')[None],ss(-.35,-.85,n[:,1])*.8+ss(.30,.1,P[:,1])*.2);c=c*(.90+.2*vn(P,8))[:,None]
        if mane:m=(pt==5)|((pt==0)&(P[:,2]>.30)&(P[:,1]<.95));t=ss(.95,1.35,ring(P))*m;c=mix(c,mix(np.repeat(hx('#9a6a34')[None],len(P),0),hx('#2e1a0e')[None],ss(1.25,2.3,ring(P))+ss(.80,.62,P[:,1])*.6),t)
        c=mix(c,hx('#efe4d0')[None],(pt==5)*(P[:,2]>1.0)*(P[:,1]<1.012)*.75);c=mix(c,hx('#241208')[None],ss(-1.235,-1.27,P[:,2]));c=mix(c,hx('#4a2a22')[None],ss(1.092,1.108,P[:,2])*(np.abs(P[:,1]-1.031)<.017));c=mix(c,hx('#2a1a14')[None],(np.abs(P[:,1]-.963)<.005)*(P[:,2]>1.03)*(np.abs(P[:,0])<.05)*1.)
        return mix(c,hx('#1a100a')[None],(np.linalg.norm((np.abs(P)-[.052,1.068,1.005])/[.024,.015,.03],axis=1)<1.)*.9)
    def fur(P,n,pt):
        f=np.full(len(P),.009)+.006*ss(0,-.6,n[:,1]);f=np.where(P[:,2]<-1.20,.045,f);f=np.where((pt==5)&(ring(P)<1.02),.004,f);f=np.where((P[:,2]>1.06)&(pt==5),0,f)
        if mane:f=np.where((pt==5),np.maximum(f,.115*ss(1.0,1.55,ring(P))),f);f=np.where((pt==0)&(P[:,2]>.28)&(P[:,1]<1.02),np.maximum(f,.08*ss(.26,.42,P[:,2])),f)
        return np.where((pt>0)&(pt<5)&(P[:,1]<.03),0,f)
    s.done(9000 if mane else 8000,p,[(.0515,1.0665,1.0035,.0128,'#7d4f14',(.35,0,.95))],fur=fur);return s,dict(h=[.74,.74],z=[.44,-.58],neck=[.9,.54],tail=[.84,-.78])
@beast
def lion():return cat(1)
@beast
def lioness():return cat(0)
@beast
def rhino():
    s=A([(-.75,-.05,-1.75),(.75,1.95,2.0)],.030);s.ball(0,(0,1.05,-.15),(.50,.52,1.10),.12);s.ball(0,(0,1.15,.60),(.44,.50,.50),.2);s.ball(0,(0,1.12,-.85),(.44,.48,.48),.2);s.limb(1,[(.26,.90,.72,.23),(.26,.45,.74,.135),(.26,.10,.72,.115),(.26,.05,.74,.135)],.1,2);s.limb(3,[(.26,.95,-.92,.27),(.26,.50,-.86,.15),(.26,.12,-.96,.115),(.26,.05,-.93,.13)],.1,4)
    s.limb(5,[(0,1.15,.95,.34),(0,1.05,1.22,.24)],.12);s.limb(5,[(0,1.05,1.25,.21),(0,.82,1.62,.135),(0,.74,1.74,.115)],.08);s.limb(6,[(0,1.2,-1.3,.05),(0,.78,-1.42,.028)],.03);s.limb(7,[(.13,1.30,1.12,.05),(.17,1.46,1.08,.045),(.18,1.52,1.07,.02)],.03,7)
    s.done(6000,lambda P,n,pt:mix(np.repeat(hx('#5d564e')[None],len(P),0),hx('#80705c')[None],vn(P,2.4))*(.80+.36*vn(P*[1,2,1],9))[:,None],[(.155,1.08,1.36,.024)]);s.cone([(0,.90,1.70,.095),(0,1.08,1.80,.062),(0,1.28,1.83,.034),(0,1.50,1.78,.005)],'#3d362e',5,8,False);s.cone([(0,1.05,1.50,.085),(0,1.20,1.55,.046),(0,1.34,1.55,.006)],'#3d362e',5,8,False);return s,dict(h=[.9,.95],z=[.72,-.92],neck=[1.15,.9],tail=[1.2,-1.3])
@beast
def hippo():
    s=A([(-.80,-.05,-1.8),(.80,1.70,2.0)],.032);s.ball(0,(0,.88,-.20),(.62,.58,1.22),.12);s.ball(0,(0,.90,.60),(.52,.52,.55),.2);s.limb(1,[(.34,.62,.70,.21),(.34,.30,.70,.145),(.34,.06,.72,.155)],.1,2);s.limb(3,[(.34,.62,-.92,.24),(.34,.30,-.92,.15),(.34,.06,-.90,.155)],.1,4)
    s.limb(5,[(0,.98,.95,.38),(0,1.02,1.25,.29)],.14);s.limb(5,[(0,1.03,1.28,.27),(0,.90,1.62,.235)],.1);s.ball(5,(0,.86,1.68),(.31,.21,.20),.1);s.ball(5,(.10,1.05,1.74),(.07,.05,.07),.05,5);s.ball(5,(.15,1.27,1.28),(.07,.07,.09),.05,5);s.limb(7,[(.19,1.28,1.05,.045),(.23,1.36,1.02,.03)],.03,7);s.limb(6,[(0,1.0,-1.35,.06),(0,.70,-1.46,.04)],.04)
    s.done(6000,lambda P,n,pt:mix(mix(np.repeat(hx('#5e4c4a')[None],len(P),0),hx('#7a6058')[None],vn(P,2.2)),hx('#b98378')[None],ss(-.1,-.7,n[:,1])*.8+(pt==5)*ss(1.2,1.7,P[:,2])*.35)*(.88+.2*vn(P,7))[:,None],[(.20,1.31,1.33,.026)]);return s,dict(h=[.6,.6],z=[.7,-.92],neck=[1.0,.9],tail=[1.0,-1.35])
@beast
def croc():
    s=A([(-.65,-.03,-2.3),(.65,.62,2.0)],.026);s.ball(0,(0,.26,.0),(.33,.17,.95),.08);s.limb(5,[(0,.26,.75,.20),(0,.24,1.15,.15)],.1,sq=(1.2,.85,1));s.limb(5,[(0,.23,1.15,.145),(0,.20,1.55,.085),(0,.19,1.86,.072)],.05,sq=(1.25,.7,1));s.limb(6,[(0,.25,-.75,.19),(0,.20,-1.4,.115),(0,.16,-2.0,.05),(0,.14,-2.24,.02)],.08,sq=(.8,1.1,1));s.ball(5,(.075,.35,1.12),(.045,.045,.07),.03,5)
    s.limb(1,[(.28,.20,.52,.075),(.46,.13,.50,.05),(.52,.03,.62,.04)],.05,2);s.limb(3,[(.28,.20,-.55,.09),(.48,.14,-.52,.055),(.52,.03,-.40,.045)],.05,4)
    P=s.P
    for x in(.05,.15):s.add(0,np.maximum(np.abs(np.abs(P[...,0])-x)-.015,np.maximum(P[...,1]-(.415-.5*np.maximum(0,np.abs(P[...,2])-.55)**1.5*.35+.030*np.sin(P[...,2]*46)),np.maximum(np.abs(P[...,2])-1.35,.2-P[...,1]))),.02)
    s.done(7000,lambda P,n,pt:mix(mix(np.repeat(hx('#4b4a34')[None],len(P),0),hx('#6d6844')[None],vn(P,6)),hx('#b8ab7c')[None],ss(-.05,-.6,n[:,1]))*(.72+.5*vor(P,13)[0])[:,None],[(.095,.375,1.16,.018)]);return s,dict(h=[.2,.2],z=[.52,-.55],neck=[.25,.8],tail=[.25,-.75])
def ape(kind):
    g=kind=='gorilla';k=1. if g else .72;w=1. if g else .80;s=A([(-.62,-.03,-.85),(.62,1.72,.80)] if g else [(-.40,-.03,-.62),(.40,1.24,.60)],.0128 if g else .0095)
    K=lambda v,x=w:(v[0]*k*x,v[1]*k,v[2]*k);R3=lambda r,x=w:(r[0]*k*x,r[1]*k*(1 if g else .9),r[2]*k)
    B=lambda pt,c,r,b=.05,both=False,x=w:s.ball(pt,K(c,x),R3(r,x),b*k,both);Lm=lambda pt,pts,b=.05,both=False,t=(1. if g else .78):s.limb(pt,[(*K(q[:3]),q[3]*k*t) for q in pts],b*k,both)
    B(0,(0,.88,-.05),(.32,.31,.42),.1);B(0,(0,1.03,.18),(.355,.31,.27),.14);B(0,(0,.66,-.36),(.27,.25,.26),.14);B(0,(0,.74,-.02),(.31,.27,.34),.12);B(1,(.335,1.07,.21),(.15,.17,.16),.10,2)
    Lm(1,[(.37,1.02,.22,.122),(.43,.63,.25,.098),(.425,.44,.29,.104),(.40,.15,.36,.060)],.06,2);B(1,(.395,.078,.385),(.062,.052,.072),.03,2)
    for q in range(4):Lm(1,[(.352+.029*q,.085,.425,.019),(.352+.029*q,.030,.440,.018),(.352+.029*q,.022,.395,.015)],.012,2,1.)
    Lm(3,[(.19,.60,-.34,.150),(.265,.35,-.10,.102),(.225,.12,-.32,.062)],.07,4);Lm(3,[(.225,.055,-.36,.050),(.235,.045,-.16,.048)],.03,4)
    for q in range(4):Lm(3,[(.205+.024*q,.040,-.14,.018),(.208+.025*q,.026,-.075+.01*q,.015)],.010,4,1.)
    Lm(5,[(0,1.10,.22,.215),(0,1.24,.37,.160)],.08);h=1. if g else 1.18
    B(5,(0,1.365,.425),(.120*h,.130,.148),.05);
    if g:B(5,(0,1.475,.365),(.058,.105,.125),.07)
    s.limb(5,[(0,1.408*k,.560*k,.027*k),(.080*k*w*h,1.396*k,.530*k,.026*k)],.018*k,5);B(5,(0,1.262,.545 if g else .565),(.090*h,.072,.074 if g else .085),.035);B(5,(0,1.205,.505 if g else .520),(.088*h,.060,.085 if g else .095),.04);B(5,(.072*h,1.30,.475),(.045,.065,.065),.04,5)
    if g:B(5,(.026,1.304,.608),(.032,.024,.020),.012,5);s.dent(K((.025,1.302,.632)),R3((.011,.009,.014)),.005,True)
    else:B(5,(0,1.300,.628),(.030,.016,.018),.012);s.dent(K((.011,1.292,.648)),R3((.006,.006,.010)),.004,True)
    s.dent(K((0,1.226,.625 if g else .650)),R3((.076,.0050,.050)),.006);s.dent(K((.046*h,1.362,.585)),R3((.032,.018,.024)),.012*k,True)
    if g:B(7,(.126,1.350,.415),(.013,.030,.021),.012,7)
    else:B(7,(.175,1.375,.405),(.016,.066,.048),.012,7);s.dent(K((.192,1.375,.420)),R3((.010,.046,.032)),.006,True)
    fc=lambda q:np.linalg.norm((q-[0,1.315,.620])/([.092,.128,.120] if g else [.090,.125,.125]),axis=1)
    def p(P,n,pt):
        q=P/k;c=np.repeat((hx('#2e2b2c') if g else hx('#2a2320'))[None],len(P),0)*(.80+.5*vn(P*[1,.5,1],16))[:,None]
        if g:c=mix(c,hx('#4a2f22')[None],ss(1.44,1.50,q[:,1])*(pt==5)*.6);c=mix(c,hx('#8f9092')[None]*(.8+.35*vn(P,12))[:,None],ss(.25,.65,n[:,1]*.75-n[:,2]*.65)*ss(.44,.60,q[:,1])*ss(.10,-.10,q[:,2])*ss(.34,.24,np.abs(q[:,0]))*((pt==0)|(pt>=3)&(pt<5)))
        sk=(hx('#3d3534') if g else hx('#735646'));f=ss(1.10,.92,fc(q))*(pt==5);c=mix(c,(sk*(.72+.5*vn(P,34))[:,None]),f);c=mix(c,(sk*.85)[None],((q[:,1]<.105)*((pt>0)&(pt<5))+(pt==7))*1.);c=mix(c,(sk*.35)[None],(np.abs(q[:,1]-1.226)<.006)*(q[:,2]>.57)*(pt==5)*1.)
        return mix(c,(sk*.4)[None],(np.linalg.norm((np.abs(q)-[.046*h*w,1.362,.58])/[.030,.017,.03],axis=1)<1)*.7)
    def fur(P,n,pt):
        q=P/k;f=np.full(len(P),.042 if g else .034);f=np.where((pt==1)|(pt==2),.055 if g else .040,f);f=np.where((pt==0)&(q[:,1]>.95)&(n[:,1]>.2),.030,f);f=np.where((pt==0)&(q[:,2]>.30),.024,f);f=np.where(pt==5,.030*ss(1.05,1.35,fc(q)),f);f=f*np.where((pt>0)&(pt<5),ss(.095,.20,q[:,1]),1);return np.where(pt==7,0,f)*(1 if g else .85)
    s.done(12500 if g else 8500,p,[(.0455*h*w*k,1.3615*k,.5625*k,.0150*k,'#2f1509' if g else '#5a2c10',(.25,0,1))],fur=fur);return s,dict(h=[1.05*k,.58*k],z=[.2*k,-.36*k],neck=[1.2*k,.32*k],tail=[.6*k,-.6*k])
@beast
def gorilla():return ape('gorilla')
@beast
def chimp():return ape('chimp')
def monkey(kind):
    s=A([(-.24,-.03,-1.05),(.24,.78,.48)],.011);s.ball(0,(0,.40,-.02),(.095,.105,.21),.03);s.ball(0,(0,.38,-.17),(.10,.11,.11),.05);s.ball(0,(0,.42,.12),(.085,.10,.09),.05);s.limb(1,[(.075,.40,.13,.036),(.085,.20,.14,.024),(.08,.03,.17,.018)],.02,2);s.limb(3,[(.08,.36,-.18,.052),(.10,.21,-.08,.032),(.09,.05,-.20,.020),(.09,.02,-.14,.020)],.02,4);s.ball(5,(0,.53,.24),(.066,.070,.072),.03);s.ball(5,(0,.505,.30),(.040,.036,.035),.02)
    if kind=='colobus':s.limb(6,[(0,.42,-.25,.020),(0,.30,-.45,.026),(0,.14,-.62,.040),(0,.06,-.80,.060),(0,.05,-.92,.045)],.02);s.ball(0,(.105,.44,.05),(.030,.11,.15),.03,0);s.ball(0,(.105,.36,-.08),(.030,.10,.13),.03,0);s.ball(5,(.060,.52,.235),(.032,.060,.035),.02,5)
    else:s.limb(6,[(0,.42,-.25,.020),(0,.48,-.45,.018),(0,.40,-.68,.018),(0,.22,-.84,.018),(0,.16,-.95,.022)],.015);s.ball(5,(.055,.52,.255),(.030,.042,.032),.02,5)
    def p(P,n,pt):
        if kind=='colobus':
            c=np.repeat(hx('#242122')[None],len(P),0);w=((pt==0)&(np.abs(P[:,0])>.095)&(P[:,1]<.56))|((pt==6)&(P[:,2]<-.62))|((pt==5)&(np.abs(P[:,0])>.045)&(P[:,2]<.275));c=mix(c,hx('#eeeae0')[None],w*1.);return mix(c,hx('#2a2628')[None],(pt==5)*(P[:,2]>.29)*1.)*(.85+.3*vn(P*[1,.4,1],40))[:,None]
        c=mix(np.repeat(hx('#2b2520')[None],len(P),0),hx('#b9762a')[None],((pt==0)*ss(.32,.42,P[:,1])*ss(.10,-.05,np.abs(P[:,0])-.09)+(pt==0)*(np.abs(P[:,0])>.05)*.7));c=mix(c,hx('#d79a3e')[None],(pt==5)*(np.abs(P[:,0])>.040)*(P[:,1]<.56)*1.);c=mix(c,hx('#5b6a74')[None],(pt==5)*(P[:,2]>.295)*.8);return mix(c,hx('#8a5f2a')[None],(pt==6)*ss(-.8,-.4,P[:,2])*.8)*(.82+.35*vn(P*[1,.5,1],42))[:,None]
    s.done(4600,p,[(.0245,.548,.300,.0088,'#4a2408',(.3,0,1))],fur=lambda P,n,pt:np.where((pt==5)&(P[:,2]>.285),0,np.where(kind=='colobus',np.where((pt==0)&(np.abs(P[:,0])>.095)&(P[:,1]<.56),.085,np.where((pt==6)&(P[:,2]<-.60),.075,.028)),np.where((pt==5)&(np.abs(P[:,0])>.04),.040,.026)))*(P[:,1]>.03));return s,dict(h=[.40,.36],z=[.13,-.18],neck=[.45,.17],tail=[.42,-.25])
@beast
def colobus():return monkey('colobus')
@beast
def golden():return monkey('golden')
@beast
def baboon():
    s=A([(-.28,-.03,-1.0),(.28,1.0,.75)],.015);s.ball(0,(0,.52,-.04),(.135,.15,.32),.05);s.ball(0,(0,.55,.16),(.14,.17,.16),.07);s.limb(1,[(.11,.50,.20,.055),(.115,.26,.21,.036),(.11,.04,.24,.030)],.03,2);s.limb(3,[(.10,.46,-.27,.075),(.12,.27,-.18,.045),(.11,.06,-.28,.028),(.11,.03,-.21,.030)],.03,4);s.ball(5,(0,.70,.36),(.09,.10,.11),.05);s.limb(5,[(0,.68,.42,.055),(0,.64,.57,.040)],.03);s.limb(6,[(0,.56,-.34,.028),(0,.72,-.50,.022),(0,.60,-.68,.018),(0,.30,-.78,.018)],.02)
    s.done(4600,lambda P,n,pt:mix(np.repeat(hx('#6a5a38')[None],len(P),0),hx('#8b7a4e')[None],vn(P*[1,.6,1],20))*np.where((pt==5)&(P[:,2]>.44),.35,1.)[:,None],[(.036,.73,.452,.0110,'#3a1f0c',(.35,0,1))],fur=lambda P,n,pt:np.where((pt==5)&(P[:,2]>.44),0,np.where((pt==5)|(pt==0)&(P[:,2]>.0),.050,.026))*(P[:,1]>.04));return s,dict(h=[.5,.46],z=[.2,-.27],neck=[.6,.25],tail=[.56,-.34])
def bird(kind):
    s=A([(-1.12,-.02,-.62),(1.12,1.12,.62)] if kind!='turaco' else [(-.46,-.02,-.44),(.46,.6,.34)],.018 if kind!='turaco' else .0085);
    if kind=='crane':
        s.ball(0,(0,.60,-.05),(.12,.13,.27),.04);s.limb(5,[(0,.66,.16,.06),(0,.85,.27,.030),(0,.99,.27,.030)],.04);s.ball(5,(0,1.01,.29),(.036,.038,.048),.02);s.limb(5,[(0,1.0,.32,.018),(0,.985,.42,.009)],.01);s.limb(1,[(.05,.50,.0,.020),(.05,.02,.02,.015)],.02,2);W=[(.10,.66,.02,.055),(.55,.67,.0,.050),(1.02,.66,-.08,.030)];ch=.18
    elif kind=='eagle':s.ball(0,(0,.50,-.02),(.10,.11,.24),.04);s.ball(5,(0,.57,.22),(.06,.062,.075),.05);s.limb(5,[(0,.565,.27,.028),(0,.545,.33,.012)],.015);W=[(.08,.54,.05,.05),(.50,.56,.04,.045),(1.02,.55,-.06,.028)];ch=.20
    elif kind=='bat':s.ball(0,(0,.50,0),(.055,.055,.12),.03);s.ball(5,(0,.51,.13),(.035,.035,.05),.02);W=[(.05,.51,.04,.03),(.30,.54,.06,.025),(.62,.50,-.02,.018)];ch=.17
    else:s.ball(0,(0,.30,-.02),(.052,.056,.105),.02);s.ball(5,(0,.36,.10),(.034,.038,.038),.02);s.limb(5,[(0,.385,.08,.016),(0,.42,.05,.006)],.012);s.limb(6,[(0,.30,-.12,.024),(0,.27,-.36,.026)],.02,sq=(1.6,.5,1));W=[(.045,.32,.02,.018),(.20,.335,.02,.015),(.38,.33,-.02,.010)];ch=.08
    P=s.P
    for sg in(1,-1):
        for a,b in zip(W,W[1:]):
            t=np.clip((P[...,0]*sg-a[0])/(b[0]-a[0]),0,1);y=a[1]+(b[1]-a[1])*t;z=a[2]+(b[2]-a[2])*t;c=ch*(1-.45*np.clip((P[...,0]*sg)/W[-1][0],0,1)**3);d=np.maximum(np.maximum(np.abs(P[...,1]-y)-s.h*.75,np.abs(P[...,2]-z+c*.35)-c),np.maximum(a[0]-P[...,0]*sg-.01,P[...,0]*sg-b[0]));s.add(7,d,s.h)
    def p(P,n,pt):
        w=pt==7;ax=np.abs(P[:,0])
        if kind=='crane':c=np.repeat(hx('#7d8790')[None],len(P),0);c=mix(c,hx('#eceae2')[None],w*ss(.62,.55,ax)*ss(.10,.16,ax));c=mix(c,hx('#6b2a1c')[None],w*ss(.55,.75,ax)*ss(.0,-.12,P[:,2]));c=mix(c,hx('#d9a43a')[None],(pt==5)*(P[:,1]>1.02)*(P[:,2]<.29));c=mix(c,hx('#16171a')[None],((pt==5)&(P[:,2]>.30)&(P[:,1]>1.0))*1.+((pt==1)|(pt==2))*.8);return c
        if kind=='eagle':c=np.repeat(hx('#2b1d15')[None],len(P),0);c=mix(c,hx('#f1eee6')[None],(pt==5)*1.+(pt==0)*ss(.08,.16,P[:,2])+(P[:,2]<-.20)*(pt==0));c=mix(c,hx('#6d3a1f')[None],w*ss(.45,.1,ax)*.8);return mix(c,hx('#d9a92e')[None],(pt==5)*(P[:,2]>.285)*1.)
        if kind=='bat':return mix(np.repeat(hx('#1c1613')[None],len(P),0),hx('#c9a35a')[None],(~w)*.75)
        c=np.repeat(hx('#1f4e8c')[None],len(P),0);c=mix(c,hx('#2f8a57')[None],(pt==0)*(P[:,2]>-.02)*1.+(pt==5)*1.);c=mix(c,hx('#b3202a')[None],w*ss(.12,.2,ax));c=mix(c,hx('#d9472b')[None],(pt==5)*(P[:,1]>.385));return mix(c,hx('#e9d9a0')[None],(pt==5)*(P[:,2]>.125)*1.)
    s.done(2600,p,{'crane':[(.034,1.02,.312,.0085,'#c9d4dc')],'eagle':[(.052,.585,.255,.0105,'#3a2008')],'bat':[(.024,.52,.150,.007)],'turaco':[(.030,.372,.118,.0062,'#7a1010')]}[kind],[((sg*.026,1.008,.283),.017,'#f3efe6',5,(.7,1.2,.8)) for sg in(1,-1)]+[((0,.955,.300),.016,'#b3202a',5,(.7,1.3,.7))] if kind=='crane' else ());
    if kind=='crane':
        rs=np.random.RandomState(1)
        for i in range(12):a=i/12*6.28;s.cone([(0,1.045,.265,.004),(np.cos(a)*.05,1.09,.25+np.sin(a)*.05,.003),(np.cos(a)*.09,1.115,.24+np.sin(a)*.08,.001)],'#e0b04a',5,4,False)
    return s,dict(h=[.5,.5],z=[0,0],neck=[W[0][1],.1],tail=[.3,-.1],wing=[W[0][0],W[0][1]])
@beast
def crane():return bird('crane')
@beast
def eagle():return bird('eagle')
@beast
def bat():return bird('bat')
@beast
def turaco():return bird('turaco')
if __name__=='__main__':
    import os
    fp='/home/claude/diskoverus/explore/kigali/beasts.json';out=json.load(open(fp)) if os.path.exists(fp) else {}
    for k in(sys.argv[1:] or list(Z)):
        s,j=Z[k]();P,n,c,pt,f=s.V;m=np.abs(P).max();u=32000/m;b=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();assert len(P)<65536
        out[k]=dict(u=round(float(u),2),p=b((P*u).round().astype(np.int16)),n=b((n*127).round().clip(-127,127).astype(np.int8)),c=b((np.clip(c,0,1)*255).round().astype(np.uint8)),b=b(pt.astype(np.uint8)),w=b((np.r_[s.wt,np.ones(len(P)-len(s.wt))]*255).round().astype(np.uint8)),**({'f':b((np.r_[s.fl,np.zeros(len(P)-len(s.fl))]/.15*255).round().astype(np.uint8))} if s.fl.max()>0 else {}),i=b(f.astype(np.uint16)),j=j);print(k,len(P),'v',len(f),'t','size',(P.max(0)-P.min(0)).round(2))
    json.dump(out,open(fp,'w'),separators=(',',':'))
