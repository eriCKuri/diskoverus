import json,math,numpy as np
from shapely.geometry import LineString,Polygon,Point
from scipy.interpolate import splprep,splev
K=lambda u,v:(1055.7+(u-559)*.6404,11.06+(v-431.5)*.6404)
o=[K(*q) for q in[(587,210),(590,236),(573,263),(552,318),(528,350),(499,364),(474,342),(454,286),(446,228),(462,214),(490,197),(520,184)]]
# corner at the north-west is a real corner on the sheets: two runs, smoothed on their own, joined with a short radius
def run(p,n=160):
    t,_=splprep(np.array(p).T,s=6,k=3);u=splev(np.linspace(0,1,n),t);return list(zip(*u))
a=run(o[:9]);b=run([o[8],o[9],o[10],o[11]],60);L=LineString(a+b[1:]).simplify(.02)
L=LineString([L.interpolate(s) for s in np.arange(0,L.length,1.0)]+[L.coords[-1]])
c=Polygon(L.coords).representative_point()
for side in('left','right'):
    I=L.parallel_offset(15,side,join_style=1);I=max(I.geoms,key=lambda g:g.length) if hasattr(I,'geoms') else I
    print(side,L.length,I.length,Polygon(L.coords).buffer(0).contains(I.interpolate(.5,normalized=True)))
    if Polygon(L.coords).buffer(0).contains(I.interpolate(.5,normalized=True)):break
I=I.simplify(.05);I=LineString([I.interpolate(s) for s in np.arange(0,I.length,1.0)]+[I.coords[-1]])
if math.dist(I.coords[0],L.coords[0])>math.dist(I.coords[-1],L.coords[0]):I=LineString(I.coords[::-1])
# rounded inner corners
bar=Polygon(list(L.coords)+list(I.coords)[::-1]);print('valid',bar.is_valid,round(bar.area),'court',round(Polygon(I.coords).area))
R=lambda l:[[round(x,2),round(z,2)] for x,z in l]
json.dump({'o':R(L.coords),'i':R(I.coords)},open('rad.json','w'),separators=(',',':'))
from PIL import Image,ImageDraw
im=Image.new('RGB',(700,900),'white');d=ImageDraw.Draw(im);f=lambda q:((q[0]-970)*6,(q[1]+150)*6)
d.line([f(q) for q in L.coords],fill='red',width=3);d.line([f(q) for q in I.coords],fill='blue',width=3)
im.save('plan.png')
S=lambda l,st=2.0:[l.interpolate(s) for s in np.linspace(0,l.length,max(2,round(l.length/st)+1))]
ring=lambda g:[[round(q.x,2),round(q.y,2)] for q in S(LineString(g.exterior.coords))][:-1]
big=lambda g:max(g.geoms,key=lambda k:k.area) if hasattr(g,'geoms') else g
F='/home/claude/diskoverus/explore/kigali/city.json';C=json.load(open(F))
C['rad']={'bar':ring(bar),'g':ring(big(bar.buffer(-1.25,join_style=2))),'b':ring(big(bar.buffer(-.7,join_style=2))),'s':ring(big(bar.buffer(-4.0,join_style=2))),'r':ring(big(bar.buffer(-3.0,join_style=2))),'court':ring(big(Polygon(I.coords).buffer(-.9))),'o':[[round(q.x,2),round(q.y,2)] for q in S(L,1)],'n':[len(S(L)),len(S(I))]}
co=[[round(q.x,2),round(q.y,2)] for q in S(LineString(Polygon(I.coords).simplify(.8).exterior.coords),9)][:-1]
C['flat']=[f for f in C['flat'] if not f[0]=='x'][:8]+[co];json.dump(C,open(F,'w'),separators=(',',':'))
import shutil;shutil.copy(F,'/home/claude/game/city.json');print({k:len(v) for k,v in C['rad'].items()})
