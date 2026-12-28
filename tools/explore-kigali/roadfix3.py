# Wide roads that broke off and carried on a little further as a narrow lane: the missing piece gets the same width, kerbs and paint.
# Then nothing may stand on the widened road.
import json,math,heapq,sys
from shapely.geometry import LineString,Polygon,Point
from shapely import STRtree
F=sys.argv[1];C=json.load(open(F));E=C['edges'];N=C['nodes'];adj={}
for k,e in enumerate(E):
    for n in e[:2]:adj.setdefault(n,[]).append(k)
ln=[sum(math.dist(p,q) for p,q in zip(e[3],e[3][1:])) for e in E]
M={n:[k for k in a if E[k][2]==2 and E[k][6]!=1] for n,a in adj.items()};RB={n for n,a in adj.items() if any(E[k][6]==1 for k in a)}
def hd(n,k):
    P=E[k][3];P=P if E[k][0]==n else P[::-1];a=P[0];b=next((q for q in P if math.dist(q,a)>12),P[-1]);l=math.dist(a,b) or 1;return((a[0]-b[0])/l,(a[1]-b[1])/l)
up={}
for n in [n for n in M if len(M[n])==1 and n not in RB]:
    h=hd(n,M[n][0]);D={n:0};pq=[(0,n,[])]
    while pq:
        d,u,path=heapq.heappop(pq)
        if d>D[u]:continue
        if u!=n and M.get(u):
            v=(N[u][0]-N[n][0],N[u][1]-N[n][1]);l=math.hypot(*v) or 1;al=(v[0]*h[0]+v[1]*h[1])/l;g=hd(u,M[u][0]);back=-(v[0]*g[0]+v[1]*g[1])/l
            if len(M[u])==1 and u not in RB and l/d>.93 and (al>.9 and back>.8 or d<20 and al>.6):
                a,b=E[M[n][0]],E[M[u][0]]
                for k in path:up[k]=(a[4] if a[4]>=0 else b[4],min(a[5] or 0,b[5] or 0))
            continue
        for k in adj[u]:
            if E[k][2]==2 or E[k][6] in(1,2):continue
            v=E[k][1] if E[k][0]==u else E[k][0];nd=d+ln[k]
            if nd<230 and nd<D.get(v,1e9):D[v]=nd;heapq.heappush(pq,(nd,v,path+[k]))
for k,(nm,x) in up.items():
    e=E[k];e[2]=2;e[5]=x;e[6]=0
    if e[4]<0:e[4]=nm
    print('widened',k,[round(v) for v in N[e[0]]],round(ln[k]),'m',C['names'][nm] if nm>=0 else '-',x)
T=[LineString(E[k][3]).buffer(8.6+x) for k,(_,x) in up.items()];S=STRtree(T)
def rect(b):c,s=math.cos(b[4]),math.sin(b[4]);return Polygon([(b[0]+u*b[2]/2*c-v*b[3]/2*s,b[1]+u*b[2]/2*s+v*b[3]/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))])
keep=[];r=0
for i,b in enumerate(C['b']):
    if len(S.query(rect(b),predicate='intersects')):continue
    keep.append(b);r+=i<C['real']
print('houses in the way',len(C['b'])-len(keep));C['b']=keep;C['real']=r
w=[w for w in C['walls'] if not len(S.query(Point(w[0],w[1]).buffer(3),predicate='intersects'))];print('walls in the way',len(C['walls'])-len(w));C['walls']=w
json.dump(C,open(F,'w'),separators=(',',':'))
