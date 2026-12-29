# The map grows south to Rebero and Nyanza (29 Dec 2026). Streets and houses traced from OpenStreetMap views, heights from Terrain Tiles.
import json,math,numpy as np,cv2
from scipy.ndimage import map_coordinates,gaussian_filter,label
from shapely.geometry import LineString,Point,Polygon,box
from shapely import STRtree
B='/home/claude/reb/';C=json.load(open(B+'base.json'));N=C['nodes'];E=C['edges'];dist=math.dist
S=5328;SX=(-1950,2430);X0,Z0=-1960,3085;R2=lambda p:[round(float(p[0]),2),round(float(p[1]),2)]
# ---- hills
nx,oz=C['nx'],C['nz'];h=np.array(C['h'],float).reshape(oz,nx);h[:,0]=np.cumsum(h[:,0]);h=np.cumsum(h,1)
nz=(C['H']+S+320)//C['D']+1;d=np.fromfile(B+'dem/a.hgt','>i2').reshape(3601,3601).astype(float);d2=np.fromfile(B+'dem/b.hgt','>i2').reshape(3601,3601).astype(float);d=np.vstack([d,d2[1:]]);d=gaussian_filter(d,.8)
gx,gz=np.meshgrid(np.arange(nx)*20.-C['W']-160,np.arange(oz-8,nz)*20.-C['H']-160)
v=(map_coordinates(d,[(-1+1.9555+gz/110600)*3600,(30.0835+gx/111130-30)*3600],order=1)-1340.03)*10
G=np.zeros((nz,nx));G[:oz]=h;t=np.clip(np.arange(nz-oz+8)/7,0,1)[:,None];old=np.vstack([h[-8:],np.zeros((nz-oz,nx))]);G[oz-8:]=np.where(t<1,old*(1-t)+v*t,v);G=np.round(G).astype(int)
q=np.diff(G,axis=1,prepend=0);q[1:,0]=np.diff(G[:,0]);C['h']=q.ravel().tolist();C['nz']=int(nz);C['S']=S;C['SX']=list(SX)
# ---- streets
net=json.load(open(B+'net.json'));TN,TE=net['n'],net['e']
L=lambda p:sum(dist(a,b) for a,b in zip(p,p[1:]))
rd=cv2.imread(B+'rd.png',0)>0;mos=cv2.imread(B+'mos.png').astype(int)
def gaps():
    dg={}
    for a,b,*_ in TE:dg[a]=dg.get(a,0)+1;dg[b]=dg.get(b,0)+1
    ends=[]
    for a,b,k,p in TE:
        for n,q in((a,p[::-1]),(b,p)):
            if dg[n]==1 and L(p)>12:
                l=LineString(q);u=l.interpolate(max(0,l.length-14));ends.append((n,q[-1],math.atan2(q[-1][1]-u.y,q[-1][0]-u.x)))
    c=[]
    for i,(n,p,a) in enumerate(ends):
        for m,o,b in ends[i+1:]:
            D=dist(p,o)
            if m==n or D>105 or D<1:continue
            t=math.atan2(o[1]-p[1],o[0]-p[0]);f=lambda x:abs((x+math.pi)%(2*math.pi)-math.pi)
            if f(t-a)<.38 and f(b-(t+math.pi))<.38:
                pts=[(p[0]+(o[0]-p[0])*s/20-X0,p[1]+(o[1]-p[1])*s/20-Z0) for s in range(1,20)]
                # label text is dark or white on the way; open ground is not
                w=np.mean([(np.ptp(mos[int(y)-3:int(y)+4,int(x)-3:int(x)+4].mean(2))>45) for x,y in pts if 3<y<mos.shape[0]-4 and 3<x<mos.shape[1]-4] or [0])
                if w>.6:c.append((D,n,m,p,o))
    us=set();k=0
    for D,n,m,p,o in sorted(c):
        if n in us or m in us:continue
        us|={n,m};TE.append([n,m,'w',[p,o]]);k+=1
    return k
print('gaps closed under names',gaps())
stub=[i for i,n in enumerate(N) if n[1]>3118 and SX[0]-40<n[0]<SX[1]+40];used={};mp={};cnt=dict(j=0,l=0)
def tn(i):
    if i not in mp:N.append(R2(TN[i]));mp[i]=len(N)-1
    return mp[i]
AR=box(SX[0]+15,3135,SX[1]-15,S-16);nw=[]
def edge(p):
    c=min(stub,key=lambda k:dist(N[k],p))
    if dist(N[c],p)<19:cnt['j']+=1;return c
    N.append(R2(p));cnt['l']+=1;return len(N)-1
for a,b,k,p in TE:
    if L(p)<.5:continue
    g=LineString(p).intersection(AR)
    for l in(g.geoms if hasattr(g,'geoms') else [g]):
        if l.is_empty or l.geom_type!='LineString' or l.length<6:continue
        q=[list(c) for c in l.coords];s,t=(a,b)
        if dist(q[0],p[0])>dist(q[-1],p[0]) and dist(q[0],p[-1])<.3:q=q[::-1]
        A=tn(s) if dist(q[0],p[0])<.05 else edge(q[0]) if q[0][1]<3135.1 else None;D=tn(t) if dist(q[-1],p[-1])<.05 else edge(q[-1]) if q[-1][1]<3135.1 else None
        if A is None:N.append(R2(q[0]));A=len(N)-1
        if D is None:N.append(R2(q[-1]));D=len(N)-1
        q[0]=N[A];q[-1]=N[D]
        if A==D and l.length<40:continue
        nw.append([A,D,1 if k=='w' else 2,[R2(c) for c in q],-1,3.6 if k=='R' else 0,3 if k=='w' else 0,0])
# the sides of a label can leave a double piece: keep the shorter
seen={};o=[]
for e in nw:
    k=tuple(sorted(e[:2]));m=seen.get(k)
    if m is not None and abs(L(o[m][3])-L(e[3]))<9 and LineString(o[m][3]).hausdorff_distance(LineString(e[3]))<9:continue
    seen[k]=len(o);o.append(e)
nw=o
# names from the map
NM={'KK 30 Ave':[(-650,4265),(330,4720),(-1300,3950)],'KK 31 Ave':[(-1100,3440),(-1700,4300),(-1650,4000)],'KK 44 Ave':[(590,3900),(560,4500)],'KK 15 Rd':[(1420,4400),(1200,4860),(1900,3720)],'KK 35 Ave':[(-1800,3760)],'KN 2 Ave':[(-1890,3300)],'KK 557 St':[(-1330,4400)],'KK 553 St':[(-540,4610)],'KK 872A1 St':[(-480,4260)],'KK 587 St':[(-1570,4890)],'KK 29 Ave':[(1500,3900)],'KK 555 St':[(-895,4610)]}
T=STRtree([LineString(e[3]) for e in nw]);inc={}
for i,e in enumerate(nw):
    for k in e[:2]:inc.setdefault(k,[]).append(i)
hd=lambda e,n:(lambda q:math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]))([e[3][0],e[3][min(3,len(e[3])-1)]] if e[0]==n else [e[3][-1],e[3][max(-4,-len(e[3]))]])
for nm,pts in NM.items():
    if nm not in C['names']:C['names'].append(nm)
    x=C['names'].index(nm)
    for p in pts:
        i=int(T.query_nearest(Point(p))[0]);st=[(i,0),(i,1)];nw[i][4]=x;gd=0
        while st and gd<400:
            i,s=st.pop();gd+=1;e=nw[i];n=e[s];a=hd(e,n)
            for j in inc.get(n,[]):
                f=nw[j]
                if j!=i and f[4]<0 and f[2]==e[2] and f[5]==e[5] and abs((hd(f,n)-a-math.pi+math.pi)%(2*math.pi)-math.pi)<.42:f[4]=x;st.append((j,1 if f[0]==n else 0))
E+=nw;print('new streets',len(nw),'joined at the old edge',cnt)
# ---- houses
m=mos;b,g,r=m[...,0],m[...,1],m[...,2];bl=((r-b)>9)&(r>192)&(r<228)&(g>184)&(g<220)&(abs((r-g)-(g-b))<9)
bl=cv2.morphologyEx(bl.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));bl=cv2.morphologyEx(bl,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
cs,_=cv2.findContours(bl,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);RT=STRtree([LineString(e[3]) for e in E]);ew=[(5.35+e[5]+3.2) if e[2]==2 else 5.6 for e in E]
rng=np.random.default_rng(5);nb=[];skip=[0,0];OB=[k for k in C['b'] if k[1]>3090 and SX[0]<k[0]<SX[1]]
def rect(b):
    c,s=math.cos(b[4]),math.sin(b[4]);return Polygon([(b[0]+u*b[2]/2*c-v*b[3]/2*s,b[1]+u*b[2]/2*s+v*b[3]/2*c) for u,v in((1,1),(1,-1),(-1,-1),(-1,1))])
OP=[rect(k) for k in OB];OT=STRtree(OP)
def put(cx,cz,w,dd,a,f):
    if not(SX[0]+14<cx<SX[1]-14 and 3141<cz<S-20):return
    for z in(1,.88,.76):
        k=[round(cx,1),round(cz,1),round(w*z,1),round(dd*z,1),round(a,2),f];P=rect(k)
        if all(P.distance(RT.geometries[i])>ew[i] for i in RT.query(P.buffer(14))) and not any(OP[i].intersects(P) for i in OT.query(P)):nb.append(k);return
    skip[0]+=1
for c in cs:
    ar=cv2.contourArea(c)+len(c)/2
    if ar<28:continue
    (cx,cy),(w,dd),a=cv2.minAreaRect(c);w+=1;dd+=1
    if min(w,dd)<3.6:continue
    a=math.radians(a);fl=1 if ar<130 else(2 if rng.random()<.62 else 1) if ar<420 else int(rng.integers(2,4))
    if ar/(w*dd)>.6 or ar<160:put(cx+X0,cy+Z0,max(4.2,w-.6),max(4.2,dd-.6),a,fl)
    else:    # an L or U shape: cut along its long side
        q=np.zeros_like(bl);cv2.drawContours(q,[c],-1,1,-1);y,x=np.nonzero(q);u=(x-cx)*math.cos(a)+(y-cy)*math.sin(a);vv=-(x-cx)*math.sin(a)+(y-cy)*math.cos(a)
        if dd>w:u,vv,a,w,dd=vv,-u,a+math.pi/2,dd,w
        n=max(2,min(5,round(w/16)));
        for i in range(n):
            s=(u>=-w/2+i*w/n)&(u<-w/2+(i+1)*w/n)
            if s.sum()<26:continue
            l0,l1=np.percentile(vv[s],[4,96]);uc=u[s].mean();vc=(l0+l1)/2
            if l1-l0>3.5:put(cx+uc*math.cos(a)-vc*math.sin(a)+X0,cy+uc*math.sin(a)+vc*math.cos(a)+Z0,w/n-.4,l1-l0,a,fl)
C['b'][C['real']:C['real']]=nb;C['real']+=len(nb);print('houses',len(nb),'left out (on a street)',skip[0])
# ---- land cover, 8 m squares
la=cv2.imread(B+'land.png',cv2.IMREAD_UNCHANGED);print(la.shape,la.dtype);A=la if la.ndim==2 else la[...,0];LH=(C['H']+S)//8;Z=np.full((LH,A.shape[1]),12*16,np.uint8);Z[:A.shape[0]]=A
wood=[[(420,0),(1560,0),(1900,330),(1800,700),(1560,1000),(1330,790),(1230,690),(1160,690),(960,520),(880,330),(560,330),(420,180)],[(950,760),(1010,770),(1190,960),(1100,1000),(950,980)],[(760,1090),(960,1090),(960,1230),(790,1230)],[(0,0),(240,160),(230,380),(0,390)]]
WD=[Polygon([(-412+(x-1195)*.613,4380+(y-835)*.613) for x,y in p]) for p in wood]
for j in range(A.shape[0]-1,LH):
    for i in range(int((SX[0]+C['W'])/8),int((SX[1]+C['W'])/8)):
        x,z=i*8+4-C['W'],j*8+4-C['H'];c=m[int(z-Z0)-3:int(z-Z0)+4,int(x-X0)-3:int(x-X0)+4].reshape(-1,3)
        if len(c)==0:continue
        bb,gg,rr=np.median(c,0);k=12
        if gg-rr>25 and gg<225 and gg-bb>25:k=1
        elif gg>235 and gg-rr>30:k=4
        elif abs(rr-bb)<5 and 210<rr<232:k=11
        elif rr>232 and gg>225:k=12
        else:k=11 if A.shape[0]else 12
        if k in(12,11) and any(p.contains(Point(x,z)) for p in WD):k=1
        Z[j,i]=k*16
cv2.imwrite(B+'land_new.png',Z if la.ndim==2 else np.dstack([Z]*3))
# parking at Canal Olympia
f=lambda px,py:R2((-870+(px-763.5)*1.2573*1.1923-1,4698.9+(py-418)*1.2573*1.186+7))
C['park'].append([f(214,575),f(345,548),f(345,602),f(212,634)])
for e in nw:assert dist(e[3][0],N[e[0]])<.1 and dist(e[3][-1],N[e[1]])<.1
json.dump(C,open('/home/claude/game/city.json','w'),separators=(',',':'));print('nodes',len(N),'streets',len(E),'grid',nx,nz,'LH',LH)
