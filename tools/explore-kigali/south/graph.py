import cv2,numpy as np,json,math
from scipy import ndimage as ni
from skimage.morphology import skeletonize,remove_small_objects,remove_small_holes
from shapely.geometry import LineString,Point
X0,Z0=-1960,3085
m=cv2.imread('mos.png').astype(int);B,G,R=m[...,0],m[...,1],m[...,2];H,W=R.shape
yel=(R>228)&(G>232)&(B>150)&(B<218)&(R-B>28)&(G-B>28)
red=(R>232)&(G<195)&(G>150)&(B<178)
whi=(B>246)&(G>246)&(R>246)
# text and symbols on the roads: dark or blue marks fully inside get closed
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
cl=lambda a,r:cv2.morphologyEx(a.astype(np.uint8),cv2.MORPH_CLOSE,K(r))>0
op=lambda a,r:cv2.morphologyEx(a.astype(np.uint8),cv2.MORPH_OPEN,K(r))>0
Y=cl(yel,6);Y=remove_small_objects(op(Y,3),900);D=cl(red,6);D=remove_small_objects(op(D,4),1500)
w=cl(whi,3);w=op(w,2)
rd=w|Y|D;rd=cl(rd,2);rd=remove_small_holes(rd,150);rd=op(rd,2);rd=remove_small_objects(rd,500)
cv2.imwrite('rd.png',(rd*120+Y*60+D*130).astype(np.uint8))
sk=skeletonize(rd)
nb=ni.convolve(sk.astype(int),np.ones((3,3)),mode='constant')-1
J=sk&(nb!=2);lab,n=ni.label(J,np.ones((3,3)));cen=ni.center_of_mass(J,lab,range(1,n+1));N=[[c[1],c[0]] for c in cen]
seen=np.zeros_like(sk);E=[]
nx=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]
for y,x in np.argwhere(J):
    for dy,dx in nx:
        a,b=y+dy,x+dx
        if not(0<=a<H and 0<=b<W) or not sk[a,b] or J[a,b] or seen[a,b]:continue
        p=[(x,y),(b,a)];seen[a,b]=1;s=lab[y,x]
        while 1:
            c=None
            for ey,ex in nx:
                q,r=a+ey,b+ex
                if 0<=q<H and 0<=r<W and sk[q,r] and (r,q)!=p[-2] and not(len(p)<4 and lab[q,r]==s):
                    if J[q,r]:c=(q,r);break
                    if not seen[q,r] and c is None:c=(q,r)
            if c is None:t=0;break
            a,b=c;p.append((b,a))
            if J[a,b]:t=lab[a,b];break
            seen[a,b]=1
        if t:E.append([s-1,t-1,[N[s-1]]+[list(map(float,q)) for q in p[1:-1]]+[N[t-1]]])
def L(p):return sum(math.dist(a,b) for a,b in zip(p,p[1:]))
def deg():
    d={}
    for a,b,_ in E:d[a]=d.get(a,0)+1;d[b]=d.get(b,0)+1
    return d
# tiny links between junctions become one junction; short spurs go
for _ in range(4):
    d=deg();E=[e for e in E if not((d[e[0]]==1 or d[e[1]]==1) and L(e[2])<15 and max(e[2][0][1],e[2][-1][1])>70)]
    d=deg();par={}
    def f(i):
        while par.get(i,i)!=i:i=par[i]
        return i
    for e in E:
        if e[0]!=e[1] and L(e[2])<9 and d[e[0]]>2 and d[e[1]]>2:
            a,b=f(e[0]),f(e[1])
            if a!=b:par[b]=a;N[a]=[(N[a][0]+N[b][0])/2,(N[a][1]+N[b][1])/2]
    E=[[f(a),f(b),p] for a,b,p in E];E=[e for e in E if not(e[0]==e[1] and L(e[2])<26)]
    for e in E:e[2][0]=N[e[0]];e[2][-1]=N[e[1]]
    # a point with two streets is no junction
    ad={}
    for i,e in enumerate(E):ad.setdefault(e[0],[]).append(i);ad.setdefault(e[1],[]).append(i)
    dead=set()
    for n_,a in ad.items():
        if len(a)!=2 or a[0]==a[1] or a[0] in dead or a[1] in dead:continue
        i,j=a;p,q=E[i],E[j];P=p[2] if p[1]==n_ else p[2][::-1];Q=q[2] if q[0]==n_ else q[2][::-1];s=p[0] if p[1]==n_ else p[1];t=q[1] if q[0]==n_ else q[0]
        E[i]=[s,t,P+Q[1:]];dead.add(j)
        for u in(t,):ad[u]=[i if v==j else v for v in ad[u]]
    E=[e for i,e in enumerate(E) if i not in dead]
def smooth(p):
    q=np.array(p,float);n=max(2,int(L(p)/3));s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.linspace(0,s[-1],n+1);x=np.interp(t,s,q[:,0]);y=np.interp(t,s,q[:,1])
    if n>4:
        a,b=x[[0,-1]].copy(),y[[0,-1]].copy();sg=2.
        x2=ni.gaussian_filter1d(np.r_[2*a[0]-x[1:7][::-1],x,2*a[1]-x[-7:-1][::-1]],sg);y2=ni.gaussian_filter1d(np.r_[2*b[0]-y[1:7][::-1],y,2*b[1]-y[-7:-1][::-1]],sg);k=len(x[1:7]);x=x2[k:k+n+1];y=y2[k:k+n+1];x[[0,-1]]=a;y[[0,-1]]=b
    return [list(c) for c in LineString(np.c_[x,y]).simplify(.45).coords]
out=[]
for a,b,p in E:
    q=smooth(p);r=np.array(p).round().astype(int);r[:,0]=r[:,0].clip(0,W-1);r[:,1]=r[:,1].clip(0,H-1);c=r[len(r)//6:-(len(r)//6) or None]
    ky,kr=Y[c[:,1],c[:,0]].mean(),D[c[:,1],c[:,0]].mean();k='R' if kr>.55 else 'Y' if ky>.55 else 'w'
    out.append([a,b,k,[[round(x+X0,2),round(z+Z0,2)] for x,z in q]])
us=sorted({i for e in out for i in e[:2]});ix={u:i for i,u in enumerate(us)}
json.dump({'n':[[round(N[u][0]+X0,2),round(N[u][1]+Z0,2)] for u in us],'e':[[ix[a],ix[b],k,p] for a,b,k,p in out]},open('net.json','w'))
print('streets',len(out),{k:sum(1 for e in out if e[2]==k) for k in'RYw'},'km',round(sum(L(e[3]) for e in out)/1000,1))
v=m.astype(np.uint8).copy()
for a,b,k,p in out:cv2.polylines(v,[np.int32(np.array(p)-[X0,Z0])],False,{'R':(0,0,255),'Y':(0,120,0),'w':(255,0,0)}[k],3)
for u in us:cv2.circle(v,(int(N[u][0]),int(N[u][1])),5,(200,0,200),-1)
cv2.imwrite('net.jpg',cv2.resize(v,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA));cv2.imwrite('netz.jpg',v[850:1650,1100:2300])
