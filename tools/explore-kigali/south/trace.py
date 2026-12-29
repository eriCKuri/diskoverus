import cv2,numpy as np,json
from scipy import ndimage as ni
from skimage.morphology import skeletonize
import sys
X0,Z0,X1,Z1=(-1960,2830,2440,5330) if len(sys.argv)>1 else (-1960,3085,2440,5330)
W,H=X1-X0,Z1-Z0
cen=[(30.075671,-1.988502),(30.095104,-1.988507),(30.075674,-1.997986),(30.095104,-1.997986),(30.075674,-2.002510),(30.095104,-2.002510),(30.075671,-1.985790),(30.095104,-1.985794),(30.075674,-1.991659),(30.097000,-1.991660)]
SX,SZ=0,0
try:SX,SZ=json.load(open('shift.json'))
except Exception:pass
gx=lambda lo:(lo-30.0835)*111130;gz=lambda la:-(la+1.9555)*110600
mos=np.zeros((H,W,3),np.uint8);got=np.zeros((H,W),bool)
im0=cv2.imread('s0.jpg');h,w=im0.shape[:2];k=1920/w;print(w,h,k)
dp=360/(256*2**17);mx=dp*111130*k;mz=dp*np.cos(np.radians(1.99))*110600*k
top=43.75*0+55/k   # map pane starts under the header
cx,cy=w/2,(55/k+992/k)/2
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
for i in[8,9,6,7,4,5,2,3,0,1]:
    im=cv2.imread(f's{i}.jpg');x=gx(cen[i][0]);z=gz(cen[i][1])
    U=((xx+X0-SX-x)/mx+cx).astype(np.float32);V=((yy+Z0-SZ-z)/mz+cy).astype(np.float32)
    ok=(U>2)&(U<w-3)&(V>46)&(V<h-3)&~((U>w-36)&(im is not None)&(V<335))&~((U<276)&(V<86))&~((U<76)&(V>h-36))&~((U>1175)&(V>h-18))
    r=cv2.remap(im,U,V,cv2.INTER_CUBIC);mos[ok]=r[ok];got|=ok
print('missing',(~got).sum());cv2.imwrite('mos.png',mos)
