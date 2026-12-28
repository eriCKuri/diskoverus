# Tidy roads everywhere: wide stubs become lanes, loose ends reach the road they point at, lanes that ran on top of another road
# branch off it properly, and every sharp corner becomes a curve. Works by position and can run again.
# Then: joints.py, prof.py, ver.py. python3 roadfix5.py city.json
import json,math,sys,collections
from shapely.geometry import LineString,Point,Polygon
from shapely.strtree import STRtree
from shapely.ops import substring
F=sys.argv[1];C=json.load(open(F));N=C['nodes'];E=[list(e)+[0]*(8-len(e)) for e in C['edges']];dist=math.dist
R2=lambda p:[round(float(p[0]),2),round(float(p[1]),2)]
HW=lambda e:5.35+(e[5] or 0) if e[2]==2 else 3.7 if e[6]==3 else 2.8
RINGS={n for e in E if e[6] in(1,2) for n in e[:2]};FIX=lambda e:e[6] in(1,2) or e[7]          # roundabouts and private grounds stay as they are
B0,B1=-3118,3118;EDGE=lambda p:p[1]<B0 or p[1]>B1 or p[0]>8520 or p[0]<-5240
def adj():
    A=collections.defaultdict(list)
    for i,e in enumerate(E):
        if e:A[e[0]].append(i);A[e[1]].append(i)
    return A
ln=lambda i:sum(dist(a,b) for a,b in zip(E[i][3],E[i][3][1:]))
frm=lambda i,n:E[i][3] if E[i][0]==n else E[i][3][::-1]
def hd(i,n,r=9):                              # direction in which the road leaves n
    P=frm(i,n);a=P[0];b=next((q for q in P if dist(q,a)>r),P[-1]);l=dist(a,b) or 1;return((b[0]-a[0])/l,(b[1]-a[1])/l)
ang=lambda u,v:math.degrees(math.acos(max(-1,min(1,u[0]*v[0]+u[1]*v[1]))))
touched=set();log=collections.Counter()
def split(i,s):                               # new corner on road i, s metres along
    e=E[i];l=LineString(e[3]);s=max(0,min(l.length,s))
    if s<5:return e[0]
    if l.length-s<5:return e[1]
    a,b=[ [R2(q) for q in substring(l,x,y).coords] for x,y in((0,s),(s,l.length))];N.append(a[-1][:]);n=len(N)-1;b[0]=a[-1][:];E[i]=[e[0],n,e[2],a]+e[4:];E.append([n,e[1],e[2],b]+e[4:]);return n
# the same piece of road drawn twice, and little loops that leave a street and come straight back
pair=collections.defaultdict(list)
for i,e in enumerate(E):pair[tuple(sorted(e[:2]))].append(i)
for (a,b),l in pair.items():
    if len(l)<2 or a==b:continue
    l=sorted(l,key=lambda i:(-E[i][2],ln(i)));f=l[0]
    for i in l[1:]:
        if FIX(E[i]) or not E[f]:continue
        if LineString(E[i][3]).hausdorff_distance(LineString(E[f][3]))<HW(E[f])+HW(E[i])+3 or ln(f)<16 and ln(i)<62 and E[i][2]==1:E[i]=None;log['double piece or tiny loop removed']+=1
E=[e for e in E if e]
# 1 wide stubs: a short wide piece that carries on as a lane was never a main road
ch=1
while ch:
    ch=0;A=adj()
    for n,l in list(A.items()):
        W=[i for i in l if E[i][2]==2]
        if len(W)!=1 or n in RINGS or EDGE(N[n]):continue
        path=[];u=n;i=W[0];d=0;big=False
        while 1:
            path.append(i);d+=ln(i);u=E[i][1] if E[i][0]==u else E[i][0];k=[j for j in A[u] if E[j][2]==2 and j!=i]
            if len(k)>=2 or u in RINGS:big=True;break
            if len(k)==0 or d>90 or EDGE(N[u]):break
            i=k[0]
        if (big or not k) and d<=90 and not any(FIX(E[j]) for j in path):
            for j in path:E[j][2]=1;E[j][5]=0;E[j][6]=3;touched.add(j);log['wide stub to lane']+=1
            ch=1;break
# short pieces that lie on top of another road and lead nowhere
for rnd in range(3):
    A=adj();G=[LineString(e[3]) if e and len(e[3])>1 else None for e in E];K=[i for i,g in enumerate(G) if g is not None];ST=STRtree([G[i] for i in K]);n0=0
    for i,e in enumerate(E):
        if not e or FIX(e) or G[i] is None or min(len(A[n]) for n in e[:2])>1 or EDGE(N[e[0]]) or EDGE(N[e[1]]):continue
        for j in ST.query(G[i].buffer(6)):
            j=K[j]
            if j==i or not E[j] or G[j].length<G[i].length:continue
            if G[i].difference(G[j].buffer(HW(E[j])+1.5)).length<max(3,.25*G[i].length):E[i]=None;n0+=1;break
    log['piece on top of a road removed']+=n0
    if not n0:break
# 2 lanes that lie on top of another road for their first metres
for rnd in range(2):
    A=adj()
    for n in list(A):
        for i in list(A[n]):
            e=E[i]
            if not e or e[2]==2 or FIX(e) or n in RINGS or n not in e[:2]:continue
            for j in A[n]:
                f=E[j]
                if j==i or not f or f[6] in(1,2) or f[7] or n not in f[:2]:continue
                if ang(hd(i,n),hd(j,n))>24 or (f[2]==1 and ln(j)<ln(i)):continue
                P=LineString(frm(i,n));Q=LineString(frm(j,n));need=HW(e)+HW(f)+1.2;s=0
                while s<P.length and P.interpolate(s).distance(Q)<need:s+=1.5
                if s<14:continue
                o=e[1] if e[0]==n else e[0]
                if s>=P.length-3:
                    if len(A[o])==1:E[i]=None;log['double lane removed']+=1
                    break
                q=P.interpolate(s);t=Q.project(q)-7
                if t<6 or t>Q.length-6:break
                m=split(j,t if f[0]==n else Q.length-t);rest=[R2(c) for c in substring(P,s,P.length).coords];E[i]=[m,o,e[2],[N[m][:]]+rest]+e[4:];E[i][3][-1]=N[o][:];touched.add(i);log['lane branches off properly']+=1;A=adj();break
# 3 loose ends that point at a road close by
def rect(b):c,s=math.cos(b[4]),math.sin(b[4]);return Polygon([(b[0]+u*b[2]/2*c-v*b[3]/2*s,b[1]+u*b[2]/2*s+v*b[3]/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))])
BR=[rect(b) for b in C['b']];BT=STRtree(BR);real=C['real'];HARD=[Polygon(p) for k in('water','lots','plaza','htl') for p in C.get(k,[]) if isinstance(p,list) and len(p)>2 and isinstance(p[0],list) and len(p[0])==2 and not isinstance(p[0][0],list)];HARD=[h if h.is_valid else h.buffer(0) for h in HARD];HT=STRtree(HARD) if HARD else None
FEN=STRtree([LineString(q) for f in C.get('fen',[]) for q in [f if isinstance(f[0],list) else (f[1] if len(f)>1 and isinstance(f[1],list) and f[1] and isinstance(f[1][0],list) else None)] if q and len(q)>1 and len(q[0])==2])
A=adj();ends=[n for n in A if len(A[n])==1 and not EDGE(N[n])]
for n in ends:
    A=adj()
    if len(A[n])!=1:continue
    i=A[n][0];e=E[i];p=N[n]
    if e[2]==2 or FIX(e) or ln(i)<8:continue
    h=hd(i,n);d=(-h[0],-h[1]);L=[k for k,x in enumerate(E) if x and k!=i and not x[7] and min(abs(q[0]-p[0])+abs(q[1]-p[1]) for q in x[3])<160];best=None
    for r in range(0,41,8):
        for s in((r,-r) if r else(0,)):
            a=math.radians(s);D=(d[0]*math.cos(a)-d[1]*math.sin(a),d[0]*math.sin(a)+d[1]*math.cos(a));ray=LineString([p,(p[0]+D[0]*46,p[1]+D[1]*46)])
            for k in L:
                x=ray.intersection(LineString(E[k][3]))
                if x.is_empty:continue
                q=x if x.geom_type=='Point' else x.representative_point();dd=dist(p,(q.x,q.y))*(1+r/60)
                if best is None or dd<best[0]:best=(dd,k,(q.x,q.y))
        if best:break
    if not best:continue
    _,k,q=best;l=LineString([p,q]);w=l.buffer(HW(e)+1)
    if any(b<real and BR[b].intersection(w).area>4 for b in BT.query(w)) or HT is not None and len(HT.query(w,predicate='intersects')) or len(FEN.query(l,predicate='intersects')):log['loose end left: something stands there']+=1;continue
    m=split(k,LineString(E[k][3]).project(Point(q)));M=N[m]
    if m in e[:2] or dist(M,p)>60:continue
    mid=R2((p[0]+d[0]*dist(p,M)*.45,p[1]+d[1]*dist(p,M)*.45));E.append([n,m,e[2],[p[:],mid,M[:]],e[4],e[5],e[6],0]);touched.add(len(E)-1);log['loose end joined']+=1;print('joined',C['names'][e[4]] if e[4]>=0 else '-',[round(v) for v in p],'to',C['names'][E[k][4]] if E[k][4]>=0 else '-',round(dist(p,M)),'m')
# KG 622 Street: broken off behind Inzovu Mall. Both ends are on the map; the line between them (east of the mall, north of the hotel) is ours.
def at(p,r=4):
    b=min(range(len(N)),key=lambda k:dist(N[k],p));return b if dist(N[b],p)<r else None
a,b,c=at((1519.4,-9.8)),at((1598,-205)),at((1350,14))
if None not in(a,b,c) and not any(e and {a,b}=={*e[:2]} for e in E):
    if 'KG 622 St' not in C['names']:C['names'].append('KG 622 St')
    k=C['names'].index('KG 622 St');E.append([a,b,1,[N[a][:],[1545,-30],[1580,-46],[1611,-64],[1620,-92],[1618,-150],N[b][:]],k,0,3,0]);touched.add(len(E)-1);log['KG 622 Street joined']+=1
    for e in E:
        if e and ({a,c}=={*e[:2]} or b in e[:2] and e[2]==1):e[4]=k;e[6]=3
# 4 two pieces of the same street that meet at an angle become one
A=adj()
for n in list(A):
    l=[i for i in A[n] if E[i]]
    if len(l)!=2 or l[0]==l[1] or n in RINGS or EDGE(N[n]):continue
    a,b=l;e,f=E[a],E[b]
    if n not in e[:2] or n not in f[:2] or e[2]!=f[2] or e[5]!=f[5] or FIX(e) or FIX(f) or(e[4]!=f[4] and e[4]>=0 and f[4]>=0):continue
    big=e if ln(a)>=ln(b) else f
    u=e[1] if e[0]==n else e[0];v=f[1] if f[0]==n else f[0]
    if u==v or ang(hd(a,n,5),hd(b,n,5))>172 or ang(hd(a,n,5),hd(b,n,5))<30:continue
    P=frm(a,n)[::-1]+frm(b,n)[1:];E[a]=[u,v,e[2],P,max(e[4],f[4])]+big[5:];E[b]=None;touched.add(a);log['two pieces made one']+=1
    for w in(u,v):A[w]=[a if q==b else q for q in A[w]]
# 5 every corner inside a street becomes a curve
def curve(P,R,lim):
    P=[tuple(q) for q in LineString(P).simplify(.35).coords]
    ch=1
    while ch and len(P)>2:                    # little spikes and points almost on top of each other
        ch=0
        for k in range(1,len(P)-1):
            a,b,c=P[k-1],P[k],P[k+1];la,lc=dist(a,b),dist(b,c)
            if la<.4 or lc<.4 or 180-ang(((a[0]-b[0])/la,(a[1]-b[1])/la),((c[0]-b[0])/lc,(c[1]-b[1])/lc))>(100 if min(la,lc)<5 else 150):P.pop(k);ch=1;break
    for rnd in range(5):
        o=[P[0]];mx=0
        for k in range(1,len(P)-1):
            a,b,c=P[k-1],P[k],P[k+1];la,lc=dist(a,b),dist(b,c);u=((b[0]-a[0])/la,(b[1]-a[1])/la);v=((c[0]-b[0])/lc,(c[1]-b[1])/lc);t=ang(u,v)
            if t<lim:o.append(b);continue
            mx=max(mx,t);w=min(R*math.tan(math.radians(min(t,150))/2),la*(.49 if k>1 else .92),lc*(.49 if k<len(P)-2 else .92));m=max(3,int(t/9));p0=(b[0]-u[0]*w,b[1]-u[1]*w);p1=(b[0]+v[0]*w,b[1]+v[1]*w)
            o+=[((1-q)**2*p0[0]+2*q*(1-q)*b[0]+q*q*p1[0],(1-q)**2*p0[1]+2*q*(1-q)*b[1]+q*q*p1[1]) for q in[z/m for z in range(m+1)]]
        o.append(P[-1]);P=o
        if mx<lim*1.6:break
    q=[P[0]]
    for a in P[1:-1]:
        if dist(a,q[-1])>.5:q.append(a)
    return q+[P[-1]]
nk=0
for i,e in enumerate(E):
    if not e or e[6] in(1,2) or len(e[3])<3:continue
    P=e[3];mx=0
    for a,b,c in zip(P,P[1:],P[2:]):
        la,lc=dist(a,b),dist(b,c)
        if la>.05 and lc>.05:mx=max(mx,ang(((b[0]-a[0])/la,(b[1]-a[1])/la),((c[0]-b[0])/lc,(c[1]-b[1])/lc)))
    if mx<20:continue
    e[3]=[R2(q) for q in curve(P,26 if e[2]==2 else 13,14)];e[3][0]=N[e[0]][:];e[3][-1]=N[e[1]][:];touched.add(i);nk+=1
log['streets with corners rounded']=nk
# nothing may stand on what moved
T=[LineString(E[i][3]).buffer(HW(E[i])+1.3) for i in touched if E[i] and len(E[i][3])>1];S=STRtree(T);keep=[];r=0
for i,b in enumerate(C['b']):
    if any(T[k].intersection(BR[i]).area>1.2 for k in S.query(BR[i],predicate='intersects')):log['houses moved out of the way']+=1;continue
    keep.append(b);r+=i<C['real']
C['b']=keep;C['real']=r;w=[w for w in C['walls'] if not len(S.query(Point(w[0],w[1]).buffer(2),predicate='intersects'))];log['garden walls in the way']=len(C['walls'])-len(w);C['walls']=w
# car parks end where the street begins
C['edges']=[e for e in E if e];E=C['edges'];G=[LineString(e[3]).buffer(HW(e)+(3 if e[2]==2 else 2)) if len(e[3])>1 else Point(e[3][0]).buffer(.1) for e in E];ST=STRtree(G);P2=[]
for q in C['park']:
    g=Polygon(q).buffer(0);a0=g.area
    for k in ST.query(g):
        if E[k][2]==2 or E[k][4]>=0 or E[k][6]==0:g=g.difference(G[k])
    g=max(getattr(g,'geoms',[g]),key=lambda x:x.area) if not g.is_empty else g
    if a0-g.area<3:P2.append(q);continue
    g=g.buffer(-1.5).buffer(1.5);g=max(getattr(g,'geoms',[g]),key=lambda x:x.area) if not g.is_empty else g
    if g.area>180:P2.append([R2(c) for c in g.simplify(.4).exterior.coords[:-1]]);log['car park trimmed']+=1
    else:log['car park removed']+=1
C['park']=P2
# loose ends that touch another road get no round kerb
A=adj();G=[LineString(e[3]) for e in E];ST=STRtree(G);C['ne']=[n for n in A if any(n not in E[k][:2] and G[k].distance(Point(N[n]))<HW(E[k])+HW(E[A[n][0]])+1 for k in ST.query(Point(N[n]).buffer(16)))];log['no round end']=len(C['ne'])
print(dict(log));json.dump(C,open(F,'w'),separators=(',',':'))
