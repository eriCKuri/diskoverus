# Fourteenth round: corrections found by comparing our map with what Kuri sees from above (December 2026).
# Roads that were missing, streets that crossed without a junction, dead ends that stop just short of a street,
# and filler houses of ours on forest, wetland, sports fields and car parks. All positions below were set by hand.
import json,math,sys
from shapely.geometry import LineString,Point,Polygon
from shapely import STRtree
F=sys.argv[1];C=json.load(open(F));N=C['nodes'];E=C['edges'];Z=json.load(open(sys.argv[2]))
def ln(p):return sum(math.dist(a,b) for a,b in zip(p,p[1:]))
def move(k,q):
    dx,dz=q[0]-N[k][0],q[1]-N[k][1];N[k]=[round(q[0],2),round(q[1],2)]
    for e in E:
        for end in(0,1):
            if e[end]!=k:continue
            p=e[3] if end==0 else e[3][::-1];L=ln(p) or 1;s=0;o=[]
            for i,a in enumerate(p):
                if i:s+=math.dist(p[i-1],a)
                w=max(0,1-s/min(L,90));o.append([round(a[0]+dx*w,2),round(a[1]+dz*w,2)])
            e[3]=o if end==0 else o[::-1]
def node(q):N.append([round(q[0],2),round(q[1],2)]);return len(N)-1
def add(a,b,mid=(),like=None,k=1,typ=3,name=-1):E.append([a,b,k,[N[a]]+[[round(x,2),round(z,2)] for x,z in mid]+[N[b]],name,0,typ]);return len(E)-1
def find(a,b):return [i for i,e in enumerate(E) if {e[0],e[1]}=={a,b}]
gone=set()
def split(i,q,n=None):
    e=E[i];l=LineString(e[3]);d=l.project(Point(q))
    if d<3:return e[0]
    if d>l.length-3:return e[1]
    n=node(q) if n is None else n;s=0;A=[];B=[]
    for j,a in enumerate(e[3]):
        if j:s+=math.dist(e[3][j-1],a)
        (A if s<d-.3 else B if s>d+.3 else []).append(a)
    f=list(e);f[0],f[3]=n,[N[n]]+B;E.append(f);e[1],e[3]=n,A+[N[n]];return n
# ---- by hand
for k,q in Z['move'].items():move(int(k),q)
for a,b,m,like in Z['add']:
    e=dict(k=1,typ=3)
    if like is not None:j=find(*like);e=dict(k=E[j[0]][2],typ=E[j[0]][6],name=E[j[0]][4])
    add(a,b,m,**e)
for a,b in Z['cut']:gone.update(find(a,b))
for a,b in Z['merge']:              # two nodes that are really one corner
    for e in E:
        for t in(0,1):
            if e[t]==a:e[t]=b;e[3][0 if t==0 else -1]=N[b]
for i,e in enumerate(E):
    if e[0]==e[1] and ln(e[3])<12:gone.add(i)
E[:]=[e for i,e in enumerate(E) if i not in gone]
# ---- streets that cross get a junction
for turn in range(6):
    L=[LineString(e[3]) for e in E];T=STRtree(L);todo=[]
    for i,l in enumerate(L):
        for j in T.query(l,predicate='intersects'):
            if j<=i:continue
            x=l.intersection(L[j]);sh=set(E[i][:2])&set(E[j][:2])
            for g in getattr(x,'geoms',[x]):
                c=g.centroid;q=(c.x,c.y)
                if all(math.dist(q,N[k])>3 for k in sh) and q[0]<8400:todo.append((i,int(j),q));break
    used=set();n=0
    for i,j,q in todo:
        if i in used or j in used:continue
        used|={i,j};a=split(i,q);b=split(j,q,a if a==len(N)-1 else None)
        if a!=b:                          # one of them already ends here: pull that end onto the same corner
            keep,drop=(a,b) if a<len(N)-1 else (b,a)
            for e in E:
                for t in(0,1):
                    if e[t]==drop:e[t]=keep;e[3][0 if t==0 else -1]=N[keep]
        n+=1
    print('junctions made',n)
    E[:]=[e for e in E if not(e[0]==e[1] and ln(e[3])<14)]
    if not n:break
# ---- dead ends that stop just short of a street
deg={}
for e in E:deg[e[0]]=deg.get(e[0],0)+1;deg[e[1]]=deg.get(e[1],0)+1
c=0
for k in [k for k,v in deg.items() if v==1]:
    P=Point(N[k]);b=None
    for i,e in enumerate(E):
        if k in e[:2] or abs(e[3][0][0]-P.x)>900:continue
        l=LineString(e[3]);d=l.distance(P)
        if d<6.5 and(b is None or d<b[0]):b=(d,i,l)
    if b:
        q=b[2].interpolate(b[2].project(P));n=split(b[1],(q.x,q.y))
        for e in E:
            for t in(0,1):
                if e[t]==k and n!=k:e[t]=n;e[3][0 if t==0 else -1]=N[n]
        c+=1
print('dead ends joined',c);E[:]=[e for e in E if not(e[0]==e[1] and ln(e[3])<14)]
seen=set();o=[]
for e in E:                          # the same short piece twice
    key=(min(e[:2]),max(e[:2]),round(ln(e[3])/6));
    if key in seen and e[0]!=e[1]:continue
    seen.add(key);o.append(e)
print('double pieces removed',len(E)-len(o));E[:]=o
# ---- filler houses
keep=[];r=0;gonef=[0,0]
Zo=[(Polygon(p),m) for p,m in Z['nofill']];roads=[LineString(e[3]) for e in E];RT=STRtree(roads);W=lambda e:5.35+(e[5] or 0) if e[2]==2 and e[6]!=1 else 6 if e[6]==2 else 4.8 if e[6]==1 else 3.7 if e[6] in(3,7) else 2.8
for i,b in enumerate(C['b']):
    real=i<C['real'];p=Point(b[0],b[1]);bad=any((m=='all' or not real or m=='small' and b[2]*b[3]<170) and z.contains(p) for z,m in Zo)
    if not bad:
        co,si=math.cos(b[4]),math.sin(b[4]);box=Polygon([(b[0]+u*b[2]*.5*co-v*b[3]*.5*si,b[1]+u*b[2]*.5*si+v*b[3]*.5*co) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))])
        for j in RT.query(box.buffer(8)):
            if E[j][6]!=2 and roads[j].distance(box)<W(E[j])+.3:
                if real and b[2]*b[3]>160 and roads[j].distance(box)>1:   # a big mapped building: make it slimmer instead
                    b[2]=round(b[2]*.88,1);b[3]=round(b[3]*.88,1)
                else:bad=True
                break
    if bad:gonef[not real]+=1;continue
    keep.append(b);r+=real
C['b']=keep;C['real']=r;print('houses removed: mapped',gonef[0],'ours',gonef[1],'left',len(keep))
for k,p in Z['lm'].items():C['lm'][k]=p
C['walls']=[w for w in C['walls'] if not any(z.contains(Point(w[0],w[1])) for z,m in Zo if m=='all')]
json.dump(C,open(F,'w'),separators=(',',':'))
