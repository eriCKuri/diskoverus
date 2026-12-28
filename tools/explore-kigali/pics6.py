# Kuri's third set of pictures (Gemini, 28 Dec 2026): lawn, red earth, hedge, nine shop fronts, nine modern fronts, nine gates, sixteen market goods.
# python3 pics6.py <folder with the eight pictures> -> lawn.jpg lawn2.jpg dry.jpg hedge.jpg walls2.jpg gates.jpg goods.webp in explore/kigali
import sys,os,numpy as np,cv2
from scipy import ndimage as nd
S=sys.argv[1]+'/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../explore/kigali/')
N=dict(l1='f01a31ba',l2='362dd44a',red='982a3a35',hedge='e2688974',shop='0d45ddc6',mod='ed09d39b',gate='dddb7720',good='dec9a01f')
im={k:cv2.imread(S+v+'-image.jpg') for k,v in N.items()}
def seam(a,w=60):                       # make sure left meets right and top meets bottom
    for ax in(0,1):
        a=np.moveaxis(a.astype(np.float32),ax,0);h=len(a);r=np.roll(a,h//2,0);t=np.clip((np.abs(np.arange(h)-h/2)-0)/w,0,1);t=(t*t*(3-2*t)).reshape(-1,1,1);a=np.moveaxis(r*t+a*(1-t),0,ax)
    return a.clip(0,255).astype(np.uint8)
def even(a,k=.75):                      # take out big light and dark patches so tiles don't show from a distance
    a=a.astype(np.float32);b=cv2.GaussianBlur(np.tile(a,(3,3,1)),(0,0),90)[a.shape[0]:2*a.shape[0],a.shape[1]:2*a.shape[1]];return (a-k*(b-b.mean((0,1)))).clip(0,255).astype(np.uint8)
def save(n,a,q=82):cv2.imwrite(O+n,a,[cv2.IMWRITE_JPEG_QUALITY,q]);print(n,a.shape,os.path.getsize(O+n)//1024,'KB',a.reshape(-1,3).mean(0)[::-1].round())
save('lawn.jpg',even(seam(im['l1'])),80);save('lawn2.jpg',cv2.resize(even(seam(im['l2'])),(768,768),interpolation=cv2.INTER_AREA),78);save('dry.jpg',cv2.resize(even(seam(im['red'])),(768,768),interpolation=cv2.INTER_AREA));save('hedge.jpg',cv2.resize(even(seam(im['hedge'])),(512,512),interpolation=cv2.INTER_AREA))
def put(sheet,i,cols,a):r,c=divmod(i,cols);sheet[r*512:r*512+512,c*512:c*512+512]=a
def fit(a):b=cv2.resize(a,(512,512),interpolation=cv2.INTER_CUBIC);return cv2.addWeighted(b,1.45,cv2.GaussianBlur(b,(0,0),1.6),-.45,0)
W=np.zeros((512*4,512*5,3),np.uint8)
SH=[(0,46,341,293),(342,44,682,297),(684,46,1024,295),(0,386,341,636),(342,386,682,657),(684,390,1024,634),(0,728,341,974),(342,728,682,974),(684,730,1024,974)]
MO=[(32,64,312,309),(367,52,657,307),(712,64,990,306),(33,406,312,652),(369,386,655,652),(711,394,995,652),(40,742,314,988),(372,746,646,990),(710,742,990,991)]
for i,(x0,y0,x1,y1) in enumerate(SH+MO):put(W,i,5,fit(im[('shop','mod')[i>8]][y0:y1,x0:x1]))
save('walls2.jpg',W,84)
# gates: metal and pillars only, no street and no sky
G=np.zeros((512,512*9//2+0,3),np.uint8);GA=[(54,146,287,274),(395,121,630,276),(733,126,972,272),(52,468,288,613),(396,462,630,613),(734,468,972,613),(44,810,296,953),(396,822,628,953),(733,808,974,953)]
g=np.zeros((768,768,3),np.uint8)
for i,(x0,y0,x1,y1) in enumerate(GA):r,c=divmod(i,3);g[r*256:r*256+256,c*256:c*256+256]=cv2.resize(im['gate'][y0:y1,x0:x1],(256,256),interpolation=cv2.INTER_CUBIC)
save('gates.jpg',g,84)
# goods: cut out of the white paper, shadows go too
a=im['good'];out=np.zeros((1024,1024,4),np.uint8);box=[]
for i in range(16):
    r,c=divmod(i,4);q=a[r*256:r*256+256,c*256:c*256+256].astype(np.float32);mx=q.max(2);mn=q.min(2);m=((mx-mn>26)|(mn<150));m[:3]=0 if i not in(1,11) else m[:3];
    if i==14:
        pp=(mn<238).astype(np.uint8);pp=cv2.morphologyEx(pp,cv2.MORPH_CLOSE,np.ones((9,9)));pp[:,:8]=0;pp[:,248:]=0;pp[246:]=0;m=pp>0
    m=nd.binary_closing(m,iterations=3);m=nd.binary_fill_holes(m) if i not in(7,9) else m;m=m&~((mn>238)&(i in(7,9)));l,n=nd.label(m);s=nd.sum(m,l,range(1,n+1));m=np.isin(l,1+np.flatnonzero(np.array(s)>250));m=nd.binary_erosion(m,iterations=1)
    y,x=np.where(m);x0,x1,y0,y1=x.min(),x.max()+1,y.min(),y.max()+1;w,h=x1-x0,y1-y0;k=248/max(w,h);W2,H2=int(w*k),int(h*k);A=cv2.resize((m*255).astype(np.uint8)[y0:y1,x0:x1],(W2,H2),interpolation=cv2.INTER_CUBIC);A=cv2.GaussianBlur(A,(0,0),.8)
    f=q.copy();idx=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);f=f[idx[0],idx[1]];C=cv2.resize(f[y0:y1,x0:x1],(W2,H2),interpolation=cv2.INTER_CUBIC).clip(0,255);X=c*256+(256-W2)//2;Y=r*256+252-H2;out[r*256:r*256+256,c*256:c*256+256,:3]=C.reshape(-1,3).mean(0);out[Y:Y+H2,X:X+W2,:3]=C;out[Y:Y+H2,X:X+W2,3]=A;box.append((round(W2/256,2),round(H2/256,2)))
cv2.imwrite(O+'goods.webp',out,[cv2.IMWRITE_WEBP_QUALITY,86]);print('goods',os.path.getsize(O+'goods.webp')//1024,'KB',box)
p=out.astype(np.float32);v=(p[...,:3]*(p[...,3:]/255)+np.array([160,90,60])*(1-p[...,3:]/255)).astype(np.uint8);cv2.imwrite('/home/claude/w/pics6.jpg',np.hstack([cv2.resize(W,(1280,1024)),v]))
