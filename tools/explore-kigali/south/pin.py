# The Pinnacle Kigali: plot, levels, driveway and gate. Outline measured from Kuri's satellite view, laid over the OpenStreetMap outline.
import json,math,cv2,numpy as np
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union,linemerge
F='/home/claude/game/city.json';C=json.load(open(F));N=C['nodes'];E=C['edges'];dist=math.dist;R=lambda p:[round(float(p[0]),2),round(float(p[1]),2)]
W=lambda c:(c[0]/10-496.2,c[1]/10+4286);L0,L1=352.2,356.2
nd=lambda p:min(range(len(N)),key=lambda k:dist(N[k],p))
def node(p):N.append(R(p));return len(N)-1
Lg=lambda p:sum(dist(a,b) for a,b in zip(p,p[1:]))
# road numbers printed over a main road bend the traced line: straighten it there
m=cv2.imread('mos.png');c=[]
for nm,(x0,z0,x1,z1) in {'DR':(-519,4354,-480,4376)}.items():
    t=m[z0-3085:z1-3085,x0+1960:x1+1960];r=cv2.matchTemplate(m,t,cv2.TM_CCOEFF_NORMED)
    while r.max()>.62:
        y,x=np.unravel_index(r.argmax(),r.shape);c.append((x+t.shape[1]/2-1960,y+t.shape[0]/2+3085));r[max(0,y-20):y+20,max(0,x-30):x+30]=0
print('labels',[tuple(map(round,q)) for q in c]);k=0
for e in E:
    if e[2]!=2 or max(q[1] for q in e[3])<3140:continue
    p=e[3]
    for s in c:
        if min(dist(q,s) for q in p)>24:continue
        q=[a for i,a in enumerate(p) if i in(0,len(p)-1) or dist(a,s)>25]
        if len(q)>=2 and len(q)<len(p):
            i=next((i for i in range(1,len(q)) if LineString(q[i-1:i+1]).distance(Point(s))<16),None)
            if i and i>1 and i<len(q)-1:   # a soft curve through the gap
                a,b,c2,d=q[i-2],q[i-1],q[i],q[i+1];g=[]
                for t in(.2,.4,.6,.8):g.append(R([.5*(2*b[j]+(c2[j]-a[j])*t+(2*a[j]-5*b[j]+4*c2[j]-d[j])*t*t+(3*b[j]-a[j]-3*c2[j]+d[j])*t**3) for j in(0,1)]))
                q=q[:i]+g+q[i:]
            p=q;k+=1
    e[3]=p
print('straightened',k)
# the plot
SITE=[(60,665),(735,66),(775,50),(870,215),(1180,700),(1425,1070),(1112,1398),(1090,1440),(1040,1455),(930,1475),(800,1392),(400,1025),(230,872)]
ps=Polygon([W(q) for q in SITE]);old=len(C['b']);keep=lambda b:ps.buffer(3).distance(Point(b[:2]))>max(b[2],b[3])*.5
r0=C['real'];C['b'][:]=[b for b in C['b'][:r0] if keep(b)]+[b for b in C['b'][r0:] if keep(b)];C['real']=r0-(old-len(C['b']));C['walls']=[w for w in C['walls'] if keep(w)];print('houses off the plot',old-len(C['b']))
staff=[Polygon([W(q) for q in p]) for p in([(1100,1490),(1345,1300),(1385,1345),(1150,1540)],[(945,1492),(1020,1462),(1062,1475),(1102,1530),(1045,1588)])]
C['b']=[b for b in C['b'] if all(s.buffer(2).distance(Point(b[:2]))>max(b[2],b[3])*.5 for s in staff)] if 0 else C['b']
n0=sum(1 for b in C['b'][:C['real']] if any(s.buffer(1).distance(Point(b[:2]))<min(b[2],b[3])*.5 for s in staff));C['b']=[b for i,b in enumerate(C['b']) if not(i<C['real'] and any(s.buffer(1).distance(Point(b[:2]))<min(b[2],b[3])*.5 for s in staff))];C['real']-=n0
# driveway: off KK 30 Avenue, through the gate, past the fountain, along the car park
a=W((762,1523));i=min((i for i,e in enumerate(E) if e[2]==2 and min(dist(q,a) for q in e[3])<140),key=lambda i:LineString(E[i][3]).distance(Point(a)));e=E[i];l=LineString(e[3]);t=l.project(Point(a));q=l.interpolate(t);A=node((q.x,q.y));pr=[l.project(Point(p)) for p in e[3]]
p1=[p for p,d in zip(e[3],pr) if d<t-1]+[N[A]];p2=[N[A]]+[p for p,d in zip(e[3],pr) if d>t+1];b0=e[1];E[i]=[e[0],A,e[2],p1]+e[4:];E.append([A,b0,e[2],p2]+e[4:])
def smooth(p,n=3):
    for _ in range(n):p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in((.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]))][1:-1]+[p[-1]]
    return p
P=[N[A]]+[W(q) for q in[(862,1412),(905,1350),(850,1278),(740,1190),(640,1078),(540,985),(462,908)]];B=node(P[-1]);E.append([A,B,1,[N[A]]+[R(q) for q in smooth(P)[1:-1]]+[N[B]],-1,0,5,7]);d=E[-1][3];print('drive from',N[A],'length',round(Lg(d)))
ld=LineString(d);s=ld.project(Point(W((862,1412))));u,v=ld.interpolate(s-1.5),ld.interpolate(s+1.5);g=W((862,1412));C['gate'].append([7,2,*R(g),round(math.atan2(u.x-v.x,u.y-v.y),4)])
r=ps.exterior.difference(unary_union([Point(g).buffer(7.6),LineString([W((930,1478)),W((1112,1400))]).buffer(1.2)]));r=linemerge(r) if hasattr(r,'geoms') else r
C['fen']+=[[7,[R(q) for q in l.segmentize(9).coords]] for l in(r.geoms if hasattr(r,'geoms') else [r]) if l.length>4]
# level ground
P1=[(60,665),(735,66),(712,115),(722,560),(728,790),(755,850),(905,850),(905,960),(1015,940),(1165,775),(1185,712),(1425,1070),(1112,1398),(1090,1440),(1040,1455),(930,1475),(800,1392),(400,1025),(230,872)]
P0=[(712,115),(735,66),(775,50),(870,215),(1180,700),(1165,775),(1015,940),(905,960),(905,850),(755,850),(728,790),(722,560)]
C['lev']=[[L1,[R(W(q)) for q in P1],5],[L0-1.35,[R(q) for q in Polygon([W(q) for q in P0]).buffer(4.5,join_style='mitre').exterior.coords][:-1],7]]
nx,nz=C['nx'],C['nz'];h=np.array(C['h'],float).reshape(nz,nx);h[:,0]=np.cumsum(h[:,0]);h=np.cumsum(h,1)
g1,g0=Polygon([W(q) for q in P1]),Polygon([W(q) for q in P0])
for j in range(nz):
    z=j*20-C['H']-160
    if not 4270<z<4450:continue
    for i in range(nx):
        x=i*20-C['W']-160
        if -510<x<-340:
            q=Point(x,z)
            if g1.buffer(6).contains(q):h[j,i]=L1*10
            elif g0.contains(q):h[j,i]=(L0-.4)*10
h=h.round().astype(int);q=np.diff(h,axis=1,prepend=0);q[1:,0]=np.diff(h[:,0]);C['h']=q.ravel().tolist()
# the roundabout where KK 31, KK 35 and KN 2 Avenue meet
cx,cz=-1562.5,3677;rr=17;near=[i for i in range(len(N)) if dist(N[i],(cx,cz))<rr+13];ins=set(near);hit=[]
for i,e in enumerate(E):
    a,b=e[0] in ins,e[1] in ins
    if a and b:hit.append(i)
for i in sorted(hit,reverse=True):E.pop(i)
arms=[]
for e in E:
    for k_ in(0,1):
        if e[k_] in ins:
            q=e[3] if k_==0 else e[3][::-1];o=[p for p in q if dist(p,(cx,cz))>rr+6];t=math.atan2(o[0][1]-cz,o[0][0]-cx);p=R((cx+math.cos(t)*rr,cz+math.sin(t)*rr));n=node(p);o=[N[n]]+o;e[3]=o if k_==0 else o[::-1];e[k_]=n;arms.append((t%(2*math.pi),n,e[2]))
arms.sort(reverse=True);print('roundabout arms',[(round(math.degrees(a[0])),a[2]) for a in arms])
for i,(t,n,_) in enumerate(arms):
    t2,n2,_=arms[(i+1)%len(arms)];dt=(t-t2)%(2*math.pi) or 2*math.pi;s=max(3,int(dt*rr/3));E.append([n,n2,2,[N[n]]+[R((cx+math.cos(t-dt*j/s)*rr,cz+math.sin(t-dt*j/s)*rr)) for j in range(1,s)]+[N[n2]],-1,0,1,0])
C['rings'].append([cx,cz,rr,len(arms)]);cc=Point(cx,cz);n0=len(C['b']);C['b']=[b for i,b in enumerate(C['b'])]
# unused nodes stay harmless; every road end must sit on its node
for e in E:assert dist(e[3][0],N[e[0]])<.1 and dist(e[3][-1],N[e[1]])<.1,e[:3]
json.dump(C,open(F,'w'),separators=(',',':'));print('streets',len(E))
