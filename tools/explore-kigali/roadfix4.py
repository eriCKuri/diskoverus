# Hotel grounds: the Convention Centre becomes a closed compound with two gatehouses, and the driveways of Mövenpick, Lemigo, Serena and
# Marriott belong to the hotel (last field of a road = number of the grounds it lies in, 0 = public street).
# Works by position, not by road number, so it can run again after the map has changed. Then run joints.py, prof.py and ver.py.
import json,math,sys
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
F=sys.argv[1];C=json.load(open(F));N=C['nodes'];E=C['edges'];dist=math.dist
for e in E:
    while len(e)<8:e.append(0)
R=lambda p:[round(float(p[0]),2),round(float(p[1]),2)]
def near(p,ok=lambda e:True):
    b=min((LineString(e[3]).distance(Point(p)),i) for i,e in enumerate(E) if ok(e) and min(abs(q[0]-p[0])+abs(q[1]-p[1]) for q in e[3])<900);return b[1],b[0]
def node(p):
    for i,n in enumerate(N):
        if dist(n,p)<.05:return i
    N.append(R(p));return len(N)-1
def cutline(p,d):
    o=[p[0]];s=0
    for a,b in zip(p,p[1:]):
        l=dist(a,b)
        if s<d<s+l:t=(d-s)/l;m=R((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t));return o+[m],[m]+p[p.index(b):]
        s+=l;o.append(b)
    raise ValueError
def split(p,ok=lambda e:True):               # a new corner on the nearest street
    i,d=near(p,ok);assert d<9,(p,d);e=E[i];s=LineString(e[3]).project(Point(p));a,b=cutline([R(q) for q in e[3]],s);n=node(a[-1]);E[i]=[e[0],n,e[2],a]+e[4:];E.append([n,e[1],e[2],b]+e[4:]);return n
def road(a,b,pts,g,k=1,s=3):E.append([a,b,k,[N[a]]+[R(p) for p in pts]+[N[b]],-1,0,s if k==1 else 0,g])
def smooth(p,n=3):
    for _ in range(n):p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in((.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]))][1:-1]+[p[-1]]
    return p
def edge(p,q,mx=6):                          # the street between two corners
    for i,e in enumerate(E):
        if (dist(e[3][0],p)<mx and dist(e[3][-1],q)<mx) or (dist(e[3][0],q)<mx and dist(e[3][-1],p)<mx):return i
    raise KeyError((p,q))
# ---- 1 Convention Centre. The road by the hotel ends at the fountain; it never reached the dual road
G=1
i=edge((961.7,14.3),(1105.1,-184.1));e=E[i];p=e[3] if dist(e[3][0],(961.7,14.3))<6 else e[3][::-1];L=LineString(p);a,_=cutline([R(q) for q in p],L.project(Point(1094,-121)));n=node(a[-1]);E[i]=[node(a[0]),n,1,a,-1,0,3,G]
i=edge((923,-14.6),(961.7,14.3));E[i][7]=G                                                    # through the gatehouse: stays wide
for a,b in(((961.7,14.3),(1179.1,122.1)),((1179.1,122.1),(1312,-80.7))):i=edge(a,b);E[i][2]=1;E[i][5]=0;E[i][6]=3;E[i][7]=G
i=edge((1179.1,122.1),(906.4,53.5));e=E[i];p=e[3] if dist(e[3][0],(1179.1,122.1))<6 else e[3][::-1];a,_=cutline([R(q) for q in p],LineString(p).project(Point(934,71)));E[i]=[node(a[0]),node(a[-1]),1,a,-1,0,3,G]   # the service road stops behind the wall
s=split((1380,-112));j=node((1354,-111));road(s,j,[],G,2)
r=split((1298.6,49));road(j,r,smooth([N[j],(1352.5,-78),(1346.5,-34),(1334,2),(1319,28),N[r]])[1:-1],G)
x=node((1292,-117.5));road(j,x,[(1330,-112)],G)
# ---- 2 Mövenpick, 3 Lemigo: driveways that traffic used as a short cut
for a,b,g in(((882,-1010),(961.2,-990.8),2),((926,-956),(961.2,-990.8),2),((961.2,-990.8),(1070.4,-956),2),((1578,-26),(1519.4,-9.8),3),((1519.4,-9.8),(1545,45),3),((1545,45),(1554.8,68.1),3),((1554.8,68.1),(1562.2,84.7),3)):E[edge(a,b,9)][7]=g
i,_=near((1556,55),lambda e:e[2]==1 and not e[7]);E[i][7]=3
# ---- 4 Serena: one entrance on KN 3 Avenue, a drive up to the door and a turning circle below it
kn=lambda e:e[2]==2 or (e[4]>=0 and 'KN 3' in C['names'][e[4]])
E[:]=[e for e in E if not any(dist(e[3][len(e[3])//2],m)<m2 and e[2]==1 and min(dist(q,m) for q in e[3])<m2 and LineString(e[3]).length<95 for m,m2 in(((-2364,55),16),((-2338,137),16),((-2372,41.5),6)))]
s=split((-2372.6,108),kn);j=node((-2356.5,106.5));road(s,j,[(-2364.5,107.6)],4);t=node((-2357.5,31));road(j,t,smooth([N[j],(-2356,92),(-2358.5,70),(-2358.5,50),N[t]])[1:-1],4);t=node((-2342,137));road(j,t,smooth([N[j],(-2351,118),N[t]])[1:-1],4)
i,_=near((-2347,195),lambda e:e[2]==1);E[i][7]=4
# ---- 5 Marriott: the drive in front of the hotel, off KN 3 Avenue
a=split((-2424.6,-250),kn);b=split((-2409.4,-150),kn);j=node((-2407.5,-247));m=node((-2394,-152.5));road(a,j,[],5);road(m,b,[],5);road(j,m,smooth([N[j],(-2402,-228),(-2397.5,-198),(-2391,-166),N[m]])[1:-1],5)
# ---- Kacyiru and Nyarutarama: main streets that were drawn as side streets
def widen(pts):
    o=set()
    for p in pts:
        i,d=near(p,lambda e:e[6]!=2 and not e[7]);assert d<9,(p,d);o.add(i)
        if E[i][6]!=1 and E[i][2]!=2:E[i][2]=2;E[i][6]=0
    print('widened',len(o),'pieces',round(sum(LineString(E[i][3]).length for i in o)),'m');return o
wd=widen([(1915,-2095),(1985,-2143),(2100,-2096),(2133,-2089),(2300,-2068),(2465,-2048),(2485,-2065),(2483,-2190),(2540,-2260),(2618,-2287)])   # KG 10 Avenue
a=min(range(len(N)),key=lambda k:dist(N[k],(247,-1942)));b=min(range(len(N)),key=lambda k:dist(N[k],(376,-1834)));print('missing link of KG 569 Street between',N[a],N[b])
road(a,b,smooth([N[a],(285,-1915),(322,-1884),(352,-1856),N[b]])[1:-1],0,2)
wd|=widen([(-408,-2177),(-345,-2155),(-215,-2095),(-130,-2045),(-60,-2025),(10,-2022),(35,-2010),(75,-1995),(160,-1972),(230,-1950),(322,-1884),(388,-1822),(500,-1690),(603,-1517)])   # KG 574 and KG 569 Street
wd|=widen([(540,-1365),(597,-1430),(608,-1490),(619,-1496),(632,-1570),(650,-1613),(690,-1661),(750,-1728),(785,-1764),(810,-1800)])   # KG 548 Street
wide=unary_union([LineString(E[i][3]).buffer(8.9) for i in wd])
# the offices of Immigration: their own yard, not a way through
for e in E:
    if e[2]==1 and e[4]<0 and not e[7] and all(-398<q[0]<-232 and -2032<q[1]<-1925 for q in e[3]):e[7]=6
# ---- the land of the Convention Centre: everything inside the public streets around it, a step back from the pavement
w=lambda e:(4.8+2.2) if e[6]==1 else (5.35+(e[5] or 0)+3) if e[2]==2 else 5.9
B=(850,1450,-330,230);near2=[e for e in E if e[7]!=1 and e[6]!=2 and any(B[0]<q[0]<B[1] and B[2]<q[1]<B[3] for q in e[3])]
land=Polygon([(850,-330),(1450,-330),(1450,230),(850,230)]).difference(unary_union([LineString(e[3]).buffer(w(e)+1.1) for e in near2]))
land=max((g for g in land.geoms if g.contains(Point(1156,-95))),key=lambda g:g.area).buffer(-3).buffer(3).simplify(.35)
C['kcc']=[R(q) for q in land.exterior.coords][:-1];print('compound',round(land.area),'m2, fence',round(land.length),'m')
# gates: grounds, style, road, metres from the public street, half width of the opening. Fences stop at them
gt=[];cuts=[]
def gate(g,style,p,s,half):
    i=min((min(dist(e[3][0],p),dist(e[3][-1],p)),k) for k,e in enumerate(E) if e[7]==g)[1];e=E[i];q=e[3] if dist(e[3][0],p)<dist(e[3][-1],p) else e[3][::-1];l=LineString(q);a=l.interpolate(s);b=l.interpolate(s+1.5);c=l.interpolate(s-1.5)
    gt.append([g,style,*R((a.x,a.y)),round(math.atan2(c.x-b.x,c.y-b.y),4)]);f=l.interpolate(min(9.6,s));cuts.append(Point(f.x,f.y).buffer(half))
gate(1,1,(923,-14.6),29,13);gate(1,1,(1380,-112),13,13.2)
for p,s in(((926.3,-956.3),14),((882,-1010),14),((1070.4,-956),12)):gate(2,2,p,s,6.6)
for p,s in(((1519.4,-9.8),12),((1562.2,84.7),14)):gate(3,2,p,s,6.6)
gate(4,2,(-2372.7,108),11,6.6);gate(5,2,(-2425.6,-249.9),11,6.6);gate(5,2,(-2409.6,-150),11,6.6)
C['gate']=gt;cut=unary_union(cuts+[Point(1034,-161).buffer(1.7)]);fen=[]
def fence(kind,g):
    g=g.difference(cut);g=list(g.geoms) if hasattr(g,'geoms') else [g]
    from shapely.ops import linemerge
    m=linemerge(g) if len(g)>1 else g[0]
    for l in(m.geoms if hasattr(m,'geoms') else [m]):
        if l.length>3:n=max(1,round(l.length/9));fen.append([kind,[R((q.x,q.y)) for q in(l.interpolate(k/n,normalized=True) for k in range(n+1))] if 0 else [R(q) for q in l.segmentize(9).coords]])
fence(1,land.exterior)
pub=lambda box:unary_union([LineString(e[3]).buffer(w(e)+1) for e in E if not e[7] and e[6]!=2 and any(box[0]<q[0]<box[2] and box[1]<q[1]<box[3] for q in e[3])])
from shapely.geometry import box
mv=Polygon([(816,-1084),(870,-1030),(930,-950),(958,-918),(1075,-954),(1104,-988),(1015,-1166)]).difference(pub((700,-1250,1200,-850)));mv=max(mv.geoms,key=lambda g:g.area) if hasattr(mv,'geoms') else mv;fence(2,mv.buffer(-1).buffer(1).simplify(.4).exterior)
k3=unary_union([LineString(e[3]).buffer(w(e)+1) for e in E if not e[7] and kn(e) and any(-2440<q[0]<-2355 and -330<q[1]<180 for q in e[3])])
for a,b in((-268,-118),(18,150)):fence(2,k3.boundary.intersection(Polygon([(-2415+x,z) for x,z in((0,a),(80,a),(80,b),(0,b))] if a<0 else [(-2374,a),(-2330,a),(-2330,b),(-2360,b)])))
C['fen']=fen;print('gates',len(gt),'fences',[(f[0],len(f[1]),f[1][0]) for f in fen])
# the two hotels that were only a house with a name: outlines from the map, kept clear of their own drives
dr=unary_union([LineString(e[3]).buffer(6.6) for e in E if e[7] in(2,3,6)])
P1=lambda L:[(966.8+(u-698)*.342-3,-1039.7+(v-432)*.342-4) for u,v in L];P2=lambda L:[(1500.3+(u-698)*.6853,-110.6+(v-455)*.6853) for u,v in L]
def bl(L):g=Polygon(L).buffer(0).difference(dr);g=max(g.geoms,key=lambda k:k.area) if hasattr(g,'geoms') else g;return [R(q) for q in g.simplify(.5).exterior.coords][:-1]
C['htl']={'mv':bl(P1([(600,335),(612,385),(645,440),(690,495),(760,545),(800,570),(845,505),(800,440),(765,390),(715,330),(660,275),(640,300)])),'mvN':bl(P1([(530,250),(600,195),(658,262),(598,328)])),'mvPool':bl(P1([(795,375),(840,328),(858,345),(818,398)])),'mvC1':bl(P1([(695,245),(750,190),(795,230),(740,285)])),'mvC2':bl(P1([(662,215),(712,172),(735,198),(686,240)])),
 'imm':bl([(-166.7+(u-698)*.6853,-1880.2+(v-455)*.6853) for u,v in[(447,257),(470,270),(464,286),(546,326),(560,319),(577,335),(551,377),(424,305)]]),
 'lm':bl(P2([(797,556),(845,573),(885,563),(890,640),(852,651),(838,622),(812,618),(800,600)])),'lmPool':bl(P2([(834,632),(850,628),(853,642),(838,646)]))}
# level ground under the square and the rebuilt hotels
a0=C['lm']['podium'];ax=math.atan2(a0[1][1]-a0[0][1],a0[1][0]-a0[0][0]);AF=lambda u,v:R((a0[0][0]+math.cos(ax)*u-math.sin(ax)*v,a0[0][1]+math.sin(ax)*u+math.cos(ax)*v))
C['flat']=[[AF(*q) for q in((-60,12.5),(-57,1),(-41,-7),(0,-9),(0,26),(-27,26),(-45,24))]]+[C['htl'][k] for k in('mv','lm','imm','mvC1','mvC2','mvPool','lmPool')]
# nothing but the compound's own buildings inside, and no house on the new drives or on the two rebuilt hotels
own=[Polygon(p) for p in([(908,-1093),(1000,-1093),(1040,-1010),(985,-985),(940,-1010)],[(1552,-45),(1634,-45),(1634,32),(1575,32),(1552,0)])]+[Polygon(C['htl']['imm']).buffer(6)]
new=unary_union([LineString(e[3]).buffer(8) for e in E if e[7] in(1,4,5)]+[LineString(e[3]).buffer(6) for e in E if e[7]>1]);keep=[];r=0;real=C['real']
for i,b in enumerate(C['b']):
    c,s=math.cos(b[4]),math.sin(b[4]);q=Polygon([(b[0]+u*b[2]/2*c-v*b[3]/2*s,b[1]+u*b[2]/2*s+v*b[3]/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))])
    if land.contains(Point(b[0],b[1])) or q.intersects(new) or q.intersects(wide) or any(o.contains(Point(b[0],b[1])) for o in own):continue
    keep.append(b);r+=i<real
print('buildings taken away',len(C['b'])-len(keep));C['b']=keep;C['real']=r
C['walls']=[v for v in C['walls'] if not(land.buffer(4).contains(Point(v[0],v[1])) or min(new.distance(Point(v[0],v[1])),wide.distance(Point(v[0],v[1])))<max(v[2],v[3])*.6 or any(o.buffer(8).contains(Point(v[0],v[1])) for o in own))]
# (Burundi is left out: two maps put it in different places)
# embassies: a walled garden round the house that stands on the spot, two floors or more
GEO=lambda la,lo:((lo-30.0835)*111130,-(la+1.9555)*110600);EM=[('Embassy of the United States',-1.9363475,30.0779556),('Embassy of Japan',-1.9444267,30.0881785),('Embassy of Sweden',-1.946834,30.0914025),('British High Commission',-1.9473418,30.0918314),('Embassy of Luxembourg',-1.9435904,30.0900327),('Embassy of Egypt',-1.9422071,30.0871271),('Uganda High Commission',-1.9394108,30.0873167),('Embassy of Guinea',-1.9432655,30.0843863),('Embassy of Libya',-1.94230,30.08627),('South African High Commission',-1.94118,30.08522),('Embassy of the United Arab Emirates',-1.9380209,30.1010649)]
C['emb']=[];C['biz']=[b for b in C['biz'] if b[1]!='embassy'];used=set()
for n,la,lo in EM:
    p=GEO(la,lo);big=n.endswith('States');c=sorted((dist(b[:2],p)-(b[2]*b[3])**.5*.5,i) for i,b in enumerate(C['b']) if dist(b[:2],p)<60 and i not in used and b[2]*b[3]>90)
    if not c:print('no house for',n);continue
    i=c[0][1];used.add(i);b=C['b'][i];b[5]=max(b[5],3 if big or 'Japan' in n else 2);m=22 if big else 12;q=min(((LineString(e[3]).distance(Point(b[0],b[1])),k) for k,e in enumerate(E) if e[6]!=2));z=LineString(E[q[1]][3]);z=z.interpolate(z.project(Point(b[0],b[1])))
    pl=Point(b[0],b[1]).buffer(1);C['walls']=[v for v in C['walls'] if dist(v[:2],b[:2])>max(v[2],v[3])*.5+m]
    co,si=math.cos(b[4]),math.sin(b[4]);hw,hd=b[2]/2+m,b[3]/2+m;rect=Polygon([(b[0]+u*co-v*si,b[1]+u*si+v*co) for u,v in((-hw,-hd),(hw,-hd),(hw,hd),(-hw,hd))])
    st=unary_union([LineString(e[3]).buffer(w(e)+1) for e in E if e[6]!=2 and LineString(e[3]).distance(Point(b[0],b[1]))<90]);oth=unary_union([Polygon([(k[0]+u*math.cos(k[4])-v*math.sin(k[4]),k[1]+u*math.sin(k[4])+v*math.cos(k[4])) for u,v in((-k[2]/2,-k[3]/2),(k[2]/2,-k[3]/2),(k[2]/2,k[3]/2),(-k[2]/2,k[3]/2))]).buffer(2) for j,k in enumerate(C['b']) if j!=i and dist(k[:2],b[:2])<90])
    g=rect.difference(st).difference(oth);g=min(g.geoms,key=lambda k:k.distance(Point(b[0],b[1]))) if hasattr(g,'geoms') else g;g=g.buffer(-1.6).buffer(1.6).simplify(.5);g=max(g.geoms,key=lambda k:k.area) if hasattr(g,'geoms') else g
    if g.interiors:g=Polygon(g.exterior)
    ex=g.exterior;gp=ex.interpolate(ex.project(z));C['emb'].append([n,R(b),round(math.atan2(z.x-gp.x,z.y-gp.y),3),R((gp.x,gp.y)),b[5]]);C['biz'].append([n,'embassy',round(b[0],1),round(b[1],1)])
    f=ex.difference(gp.buffer(3.2));f=max(f.geoms,key=lambda k:k.length) if hasattr(f,'geoms') and len(f.geoms)>2 else f
    from shapely.ops import linemerge
    f=linemerge(f) if hasattr(f,'geoms') else f
    for l in(f.geoms if hasattr(f,'geoms') else [f]):C['fen'].append([3,[R(t) for t in l.segmentize(9).coords]])
    print(n,'moved',round(dist(b[:2],p)),'m, garden',round(g.area))
D={}
for e in E:
    for k in e[:2]:D[k]=D.get(k,0)+1
    assert dist(e[3][0],N[e[0]])<.1 and dist(e[3][-1],N[e[1]])<.1,(e[:3],e[3][0],N[e[0]])
seen={E[0][0]};st=[E[0][0]];A={}
for e in E:A.setdefault(e[0],[]).append(e[1]);A.setdefault(e[1],[]).append(e[0])
while st:
    for k in A[st.pop()]:
        if k not in seen:seen.add(k);st.append(k)
print('roads',len(E),'hotel drives',sum(1 for e in E if e[7]),'corners not joined to the network',len(set(D)-seen))
json.dump(C,open(F,'w'),separators=(',',':'))
