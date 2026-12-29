import json,math,collections
from shapely.geometry import LineString,Point
F='/home/claude/game/city.json';C=json.load(open(F));N,E=C['nodes'],C['edges'];dist=math.dist
def comp():
    ad=collections.defaultdict(list)
    for a,b,*_ in E:ad[a].append(b);ad[b].append(a)
    s=[E[0][0]];se=set(s)
    while s:
        for k in ad[s.pop()]:
            if k not in se:se.add(k);s.append(k)
    return ad,se
j=0
while 1:
    ad,se=comp();o=[k for k in ad if k not in se and N[k][1]>3140];b=None
    for k in o:
        if len(ad[k])>2:continue
        for i,e in enumerate(E):
            if e[0] not in se or e[7] or e[6]==1:continue
            if min(abs(e[3][0][0]-N[k][0]),abs(e[3][-1][0]-N[k][0]))>400:continue
            l=LineString(e[3]);d=l.distance(Point(N[k]))
            if d<34 and (b is None or d<b[0]):b=(d,k,i,l)
    if not b:break
    d,k,i,l=b;e=E[i];t=l.project(Point(N[k]));end=e[0] if t<9 else e[1] if t>l.length-9 else None
    if end is None:
        q=l.interpolate(t);N.append([round(q.x,2),round(q.y,2)]);end=len(N)-1;pr=[l.project(Point(p)) for p in e[3]];a=[p for p,s in zip(e[3],pr) if s<t-1]+[N[end]];c=[N[end]]+[p for p,s in zip(e[3],pr) if s>t+1];E[i]=[e[0],end,e[2],a]+e[4:];E.append([end,e[1],e[2],c]+e[4:])
    E.append([k,end,1,[N[k],N[end]],-1,0,3,0]);j+=1
ad,se=comp();n=len(E);E[:]=[e for e in E if e[0] in se or max(q[1] for q in e[3])<3140];print('joined',j,'removed',n-len(E))
json.dump(C,open(F,'w'),separators=(',',':'))
