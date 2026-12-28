from lib import *
import sys
from collections import defaultdict
def islands(r):
    p=list(range(len(r['p'])))
    def f(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for a,b,c in r['i']:p[f(a)]=f(b);p[f(b)]=f(c)
    # vertices sharing the same uv too
    s={}
    for i,u in enumerate(np.round(r['u'],4)):
        k=tuple(u)
        if k in s:p[f(i)]=f(s[k])
        else:s[k]=i
    ro=np.array([f(i) for i in range(len(p))]);u,inv=np.unique(ro,return_inverse=True);return inv
if __name__=='__main__':
    for k in('mCasual','mSuit','mShirt','mHood','wSuit','wCasual'):
        r=load(k);I=islands(r);H,W=r['tex'].shape[:2];print('==',k)
        for g in range(I.max()+1):
            m=I==g;a=r['p'][m];uv=r['u'][m];q=(uv*[W-1,H-1]).astype(int);c=r['tex'][q[:,1],q[:,0]].mean(0)[::-1].astype(int)
            if m.sum()<4:continue
            print(g,m.sum(),'pos',a.min(0).round(2),a.max(0).round(2),'uv',uv.min(0).round(2),uv.max(0).round(2),'rgb',c,'bones',np.unique(r['j'][m][np.arange(m.sum()),r['w'][m].argmax(1)])[:12])
