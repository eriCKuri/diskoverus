# Vehicle bodies as smooth solids: three outlines blended together, windows really cut out, seats inside.
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.spatial import Delaunay
A=lambda *a:np.array(a,np.float32)
def spline(P,n=10,closed=True,t=.5):
    P=np.array(P,float);N=len(P);o=[]
    for i in range(N if closed else N-1):
        g=lambda k:P[(i+k)%N] if closed else P[min(max(i+k,0),N-1)]
        a,b,c,d=g(-1),g(0),g(1),g(2)
        for k in range(n):
            u=k/n;o.append(.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3)*1.0)
    if not closed:o.append(P[-1])
    return np.array(o)
def poly(X,Y,P):                    # signed distance to a closed outline, inside negative
    P=np.asarray(P,np.float32);d=np.full(X.shape,1e9,np.float32);s=np.ones(X.shape,np.float32)
    for i in range(len(P)):
        a,b=P[i],P[i-1];e=b-a;wx=X-a[0];wy=Y-a[1];L=e@e
        if L<1e-12:continue
        t=np.clip((wx*e[0]+wy*e[1])/L,0,1);bx=wx-e[0]*t;by=wy-e[1]*t;d=np.minimum(d,bx*bx+by*by)
        c1=Y>=a[1];c2=Y<b[1];c3=e[0]*wy>e[1]*wx;s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
smax=lambda a,b,k:np.maximum(a,b)+np.maximum(k-np.abs(a-b),0)**2/(4*k)
def rrect(z0,z1,y0,y1,r=.06,sk0=0,sk1=0,n=6):          # rounded window outline; sk leans the front and back edges
    C=[(z0,y0),(z1,y0),(z1+sk1,y1),(z0+sk0,y1)];o=[]
    for i in range(4):
        p,a,b=np.array(C[i],float),np.array(C[i-1],float),np.array(C[(i+1)%4],float);u=(a-p)/np.linalg.norm(a-p);v=(b-p)/np.linalg.norm(b-p)
        for k in range(n+1):
            t=k/n;o.append((1-t)**2*(p+u*r)+2*t*(1-t)*p+t*t*(p+v*r))
    return np.array(o)
class Car:
    def __init__(s,side,sec,plan,H,L,W,h=.015,kr=.10,kp=.12,ridge=None,arch=(),pf=None):
        s.h=h;s.o=A(-.03,-.05,-L/2-.12);n=[int((W/2+.12)/h)+1,int((H+.2)/h)+1,int((L+.24)/h)+1];s.n=n
        x,y,z=[s.o[i]+np.arange(n[i],dtype=np.float32)*h for i in range(3)];s.ax=(x,y,z)
        Z,Y=np.meshgrid(z,y);D1=poly(Z,Y,spline(side))                              # y,z
        X,Y2=np.meshgrid(x,y);D2=poly(X,Y2,np.vstack([spline(sec,10,False),[[-.5,sec[-1][1]],[-.5,sec[0][1]]]]))  # y,x
        X3,Z3=np.meshgrid(x,z);D3=poly(X3,Z3,np.vstack([spline(plan,10,False),[[-.5,plan[-1][1]],[-.5,plan[0][1]]]]))  # z,x
        a=D1[None,:,:];b=D2.T[:,:,None];c=D3.T[:,None,:]
        B=smax(smax(np.broadcast_to(a,n).astype(np.float32),b,kr),c,kp)
        if ridge:
            for y0,w,am in ridge:B=B-am*np.exp(-((y-y0)/w)**2)[None,:,None]*(np.exp(-np.maximum(0,np.abs(z)-(L/2-.5))**2/.08))[None,None,:]
        for z0,y0,r in arch:
            R=np.hypot(Z-z0,Y-y0);B=B-(.016*np.exp(-((R-r-.015)/.035)**2)*(Y>.2))[None]
        s.k3=(Z,Y,X,Y2,X3,Z3);s.yi=.9;s.seal=.034;s.arch=arch;s.B=B;s.cut=np.full(n,1e9,np.float32);s.parts=[];s.L=L;s.W=W;s.H=H
        for z0,y0,r in arch:
            R=np.hypot(Z-z0,Y-y0)-r;s.cut=np.minimum(s.cut,np.maximum(R[None],(W/2-.36-x)[:,None,None]))
        s.Z,s.Y,s.X,s.Y2=Z,Y,X,Y2;s.glass=[]
    def shape(s,side,sec,plan,kr=.08,kp=.1):
        Z,Y,X,Y2,X3,Z3=s.k3;a=poly(Z,Y,spline(side))[None];b=poly(X,Y2,np.vstack([spline(sec,10,False),[[-.5,sec[-1][1]],[-.5,sec[0][1]]]])).T[:,:,None];c=poly(X3,Z3,np.vstack([spline(plan,10,False),[[-.5,plan[-1][1]],[-.5,plan[0][1]]]])).T[:,None,:];return smax(smax(np.broadcast_to(a,s.n).astype(np.float32),b,kr),c,kp)
    def join(s,d,k):s.B=np.minimum(s.B,d)-np.maximum(k-np.abs(s.B-d),0)**2/(4*k)
    def egg(s,c,r):
        x,y,z=s.ax;q=[((a-c[i])/r[i]).reshape([-1 if j==i else 1 for j in range(3)]) for i,a in enumerate((x,y,z))];k0=np.sqrt(q[0]**2+q[1]**2+q[2]**2);q2=[v/r[i] for i,v in enumerate(q)];k1=np.sqrt(q2[0]**2+q2[1]**2+q2[2]**2);return (k0*(k0-1)/np.maximum(k1,1e-6)).astype(np.float32)
    def at(s,P,F=None):
        P=np.asarray(P,float);Q=P.copy();Q[...,0]=np.abs(Q[...,0]);c=[(Q[...,i]-s.o[i])/s.h for i in range(3)];return map_coordinates(s.B if F is None else F,c,order=1,mode='nearest')
    def nor(s,P,F=None,e=.012):
        g=np.stack([s.at(P+np.eye(3)[i]*e,F)-s.at(P-np.eye(3)[i]*e,F) for i in range(3)],-1);return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-9)
    def hollow(s,y0,th=.045,z1=9,z0=-9):s.cut=np.minimum(s.cut,np.maximum(np.maximum(s.B+th,(y0-s.ax[1])[None,:,None]),np.maximum(s.ax[2]-z1,z0-s.ax[2])[None,None,:]))
    def side(s,P,th=.09):s.cut=np.minimum(s.cut,np.maximum(poly(s.Z,s.Y,P)[None],np.maximum((s.W/2-.5-s.ax[0])[:,None,None],-(s.B+th))));s.glass.append(('s',P))
    def end(s,P,f,zlim=.9):                       # window seen from the front (f=1) or back (-1); outline is for x>=0 half, mirrored
        P=np.asarray(P,float);d=poly(s.X,s.Y2,np.vstack([[[-.3,P[0][1]]],P,[[-.3,P[-1][1]]]])).T[:,:,None];z=s.ax[2];s.cut=np.minimum(s.cut,np.maximum(np.maximum(d,(s.L/2-zlim-f*z)[None,None,:]),-(s.B+.12)));s.glass.append(('f' if f>0 else 'b',P))
    def proj(s,k,U,off=0,x0=None):                 # drop flat points on to the body: k s (z,y), f / b (x,y), t (x,z)
        U=np.asarray(U,float);n=len(U);P=np.zeros((n,3))
        if k=='s':P[:,2],P[:,1]=U[:,0],U[:,1];ax,sg,far=0,1,s.W/2+.1
        elif k=='t':P[:,0],P[:,2]=U[:,0],U[:,1];ax,sg,far=1,1,s.H+.1
        else:P[:,0],P[:,1]=U[:,0],U[:,1];ax,sg=2,(1 if k=='f' else -1);far=s.L/2+.1
        lo=np.zeros(n)+(.0 if ax!=1 else .5);t=np.full(n,far);step=.02
        cur=t.copy();done=np.zeros(n,bool)
        for _ in range(int((far+.3)/step)):
            P[:,ax]=sg*cur;d=s.at(P);done|=d<0;cur=np.where(done,cur,cur-step)
            if done.all():break
        a=cur;b=cur+step
        for _ in range(12):
            m=(a+b)/2;P[:,ax]=sg*m;i=s.at(P)<0;a=np.where(i,m,a);b=np.where(i,b,m)
        P[:,ax]=sg*(a+b)/2;N=s.nor(P,e=.03);return P+N*off,N
    def add(s,P,N,I,c,layer='dark',both=True):
        P=np.asarray(P,float);N=np.asarray(N,float);I=np.asarray(I)
        if len(I):                                  # turn every face to agree with its normals
            f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(f*N[I].sum(1)).sum(1)<0;I=I.copy();I[bad]=I[bad][:,[0,2,1]]
        s.parts.append((layer,P,N,I,c))
        if both:s.parts.append((layer,P*[-1,1,1],N*[-1,1,1],I[:,[0,2,1]],c))
    def ribbon(s,k,L,w,c,closed=False,off=.0025,layer='dark',step=.10,both=True):
        L=np.asarray(L,float)
        if closed:L=np.vstack([L,L[:1]])
        o=[L[0]]
        for a,b in zip(L[:-1],L[1:]):
            m=max(1,int(np.linalg.norm(b-a)/step));o+= [a+(b-a)*(i+1)/m for i in range(m)]
        L=np.array(o);keep=np.r_[True,np.linalg.norm(np.diff(L,axis=0),axis=1)>1e-5];L=L[keep]
        if closed and np.linalg.norm(L[0]-L[-1])<1e-4:T=np.roll(L[:-1],-1,0)-np.roll(L[:-1],1,0);T=np.vstack([T,T[:1]])
        else:T=np.gradient(L,axis=0)
        T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;M=np.stack([-T[:,1],T[:,0]],1)
        a,na=s.proj(k,L+M*w/2,off);b,nb=s.proj(k,L-M*w/2,off);n=len(L);I=[]
        for i in range(n-1):I+=[[i,i+1,n+i],[i+1,n+i+1,n+i]]
        s.add(np.vstack([a,b]),np.vstack([na,nb]),I,c,layer,both)
    def fill(s,k,Pg,c,off=.003,step=.07,layer='dark',both=True):   # a flat shape laid on the body
        from shapely.geometry import Polygon,Point
        Pg=np.asarray(Pg,float);o=[]
        for a,b in zip(Pg,np.roll(Pg,-1,0)):
            m=max(1,int(np.linalg.norm(b-a)/step));o+=[a+(b-a)*i/m for i in range(m)]
        S=Polygon(Pg).buffer(0);x0,y0,x1,y1=S.bounds;In=S.buffer(-step*.45);G=[(x,y) for x in np.arange(x0+step/2,x1,step) for y in np.arange(y0+step/2,y1,step) if In.contains(Point(x,y))]
        U=np.array(o+G);U=U+np.random.RandomState(1).randn(*U.shape)*1e-6;T=Delaunay(U).simplices;C=U[T].mean(1);S2=S.buffer(1e-4);T=T[[S2.contains(Point(*q)) for q in C]]
        P,N=s.proj(k,U,off);s.add(P,N,T,c,layer,both)
    def solid(s,P,N,I,c,layer='dark'):s.add(P,N,I,c,layer,False)
    def rbox(s,c,sz,r,colr,rot=None,layer='dark',both=False,seg=0):
        seg=seg or (2 if max(sz)>.45 else 1);q=[];n=[];I=[];hx=np.array(sz)/2;r=min(r,hx.min()*.99)
        for f in range(6):
            ax=f//2;sg=1 if f%2 else -1;u,v=(ax+1)%3,(ax+2)%3;b=len(q);g=np.r_[np.linspace(-1,-1+1e-9,1),[-1],[1],[1]];m=2*seg+2
            for i in range(m):
                for j in range(m):
                    def co(i,H):
                        return (-H+r-r*np.cos(i/seg*np.pi/4)*0-(r*np.cos((i)/seg*np.pi/4) if 0 else 0)) if 0 else None
                    d=np.zeros(3);p=np.zeros(3);d[ax]=sg;p[ax]=sg*(hx[ax]-r)
                    for a,t in((u,i),(v,j)):
                        if t<=seg:an=(1-t/seg)*np.pi/4;d[a]=-np.tan(an);p[a]=-(hx[a]-r)
                        else:an=((t-seg-1)/seg)*np.pi/4;d[a]=np.tan(an);p[a]=hx[a]-r
                    d/=np.linalg.norm(d);q.append(p+d*r);n.append(d)
            for i in range(m-1):
                for j in range(m-1):a=b+i*m+j;I+=[[a,a+m,a+1],[a+1,a+m,a+m+1]]
        q=np.array(q);n=np.array(n)
        if rot is not None:
            ca,sa=np.cos(rot),np.sin(rot);R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]]);q=q@R.T;n=n@R.T
        s.add(q+np.array(c),n,I,colr,layer,both)
    def pbox(s,c,sz,colr,rot=0,top=1.):
        h=np.array(sz)/2;P=[];N=[];I=[];ca,sa=np.cos(rot),np.sin(rot);R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
        for ax in range(3):
            if ax==1:sg=(1,)
            else:sg=(-1,1)
            for g in sg:
                u,v=(ax+1)%3,(ax+2)%3;k=len(P)
                for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):
                    q=np.zeros(3);q[ax]=g;q[u]=a;q[v]=b;q=q*h
                    if q[1]>0:q[0]*=top
                    P.append(R@q+np.array(c));n=np.zeros(3);n[ax]=g;N.append(R@n)
                I+=[[k,k+1,k+2],[k,k+2,k+3]]
        s.add(P,N,I,colr,'dark',False)
    def cyl(s,a,b,r,c,n=12,layer='dark',both=False,cap=True):
        a,b=np.array(a,float),np.array(b,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u);an=np.arange(n)/n*2*np.pi;R=np.cos(an)[:,None]*u+np.sin(an)[:,None]*v
        P=[*(a+R*r),*(b+R*r)];N=[*R,*R];I=[]
        for i in range(n):j=(i+1)%n;I+=[[i,j,n+i],[j,n+j,n+i]]
        if cap:
            for e,g in((a,-d),(b,d)):k=len(P);P+=[*(e+R*r)];N+=[g]*n;I+=[[k,k+i,k+i+1] for i in range(1,n-1)]
        s.add(P,N,I,c,layer,both)
    def build(s,tris,under='#101214',inner='#3a3d40'):
        F=np.maximum(s.B,-s.cut);v,f,_,_=marching_cubes(F,0,spacing=(s.h,)*3);v=v+s.o
        v[:,0]=np.where(np.abs(v[:,0])<.02,v[:,0],v[:,0]);keep=(v[f][:,:,0].mean(1)>-1e-3);f=f[keep]
        v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=max(0,1-tris/2/len(f)),agg=4)
        v2=v2.astype(float);v2[:,0]=np.where(v2[:,0]<.012,0,v2[:,0])
        G=gaussian_filter(F,.8);N=s.nor(v2,G,.016);out=s.at(v2)>-.02;P=v2
        Nb=s.nor(v2,None,.03);flat=(N*Nb).sum(1)>.86;N=np.where((out&flat)[:,None],Nb,N)
        fo=out[f2].sum(1)>=2;y=P[f2].mean(1)[:,1];n=N[f2].mean(1);C=P[f2].mean(1);un=(n[:,1]<-.75)&(y<.6)
        for z0,y0,rr in s.arch:un|=(np.hypot(C[:,2]-z0,C[:,1]-y0)<rr+.004)&(np.abs(n[:,0])<.6)
        def take(m,c,l):
            i=f2[m];u,j=np.unique(i,return_inverse=True);s.add(P[u],N[u],j.reshape(-1,3),c,l,True)
        take(fo&~un,None,'paint');take(fo&un,under,'dark');take(~fo&(P[f2].mean(1)[:,1]>s.yi),inner,'dark');take(~fo&(P[f2].mean(1)[:,1]<=s.yi),under,'dark')
        for k,Pg in s.glass:
            if k=='s':s.fill(k,Pg,'#ffffff',-.010,.12,'glass');s.ribbon(k,Pg,s.seal,'#0c0e10',True,step=.05)
            else:
                full=np.vstack([Pg,Pg[::-1]*[-1,1]]);full=full[np.r_[True,np.linalg.norm(np.diff(full,axis=0),axis=1)>1e-6]];s.fill(k,full,'#ffffff',-.010,.12,'glass',False);s.ribbon(k,full,s.seal*1.15,'#0c0e10',True,both=False,step=.05)
        s.F=G
    def ao(s,P,N):
        a=np.ones(len(P))
        for d in(.06,.14,.30,.55):q=P+N*d;a=np.minimum(a,np.clip(np.minimum(s.at(q,s.F),q[:,1])/d,0,1)*.62+.38)
        return a*(.72+.28*np.clip(P[:,1]/.7,0,1))
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def pack(s,wheels,lite=True):
    import base64
    b=lambda a:base64.b64encode(a.tobytes()).decode();o={'w':wheels}
    for l0 in('paint','dark','glass','light')+(('lite',) if lite else ()):
        l='dark' if l0=='lite' else l0;P=[];N=[];C=[];I=[];k=0
        for L,p,n,i,c in s.parts:
            if L!=l or not len(i) or l0=='lite' and (c in('#39424d','#4a3b2e','#3a3d40','#1d1f21','#1a1c1e') or len(i)<9 and c!='#101214'):continue
            P.append(p);N.append(n);I.append(np.asarray(i)+k);k+=len(p);a=s.ao(np.asarray(p),np.asarray(n)) if l in('paint',) else np.ones(len(p))
            C.append((a[:,None]*(hexc(c) if c else np.ones(3)))*255)
        if not P:continue
        P,N,C,I=np.vstack(P),np.vstack(N),np.vstack(C),np.vstack(I);assert len(P)<65536,(l,len(P))
        o[l0]={'p':b((P*4000).round().clip(-32767,32767).astype(np.int16)),'n':b((N*127).round().clip(-127,127).astype(np.int8)),'c':b(C.round().clip(0,255).astype(np.uint8)),'i':b(I.astype(np.uint16))};print(l0,len(P),'v',len(I),'t')
    return o
