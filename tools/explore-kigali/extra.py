from PIL import Image
import numpy as np,cv2
U='/mnt/user-data/uploads/%s-image.jpg'
# compound wall: clean plaster as a neutral relief that takes any paint, over grey-brown stone
p=cv2.imread(U%'7fea8e58')[300:1024];h,w=p.shape[:2];k=p.shape[0]
g=cv2.cvtColor(p,cv2.COLOR_BGR2GRAY);m=np.zeros((h,w),np.uint8);S=w/512
for x,y,a,b in[(82,-6,26,20),(56,126,44,24),(396,168,36,22),(340,494,20,12)]:cv2.rectangle(m,(int(x*S),int(max(0,y)*h/256)),(int((x+a)*S),int((y+b)*h/256)),255,-1)
p=cv2.inpaint(p,m,7,cv2.INPAINT_TELEA);cut=int(182*h/256)
f=p.astype(np.float32);mean=f[:cut].mean((0,1));top=f[:cut]*(np.array([214,218,220])/mean)
gr=top.mean(2,keepdims=True);top=gr+(top-gr)*.55;st=f[cut:];gs=st.mean(2,keepdims=True);st=(gs+(st-gs)*.42)*1.25+6
o=np.vstack([top,st]);n=60
for i in range(n):
    t=.5*(1-i/n);a=o[:,i].copy();b=o[:,w-1-i].copy();o[:,i]=a*(1-t)+b*t;o[:,w-1-i]=b*(1-t)+a*t
cv2.imwrite('game/plaster.jpg',cv2.resize(o.clip(0,255).astype(np.uint8),(512,256),interpolation=cv2.INTER_AREA),[1,84])
s=cv2.imread('game/stone.jpg').astype(np.float32);gs=s.mean(2,keepdims=True);s=(gs+(s-gs)*.42)*1.38+10;cv2.imwrite('game/stone.jpg',s.clip(0,255).astype(np.uint8),[1,84])
k=cv2.imread(U%'606eb1d8')[8:648].astype(np.float32);w=k.shape[1];n=90
for i in range(n):
    t=.5*(1-i/n);a=k[:,i].copy();b=k[:,w-1-i].copy();k[:,i]=a*(1-t)+b*t;k[:,w-1-i]=b*(1-t)+a*t
cv2.imwrite('game/dusk.jpg',cv2.resize(k.clip(0,255).astype(np.uint8),(1408,576),interpolation=cv2.INTER_AREA),[1,86])
