# corner codes: how wide the pavement is at each end of the curve
import json,numpy as np
from shapely.geometry import LineString,Point
from shapely import STRtree
from collections import Counter
F='/home/claude/game/city.json';C=json.load(open(F));E=C['edges']
W=lambda e:4.8 if e[6]==1 else 0 if e[6]==2 else 5.35+(e[5] or 0) if e[2]==2 else 3.7 if e[6] in(3,7) else 2.8
TY=lambda e:2 if e[2]==2 and e[6]!=1 else 1 if e[6]==3 else 0
L=[LineString(e[3]) for e in E];T=STRtree(L)
def ty(x,z):
    p=Point(x,z);b=(9e9,0)
    for i in T.query(p.buffer(14)):
        if W(E[i]):
            d=abs(L[i].distance(p)-W(E[i]))
            if d<b[0]-1e-3:b=(d,TY(E[i]))
    return b[1]
for c in C['cor']:
    X,Z=c[3],c[4];x,z=X+sum(c[5::2]),Z+sum(c[6::2]);c[0]=10+ty(X/10,Z/10)*3+ty(x/10,z/10)
print(len(C['cor']),Counter(c[0] for c in C['cor']));json.dump(C,open(F,'w'),separators=(',',':'))
