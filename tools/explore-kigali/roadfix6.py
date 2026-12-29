# Convention Centre after Kuri's blueprint sheets (29 Dec 2026): Gate 1 on the north road with the drive round the fountain, Gate 2 opposite
# KG 622 Street, and the yard behind the halls joined up. Run once on the map before it; then joints.py, prof.py, ver.py.
import json,math,sys
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union,linemerge
F=sys.argv[1];C=json.load(open(F));N=C['nodes'];E=C['edges'];dist=math.dist
R=lambda p:[round(float(p[0]),2),round(float(p[1]),2)]
nd=lambda p:min(range(len(N)),key=lambda k:dist(N[k],p))
def node(p):N.append(R(p));return len(N)-1
def smooth(p,n=3):
    for _ in range(n):p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in((.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]))][1:-1]+[p[-1]]
    return p
def road(a,b,pts,k=1):E.append([a,b,k,[N[a]]+[R(p) for p in smooth([N[a]]+pts+[N[b]])[1:-1]]+[N[b]],-1,0,3 if k==1 else 0,1])
P=C['lm']['podium'];ax=math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);A=lambda u,v:(P[0][0]+math.cos(ax)*u-math.sin(ax)*v,P[0][1]+math.sin(ax)*u+math.cos(ax)*v)
assert not any(e[7]==1 and nd((1105.1,-184.1)) in e[:2] for e in E),'already done'
# 1: north gate, past the hotel side of the fountain, under the arches
n=nd((1105.1,-184.1));f=nd((1094,-121));assert dist(N[f],(1094,-121))<3;j=node(A(-13.5,-9));road(n,j,[A(-10.6,-24)],2);road(j,f,[A(-20,-4),A(-23.6,7),A(-23.4,17),A(-18.5,25),A(-9.5,28.5)])
# 2: south-east gate opposite KG 622; the inner road moves a little west to leave room for it
i=next(i for i,e in enumerate(E) if e[7]==1 and {nd((1354,-111)),nd((1297.7,49))}=={e[0],e[1]});e=E[i];g=lambda t:max(0,min(1,t));s=lambda t:g(t)**2*(3-2*g(t))
e[3]=[e[3][0]]+[R((x-9*s((z+60)/55)*s((46-z)/26),z)) for x,z in e[3][1:-1]]+[e[3][-1]]
m=nd((1350.2,14.4));l=LineString(e[3]);t=l.project(Point(1319,19));k=node((l.interpolate(t).x,l.interpolate(t).y));q=[p for p in e[3]];pr=[l.project(Point(p)) for p in q]
a=[p for p,d in zip(q,pr) if d<t-.5]+[N[k]];b=[N[k]]+[p for p,d in zip(q,pr) if d>t+.5];x,y=e[0],e[1]
if dist(q[0],N[x])>.1:x,y=y,x
E[i]=[x,k,e[2],a]+e[4:];E.append([k,y,e[2],b]+e[4:]);road(m,k,[(1336,15.5)],2)
# 3: the service yard behind the halls: the two loose ends meet
road(nd((1312,-80.7)),nd((1292,-117.5)),[(1313,-97),(1306.5,-113)])
# fence and gates again
w=lambda e:(4.8+2.2) if e[6]==1 else (5.35+(e[5] or 0)+3) if e[2]==2 else 5.9
B=(850,1450,-330,230);near=[e for e in E if e[7]!=1 and e[6]!=2 and any(B[0]<q[0]<B[1] and B[2]<q[1]<B[3] for q in e[3])]
land=Polygon([(850,-330),(1450,-330),(1450,230),(850,230)]).difference(unary_union([LineString(e[3]).buffer(w(e)+1.1) for e in near]))
land=max((g for g in land.geoms if g.contains(Point(1156,-95))),key=lambda g:g.area).buffer(-3).buffer(3).simplify(.35);C['kcc']=[R(q) for q in land.exterior.coords][:-1]
gt=[];cuts=[]
def gate(style,p,s,half):
    i=min((min(dist(e[3][0],p),dist(e[3][-1],p)),k) for k,e in enumerate(E) if e[7]==1)[1];e=E[i];q=e[3] if dist(e[3][0],p)<dist(e[3][-1],p) else e[3][::-1];l=LineString(q);a=l.interpolate(s);b=l.interpolate(s+1.5);c=l.interpolate(s-1.5)
    gt.append([1,style,*R((a.x,a.y)),round(math.atan2(c.x-b.x,c.y-b.y),4)]);f=l.interpolate(min(9.6 if style==1 else 11,s));cuts.append(Point(f.x,f.y).buffer(half))
gate(1,(923,-14.6),29,13);gate(1,(1380,-112),13,13.2);gate(1,(1105.1,-184.1),17.5,14.5);gate(3,(1350.2,14.4),14.5,14)
C['gate']=gt+[g for g in C['gate'] if g[0]!=1]
r=land.exterior.difference(unary_union(cuts+[Point(1034,-161).buffer(1.7)]));r=linemerge(r) if hasattr(r,'geoms') else r;ex=[f for f in C['fen'] if f[0]!=1]
C['fen']=[[1,[R(q) for q in l.segmentize(9).coords]] for l in(r.geoms if hasattr(r,'geoms') else [r]) if l.length>3]+ex
for e in E:assert dist(e[3][0],N[e[0]])<.1 and dist(e[3][-1],N[e[1]])<.1
print('roads',len(E),'gates',C['gate'][:4],'fence pieces',[len(f[1]) for f in C['fen'] if f[0]==1])
json.dump(C,open(F,'w'),separators=(',',':'))
