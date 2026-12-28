# road joints worked out exactly: where every kerb and pavement runs, and the rounded corner between two streets
import json,numpy as np,math
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
from shapely import STRtree,contains_xy,prepare
from collections import Counter
F='/home/claude/game/city.json';C=json.load(open(F));N=C['nodes'];E=C['edges']
G=lambda lo,la:((lo-30.0835)*111130,-(la+1.9555)*110600)
KIMI=Polygon([G(*q) for q in[(30.0745,-1.9445),(30.0925,-1.9445),(30.0985,-1.9540),(30.0990,-1.9610),(30.0890,-1.9615),(30.0800,-1.9600),(30.0745,-1.9540)]])
for e in E:                      # no red earth roads: everything is black asphalt, apart from the stone streets of Kimihurura
    m=e[3][len(e[3])//2];st=e[6] in(0,7) and e[2]==1 and KIMI.contains(Point(m))
    if e[2]==1 and e[6] in(0,3,4,5,6,7):
        w=e[6] in(3,6,7);e[6]=(7 if st else 3) if w else (0 if st else 5)
def W(e):
    if e[6]==1:return 4.8
    if e[6]==2:return 0
    if e[2]==2:return 5.35+(e[5] or 0)
    return 3.7 if e[6] in(3,7) else 2.8
PV=lambda e:3.0 if e[2]==2 and e[6]!=1 else 2.2 if e[6]==3 else 1.2
ws=[W(e) for e in E];adj={}
for i,e in enumerate(E):adj.setdefault(e[0],[]).append(i);adj.setdefault(e[1],[]).append(i)
P=[LineString(e[3]).buffer(w,cap_style='flat',join_style='round') if w else Polygon() for e,w in zip(E,ws)]
ND={}
for n,a in adj.items():
    r=4.8 if any(E[i][6]==1 for i in a) else max(ws[i] for i in a)   # at a roundabout the wide road must not bite into the island
    if r and (len(a)>1):ND[n]=Point(N[n]).buffer(r,16)
polys=[p for p in P if not p.is_empty]+list(ND.values());R=unary_union(polys);parts=list(R.geoms) if hasattr(R,'geoms') else [R];print('road surface',round(R.area/1e6,2),'km2',len(parts),'pieces')
# corners: close the notch between two streets with a curve
J=[n for n,a in adj.items() if len([i for i in a if ws[i]])>2];JT=STRtree([Point(N[n]) for n in J]);cor=[];keep=[];PT=STRtree(polys);KG={}
def local(g):return unary_union([polys[k] for k in PT.query(g.buffer(1.5))])
for r,mn in((6.5,1),(3.6,0)):
    for p in parts if r==6.5 else parts:
        cl=p.buffer(r,12).buffer(-r,12).difference(p.buffer(.02))
        for g in(cl.geoms if hasattr(cl,'geoms') else [cl]):
            if g.is_empty or g.geom_type!='Polygon' or g.area<.6 or g.area>95:continue
            c=g.centroid;k=JT.query_nearest(c)[0]
            main=any(E[i][2]==2 for i in adj[J[k]])
            if c.distance(Point(N[J[k]]))>(24 if main else 13) or len(g.interiors):continue
            ck=(int(c.x//40),int(c.y//40))
            if any(g.intersects(q) and g.intersection(q).area>.2 for a in(-1,0,1) for b in(-1,0,1) for q in KG.get((ck[0]+a,ck[1]+b),())):continue
            g=g.buffer(.02);keep.append(g);KG.setdefault(ck,[]).append(g);lp=local(g)
            # split outline: the curve is the part that does not touch the road
            q=np.array(g.exterior.coords)[:-1];d=np.array([lp.distance(Point(t)) for t in q]);far=d>.07
            if far.sum()<2:continue
            s=next((i for i in range(len(q)) if far[i] and not far[i-1]),None)
            if s is None:continue
            arc=[q[s-1]];i=s
            while far[i%len(q)] and len(arc)<len(q)+2:arc.append(q[i%len(q)]);i+=1
            arc.append(q[i%len(q)]);rest=[q[j] for j in range(len(q)) if not far[j]]
            A=np.array(arc);mid=A[len(A)//2];chord=(A[0]+A[-1])/2;apex=max(rest,key=lambda t:min(np.hypot(*(t-A[0])),np.hypot(*(t-A[-1]))))
            L=LineString(A).simplify(.12);cor.append((np.array(L.coords),apex,J[k],main))
print('corners',len(cor),'mean points',np.mean([len(a) for a,*_ in cor]))
SM=[p.buffer(-.14) if not p.is_empty else p for p in P]+[p.buffer(-.14) for p in ND.values()]+[g.buffer(-.1) for g in keep];own=list(range(len(P)))+[-1]*(len(SM)-len(P))
for q in SM:prepare(q)
TS=STRtree(SM);T=STRtree(P)
def covered(i,x,z):
    o=np.zeros(len(x),bool);bx=LineString(np.c_[x,z]) if len(x)>1 else Point(x[0],z[0])
    for j in TS.query(bx):
        if own[j]!=i and not SM[j].is_empty:o|=contains_xy(SM[j],x,z)
    return o
def samp(e,s):
    p=np.array(e[3],float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];s=np.clip(s,0,L[-1]);return np.c_[np.interp(s,L,p[:,0]),np.interp(s,L,p[:,1])],L[-1]
def runs(ok,s,ln):
    o=[];a=None
    for i,v in enumerate(ok):
        if v and a is None:a=i
        if a is not None and (not v or i==len(ok)-1):
            b=i if v else i-1
            if s[b]-s[a]>1.2:o+=[round(float(s[a]),1),round(float(s[b]),1)]
            a=None
    return o
out=[];hid=0
for i,e in enumerate(E):
    w=ws[i]
    if not w:out.append(0);continue
    _,ln=samp(e,np.array([0.]));s=np.arange(0,ln+.4,.4);s[-1]=ln if s[-1]>ln else s[-1];s=np.unique(np.r_[s,ln]);q,_=samp(e,s);a,_=samp(e,s-2.5);b,_=samp(e,s+2.5);d=b-a;d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];row=[]
    for off in(w+.08,w+PV(e)):
        for g in(-1,1):
            x=q[:,0]-d[:,1]*off*g;z=q[:,1]+d[:,0]*off*g;row.append(runs(~covered(i,x,z),s,ln))
    # pavement needs a kerb beside it
    # the stretch of the street that is not inside another one: lane marks and signs live there
    oth=[P[j] for j in T.query(P[i]) if j!=i and ws[j] and not (E[j][6]==1 and e[6]==1)]
    if oth:
        inn=np.zeros(len(s),bool)
        for U in oth:inn|=contains_xy(U,q[:,0],q[:,1])
        h=ln/2;lo=s[(s<h)&inn];hi=s[(s>h)&inn];t0=min(float(lo.max())+1.6 if len(lo) else 0,h);t1=max(float(hi.min())-1.6 if len(hi) else ln,h)
    else:t0,t1=0,ln
    if len(adj[e[0]])>2:t0=max(t0,min(2.5,ln*.3))
    if len(adj[e[1]])>2:t1=min(t1,ln-min(2.5,ln*.3))
    out.append([round(t0,1),round(t1,1)]+[0 if r==[0.0,round(ln,1)] else r for r in row])
C['jt']=out;q1=lambda v:round(float(v)*10)
C['cor']=[[q1(ap[0]),q1(ap[1])]+[q1(A[0][0]),q1(A[0][1])]+[q1(v) for k in range(1,len(A)) for v in(A[k][0]-A[k-1][0],A[k][1]-A[k-1][1])]+([] if not m else ['m']) for A,ap,n,m in cor]
# decode-safe: take differences of rounded points so that errors never add up
def enc(A,ap,m):
    B=np.round(np.array(A)*10).astype(int);D=np.diff(B,axis=0).ravel().tolist();return[int(m),q1(ap[0]),q1(ap[1]),int(B[0][0]),int(B[0][1])]+D
C['cor']=[enc(A,ap,m) for A,ap,n,m in cor]
print(Counter((e[2],e[6]) for e in E));open(F,'w').write(json.dumps(C,separators=(',',':')))
import os;print(os.path.getsize(F)/1e6,'MB; kerb share kept',round(sum((sum(r[1::2])-sum(r[::2])) if r else 0 for o in out if o for r in o[2:4])/1000),'km of trimmed')
