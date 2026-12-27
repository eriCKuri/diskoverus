# Kuri's fourth set of generated pictures (27 Dec 2026): white hotel front, dry grass on red soil, concrete roof
import cv2,numpy as np,sys
U=sys.argv[1]+'/%s-image.jpg';O=sys.argv[2]+'/';R=lambda k:cv2.imread(U%k);A=cv2.INTER_AREA
h=R('e47147bf')[49:756,354:992]                      # four rooms wide, five floors high
cv2.imwrite(O+'hotel.jpg',cv2.resize(h,(1024,1024),interpolation=cv2.INTER_CUBIC),[1,84])
def flat(a,k):                                        # even out light and dark areas so repeats don't show
    f=a.astype(np.float32);H,W=f.shape[:2];n=cv2.GaussianBlur(np.tile(f,(3,3,1)),(0,0),k)[H:2*H,W:2*W];return np.clip(f/n*f.mean((0,1)),0,255)
def wrap(a,m=40):                                     # hide the seam: blend a strip of the far side in
    k=np.linspace(0,1,m)
    for ax in(0,1):
        a=np.moveaxis(a,ax,0);n=len(a)-m;o=a[:n].copy();o[:m]=a[:m]*k[:,None,None]+a[n:n+m]*(1-k[:,None,None]);a=np.moveaxis(o,0,ax)
    return a
d=cv2.resize(wrap(flat(R('4a6eb421'),150)).astype(np.uint8),(768,768),interpolation=A);cv2.imwrite(O+'dry.jpg',d,[1,82]);print('dry mean rgb',d.mean((0,1))[::-1].round())
r=R('b89802e0');P=[(70,60,275,265),(286,55,476,245),(518,52,742,262),(286,775,476,965)]  # four clean slabs, no tanks or pipes
T=[cv2.resize(flat(r[y0:y1,x0:x1],90).astype(np.uint8),(250,250)) for x0,y0,x1,y1 in P];m=np.mean([t.mean((0,1)) for t in T],0)
o=np.full((512,512,3),(100,108,114),np.uint8)
for i,t in enumerate(T):y,x=(i//2)*256+3,(i%2)*256+3;o[y:y+250,x:x+250]=np.clip(t*(m/t.mean((0,1))),0,255)
cv2.imwrite(O+'conc.jpg',o,[1,84]);print('conc mean rgb',o.mean((0,1))[::-1].round())
