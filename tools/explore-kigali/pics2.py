# Kuri's second set of generated pictures: towers, tiles, metal roof, volcanic stone, paving, brick, grass
import cv2,numpy as np
U='/mnt/user-data/uploads/%s-image.jpg';O='/home/claude/game/';R=lambda k:cv2.imread(U%k);A=cv2.INTER_AREA
def slope(a,s,k,sig=1.2):      # light and dark read as height, turned into a slope picture that repeats
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32);g=np.tile(cv2.resize(g,(s,s),interpolation=A),(3,3));g=cv2.GaussianBlur(g,(0,0),sig);dx=cv2.Sobel(g,cv2.CV_32F,1,0)*k;dy=cv2.Sobel(g,cv2.CV_32F,0,1)*k;c=slice(s,2*s);return np.clip(128-dx[c,c],0,255),np.clip(128+dy[c,c],0,255),g[c,c]
def even(a,s=90):              # take out big patches so the repeat does not show
    f=a.astype(np.float32);h,w=f.shape[:2];b=cv2.blur(np.tile(f,(3,3,1)),(s*2+1,)*2)[h:2*h,w:2*w];return np.clip(f/np.maximum(b,1)*f.mean((0,1)),0,255)
# three towers into the empty places of the front sheet: four floors each
W=cv2.imread(O+'walls.jpg');S=512
def cell(i,a,x0,x1,rows):
    t=np.zeros((S,S,3),np.uint8)
    for k,(y0,y1) in enumerate(rows):t[S-128*(k+1):S-128*k]=cv2.resize(a[int(y0):int(y1),x0:x1],(S,128),interpolation=A)
    y,x=i//5*S,i%5*S;W[y:y+S,x:x+S]=t
f=1024/12;cell(22,R('3a541b57'),0,512,[(1024-f*(k+1)+1,1024-f*k) for k in(0,1,2,4)]);f=102.4;cell(23,R('7153a692'),86,598,[(1024-f*(k+1)+1,1024-f*k) for k in(1,2,3,4)]);cell(24,R('29b31578'),0,512,[(846,1010),(682,846),(518,682),(354,518)])
cv2.imwrite(O+'walls.jpg',W,[1,84])
cv2.imwrite(O+'glass1.jpg',cv2.resize(R('3a541b57'),(768,768),interpolation=A),[1,84]);cv2.imwrite(O+'glass2.jpg',cv2.resize(R('7153a692'),(768,768),interpolation=A),[1,84]);cv2.imwrite(O+'tower.jpg',cv2.resize(R('29b31578'),(768,768),interpolation=A),[1,84])
g=lambda k,s,m:np.clip((lambda x:x/x.mean()*m)(cv2.cvtColor(even(R(k)).astype(np.uint8),6).astype(np.float32)),0,255).astype(np.uint8)
cv2.imwrite(O+'roof.jpg',cv2.resize(g('f57c16bc',0,150),(512,512),interpolation=A),[1,84])
t=even(R('43a50c92'));cv2.imwrite(O+'tiles.jpg',cv2.resize(t.astype(np.uint8),(512,512),interpolation=A),[1,85])
st=even(R('ef7dc980'),160)*1.22+8;cv2.imwrite(O+'stone.jpg',cv2.resize(st.clip(0,255).astype(np.uint8),(768,768),interpolation=A),[1,85])
p=even(R('c5d7613a'));p=p*np.array([1.06,1.06,1.07])*1.09;cv2.imwrite(O+'pave.jpg',p.clip(0,255).astype(np.uint8),[1,86])
nx,ny,_=slope(R('c5d7613a'),512,1.1);cv2.imwrite(O+'pave_n.jpg',np.dstack([np.full_like(nx,255),ny,nx]).astype(np.uint8),[1,88])
cv2.imwrite(O+'brick.jpg',cv2.resize((even(R('4a49a53f'))*1.42+6).clip(0,255).astype(np.uint8),(512,512),interpolation=A),[1,85])
G=R('3bfd4846');nx,ny,h=slope(G,512,.9,.8);b=even(G,60);gr=cv2.cvtColor(b.astype(np.uint8),6).astype(np.float32);gr=cv2.resize(gr/gr.mean()*128,(512,512),interpolation=A);cv2.imwrite(O+'d_grass.jpg',np.dstack([gr.clip(0,255),ny,nx]).astype(np.uint8),[1,88]);print('grass mean',G.mean((0,1))[::-1])
