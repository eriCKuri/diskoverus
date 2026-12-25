# roads as smooth curves: chains of streets that run straight on are smoothed together, roundabouts become true circles
import json,math,numpy as np
from shapely.geometry import LineString
F='/home/claude/game/city.json';C=json.load(open('/home/claude/city_v17.json'));N=C['nodes'];E=C['edges']
# --- missing stretches seen on the satellite picture
def split(i,pt):
    e=E[i];p=e[3];k=min(range(len(p)),key=lambda j:math.dist(p[j],pt));assert 0<k<len(p)-1,(i,k);N.append(list(p[k]));n=len(N)-1;E.append([n,e[1],e[2],p[k:],*e[4:]]);E[i]=[e[0],n,e[2],p[:k+1],*e[4:]];return n
near=lambda q:min(range(len(N)),key=lambda i:math.dist(N[i],q))
kg=C['names'].index('KG 541 St')
i=next(i for i,e in enumerate(E) if e[:2] in([2026,5213],[5213,2026]))
n=split(i,(1237,-278));a=near((1108.8,-347.6));E.append([a,n,1,[N[a],[1122,-331],[1137,-318],[1157,-305],[1180,-294],[1203,-284],[1221,-279],N[n]],kg,0,7])
i=next(i for i,e in enumerate(E) if e[:2]==[1838,1950]);n=split(i,(821,-413));b=near((989,-406));E.append([n,b,1,[N[n],[850,-405],[900,-403],[950,-404],N[b]],-1,0,3])
seen=set();rm=[]
for i,e in enumerate(E):
    k=(min(e[:2]),max(e[:2]),round(LineString(e[3]).length))
    if k in seen:rm.append(i)
    seen.add(k)
E=[e for i,e in enumerate(E) if i not in rm];C['edges']=E;print('doubles removed',len(rm))
adj={}
for i,e in enumerate(E):adj.setdefault(e[0],[]).append((i,0));adj.setdefault(e[1],[]).append((i,1))
def out(i,end):
    p=E[i][3] if not end else E[i][3][::-1];L=0;q=p[-1]
    for u,v in zip(p,p[1:]):
        L+=math.dist(u,v)
        if L>9:q=v;break
    d=math.dist(p[0],q) or 1;return((q[0]-p[0][0])/d,(q[1]-p[0][1])/d)
link={}
for nd,a in adj.items():
    if E[a[0][0]][6]==1:pass
    c=[]
    for x in range(len(a)):
        for y in range(x):
            A,B=a[x],a[y];ea,eb=E[A[0]],E[B[0]]
            if A[0]==B[0] or ea[2]!=eb[2] or (ea[6]==1)!=(eb[6]==1) or ea[6]==1:continue
            u,v=out(*A),out(*B);dt=-(u[0]*v[0]+u[1]*v[1])
            if dt>(.35 if len(a)==2 else .72):c.append((dt,A,B))
    used=set()
    for dt,A,B in sorted(c,reverse=True,key=lambda t:t[0]):
        if A in used or B in used:continue
        used|={A,B};link[A]=B;link[B]=A
done=set();chains=[]
for i0 in range(len(E)):
    if i0 in done or E[i0][6]==1:continue
    ch=[(i0,0)];done.add(i0);loop=False
    for side in(1,0):
        cur=ch[-1] if side else ch[0]
        while 1:
            i,rev=cur;end=(1-rev) if side else rev
            nx=link.get((i,end))
            if not nx:break
            j,je=nx
            if j in done:break
            done.add(j);cur=(j,je if side else 1-je)
            ch.append(cur) if side else ch.insert(0,cur)
    chains.append(ch)
pos={};pri={};curve={};mv=[]
def gs(v,s):
    r=int(3*s)+1;k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();r2=min(r,len(v)-1);head=2*v[0]-v[1:r2+1][::-1];tail=2*v[-1]-v[-r2-1:-1][::-1];w=np.concatenate([head,v,tail])
    if r2<r:w=np.concatenate([np.repeat(w[:1],r-r2,0),w,np.repeat(w[-1:],r-r2,0)])
    return np.stack([np.convolve(w[:,c],k,'valid') for c in(0,1)],1)
for ch in chains:
    P=[];cut=[]
    for i,rev in ch:
        p=E[i][3][::-1] if rev else E[i][3];cut.append(len(P) and len(P)-1);P+=p if not P else p[1:]
    # arc length of each street start in the chain
    q=np.array(P,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];keep=np.r_[True,np.diff(L)>1e-6];cs=[L[c] for c in cut]+[L[-1]];T=L[-1]
    if T<3:
        for (i,rev),a,b in zip(ch,cs,cs[1:]):curve[i]=np.array(E[i][3],float)
        for (i,rev) in ch:
            for e in(0,1):
                n=E[i][e]
                if n not in pos:pos[n]=np.array(N[n],float);pri[n]=0
        continue
    m=max(3,int(T/1.0)+1);s=np.linspace(0,T,m);h=s[1];w=np.stack([np.interp(s,L[keep],q[keep,c]) for c in(0,1)],1);k2=E[ch[0][0]][2]==2;sg=(11 if k2 else 5.5)/h;lim=2.8 if k2 else 2.4
    r=gs(w,sg);r=gs(r,sg*.6);d=r-w;l=np.hypot(*d.T);d*=(np.minimum(l,lim)/np.maximum(l,1e-9))[:,None];d=gs(d,2.5/h);d*=np.clip(np.minimum(s,T-s)/6,0,1)[:,None];r=w+d;mv.append(np.hypot(*d.T))
    at=lambda t:np.array([np.interp(t,s,r[:,c]) for c in(0,1)])
    pr=(2 if k2 else 1)*1e6+T
    for (i,rev),a,b in zip(ch,cs,cs[1:]):
        g=np.unique(np.r_[a,s[(s>a+.3)&(s<b-.3)],b]);c=np.stack([np.interp(g,s,r[:,k]) for k in(0,1)],1);curve[i]=c[::-1] if rev else c
    for idx,(i,rev) in enumerate(ch):
        for e,t in((0,cs[idx+1] if rev else cs[idx]),(1,cs[idx] if rev else cs[idx+1])):
            n=E[i][e];ins=.5<t<T-.5;v=pr+(1e7 if ins else 0)
            if v>pri.get(n,-1):pri[n]=v;pos[n]=at(t)
# roundabouts
ring={}
rg=[i for i,e in enumerate(E) if e[6]==1];g={}
par={}
def f(x):
    while par.setdefault(x,x)!=x:x=par[x]
    return x
for i in rg:par[f(E[i][0])]=f(E[i][1])
for i in rg:g.setdefault(f(E[i][0]),[]).append(i)
ok=0
for ids in g.values():
    P=np.array([q for i in ids for q in E[i][3]],float);A=np.c_[2*P,np.ones(len(P))];x=np.linalg.lstsq(A,(P**2).sum(1),rcond=None)[0];c=x[:2];R=math.sqrt(max(1,x[2]+c@c));res=np.abs(np.hypot(*(P-c).T)-R).max()
    if res<max(2.2,R*.09) and len(P)>5:
        ok+=1
        for i in ids:
            p=np.array(E[i][3],float)-c;th=np.unwrap(np.arctan2(p[:,1],p[:,0]));n=max(3,int(abs(th[-1]-th[0])*R/2.2)+1);t=np.linspace(th[0],th[-1],n);curve[i]=c+R*np.c_[np.cos(t),np.sin(t)]
            pos[E[i][0]]=curve[i][0];pos[E[i][1]]=curve[i][-1]
    else:
        for i in ids:
            curve[i]=np.array(E[i][3],float)
            for e in(0,1):pos[E[i][e]]=np.array(N[E[i][e]],float)
print('chains',len(chains),'roundabouts',ok,'of',len(g))
tot=0
for i,e in enumerate(E):
    c=curve[i].copy();a,b=pos[e[0]],pos[e[1]];L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];t=L/(L[-1] or 1);D=min(L[-1]/2,14) or 1
    wa=np.clip(1-L/D,0,1);wb=np.clip(1-(L[-1]-L)/D,0,1);wa=wa*wa*(3-2*wa);wb=wb*wb*(3-2*wb);c+=wa[:,None]*(a-c[0])+wb[:,None]*(b-c[-1])
    q=list(LineString(c).simplify(.07 if e[2]==2 else .09).coords);q[0]=tuple(a);q[-1]=tuple(b);e[3]=[[round(x,1),round(y,1)] if 0 else [round(float(x),2),round(float(y),2)] for x,y in q];tot+=len(q)
for n,p in pos.items():N[n]=[round(float(p[0]),2),round(float(p[1]),2)]
for e in E:e[3][0]=list(N[e[0]]);e[3][-1]=list(N[e[1]])
m=np.concatenate(mv);print('points',tot,'moved: mean %.2f 95%% %.2f max %.2f m'%(m.mean(),np.percentile(m,95),m.max()))
k=0
for e in E:
    p=e[3]
    for a,b,d in zip(p,p[1:],p[2:]):
        t=abs((math.atan2(d[1]-b[1],d[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0])+math.pi)%(2*math.pi)-math.pi)
        if t>.3:k+=1
print('sharp bends left',k)
C['park'].append([[round(1089+(x-684)*.61),round(-447+(y-440)*.61)] for x,y in[(612,582),(640,566),(690,618),(738,660),(690,712),(650,668)]])
json.dump(C,open(F,'w'),separators=(',',':'))
