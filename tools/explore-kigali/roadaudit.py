# Looks at every road for faults: loose ends that point at another road, roads that cross without a junction, sharp kinks,
# pieces not joined to the city, short jumps in width. python3 roadaudit.py city.json [out.json]
import json,math,sys,collections
import numpy as np
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
C=json.load(open(sys.argv[1]));N=C['nodes'];E=C['edges'];nm=C['names'];L=[LineString(e[3]) if len(e[3])>1 else None for e in E]
ok=[i for i,l in enumerate(L) if l is not None and l.length>.3];tree=STRtree([L[i] for i in ok]);deg=collections.defaultdict(list)
for i,e in enumerate(E):deg[e[0]].append(i);deg[e[1]].append(i)
name=lambda i:nm[E[i][4]] if E[i][4]>=0 else '-'
def out(n,i):
    p=E[i][3] if E[i][0]==n else E[i][3][::-1];s=0;b=p[-1]
    for a,q in zip(p,p[1:]):
        s+=math.dist(a,q)
        if s>8:b=q;break
    d=math.dist(p[0],b) or 1;return((p[0][0]-b[0])/d,(p[0][1]-b[1])/d)
gap=[];ends=0;main=[]
for n,l in deg.items():
    if len(l)!=1:continue
    ends+=1;i=l[0];e=E[i];p=N[n];d=out(n,i);best=None
    if L[i] is None or L[i].length<2:continue
    if e[2]==2:main.append((n,name(i),[round(v) for v in p]))
    for r,mn in((45,.55),(16,-.2)):
        ray=[ok[j] for j in tree.query(Point(p).buffer(r))]
        for j in ray:
            if j==i or n in E[j][:2] and j==i:continue
            q=L[j].interpolate(L[j].project(Point(p)));v=(q.x-p[0],q.y-p[1]);dd=math.hypot(*v)
            if dd<.05 or dd>r:continue
            # straight ahead: where does the road's own line hit the other one
            hit=LineString([p,(p[0]+d[0]*r,p[1]+d[1]*r)]).intersection(L[j])
            if not hit.is_empty:h=hit if hit.geom_type=='Point' else hit.centroid;dd=math.hypot(h.x-p[0],h.y-p[1]);q=h;c=1
            else:c=(v[0]*d[0]+v[1]*d[1])/dd
            if c>mn and(best is None or dd<best[0]):best=(dd,j,(round(q.x,1),round(q.y,1)),round(c,2))
        if best:break
    if best:gap.append((round(best[0],1),n,i,e[2],e[6],name(i),[round(v) for v in p],best[1],E[best[1]][2],name(best[1]),best[2],best[3]))
cross=[]
for a in ok:
    for j in tree.query(L[a]):
        b=ok[j]
        if b<=a or set(E[a][:2])&set(E[b][:2]):continue
        x=L[a].intersection(L[b])
        if x.is_empty:continue
        q=x if x.geom_type=='Point' else x.representative_point();cross.append((a,b,E[a][2],E[b][2],E[a][5],E[b][5],name(a),name(b),[round(q.x),round(q.y)]))
kink=[]
for i in ok:
    p=E[i][3]
    for a,b,c in zip(p,p[1:],p[2:]):
        u=(b[0]-a[0],b[1]-a[1]);v=(c[0]-b[0],c[1]-b[1]);m=math.hypot(*u)*math.hypot(*v)
        if m>1e-6:
            an=math.degrees(math.acos(max(-1,min(1,(u[0]*v[0]+u[1]*v[1])/m))))
            if an>38:kink.append((round(an),i,E[i][2],name(i),[round(b[0]),round(b[1])]))
bend=[]
for n,l in deg.items():
    if len(l)==2 and l[0]!=l[1]:
        a,b=out(n,l[0]),out(n,l[1]);an=180-math.degrees(math.acos(max(-1,min(1,a[0]*b[0]+a[1]*b[1]))))
        if an>40:bend.append((round(an),n,l,[E[k][2] for k in l],[name(k) for k in l],[round(v) for v in N[n]]))
width=[(n,l,[(E[k][2],E[k][5],E[k][6],name(k)) for k in l],[round(v) for v in N[n]]) for n,l in deg.items() if len(l)==2 and len({(E[k][2]==2,E[k][2]) for k in l})>1]
par=list(range(len(N)))
def f(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
for e in E:par[f(e[0])]=f(e[1])
comp=collections.Counter(f(e[0]) for e in E)
R=dict(ends=ends,main=main,gap=sorted(gap,key=lambda g:(-g[3],g[0])),cross=cross,kink=sorted(kink,reverse=True),bend=sorted(bend,reverse=True),width=width,comp=comp.most_common(8))
print('ends',ends,'main road ends',len(main),'gaps',len(gap),'crossings without junction',len(cross),'kinks',len(kink),'bends',len(bend),'width jumps',len(width),'parts',len(comp),comp.most_common(4))
if len(sys.argv)>2:json.dump(R,open(sys.argv[2],'w'))
