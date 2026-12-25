# A smooth, level road profile for every street: heights every ~8 m along the centre line, joined at the junctions.
import json,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.linalg import solveh_banded
F='/home/claude/game/city.json';C=json.load(open(F));D=C['D'];nx,nz,W,H=C['nx'],C['nz'],C['W'],C['H'];h=np.array(C['h'],float).reshape(nz,nx)
if C['hd']:h[:,0]=np.cumsum(h[:,0]);h=np.cumsum(h,1)
h/=10;Hs=gaussian_filter(h,.7);at=lambda M,x,z:map_coordinates(M,[(np.asarray(z)+H+160)/D,(np.asarray(x)+W+160)/D],order=1,mode='nearest')
N=np.array(C['nodes'],float);nh=at(Hs,N[:,0],N[:,1]);E=C['edges'];S=[]
for e in E:
    p=np.array(e[3],float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(3,int(round(L[-1]/8))+1);s=np.linspace(0,L[-1],n);S.append((np.interp(s,L,p[:,0]),np.interp(s,L,p[:,1]),L[-1]/(n-1)))
R=[at(Hs,x,z) for x,z,_ in S]
IT=14
for it in range(IT):
    acc=np.zeros(len(N));ct=np.zeros(len(N));Y=[]
    for i,e in enumerate(E):
        x,z,ds=S[i];n=len(x);main=e[2]==2;lam=(4000. if main else 500.)*(8/max(ds,2))**4*.4;r=R[i]
        A=np.zeros((3,n));w=np.ones(n);w[0]=w[-1]=1e7;b=r*w;b[0]=nh[e[0]]*1e7;b[-1]=nh[e[1]]*1e7;A[2]=w
        for j in range(1,n-1):A[2,j-1]+=lam;A[2,j]+=4*lam;A[2,j+1]+=lam;A[1,j]-=2*lam;A[1,j+1]-=2*lam;A[0,j+1]+=lam
        y=solveh_banded(A,b);Y.append(y);k=3 if main else 1
        for q,a,c in((e[0],y[1],y[2]),(e[1],y[-2],y[-3])):acc[q]+=(2*a-c)*k;ct[q]+=k
    if it<IT-1:nh=np.where(ct>0,.5*nh+.4*acc/np.maximum(ct,1)+.1*at(Hs,N[:,0],N[:,1]),nh)
g=[np.abs(np.diff(y)).max()/S[i][2] for i,y in enumerate(Y)];d=np.concatenate([y-r for y,r in zip(Y,R)]);print('grade 50/95/max %.1f %.1f %.1f %%'%(np.percentile(g,50)*100,np.percentile(g,95)*100,max(g)*100),'change 95%% %.2f max %.2f'%(np.percentile(np.abs(d),95),np.abs(d).max()))
C['pr']=[]
for y in Y:q=np.round(y*20).astype(int);C['pr'].append([int(q[0]),*np.diff(q).tolist()])
json.dump(C,open(F,'w'),separators=(',',':'))
