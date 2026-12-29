# Kerbs and pavements from the true outline of all the asphalt together, so that no kerb ends in the air and no corner is left open.
# Straight sides are still laid along each street (jt); every other bit of the outline becomes a ribbon (kb): kerb line, pavement width and height at each point.
# Corner asphalt goes into fl. Replaces the corners (cor) of joints.py. Run after joints.py:  python3 kerbs.py city.json [more.json]
import json,sys,math,numpy as np,shapely
from shapely.geometry import LineString,Point,Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely import STRtree
F=sys.argv[1];C=json.load(open(F));N=C['nodes'];E=C['edges']
def W(e):
    if e[6]==1:return 4.8
    if e[6]==2:return 0
    if e[2]==2:return 5.35+(e[5] or 0)
    return 3.7 if e[6] in(3,7) else 2.8
PV=[3.15 if e[2]==2 and e[6]!=1 else 3. if e[6]==1 else 2.2 if e[6]==3 else 0 for e in E]
TP=[44 if e[2]==2 or e[6]==1 else 36 if e[6]==3 else 27 if e[6]==7 else 24 for e in E]
ws=[W(e) for e in E];adj={}
for i,e in enumerate(E):adj.setdefault(e[0],[]).append(i);adj.setdefault(e[1],[]).append(i)
NE=set(C.get('ne',[]))
def smooth(p,ln):                       # the same line as the game draws: position on the street, direction over 5 m
    return p
P=[LineString(e[3]).buffer(w,quad_segs=8,cap_style='flat',join_style='round') if w else Polygon() for e,w in zip(E,ws)]
ND=[]
for n,a in adj.items():
    r=4.8 if any(E[i][6]==1 for i in a) else max(ws[i] for i in a)
    if not r or(len(a)==1 and n in NE):continue
    ND.append(Point(N[n]).buffer(r,12))
R=unary_union([p for p in P if not p.is_empty]+ND);R=R if hasattr(R,'geoms') else shapely.MultiPolygon([R]);print('surface',round(R.area/1e6,2),'parts',len(R.geoms))
mainT=STRtree([Point(N[n]) for n,a in adj.items() if any(E[i][2]==2 for i in a) and len([i for i in a if ws[i]])>2])
U=R;fill=[]
for r,cap in((6.5,150),(3.6,90),(2.2,60),(1.1,60)):
    add=[]
    for p in U.geoms:
        g0=p.buffer(r,8).buffer(-r,8).difference(p)
        for g in(g0.geoms if hasattr(g0,'geoms') else [g0]):
            if g.geom_type!='Polygon' or g.area<.12 or g.area>cap:continue
            if r==6.5 and mainT.query_nearest(g.centroid,return_distance=True)[1][0]>30:continue
            add.append(g)
    U=unary_union([U]+[g.buffer(.03) for g in add]);fill+=add;print(r,len(add),end=' ')
    U=U if hasattr(U,'geoms') else shapely.MultiPolygon([U])
isl=[Point(q[0],q[1]) for q in C['rings']]
ps=[]
for p in U.geoms:                       # scraps between streets are filled in
    keep=[]
    for h in p.interiors:
        q=Polygon(h)
        if q.area<45 and not any(q.distance(i)<12 for i in isl):fill.append(q)
        else:keep.append(h)
    ps.append(Polygon(p.exterior,keep))
print('fills',len(fill))
rings=[]
for p in ps:
    p=orient(p.simplify(.08),1.)
    for k,rg in enumerate([p.exterior]+list(p.interiors)):
        q=Polygon(rg);rings.append((np.array(rg.coords),k>0 and any(q.contains(i) for i in isl)))
segs=[];
for a,_ in rings:segs.append(np.stack([a[:-1],a[1:]],1))
S=shapely.linestrings(np.concatenate(segs));ST=STRtree(S)
def dB(q):
    ix,d=ST.query_nearest(shapely.points(q),return_distance=True,all_matches=False);o=np.zeros(len(q));o[ix[0]]=d;return o
tiles=[]
for p in ps:
    x0,z0,x1,z1=p.bounds
    if (x1-x0)*(z1-z0)<4e4:tiles.append(p);continue
    for x in np.arange(x0,x1,120):
        c=shapely.clip_by_rect(p,x,z0,x+120,z1)
        if c.is_empty:continue
        for z in np.arange(z0,z1,120):
            t=shapely.clip_by_rect(c,x,z,x+120,z+120)
            if not t.is_empty:tiles.append(t)
TT=STRtree(tiles)
def inside(q):
    o=np.zeros(len(q),bool);ix=TT.query(shapely.points(q),predicate='intersects');o[ix[0]]=True;return o
def dU(q):d=dB(q);d[inside(q)]=0;return d
def samp(e,s):
    p=np.array(e[3],float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];s=np.clip(s,0,L[-1]);return np.c_[np.interp(s,L,p[:,0]),np.interp(s,L,p[:,1])]
# 1. straight sides
jobs=[];Q0=[];Q1=[]
for i,e in enumerate(E):
    if not ws[i]:continue
    p=np.array(e[3],float);ln=float(np.hypot(*np.diff(p,axis=0).T).sum());s=np.unique(np.r_[np.arange(0,ln,.5),ln]);q=samp(e,s);d=samp(e,s+2.5)-samp(e,s-2.5);d/=np.maximum(np.hypot(*d.T),1e-6)[:,None]
    for g in(-1,1):
        if e[6]==1:
            m=q[len(q)//2]+np.array([-d[len(q)//2][1],d[len(q)//2][0]])*g*4;c=min(isl,key=lambda k:k.distance(Point(q[0])))
            if math.hypot(m[0]-c.x,m[1]-c.y)>math.hypot(*(q[len(q)//2]-[c.x,c.y])):continue
        nn=np.c_[-d[:,1],d[:,0]]*g;w0=max(PV[i],.35) if e[6]!=1 else .3;jobs.append((i,g,s,ln,len(q),w0));Q0.append(q+nn*ws[i]);Q1.append(q+nn*(ws[i]+w0))
A0=dB(np.concatenate(Q0));A1=dU(np.concatenate(Q1));k=0;iv={};lay=[]
for(i,g,s,ln,n,w0),q in zip(jobs,Q0):
    ok=(A0[k:k+n]<.12)&(A1[k:k+n]>w0-.12);k+=n;o=[];a=None
    for j in range(n+1):
        v=j<n and ok[j]
        if v and a is None:a=j
        if not v and a is not None:
            if s[j-1]-s[a]>2.5:o+=[round(float(s[a]),1),round(float(s[j-1]),1)];lay.append(LineString(q[a:j]))
            a=None
    iv[i,g]=o
for i,e in enumerate(E):
    if C['jt'][i]:
        ln=float(np.hypot(*np.diff(np.array(e[3],float),axis=0).T).sum());r=[iv.get((i,g),[]) for g in(-1,1)];f=lambda o:0 if len(o)==2 and o[0]==0 and o[1]>=round(ln,1)-.05 else o
        C['jt'][i]=C['jt'][i][:2]+[f(r[0]),f(r[1]),f(r[0]),f(r[1])]
# 2. everything else on the outline
LT=STRtree([l.buffer(.16,cap_style='flat') for l in lay]);LB=LT.geometries;ET=STRtree([p if not p.is_empty else Point(1e7,1e7) for p in P]);kb=[];tot=0
endN=STRtree([Point(N[n]) for n in NE if n<len(N)])if NE else None;endW=[max(ws[i] for i in adj[n]) for n in NE if n<len(N)] if NE else []
for a,island in rings:
    L=LineString(a);hit=[LB[j] for j in LT.query(L,predicate='intersects')]
    if endN is not None:
        hit+=[shapely.buffer(endN.geometries[j],endW[j]+.05) for j in endN.query(L,predicate='dwithin',distance=1)]
    r=L.difference(unary_union(hit)) if hit else L
    if r.is_empty:continue
    if hasattr(r,'geoms'):r=shapely.line_merge(r)
    for l in(r.geoms if hasattr(r,'geoms') else [r]):
        if l.length<.25:continue
        closed=l.is_ring
        l=l.segmentize(4.);q=np.array(l.coords);n=len(q);b=q[np.minimum(np.arange(n)+1,n-1)];c=q[np.maximum(np.arange(n)-1,0)]
        if closed:b[-1]=q[1];c[0]=q[-2]
        d=b-c;d/=np.maximum(np.hypot(*d.T),1e-6)[:,None];nn=np.c_[d[:,1],-d[:,0]]      # outwards: the asphalt is on the left
        if not closed:                                    # run on a little under the straight side
            q=np.r_[[q[0]-d[0]*.35],q[1:-1],[q[-1]+d[-1]*.35]]
        ix,ds=ET.query_nearest(shapely.points(q),return_distance=True);pv=np.zeros(n);tp=np.full(n,24.)
        for u,j in ix.T:pv[u]=max(pv[u],PV[j]);tp[u]=max(tp[u],TP[j])
        if island:pv[:]=0
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
        def soft(v,span):
            o=np.array([np.average(v,weights=np.maximum(0,1-np.abs(s-t)/span)+1e-9) for t in s])
            if not closed:
                for en in(0,-1):k=np.clip(np.abs(s-s[en])/span,0,1);o=v[en]*(1-k)+o*k
            return o
        pv=soft(pv,5.);tp=soft(tp,3.);w=np.zeros(n);live=pv>.45
        if live.any():
            for f in np.arange(1,.05,-.08):
                t=live&(w==0)
                if not t.any():break
                W0=pv*f;v=dU(q+nn*W0[:,None]);w=np.where(t&(v>=W0*.93),W0,w)
            for _ in range(3):
                for u in range(1,n):w[u]=min(w[u],w[u-1]+.9*(s[u]-s[u-1])+.05)
                for u in range(n-2,-1,-1):w[u]=min(w[u],w[u+1]+.9*(s[u+1]-s[u])+.05)
        B=np.round(q*10).astype(int);o=[int(B[0][0]),int(B[0][1]),int(round(w[0]*10))*100+int(round(tp[0]))]
        for u in range(1,n):o+=[int(B[u][0]-B[u-1][0]),int(B[u][1]-B[u-1][1]),int(round(w[u]*10))*100+int(round(tp[u]))]
        kb.append(o);tot+=l.length
fl=[]
for g in fill:
    
    if g.area<.35:continue
    g=orient(g.buffer(.08).simplify(.12),1.)
    if g.is_empty or g.geom_type!='Polygon':continue
    m=any(E[j][2]==2 for j in ET.query(g,predicate='intersects'));q=np.round(np.array(g.exterior.coords)[:-1]*10).astype(int)
    if len(q)<3:continue
    fl.append([int(m),int(q[0][0]),int(q[0][1])]+np.diff(q,axis=0).ravel().tolist())
print('ribbons',len(kb),round(tot/1000),'km, straight',round(sum(l.length for l in lay)/1000),'km, numbers',sum(map(len,kb)),sum(map(len,fl)))
for f in sys.argv[1:]:
    D=json.load(open(f));D['jt']=C['jt'];D['kb']=kb;D['fl']=fl;D.pop('cor',None);open(f,'w').write(json.dumps(D,separators=(',',':')))
import os;print(os.path.getsize(F)/1e6,'MB')
