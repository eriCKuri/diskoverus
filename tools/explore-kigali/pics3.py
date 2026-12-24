# Kuri's third set of generated pictures: crowd, race asphalt, pit garage, tyre wall, apron slabs
import cv2,numpy as np
U='/mnt/user-data/uploads/%s-image.jpg';O='/home/claude/game/';R=lambda k:cv2.imread(U%k);A=cv2.INTER_AREA
# crowd: straighten the perspective so every row has the same size, 13 rows
c=R('2412fb8d');H0,W0=c.shape[:2];s=lambda y:.46+.54*(y-300)/(W0*0+832-300);b=.54/532;N=int(round(np.log(1/.46)/b));v=np.arange(N,dtype=np.float32);y=832-(1-np.exp(-b*v))/b;sc=.46+.54*(y-300)/532
W=1200;X=np.arange(W,dtype=np.float32)-W/2;mx=(W0/2+X[None,:]*sc[:,None]).astype(np.float32);my=np.repeat(y[:,None],W,1).astype(np.float32);o=cv2.remap(c,mx,my,cv2.INTER_LINEAR)[::-1];print('crowd',o.shape,y[-1])
cv2.imwrite(O+'crowd.jpg',cv2.resize(o,(1024,1024),interpolation=A),[1,84])
# race asphalt: the clean middle becomes a repeating tile, the tyre bands become a rubber mask
a=R('d7adc534').astype(np.float32);t=a[:,350:690];f=70;w=t.shape[1]-f;k=np.linspace(0,1,f)[None,:,None];q=t[:,:w].copy();q[:,:f]=t[:,:f]*k+t[:,w:w+f]*(1-k);n=cv2.blur(np.tile(q,(3,3,1)),(91,91))[1024:2048,w:2*w];q=q/n*n.mean((0,1));q=np.vstack([q[:512]]) if 0 else q
tile=cv2.resize(np.hstack([q,q[:,::-1]])[:w*2] ,(512,512),interpolation=A);g=tile.mean();cv2.imwrite(O+'raceasph.jpg',np.clip((tile/g)**.8*np.array([101,99,98.]),0,255).astype(np.uint8),[1,88])
G=cv2.GaussianBlur(cv2.cvtColor(a.astype(np.uint8),6).astype(np.float32),(5,41),0);m=G.mean(0);base=np.median(np.r_[G[:,400:640].ravel()]);al=np.clip((base-G)/base*2.1,0,1)[:,120:920];h=al.shape[1];x=np.linspace(-1,1,h);al=al*np.clip((1-np.abs(x))*5,0,1);wide=np.exp(-(x*1.25)**2*1.6)*.42;pad=np.zeros((1024,320));al=np.hstack([pad,al,pad]);X2=np.linspace(-1,1,al.shape[1]);al=np.clip(al*.85+np.exp(-(X2*1.9)**2)*.4*np.clip((1-np.abs(X2))*4,0,1),0,1);cv2.imwrite(O+'rubber.jpg',cv2.resize((al*255).astype(np.uint8),(256,512),interpolation=A),[1,88])
cv2.imwrite(O+'garage.jpg',cv2.resize(R('8a73dfe7'),(1024,683),interpolation=A),[1,85])
t=R('d2607307')[307:667,64:576];cv2.imwrite(O+'tyrewall.jpg',cv2.resize(t,(512,256),interpolation=A),[1,85])
p=R('ab5b77ed');cv2.imwrite(O+'apron.jpg',cv2.resize(p,(768,768),interpolation=A),[1,84])
gr=R('3bfd4846').astype(np.float32);n=cv2.blur(np.tile(gr,(3,3,1)),(181,181))[1024:2048,1024:2048];cv2.imwrite(O+'grass.jpg',cv2.resize(np.clip(gr/n*np.array([70,118,108.]),0,255).astype(np.uint8),(512,512),interpolation=A),[1,85])
