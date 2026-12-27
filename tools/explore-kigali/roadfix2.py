# Fifteenth round: the CHIC road as one smooth two-lane curve, parking aisles at the stadium replaced by real car parks,
# and every street corner that was a hard kink turned into a proper bend.
import json,math,sys
import numpy as np
from scipy.interpolate import CubicSpline
F=sys.argv[1];C=json.load(open(F));N=C['nodes'];E=C['edges']
dist=math.dist
def find(a,b):return next(i for i,e in enumerate(E) if {e[0],e[1]}=={a,b})
def curve(P,step=2.5):
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.sqrt(np.hypot(*np.diff(P,axis=0).T)))];s=CubicSpline(t,P);q=s(np.linspace(0,t[-1],600));L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];n=max(2,int(L[-1]/step))
    u=np.linspace(0,L[-1],n+1);return np.stack([np.interp(u,L,q[:,k]) for k in(0,1)],1)
def chain(nodes,ctrl):                 # ctrl: control points, the nodes sit where they are given ('n', x, z)
    P=curve([c[-2:] for c in ctrl]);at=[]
    for c in [c for c in ctrl if len(c)==3]:at.append(int(np.argmin(np.hypot(P[:,0]-c[1],P[:,1]-c[2]))))
    at[0]=0;at[-1]=len(P)-1
    for k,i in zip(nodes,at):
        for e in E:                    # the other streets at this corner follow it
            for t in(0,1):
                if e[t]==k:
                    p=e[3] if t==0 else e[3][::-1];dx,dz=P[i][0]-N[k][0],P[i][1]-N[k][1];L=sum(map(dist,p,p[1:])) or 1;s=0;o=[]
                    for j,a in enumerate(p):
                        if j:s+=dist(p[j-1],a)
                        w=max(0,1-s/min(L,60));o.append([round(a[0]+dx*w,2),round(a[1]+dz*w,2)])
                    e[3]=o if t==0 else o[::-1]
        N[k]=[round(float(P[i][0]),2),round(float(P[i][1]),2)]
    for a,b,i,j in zip(nodes,nodes[1:],at,at[1:]):
        e=E[find(a,b)];p=[[round(float(x),2),round(float(z),2)] for x,z in P[i:j+1]];p[0]=N[a];p[-1]=N[b];e[3]=p if e[0]==a else p[::-1]
Z=json.load(open(sys.argv[2]))
for c in Z['chains']:chain(c['nodes'],c['ctrl'])
cut={tuple(sorted(x)) for x in Z['cut']};n=len(E);E[:]=[e for e in E if tuple(sorted(e[:2])) not in cut];print('aisles removed',n-len(E))
# hard corners become bends
n=0
for e in E:
    if e[6]==1:continue
    p=e[3];o=[p[0]]
    for a,b,c in zip(p,p[1:],p[2:]):
        u,v=dist(a,b),dist(b,c)
        if min(u,v)<.3:continue
        d1=((b[0]-a[0])/u,(b[1]-a[1])/u);d2=((c[0]-b[0])/v,(c[1]-b[1])/v);t=math.acos(max(-1,min(1,d1[0]*d2[0]+d1[1]*d2[1])))
        r=min(.46*u,.46*v,(14 if e[2]==1 else 26)*math.tan(min(t,2.4)/2))
        if t<.21 or r<1:o.append(b);continue
        A=(b[0]-d1[0]*r,b[1]-d1[1]*r);B=(b[0]+d2[0]*r,b[1]+d2[1]*r);m=max(2,min(8,int(math.degrees(t)/9)+1));n+=1
        for i in range(m+1):
            w=i/m;o.append([round((1-w)**2*A[k]+2*w*(1-w)*b[k]+w*w*B[k],2) for k in(0,1)])
    e[3]=o+[p[-1]]
print('corners rounded',n,'points',sum(len(e[3]) for e in E))
for a,b,p in Z['loop']:E.append([a,b,1,p,-1,0,3])
from shapely.geometry import Polygon,Point
C['lm'].update(Z['lm']);C['lots']=Z['lots'];C['plaza']=Z['plaza'];A=[Polygon(p) for p in C['lots']+C['plaza']];keep=[];r=0
for i,b in enumerate(C['b']):
    if any(a.buffer(2).contains(Point(b[0],b[1])) for a in A):continue
    keep.append(b);r+=i<C['real']
C['b']=keep;C['real']=r;C['walls']=[w for w in C['walls'] if not any(a.buffer(6).contains(Point(w[0],w[1])) for a in A)]
json.dump(C,open(F,'w'),separators=(',',':'))
