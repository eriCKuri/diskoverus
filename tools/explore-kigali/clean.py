# Public places: near every landmark keep only buildings that stand on the real map (OpenStreetMap footprints)
import json,pickle,numpy as np,math,cv2,zipfile
d=json.load(open('city_r13.json'));B,R=pickle.load(open('osmk.pkl','rb'));lm=d['lm'];x0,z0=-d['W'],-d['H'];s=1.0
E=d.get('E',d['W']);W,H=int(E-x0)+1,int(2*d['H'])+1;P=lambda a:np.int32((np.array(a,float)-[x0,z0])*s)
foot=np.zeros((H,W),np.uint8)
for p,a in B:cv2.fillPoly(foot,[P(a)],255)
road=np.zeros_like(foot)
for p,a in R:
    if p.get('highway') not in('footway','path','steps','track'):cv2.polylines(road,[P(a)],False,255,5)
zone=np.zeros_like(foot);n=0
skip={'rafiki','gasabo2'}
for k,v in lm.items():
    if k in skip:continue
    v=np.array(v,float)
    if v.ndim!=2 or len(v)<3:continue
    m=np.zeros_like(foot);cv2.fillPoly(m,[P(v)],255);n+=1;zone|=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71)))
hull=lambda ks,g:cv2.dilate(cv2.fillConvexPoly(np.zeros_like(foot),cv2.convexHull(np.vstack([P(lm[k]) for k in ks])),255),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(g,g)))
def rect(a,b,c,e):zone[int(b-z0):int(e-z0),int(a-x0):int(c-x0)]=255
zone|=hull(['stad','arena','athl','courts','petit','petit2','zaria'],131);zone|=hull(['khN','khW','kabc'],91)
for p in d['park']:
    m=np.zeros_like(foot);cv2.fillPoly(m,[P(p)],255);zone|=cv2.dilate(m,np.ones((9,9),np.uint8))
keep=[];real=0;cut=[0,0]
for i,b in enumerate(d['b']):
    q=P(b[:2]);x,z=int(np.clip(q[0],0,W-1)),int(np.clip(q[1],0,H-1));bad=False
    box=np.int32(cv2.boxPoints(((float(x),float(z)),(b[2],b[3]),math.degrees(b[4]))));m0=box.min(0);w=box.max(0)-m0+1;t=np.zeros((w[1],w[0]),np.uint8);cv2.fillPoly(t,[box-m0],1);y1,x1=max(0,m0[1]),max(0,m0[0]);F=foot[y1:m0[1]+w[1],x1:m0[0]+w[0]];RR=road[y1:m0[1]+w[1],x1:m0[0]+w[0]];tt=t[:F.shape[0],:F.shape[1]]>0
    cov=(F[tt]>0).mean() if tt.any() else 0
    if zone[z,x] and cov<.25:bad=True
    if i>=d['real'] and tt.any() and (RR[tt]>0).mean()>.06:bad=True
    if bad:cut[i>=d['real']]+=1;continue
    keep.append(b);real+=i<d['real']
# the lane behind Kigali Heights runs on to the road that leads to the Convention Centre square
N=d['nodes'];nr=lambda q:min(range(len(N)),key=lambda i:math.dist(N[i],q));a,b=nr((1108.74,-347.55)),nr((1105.08,-184.08))
Q=[N[a],[1111,-331],[1111,-310],[1109,-285],[1106.5,-255],[1105.5,-225],N[b]];d['edges'].append([a,b,1,Q,-1,0,0])
from shapely.geometry import LineString,Point
ln=LineString(Q);k2=[b for b in keep if ln.distance(Point(b[0],b[1]))>max(b[2],b[3])*.55+7];real-=sum(1 for i,b in enumerate(keep) if i<real and b not in k2);keep=k2
z=zipfile.ZipFile('wild/osm/hotosm_rwa_points_of_interest_polygons.zip');n=[x for x in z.namelist() if x.endswith('.geojson')][0];X=lambda lo,la:[round((lo-30.0835)*111130,1),round(-(la+1.9555)*110600,1)]
from shapely.geometry import Polygon
old=[Polygon(p).buffer(0) for p in d['park']];lms=[Polygon(np.array(v,float)).buffer(1) for v in lm.values() if np.ndim(v)==2 and len(v)>2];rd=[LineString(e[3]) for e in d['edges']];add=0
for f in json.loads(z.read(n))['features']:
    if f['properties'].get('amenity')!='parking':continue
    c=f['geometry']['coordinates'];c=c[0] if f['geometry']['type']=='Polygon' else c[0][0];p=[X(*q[:2]) for q in c[:-1]]
    if not(-d['W']+20<p[0][0]<d['E']-20 and abs(p[0][1])<d['H']-20):continue
    P1=Polygon(p).buffer(0)
    if P1.area<250 or any(P1.intersection(o).area>.2*P1.area for o in old+lms) or any(P1.intersects(r) for r in rd):continue
    d['park'].append(p);old.append(P1);add+=1
kk=[];r2=0
for i,b in enumerate(keep):
    if any(o.contains(Point(b[0],b[1])) for o in old if abs(o.centroid.x-b[0])<200):continue
    kk.append(b);r2+=i<real
keep=kk;real=r2;print('car parks added',add)
d['b']=keep;d['real']=real;print('zones',n,'cut mapped,typical',cut,'left',len(keep))
json.dump(d,open('game/city.json','w'),separators=(',',':'))
