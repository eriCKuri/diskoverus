# Fence round the garden of Hôtel des Mille Collines: follows the streets at the back of the pavement, open at the car park. The line is an estimate.
import json,sys
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
F=sys.argv[1];C=json.load(open(F));C['fen']=[f for f in C['fen'] if f[0]!=7]
G=Polygon([(-2444,-925),(-2407,-898),(-2310,-904),(-2300,-945),(-2330,-1005),(-2372,-1052),(-2405,-1040),(-2443,-1031)])
R=unary_union([LineString(e[3]).buffer((9.3+(e[5] or 0)) if e[2]==2 else 6.6) for e in C['edges'] if LineString(e[3]).distance(G)<20])
import math
def rect(b):c,s=math.cos(b[4]),math.sin(b[4]);return Polygon([(b[0]+u*b[2]/2*c-v*b[3]/2*s,b[1]+u*b[2]/2*s+v*b[3]/2*c) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]).buffer(1.5)
P=G.difference(R);keep=Point(-2398,-971)
for b in C['b']:
    r=rect(b)
    if r.intersects(P) and not r.contains(keep) and b[2]*b[3]<900 and r.difference(P).area>r.area*.25:P=P.difference(r)
P=max(getattr(P,'geoms',[P]),key=lambda g:g.area).buffer(-1.2).buffer(1.2).simplify(.5);print('grounds',round(P.area),'m2')
L=LineString(P.exterior.coords);gap=L.project(Point(-2356,-913));n=L.length;line=lambda s:L.interpolate(s%n);m=int((n-10)/5);p=[line(gap+5+(n-10)*i/m) for i in range(m+1)]
C['fen'].append([7,[[round(q.x,2),round(q.y,2)] for q in p]]);print(len(p),p[0],p[-1]);json.dump(C,open(F,'w'),separators=(',',':'))
