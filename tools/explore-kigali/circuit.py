import numpy as np
from scipy.interpolate import CubicSpline
P=np.array([(893,596),(870,560),(850,528),(820,480),(790,432),(768,398),(755,383),(740,375),(715,372),(690,371),(655,371),(635,368),(620,358),(611,345),(610,330),(615,315),(626,301),(645,288),(670,274),(700,258),(725,244),(748,231),(762,221),(775,216),(785,223),(788,238),(785,256),(782,273),(785,287),(796,294),(808,287),(818,273),(825,255),(832,235),(834,220),(838,204),(848,188),(862,170),(880,148),(892,132),(894,120),(888,111),(878,109),(862,112),(843,115),(828,121),(818,133),(813,147),(807,158),(799,171),(785,185),(766,198),(745,210),(720,222),(690,235),(650,251),(610,267),(570,279),(540,285),(510,286),(480,282),(450,273),(420,263),(390,253),(362,241),(345,234),(331,235),(324,246),(331,258),(352,265),(385,275),(415,290),(440,305),(460,319),(473,331),(477,345),(474,358),(463,373),(448,390),(433,412),(422,435),(417,460),(415,485),(418,510),(427,533),(443,545),(460,544),(477,530),(490,508),(498,485),(503,462),(512,443),(526,432),(545,428),(570,430),(595,438),(617,448),(631,461),(636,476),(629,491),(628,505),(636,516),(650,521),(662,527),(667,538),(664,552),(662,566),(665,580),(673,592),(685,600),(700,601),(718,596),(736,592),(750,594),(762,603),(775,614),(792,628),(812,638),(835,643),(860,643),(885,641),(900,636),(907,624),(904,612)],float)
def cr(P,n=40):       # centripetal catmull-rom like three.js
    o=[];N=len(P)
    for i in range(N):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N];d=lambda a,b:max(np.linalg.norm(a-b)**.5,1e-4);a,b,c=d(p0,p1),d(p1,p2),d(p2,p3);t1=((p1-p0)/a-(p2-p0)/(a+b)+(p2-p1)/b)*b;t2=((p2-p1)/b-(p3-p1)/(b+c)+(p3-p2)/c)*b
        for k in range(n):t=k/n;o.append((2*p1-2*p2+t1+t2)*t**3+(-3*p1+3*p2-2*t1-t2)*t*t+t1*t+p1)
    return np.array(o)
def even(Q,n):
    Q=np.vstack([Q,Q[:1]]);L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];s=np.linspace(0,L[-1],n,endpoint=False);return np.stack([np.interp(s,L,Q[:,i]) for i in(0,1)],1),L[-1]
Q,L=even(cr(P),1200)
from scipy.ndimage import gaussian_filter1d as gf
Q=np.stack([gf(Q[:,i],5.5,mode='wrap') for i in(0,1)],1);Q,L=even(Q,1200)
k=5980/L;print('metres per pixel',k,'bar',1000/344)
M=Q*k;t=np.roll(M,-4,0)-np.roll(M,4,0);a=np.unwrap(np.arctan2(t[:,1],t[:,0]));c=np.gradient(a)/(5980/1200);R=1/np.maximum(abs(c),1e-5);print('tightest radius',np.sort(R)[:3].round(1),'turn total',np.degrees(a[-1]-a[0]).round())
# closest approach between different parts of the lap
D=np.hypot(M[:,None,0]-M[None,:,0],M[:,None,1]-M[None,:,1]);I=np.arange(1200);dd=np.abs(I[:,None]-I[None]);dd=np.minimum(dd,1200-dd);D[dd<34]=1e9;i=np.unravel_index(D.argmin(),D.shape);print('closest parts',D.min().round(1),'m at',Q[i[0]].round(),Q[i[1]].round())
f=k/1.482;W,_=even(Q,170);W=np.round((W-[619,376])*f).astype(int);print(f);open('/home/claude/tplan.txt','w').write('['+','.join(f'[{x},{y}]' for x,y in W)+']')

import re
ls=lambda *a:[(round((x-619)*f),round((y-376)*f),round(q*f)) for x,y,q in a]
LK=ls((565,498,27),(560,560,34),(520,655,72),(640,745,112),(400,705,88),(255,620,95),(315,565,42),(760,800,90));print(LK)
import numpy as np
def H(u,v):
    g=lambda a,b,s,h:h*np.exp(-((u-a)**2+(v-b)**2)/(2*s*s));y=24+g(330,-290,185,64)+g(-370,-190,200,44)+g(30,-125,150,16)+g(900,-500,400,60)+g(-900,-600,420,70)+g(620,120,220,26)
    d=np.min([np.hypot(u-a,v-b)-r for a,b,r in LK],0);t=np.clip((d+20)/170,0,1);t=t*t*(3-2*t);return 5+(y-5)*t
U=(Q-[619,376])*f;h=H(U[:,0],U[:,1]);sl=np.gradient(np.r_[h,h[:1]])[:-1]/(5980/1200);print('heights',h.min().round(1),h.max().round(1),'steepest',(abs(sl).max()*100).round(1),'%')
open('/home/claude/lk.txt','w').write(str([list(q) for q in LK]).replace(' ',''))
