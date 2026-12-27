# Tailor for Kuri's 20 characters: base body + recoloured cloth (folds kept) + painted details + hair, bags and other extras, all in one skinned mesh.
import math,numpy as np,cv2,json,base64,sys
from lib import load
from isl import islands
TW,TH=2560,1280   # painted at double size, saved at half: smooth edges
CW=CH=128
B=dict(
 mCasual=dict(top=[0],sleeve=[1,2,3,5],collar=[4],inner=[12],pants=[13,14],foot=[6,7,8,9],skin=[10,11]),
 mSuit=dict(top=[7,13,18,11,14],inner=[4,5,6,24,25],sleeve=[9,16,10,17],pants=[21,22],foot=[1,3],skin=[19,20],head=[34]),
 mShirt=dict(top=[5],collar=[7],inner=[8],sleeve=[13,14,15,16],pants=[0,1],foot=[9,10,11,12],skin=[17,18],head=[28]),
 mHood=dict(top=[3,6,11,4],collar=[2,8,9,15],inner=[14,13,5,12],sleeve=[7,28],pants=[26,27,24,25],foot=[17,20,21],skin=[29,30],head=[40]),
 wSuit=dict(top=[0,2,3,6,7,8,9,10,11],sleeve=[4,5,18,19],inner=[14,15,16,17,20],pants=[21,22,23,24],foot=[25,33,41]))
DY=dict(wSuit=-.012,mHood=0.);DZ=dict(wSuit=0.,mHood=0.)
EY=dict(wSuit=(.0285,-.0205),mCasual=(.032,0),mSuit=(.032,0),mShirt=(.032,0),mHood=(.032,0))
G=['none','top','sleeve','collar','inner','pants','foot','skin','head']
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
rng=np.random.RandomState(4)
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
mir=lambda x:1-abs(x%2-1)   # cloth runs there and back, so it never shows a join
class Base:
    C={}
    def __new__(c,k,hk=None):
        if (k,hk) in c.C:return c.C[k,hk]
        o=super().__new__(c);c.C[k,hk]=o;o.init(k,hk);return o
    vg1=None
    def init(s,k,hk=None):
        r=load(k);s.k=k;H,W=r['tex'].shape[:2];s.sq=H>W*.7;hair=(r['u'][r['i']].mean(1)[:,1]>.5) if s.sq else np.zeros(len(r['i']),bool)
        isl=islands(r);u=r['u'].copy();t=r['tex'];
        if s.sq:t=t[:H//2];u[:,1]*=2
        s.src=cv2.resize(t,(TW,TH),interpolation=cv2.INTER_CUBIC)[...,::-1].astype(np.float32);s.p,s.n,s.w,s.j,s.rest,s.u,s.i=r['p'].copy(),r['n'].copy(),r['w'],r['j'],r['rest'].copy(),u,r['i'][~hair]
        dom=s.j[np.arange(len(s.p)),s.w.argmax(1)];g=np.zeros(len(s.p),int);cen={}
        for a,b in B[k].items():
            for q in b:g[isl==q]=G.index(a)
        known=g>0;hd=np.isin(dom,[4,5])|(s.p[:,1]>1.5)&(u[:,0]>.5);g[(~known)&(u[:,0]>.5)]=8;known=g>0
        for q in np.unique(isl[~known]):
            m=isl==q;c=s.p[m].mean(0)
            if c[1]<.17:v=6
            elif abs(c[0])>.5:v=7
            elif c[1]>1.55:v=4 if k=='wSuit' else 8
            else:K=np.where(known)[0];v=g[K[((s.p[K]-c)**2).sum(1).argmin()]]
            g[m]=v
        s.g=g;s.dom=dom;s.hk=hk or k
        s.u[g==8,0]=np.maximum(s.u[g==8,0],0)
        if hk:                    # the head (right half of the picture) of another body
            o=Base(hk);d=s.rest[4]-o.rest[4];f1=s.i[s.u[s.i].mean(1)[:,0]<.5];f2=o.i[o.u[o.i].mean(1)[:,0]>.5];n0=len(s.p);s.src=s.src.copy();s.src[:,TW//2:]=o.src[:,TW//2:]
            hd=o.rest[5]-o.rest[4];s.rest[5]=s.rest[4]+hd
            for a,b in(('p',o.p0+d),('n',o.n0),('w',o.w),('j',o.j),('u',o.u),('g',o.g),('dom',o.dom)):setattr(s,a,np.concatenate([getattr(s,a),b]))
            s.i=np.concatenate([f1,f2+n0]);us=np.zeros(len(s.p),bool);us[s.i]=True;s.g[~us]=0;s.vg1=s.g==1
        s.p0,s.n0=s.p.copy(),s.n.copy();s.bald()
        s.vg1=s.g==1
        # hair band of the woman's suit body: drop leftovers above the crown that hang on the hair island
        s.raster();s.skull()
    def bald(s):                 # take the modelled hair off: skull like the man with the shaved head
        us=np.zeros(len(s.p),bool);us[s.i]=True;h=us&(s.g==8)&((s.p[:,1]>s.rest[5][1]+.02)|(s.p[:,1]>s.rest[5][1]-.055)&(s.p[:,2]<s.rest[5][2]-.03))
        if s.hk in('wSuit','mHood'):
            o=Base('mSuit');k=dict(wSuit=.955,mHood=1.0)[s.hk];ey=s.rest[5][1]+dict(wSuit=0,mHood=0)[s.hk];c=o.hc+(s.rest[5]-o.rest[5])*[0,1,1]+[0,DY[s.hk],DZ[s.hk]];I=np.where(h)[0]
            for q in I:
                v=s.p[q]-c;l=np.linalg.norm(v);d=v/l;el=math.degrees(math.asin(d[1]));ph=abs(math.degrees(math.atan2(d[0],d[2])));w=max(float(sst(26,38,el+ph*.22)),float(sst(68,84,ph)))*(1. if ph>100 else float(sst(-62,-48,el)))
                if ph>(66 if s.hk=='mHood' else 60) and ph<112 and el<(-6 if s.hk=='mHood' else 4) and s.src[int(s.u[q,1]*(TH-1)),int(s.u[q,0]*(TW-1))].mean()>40:w=0   # ears stay
                t=o.srad(d)*k;t=min(l,t);s.p[q]=c+d*(l+(t-l)*w);nn=d/np.array([.8,1.05,1.0])**2;nn/=np.linalg.norm(nn);a=s.n[q]*(1-w)+nn*w;s.n[q]=a/np.linalg.norm(a)
    def raster(s):
        P=np.zeros((TH,TW,3),np.float32);N=np.zeros((TH,TW,3),np.float32);GG=np.zeros((TH,TW),np.uint8);D=np.zeros((TH,TW),np.uint8);q=s.u*[TW-1,TH-1]
        L0=islands(dict(i=s.i,u=s.u,p=s.p)) if 1 else 0;cn=np.bincount(L0[s.i[:,0]],minlength=L0.max()+1)[L0[s.i[:,0]]];od=np.argsort(np.where((s.g[s.i[:,0]]==8)&(cn<40),0,1),kind='stable')
        for f in s.i[od]:
            a=q[f];x0,y0=np.floor(a.min(0)-1).astype(int).clip(0);x1,y1=np.ceil(a.max(0)+1).astype(int);x1=min(x1,TW-1);y1=min(y1,TH-1)
            if x1<x0 or y1<y0:continue
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
            if abs(d)<1e-6:continue
            l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d;l2=1-l0-l1;e=-.9/max(4,math.sqrt(abs(d)));m=(l0>=e)&(l1>=e)&(l2>=e)
            if not m.any():continue
            L=np.stack([l0[m],l1[m],l2[m]],1);yy,xx=Y[m],X[m];P[yy,xx]=L@s.p[f];N[yy,xx]=L@s.n[f];GG[yy,xx]=np.bincount(s.g[f]).argmax();D[yy,xx]=s.dom[f[0]]
        # grow a few pixels so seams never show
        for _ in range(8):
            k=GG==0;
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
                g2=np.roll(GG,(dy,dx),(0,1));m=k&(g2>0)&(GG==0);GG[m]=g2[m];P[m]=np.roll(P,(dy,dx),(0,1))[m];N[m]=np.roll(N,(dy,dx),(0,1))[m];D[m]=np.roll(D,(dy,dx),(0,1))[m]
        s.P,s.N,s.G,s.D=P,N,GG,D
        # limb coordinates: arm t 0 shoulder..1 wrist, around
        R=s.rest;s.arm=np.zeros((TH,TW),np.float32);s.ar=np.zeros((TH,TW),np.float32);sg=np.where(P[...,0]>0,1,-1)
        for sd,(a,b) in((1,(7,9)),(-1,(11,13))):
            A,Z=R[a],R[b];v=Z-A;l=np.linalg.norm(v);m=P[...,0]*sd>0;q=P-A;t=q@(v/l);s.arm[m]=(t/l)[m];w=q-t[...,None]*(v/l);s.ar[m]=np.arctan2(w[...,2],w@np.cross(v/l,[0,0,1]))[m]
        # fold detail: light and dark of the original cloth round its local mean
        L=s.src@np.array([.3,.55,.15],np.float32);s.det=np.ones((TH,TW),np.float32)
        for g in range(1,9):
            m=(GG==g).astype(np.float32);
            if m.sum()<9:continue
            K=(0,0);bl=cv2.GaussianBlur(L*m,K,44)/(cv2.GaussianBlur(m,K,44)+1e-3);bl=np.maximum(bl,9);s.det[m>0]=((cv2.GaussianBlur(L,K,1.2)+14)/(bl+14))[m>0]
    def skull(s):
        us=np.zeros(len(s.p),bool);us[s.i]=True;h=us&(s.g==8)&(s.p[:,1]>s.rest[5][1]+.06);q=s.p[h];s.hc=np.array([0,(q[:,1].max()+s.rest[5][1])/2+.02,(q[:,2].min()+q[:,2].max())/2-.012]);d=q-s.hc;s.hr=np.linalg.norm(d,axis=1);s.hd=d/s.hr[:,None];s.top=q[:,1].max()
        e=us&(s.u[:,0]>.6)&(s.u[:,0]<.67)&(s.u[:,1]>.84)&(s.g==8);c=s.p[e];s.eye=np.array([abs(c[:,0]).mean(),c[:,1].mean(),c[:,2].max()]) if e.sum()>4 else np.array([.034,s.top-.12,.1]);a=EY[s.hk];s.eye[0]=a[0];s.eye[1]+=a[1];q=s.p[h&(abs(abs(s.p[:,0])-a[0])<.012)&(abs(s.p[:,1]-s.eye[1])<.012)];s.eye[2]=q[:,2].max() if len(q) else s.eye[2]
    def srad(s,d):              # distance from the middle of the skull to its skin in direction d
        c=s.hd@d;w=np.exp((c-1)*70);return (w*s.hr).sum()/w.sum()
SKIN=dict(espresso='#50321f',deep='#66412d',brown='#774d36',warm='#85583e',light='#8f6248')
class Char:
    def __init__(s,name,base,skin,hair='#17120f',h=1.,head=1.,legs=1.,xs=1.,face=None,smile=.35,kid=0.,fem=0.,nose=0.):
        b=s.b=Base(base,face if face!=base else None);s.sm,s.kid,s.fem,s.ns=smile,kid,fem,nose;s.name=name;s.h=h;s.T=np.zeros((TH,TW,3),np.float32);s.p=b.p.copy();s.n=b.n.copy();s.ex=[];s.cells=[];s.sk=hx(SKIN.get(skin,skin));s.hair=hx(hair);s.hs,s.lg,s.xs=head,legs,xs;s.rest=b.rest.copy();s.drop=np.zeros(len(b.i),bool)
        m=np.isin(b.G,[7,8]);c=b.src[m];lum=c.mean(1);ref=np.median(b.src[(b.G==8)&(b.N[...,2]>.5)&(b.P[...,1]<b.eye[1]-.02)&(b.P[...,1]>b.eye[1]-.09)],0);hand=np.median(b.src[b.G==7],0)
        for g,rf in((8,ref),(7,hand)):
            q=b.G==g;t=b.src[q]/rf;L=t.mean(1,keepdims=True);k=np.clip((s.sk.mean()-85)/70,0,1);t=t*(1-.75*k)+L*.75*k;t=np.where(t>1,1+(t-1)*(.8-.62*k),t);s.T[q]=s.sk*(np.clip(t,.12,1.8)**.92)
        # whites of the eyes, mouth inside: as they were
        X,Y=np.meshgrid(np.arange(TW)/TW,np.arange(TH)/TH);q=(b.G==8)&(X<.665)&(Y>.6+(X-.5)*1.15);s.T[q]=b.src[q];w=(X>.563)&(X<.607)&(Y>.65)&(Y<.825)
        if b.hk=='wSuit':s.T[w]=s.hair*.6
        if s.kid:q=(b.G==8);bl=cv2.GaussianBlur(s.T,(0,0),14);f=(q&~((X<.69)&(Y>.6)))*.35*(b.P[...,1]<b.eye[1]-.02);s.T=(s.T*(1-f[...,None])+bl*f[...,None]).astype(np.float32)
    # ---- cloth
    def m(s,*g):return np.isin(s.b.G,[G.index(a) for a in g])
    def fill(s,mask,c,k=.8):
        c=hx(c) if isinstance(c,str) else c;d=np.clip(1+(s.b.det-1)*k,.5,1.5)[...,None];s.T=np.where(mask[...,None],np.clip(c*d,0,255),s.T).astype(np.float32)
    def tint(s,mask,c,a=1.):
        c=hx(c) if isinstance(c,str) else c;a=(mask*a)[...,None] if np.ndim(a)==0 else (mask*a)[...,None];d=np.clip(s.b.det,.6,1.4)[...,None];s.T=(s.T*(1-a)+c*d*a).astype(np.float32)
    @property
    def x(s):return s.b.P[...,0]
    @property
    def y(s):return s.b.P[...,1]
    @property
    def z(s):return s.b.P[...,2]
    @property
    def fr(s):return s.b.N[...,2]>.12
    def around(s):              # metres round the body or limb, and along it
        b=s.b;arm=(b.G==2)|(b.G==7);leg=b.G==5;sg=np.where(s.x>0,.1,-.1);ang=np.where(leg,np.arctan2(s.x-sg,s.z)*.08,np.arctan2(s.x,s.z+.02)*.16);return np.where(arm,b.ar*.055,ang),np.where(arm,b.arm*.52,s.y)
    def plaid(s,mask,c0,c1,c2,p=.075):
        u,v=s.around();f=lambda t,a,w:((t/p+a)%1<w).astype(np.float32);s.fill(mask,c0);a=np.maximum(f(u,0,.42)*.5,0)+f(v,0,.42)*.5;s.tint(mask,c1,np.clip(a,0,.92));t=np.maximum(f(u,.2,.05),f(v,.2,.05));s.tint(mask,c2,t*.7)
    def knit(s,mask,w=.012):
        u,v=s.around();r=.5+.5*np.sin(u/w*6.283);q=.5+.5*np.sin(v/.009*6.283+r*3);s.T=np.where(mask[...,None],s.T*(.86+.2*r*.7+.08*q)[...,None],s.T).astype(np.float32)
    def quilt(s,mask,w=.055):
        u,v=s.around();a=np.minimum(abs(((u+v)/w)%1-.5),abs(((u-v)/w)%1-.5));s.T=np.where(mask[...,None],s.T*(.7+.42*sst(0,.22,a))[...,None],s.T).astype(np.float32)
    def pattern(s,mask,cols,p=.09,a=1.):          # geometric cloth in bands: diamonds, steps, lines
        u,v=s.around();C=[hx(c) for c in cols];b=np.floor(v/p).astype(int);f=(v/p)%1;k=(u/(p*.8))%1;tri=abs(k-.5)*2;o=np.zeros(s.T.shape,np.float32)+C[0]
        dia=abs(f-.5)*2+tri;o[dia<.85]=C[1%len(C)];o[dia<.5]=C[2%len(C)];o[dia<.22]=C[3%len(C)];alt=b%2==1;o2=np.zeros_like(o)+C[2%len(C)];zz=(f*2+tri*.6)%1;o2[zz<.33]=C[3%len(C)];o2[(zz>=.33)&(zz<.6)]=C[0];o=np.where(alt[...,None],o2,o);o[(f<.07)|(f>.93)]=C[-1];d=np.clip(1+(s.b.det-1)*.8,.55,1.45)[...,None];s.T=np.where(mask[...,None],s.T*(1-a)+o*d*a,s.T).astype(np.float32)
    def stripes(s,mask,c,p=.04,w=.5,a=1.):
        _,v=s.around();s.tint(mask&((v/p)%1<w),c,a)
    def line(s,pts,w,c,mask=None,front=True,a=1.):  # a line on the front (or back), points in metres
        m=np.full((TH,TW),9.,np.float32);x,y=s.x,s.y
        for(x0,y0),(x1,y1)in zip(pts,pts[1:]):
            dx,dy=x1-x0,y1-y0;t=np.clip(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1);m=np.minimum(m,np.hypot(x-x0-dx*t,y-y0-dy*t))
        q=(m<w)&((s.b.N[...,2]>.05)==front);s.tint(q&(mask if mask is not None else ~s.m('head','skin','none')),c,a)
    def rect(s,x0,y0,x1,y1,c,mask,front=True,a=1.):
        q=(s.x>x0)&(s.x<x1)&(s.y>y0)&(s.y<y1)&((s.b.N[...,2]>.05)==front)&mask;s.tint(q,c,a);return q
    def pocket(s,cx,cy,w,h,c,mask,flap=True):
        for x in(cx,):
            q=[(x-w/2,cy+h/2),(x+w/2,cy+h/2),(x+w/2,cy-h/2),(x-w/2,cy-h/2),(x-w/2,cy+h/2)];s.line(q,.0025,c,mask);flap and s.line([(x-w/2,cy+h*.2),(x,cy+h*.08),(x+w/2,cy+h*.2)],.0025,c,mask)
    def decal(s,img,cx,cy,w,mask,front=True):
        H,W=img.shape[:2];h=w*H/W;u=(s.x-cx)/w+.5 if front else .5-(s.x-cx)/w;v=.5-(s.y-cy)/h;q=mask&(u>0)&(u<1)&(v>0)&(v<1)&((s.b.N[...,2]>.1)==front);o=cv2.remap(img.astype(np.float32),(u*(W-1)).astype(np.float32),(v*(H-1)).astype(np.float32),cv2.INTER_AREA);a=o[...,3:]/255*q[...,None];s.T=(s.T*(1-a)+o[...,:3]*np.clip(s.b.det,.6,1.3)[...,None]*a).astype(np.float32)
    def skinny(s,mask,k=.8):s.fill(mask,s.sk,k*.35)
    # ---- shape
    def vg(s,*g):return np.isin(s.b.g,[G.index(a) for a in g])
    def nrm(s):                  # one shared direction for points in the same place
        k=np.round(s.b.p,3);_,i=np.unique(k,axis=0,return_inverse=True);i=i.ravel();a=np.zeros((i.max()+1,3));np.add.at(a,i,s.b.n);a/=np.linalg.norm(a,axis=1)[:,None]+1e-9;return a[i]
    def puff(s,d,*g,f=None):m=s.vg(*g);v=np.zeros(len(s.p));v[m]=d;v=v*(f(s.b.p) if f else 1);k=np.round(s.b.p,3);_,i=np.unique(k,axis=0,return_inverse=True);i=i.ravel();a=np.zeros(i.max()+1);c=np.zeros(i.max()+1);np.add.at(a,i,v);np.add.at(c,i,1);s.p+=s.nrm()*(a/c)[i][:,None]
    def legs(s,f):               # width of the legs as a function of height
        m=s.vg('pants')&(s.b.p[:,1]<.86);R=s.b.rest;
        for sd,(a,b,c)in((1,(14,15,16)),(-1,(17,18,19))):
            q=m&(s.b.p[:,0]*sd>0);y=s.b.p[q,1];ax=np.interp(y,[R[c][1],R[b][1],R[a][1]],[R[c][0],R[b][0],R[a][0]]);az=np.interp(y,[R[c][1],R[b][1],R[a][1]],[R[c][2]+.0,R[b][2],R[a][2]]);k=f(y);s.p[q,0]=ax+(s.p[q,0]-ax)*k;s.p[q,2]=az+(s.p[q,2]-az)*k
    def slim(s,t0,k,*g):         # bare arm below a short sleeve
        R=s.b.rest;m=s.vg(*g)
        for sd,(a,b)in((1,(7,9)),(-1,(11,13))):
            A=R[a];v=R[b]-A;l=np.linalg.norm(v);q=m&(s.b.p[:,0]*sd>0);t=(s.b.p[q]-A)@v/l/l;c=A+t[:,None]*v;kk=1-(1-k)*sst(t0-.02,t0+.04,t);s.p[q]=c+(s.p[q]-c)*kk[:,None]
    def bare(s,t0,mul=1.,t1=.8):   # an arm of even thickness from t0 down (rolled cuffs disappear)
        R=s.b.rest;m=s.vg('sleeve','skin')
        for sd,(a,b)in((1,(7,9)),(-1,(11,13))):
            A=R[a];v=R[b]-A;l=np.linalg.norm(v);q=np.where(m&(s.b.p[:,0]*sd>0))[0];t=(s.b.p[q]-A)@v/l/l;c=A+t[:,None]*v;e=s.p[q]-c;r=np.linalg.norm(e,axis=1);T=np.interp(t,[.2,.5,.62,.95],[.050,.041,.040,.028])*mul;k=(t>t0+.01)*sst(t1+.1,t1,t);f=1+(T/np.maximum(r,1e-4)-1)*k;s.p[q]=c+e*np.where(t<1,f,1)[:,None]
    def open(s,w=.07):          # an open jacket: the two front panels stand further apart
        b=s.b
        if not hasattr(b,'side'):
            F=b.i[(np.isin(b.g[b.i],[1])).all(1)];_,k=np.unique(np.round(b.p,3),axis=0,return_inverse=True);k=k.ravel();D=np.full((2,k.max()+1),9.);
            for a in(0,1):D[a][k[b.vg1&((b.p[:,0]>.15) if a else (b.p[:,0]<-.15))]]=0
            E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);l=np.linalg.norm(b.p[E[:,0]]-b.p[E[:,1]],axis=1);A,Z=k[E[:,0]],k[E[:,1]]
            for _ in range(60):
                for a in(0,1):np.minimum.at(D[a],A,D[a][Z]+l);np.minimum.at(D[a],Z,D[a][A]+l)
            b.side=np.where(D[1][k]<D[0][k],1,-1)
        m=np.where(b.vg1&(b.p[:,2]>.02)&(b.p[:,1]<1.47))[0];y=b.p[m,1];x=s.p[m,0].copy();n=x.copy()
        for sd in(-1,1):
            q=b.side[m]==sd;v=x[q]*sd;yy=y[q]
            ed=np.array([v[abs(yy-h)<.05].min() if (abs(yy-h)<.05).any() else 0 for h in yy]);W=w*np.interp(yy,[1.38,1.47],[1,.0])+np.maximum(ed,0)*np.interp(yy,[1.38,1.47],[0,1]);o=.15;f=np.clip((o-v)/(o-ed+1e-6),0,None);n[m.searchsorted(m)[q]]=np.where((v<o)&(ed<W),o-f*(o-W),v)*sd
        s.p[m,0]=n
    def figure(s,k):             # a woman's outline: waist in, hips out
        y=s.p[:,1];arm=((s.b.j>=7)&(s.b.j<=9)|(s.b.j>=11)&(s.b.j<=13)|(s.b.j==5))*s.b.w;a=1-arm.sum(1);f=np.interp(y,[.55,.75,.93,1.03,1.13,1.27,1.36,1.45],[0,.03,.05,0,-.085,-.01,-.02,-.05])*k;s.p[:,0]*=1+f*a;z=np.interp(y,[1.05,1.16,1.27,1.36,1.42],[0,-.004,.020,.006,0])*k*a*sst(-.02,.05,s.b.p[:,2])*(1-sst(.1,.15,abs(s.p[:,0])));s.p[:,2]+=z
    def feat(s):                 # the face: a light smile, and rounder with bigger eyes for a child
        e=s.b.eye;m=s.vg('head')&(s.b.p[:,2]>s.b.hc[2]+.0);p=s.p;k=s.kid;x=abs(p[:,0]);sg=np.sign(p[:,0]);y=p[:,1]-e[1];d=np.zeros_like(p)
        c=np.exp(-((x-.024)/.012)**2-((y+.0625)/.012)**2)*s.sm;d[:,1]+=c*.007;d[:,0]+=sg*c*.004;ch=np.exp(-((x-.042)/.018)**2-((y+.04)/.018)**2)*s.sm;d[:,1]+=ch*.002;d[:,2]+=ch*.0025
        if k:
            g=np.exp(-(((x-e[0])/.021)**2+(y/.017)**2)**1.0)*.30*k;d[:,0]+=(x-e[0])*g*sg;d[:,1]+=y*g;d[:,1]+=sst(-.068,-.12,y)*.014*k;d[:,0]+=p[:,0]*.09*k*np.exp(-((y+.045)/.025)**2)*sst(.02,.05,x);n=np.exp(-(x/.016)**2-((y+.035)/.016)**2);d[:,2]-=n*.006*k;d[:,0]-=p[:,0]*n*.18*k
        if s.ns:n=np.exp(-(x/.022)**4-((y+.036)/.017)**2);d[:,0]-=p[:,0]*n*.34*s.ns;d[:,2]+=np.exp(-(x/.012)**2-((y+.02)/.022)**2)*.004*s.ns;l=np.exp(-(x/.03)**4-((y+.0625)/.012)**4);d[:,1]-=(y+.0625)*l*.35*s.ns;d[:,2]-=l*.003*s.ns
        s.p[m]+=d[m]
    # ---- extras
    def cell(s,img):             # a little square of cloth in the picture's free corner
        i=len(s.cells);assert i<20,s.name;s.cells.append(img);return i
    def col(s,c,noise=5):c=hx(c) if isinstance(c,str) else c;return s.cell(np.clip(c+rng.randn(16,16,1)*noise,0,255).repeat(3,0).repeat(3,1))
    def add(s,v,f,uv,bone,cell,smooth=True):
        s.kd=getattr(s,'kd',[]);s.kd.append(2 if isinstance(bone,(int,np.integer)) and getattr(s,'_h',None)==bone else 1 if isinstance(bone,int) and bone==5 and not getattr(s,'_g',0) else 0);v=np.asarray(v,float);f=np.asarray(f,int);n=np.zeros_like(v);t=v[f];c=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
        for k in range(3):np.add.at(n,f[:,k],c)
        n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
        if not smooth:v=v[f.ravel()];uv=np.asarray(uv)[f.ravel()];n=np.repeat(c/(np.linalg.norm(c,axis=1)[:,None]+1e-12),3,0);bone=bone[f.ravel()] if isinstance(bone,np.ndarray) and bone.ndim>0 else bone;f=np.arange(len(v)).reshape(-1,3)
        s.ex.append((v,n,f,np.clip(np.asarray(uv,float),0,1),bone,cell))
    def ball(s,c,r,bone,cell,n=10,noise=0,uvk=1.):
        r=np.ones(3)*r;V=[];U=[];F=[];m=max(5,n*2//3)
        for i in range(m+1):
            for k in range(n+1):a=i/m*math.pi;b=k/n*2*math.pi;d=np.array([math.sin(a)*math.sin(b),math.cos(a),math.sin(a)*math.cos(b)]);q=1+noise*math.sin(k%n*2.7+i*4.1);V.append(c+d*r*q);U.append((mir(k/n*uvk) if uvk>1 else k/n,i/m))
        for i in range(m):
            for k in range(n):a=i*(n+1)+k;F+=[[a,a+n+1,a+1],[a+1,a+n+1,a+n+2]]
        s.add(V,F,U,bone,cell)
    def tube(s,P,r,bone,cell,n=6,taper=1.,flat=1.,vk=4,cap=True):
        P=np.array(P,float);m=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;up=np.array([0,0,1.]) if abs(T[0][2])<.8 else np.array([1.,0,0]);V=[];U=[];F=[]
        for i in range(m):
            a=np.cross(T[i],up);a/=np.linalg.norm(a)+1e-9;b=np.cross(a,T[i]);q=r*(1+(taper-1)*i/(m-1))
            if cap and i in(0,m-1):q*=.45
            for k in range(n+1):t=k/n*2*math.pi;V.append(P[i]+a*math.cos(t)*q+b*math.sin(t)*q*flat);U.append((k/n,mir(i/(m-1)*vk)))
        for i in range(m-1):
            for k in range(n):a=i*(n+1)+k;F+=[[a,a+1,a+n+1],[a+1,a+n+2,a+n+1]]
        s.add(V,F,U,bone,cell)
    def box(s,c,size,bone,cell,R=np.eye(3),bev=.18):
        V=[];U=[];F=[];h=np.array(size)/2;b=min(h)*bev*2
        for ax in range(3):
            for sg in(-1,1):
                o=[k for k in range(3) if k!=ax];g=len(V);w=[-1,-.99,.99,1]
                for i,a in enumerate((-1,-.72,.72,1)):
                    for k,q in enumerate((-1,-.72,.72,1)):
                        p=np.zeros(3);p[o[0]]=a*(h[o[0]]-0*b);p[o[1]]=q*(h[o[1]]);ed=max(abs(a),abs(q))>.9;p[ax]=sg*(h[ax]-(b if ed else 0));V.append(np.array(c)+R@p);U.append(((a+1)/2,(1-q)/2) if ax!=1 else ((a+1)/2,(q+1)/2))
                for i in range(3):
                    for k in range(3):
                        a=g+i*4+k;t=[[a,a+1,a+4],[a+1,a+5,a+4]]
                        if (sg>0)==(ax==1):t=[x[::-1] for x in t]
                        F+=t
        s.add(V,F,U,bone,cell)
    def ring(s,c,R,r,bone,cell,axis=(0,1,0),n=20,a0=0,a1=2*math.pi,sq=(1,1)):
        ax=np.array(axis,float);ax/=np.linalg.norm(ax);u=np.cross(ax,[0,0,1] if abs(ax[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(ax,u);s.tube([np.array(c)+(u*math.cos(t)*sq[0]+v*math.sin(t)*sq[1])*R for t in np.linspace(a0,a1,n+1)],r,bone,cell,6,cap=False)
    # surface of the dressed body at a height and direction (0 = front, +x side = 90 degrees)
    def surf(s,y,a,off=.0,legs=False):
        m=(np.isin(s.b.g,[1,3,4])|(s.b.g==5)&legs|(s.b.g==5)&(s.b.p[:,1]>.86))&(abs(s.b.p[:,1]-y)<.05);q=s.p[m];d=np.array([math.sin(a),math.cos(a)]);c=np.array([0,-.005]);v=q[:,[0,2]]-c;l=np.linalg.norm(v,axis=1);w=np.exp((v@d/(l+1e-9)-1)*45)*np.exp(-((q[:,1]-y)/.022)**2);w*=l>np.percentile(l,20);r=(w*l).sum()/(w.sum()+1e-9);return np.array([c[0]+d[0]*(r+off),y,c[1]+d[1]*(r+off)])
    def wt(s,v):                 # skin weights of the nearest body points
        K=np.where(np.isin(s.b.g,[1,3,4,5]))[0];v=np.asarray(v);return K[((s.p[K][None]-v[:,None])**2).sum(2).argmin(1)]
    def strap(s,pts,r,cell,flat=.28):
        P=[s.surf(y,a,.010 if math.cos(a)>0 else .020) for y,a in pts];P=np.array(P);n=len(P);t=np.linspace(0,n-1,n*4);P=np.stack([np.interp(t,np.arange(n),P[:,k]) for k in range(3)],1)
        for _ in range(3):P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
        k=len(s.ex);s.ribbon(P,r,cell)
    def ribbon(s,P,w,cell):
        P=np.array(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=P-np.array([0,0,-.005])*1.;N[:,1]=0;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;S=np.cross(T,N);S/=np.linalg.norm(S,axis=1)[:,None]+1e-9;V=[];U=[];F=[]
        for i in range(len(P)):
            for a,o in((-1,0),(-.8,.005),(.8,.005),(1,0)):V.append(P[i]+S[i]*w*a+N[i]*o);U.append(((a+1)/2,(i*.12)%1))
        for i in range(len(P)-1):
            for k in range(3):a=i*4+k;F+=[[a,a+1,a+4],[a+1,a+5,a+4]]
        i=s.wt(V);J=s.b.j[i].copy();W=np.array(s.b.w[i],float);arm=(J>5)&(J<14);y=np.asarray(V)[:,1];a=(W*arm).sum(1);W[arm]=0;m=W.argmin(1);n=np.arange(len(J));J[n,m]=np.where(y>1.36,3,np.where(y>1.1,2,1));W[n,m]=W[n,m]*0+a+W[n,m];s.add(V,F,U,(J,W),cell)
    # ---- hair. Directions from the middle of the skull; the hairline is higher in front, low at the back
    def line_el(s,ph,fr=36,side=2,back=-38):
        a=abs(math.degrees(ph));return np.interp(a,[0,35,62,80,100,180],[fr,fr-2,fr-13,side+6,side-10,back])
    def dirv(s,ph,el):return np.array([math.sin(ph)*math.cos(el),math.sin(el),math.cos(ph)*math.cos(el)])
    def scalp(s,c=None,fr=36,side=2,back=-38,k=.35,soft=4.,rows=0):    # paint the scalp
        b=s.b;d=b.P-b.hc;r=np.linalg.norm(d,axis=2)+1e-9;el=np.degrees(np.arcsin(np.clip(d[...,1]/r,-1,1)));ph=np.degrees(np.abs(np.arctan2(d[...,0],d[...,2])));ln=np.interp(ph,[0,35,62,80,100,180],[fr,fr-2,fr-13,side+6,side-10,back]);n=rng.randn(TH,TW)*1.6;a=sst(-soft,soft,el-ln+n)*(b.G==8)*(np.abs(b.N).sum(2)>0)
        ear=(abs(b.P[...,0])>.066)&(ph>62)&(ph<112)&(el<8);a[ear]=0;c=s.hair if c is None else hx(c);g=np.clip(1+rng.randn(TH,TW)*.22,.4,1.8)
        if rows:
            u=np.arctan2(d[...,0],d[...,1]*1.0+.02);q=abs((u*rows/3.1416)%1-.5)*2;g=g*(.55+.9*sst(.12,.5,q))+(sst(.12,0,q)*1.2)
        s.T=(s.T*(1-a[...,None])+(c*g[...,None])*a[...,None]).astype(np.float32);s.sc=a
    def shell(s,hf,cell,fr=36,side=2,back=-38,n=40,m=14,bump=0.,bf=9,tile=6,tap=2.2):    # a volume of hair: hf(ph,el) is its thickness
        V=[];U=[];F=[]
        for i in range(m+1):
            for k in range(n+1):
                ph=(k/n)*2*math.pi-math.pi;e0=math.radians(s.line_el(ph,fr,side,back));el=e0+(math.pi/2-e0)*(i/m);d=s.dirv(ph,el);t=min(1,i/tap);h=hf(ph,el)*math.sqrt(t)+(-.004 if i==0 else .003);kk=k%n;h+=bump*t*(math.sin(kk*bf*2*math.pi/n+i*1.9)*math.sin(i*2.3+kk*.9)+.5*math.sin(kk*3.7+i*5.1));V.append(s.b.hc+d*(s.b.srad(d)+h));U.append((mir(k/n*tile),mir(i/m*tile*.5)))
        for i in range(m):
            for k in range(n):a=i*(n+1)+k;F+=[[a,a+1,a+n+1],[a+1,a+n+2,a+n+1]]
        s.add(V,F,U,5,cell)
    def fade(s,top,cell,e0=.25,fr=35,side=16,back=-4,bump=.0012,box=0.):   # short hair: full on top, down to nothing at the sides
        s.shell(lambda p,e:top*float(sst(e0,1.0,np.array(e)))*(1+box*(abs(math.sin(2*p))*.3)*math.cos(e)),cell,fr=fr,side=side,back=back,bump=bump,tap=7,m=16,n=44)
    def curl(s,c,k=.5):        # picture of tight curls
        c=hx(c) if isinstance(c,str) else c;im=np.zeros((46,44,3))+c*.55
        for _ in range(150):cv2.circle(im,(rng.randint(44),rng.randint(46)),rng.randint(2,5),tuple((c*(.7+rng.rand()*k*1.6)).tolist()),1)
        return s.cell(np.clip(im,0,255))
    def rope(s,c):
        c=hx(c) if isinstance(c,str) else c;y,x=np.mgrid[0:46,0:44];return s.cell(np.clip(c*(.62+.7*(.5+.5*np.sin((x*.5+y)*1.0)))[...,None],0,255))
    def glasses(s,c='#1d1a18',r=.0205,round_=True,y=0):
        s._g=1;k=s.col(c,2);e=s.b.eye;z=e[2]+.013
        for sd in(-1,1):s.ring([sd*(e[0]+.001),e[1]-.003+y,z],r,.0019,5,k,axis=(sd*.12,0,1),n=16,sq=(1,1.0 if round_ else .78));s.tube([[sd*(e[0]+r),e[1]+.003+y,z-.002],[sd*.078,e[1]+.006+y,z-.035],[sd*.083,e[1]+.002+y,z-.115]],.0018,5,k,5)
        s.tube([[-(e[0]-r),e[1]+.002+y,z+.001],[0,e[1]+.007+y,z+.004],[e[0]-r,e[1]+.002+y,z+.001]],.0018,5,k,5);s._g=0
    def hand(s,sd):              # frame of a hand: where it is, which way the arm points
        R=s.b.rest;a,b,c=(7,8,9) if sd>0 else(11,12,13);d=R[c]-R[a];d/=np.linalg.norm(d);side=np.cross([0,0,1.],d)*1.;side/=np.linalg.norm(side);fw=np.cross(d,side);s._h=c;return R[c]+d*.095+np.array([0,0,.03]),d,side,fw,c
    # ---- pack
    def pack(s):
        b=s.b;s.feat();s.fem and s.figure(s.fem);tex=s.T.copy();free=b.G==0;inp=(b.G>0).astype(np.float32);bl=cv2.GaussianBlur(tex*inp[...,None],(0,0),9)/(cv2.GaussianBlur(inp,(0,0),9)[...,None]+1e-4);tex=np.where(free[...,None],bl,tex);st=np.zeros((CH,TW,3),np.float32);FH=TH+CH
        for i,im in enumerate(s.cells):st[:,i*CW:i*CW+CW]=cv2.resize(im.astype(np.float32),(CW,CH),interpolation=cv2.INTER_CUBIC)
        tex=np.concatenate([tex,st])
        od=sorted(range(len(s.ex)),key=lambda i:s.kd[i]);s.ex=[s.ex[i] for i in od];kd=[s.kd[i] for i in od]
        V=[s.p];N=[s.n];U=[b.u*[1,(TH-1)/(FH-1)]];J=[b.j];W=[b.w];F=[b.i[~s.drop]];o=len(s.p)
        for v,n,f,uv,bone,c in s.ex:
            V.append(v);N.append(n);U.append(np.stack([(c*CW+6+uv[:,0]*(CW-12))/(TW-1),(TH+6+uv[:,1]*(CH-12))/(FH-1)],1));F.append(f+o);o+=len(v)
            if isinstance(bone,np.ndarray):J.append(b.j[bone]);W.append(b.w[bone])
            elif isinstance(bone,tuple):J.append(bone[0]);W.append(bone[1])
            else:j=np.zeros((len(v),4),int);j[:,0]=bone;w=np.zeros((len(v),4));w[:,0]=1;J.append(j);W.append(w)
        c=[len(f) for f in F];s.cut=[sum(c[:1])*3+sum(x for x,k in zip(c[1:],kd) if k<q)*3 for q in(1,2,3)]
        V,N,U,J,W,F=map(np.concatenate,(V,N,U,J,W,F));R=s.rest.copy()
        # childlike proportions: bigger head, shorter legs, narrower
        nk=R[4].copy();hw=((J==4)*.55+(J==5)*1.)*W;hw=hw.sum(1)[:,None];V=V+(V-nk)*(s.hs-1)*hw-np.array([0,.034,0])*s.kid*hw*(s.hs>1.15);hip=R[14][1]
        ym=lambda y:np.where(y<hip,y*s.lg,y-hip*(1-s.lg));V[:,1]=ym(V[:,1]);R[5]=nk+(R[5]-nk)*(1+(s.hs-1)*.55)-np.array([0,.034,0])*s.kid*(s.hs>1.15);R[:,1]=ym(R[:,1]);V[:,0]*=1+(s.xs-1)*(1-hw[:,0]);R[:,0]*=s.xs
        used=np.unique(F);mp=np.full(len(V),-1);mp[used]=np.arange(len(used));s.o=dict(p=V[used],n=N[used],u=U[used],j=J[used],w=W[used],i=mp[F],rest=R);s.tex=np.clip(cv2.resize(tex.astype(np.float32),(TW//2,FH//2),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8);return s
    def save(s,d):
        o=s.o;cv2.imwrite(f'{d}/{s.name}.webp',s.tex[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]);json.dump(dict(p=o['p'].ravel().round(4).tolist(),n=o['n'].ravel().round(3).tolist(),u=o['u'].ravel().round(5).tolist(),i=o['i'].ravel().tolist(),tex=f'{s.name}.webp',s=s.h,j=o['j'].ravel().tolist(),w=o['w'].ravel().round(3).tolist(),rest=o['rest'].tolist()),open(f'{d}/{s.name}.json','w'))
        E=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode();w=np.round(o['w']/np.maximum(o['w'].sum(1),1e-6)[:,None]*255);return dict(rest=o['rest'].round(4).tolist(),p=E(np.round(o['p']*8000),np.int16),n=E(np.round(o['n']*127),np.int8),u=E(np.round(o['u'].clip(0,1)*65535),np.uint16),j=E(o['j'],np.uint8),w=E(w,np.uint8),i=E(o['i'],np.uint16),h=s.h,cut=[int(x) for x in s.cut])