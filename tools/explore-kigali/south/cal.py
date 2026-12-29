import cv2,numpy as np,json
m=cv2.imread('mos.png').astype(int)[:300];B,G,R=m[...,0],m[...,1],m[...,2]
rd=((B>247)&(G>247)&(R>247))|((R>230)&(G>230)&(B<215)&(B>150))|((R>235)&(G<195)&(B<175)&(G>150))
d=cv2.distanceTransform((~rd).astype(np.uint8),cv2.DIST_L2,3);d=np.minimum(d,12)
C=json.load(open('base.json'));P=[]
for e in C['edges']:
    p=np.array(e[3],float)
    for a,b in zip(p[:-1],p[1:]):
        n=max(1,int(np.hypot(*(b-a))/4))
        for t in range(n):P.append(a+(b-a)*t/n)
P=np.array(P);P=P[(P[:,0]>-1700)&(P[:,0]<2150)&(P[:,1]>2870)&(P[:,1]<3095)]
def sc(P,dx,dz):
    i=np.clip((P[:,0]-dx+1960).round().astype(int),0,m.shape[1]-1);j=np.clip((P[:,1]-dz-2830).round().astype(int),0,299);return d[j,i].mean()
for nm,q in(('all',P),('W',P[P[:,0]<-400]),('M',P[(P[:,0]>-400)&(P[:,0]<900)]),('E',P[P[:,0]>900])):
    r=min((sc(q,x,z),x,z) for x in range(-20,21) for z in range(-20,21));print(nm,len(q),r)
    if nm=='all':json.dump(r[1:],open('shift.json','w'))
