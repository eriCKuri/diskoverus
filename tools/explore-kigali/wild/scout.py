import json,numpy as np,cv2,math,networkx as nx
from scipy.ndimage import map_coordinates
def load(k):
    J=json.load(open(f'/home/claude/game/a_{k}.json'));h=np.load(f'{k}_h.npy');S=J['s'];c=S/(J['n']-1);C=cv2.imread(f'/home/claude/game/a_{k}_c.jpg')
    def H(P):P=np.atleast_2d(np.asarray(P,float));r=map_coordinates(h,[(P[:,1]+S/2)/c,(P[:,0]+S/2)/c],order=1);return r if len(r)>1 else float(r[0])
    F=lambda x,z,i:C[int((z+S/2)/S*2048),int((x+S/2)/S*2048),2-i]/255
    return J,h,S,c,H,F
J,h,S,c,H,F=load('akagera')
L=1286;best=None
for a in np.linspace(0,6.283,90):
    for r in range(20,900,10):
        p=np.array([-3107+np.cos(a)*r,945+np.sin(a)*r])
        if H(p)<L-.4:
            q=p+[np.cos(a)*250,np.sin(a)*250]
            if H(q)<L-4 and (best is None or r<best[0]):best=(r,p.round().tolist(),round(a,2))
            break
print('landing',best)
G=nx.Graph()
for p in J['p']:
    q=np.array(p[1:])
    for a,b in zip(q,q[1:]):G.add_edge(tuple((a/3).round().astype(int)),tuple((b/3).round().astype(int)),weight=float(np.hypot(*(a-b))))
N=np.array(list(G.nodes));nn=lambda x,z:tuple(N[np.hypot(N[:,0]*3-x,N[:,1]*3-z).argmin()])
g=nn(-4623,-2122);comp=nx.node_connected_component(G,g);C2=np.array(list(comp))*3;print('nodes',len(N),'gate component',len(comp),C2.min(0),C2.max(0))
D=nx.single_source_dijkstra_path_length(G,g)
for t in[(-3107,945),(-39,-2909),(-2669,-5331),(-3364,-2637),(-1250,-700)]:
    q=nn(*t);print(t,'node',(q[0]*3,q[1]*3),'reach',D.get(q))
    if q in D:P=np.array(nx.dijkstra_path(G,g,q))*3;s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];print([(int(np.interp(v,s,P[:,0])),int(np.interp(v,s,P[:,1]))) for v in np.linspace(0,s[-1],13)])
J,h,S,c,H,F=load('volcanoes');o=[]
for x in range(1500,8200,60):
    for z in range(-9000,-3000,60):
        if F(x,z,0)>.75 and F(x,z,2)<.1 and 2560<H([x,z])<2820:o.append((round(math.hypot(x-4856,z+3670)),x,z,round(H([x,z]))))
print('golden',sorted(o)[:3]);print('crater trail end',H([-3472,-321]),[(int(-3680+np.cos(a)*r),int(-440+np.sin(a)*r),int(H([-3680+np.cos(a)*r,-440+np.sin(a)*r]))) for a,r in((0,240),(.3,240),(.6,240),(.9,240),(5.9,240))])
J,h,S,c,H,F=load('nyungwe');R=np.random.RandomState(3);best=None
for _ in range(120000):
    P0=np.array([-404,-75])+R.uniform(-170,170,2);P3=np.array([-836,-406])+R.uniform(-190,190,2);P1=P0+R.uniform(-1000,1000,2);P2=P1+R.uniform(-1000,1000,2);Q=np.array([P0,P1,P2,P3]);L=np.hypot(*np.diff(Q,axis=0).T)
    if abs(L.sum()-1935)>50 or L.min()<330 or np.abs(Q).max()>3900:continue
    y=H(Q)+18;dy=-np.diff(y)
    if (dy<L*.02).any() or (dy>L*.20).any():continue
    ok=1e9
    for i in range(3):
        t=np.linspace(.10,.90,20)[:,None];gg=H(Q[i]+(Q[i+1]-Q[i])*t);Y=y[i]+(y[i+1]-y[i])*t[:,0]-4*L[i]*.014*t[:,0]*(1-t[:,0]);ok=min(ok,(Y-gg).min())
    if best is None or ok>best[0]:best=(round(float(ok),1),Q.round().tolist(),L.round().tolist(),y.round().tolist())
print('ZIP',best)
