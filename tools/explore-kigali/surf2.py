import cv2,numpy as np
R=lambda f:cv2.imread('/home/claude/ph/'+f);O='/home/claude/game/'
def lum(a):return cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
# detail sheets: red, green = slope of the surface, blue = light and dark grain around the middle
def det(t,out,s,flat=31):
    d=lum(R(t+'.jpg')).astype(np.float32);n=R('n_'+t+'.jpg');b=cv2.GaussianBlur(d,(0,0),flat,borderType=cv2.BORDER_WRAP) if 0 else cv2.blur(np.tile(d,(3,3)),(flat*4+1,)*2)[d.shape[0]:2*d.shape[0],d.shape[1]:2*d.shape[1]]
    g=np.clip(128*d/np.maximum(b,1),0,255);o=np.dstack([g,n[...,1],n[...,2]]).astype(np.uint8);cv2.imwrite(O+out,cv2.resize(o,(s,s),interpolation=cv2.INTER_AREA),[1,88])
det('asphalt_pit_lane','d_road.jpg',768);det('leafy_grass','d_grass.jpg',512)
# paving: colour (evened out, light grey as in Kigali) and slope
def pave(t,name,mean,sat,s=1024):
    d=R(t+'.jpg').astype(np.float32);m=d.mean((0,1));g=d.mean(2,keepdims=True);d=(g+(d-g)*sat);d=d/d.mean((0,1))*np.array(mean[::-1]);cv2.imwrite(O+name+'.jpg',cv2.resize(d.clip(0,255).astype(np.uint8),(s,s),interpolation=cv2.INTER_AREA),[1,84]);n=R('n_'+t+'.jpg');cv2.imwrite(O+name+'_n.jpg',cv2.resize(n,(512,512),interpolation=cv2.INTER_AREA),[1,86])
pave('brick_pavement_03','pave',(168,161,151),.75)
# skies: the upper half, sun moved to a known place
def sky(f,out,w,gr):
    a=cv2.imread('/home/claude/ph/h_%s.jpg'%f);h=a.shape[0]//2;a=a[:h+40];g=lum(cv2.resize(a,(1024,int(1024*a.shape[0]/a.shape[1]))));g=cv2.GaussianBlur(g,(0,0),3);y,x=np.unravel_index(g.argmax(),g.shape);u=x/1024;el=90-90*y/(1024*h/a.shape[1]);a=a[:h];a=np.roll(a,int((.5-u)*a.shape[1]),1);a=cv2.resize(a,(w,w//4),interpolation=cv2.INTER_AREA);b=gr(a.astype(np.float32));cv2.imwrite(O+out,b.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);print(f,'sun u',round(u,3),'elevation',round(el,1),'horizon',b[-12:].mean((0,1))[::-1].round(),'top',b[:40].mean((0,1))[::-1].round())
def day(a):
    # paler, softer blue: less purple, clouds stay white
    b,g,r=a[...,0],a[...,1],a[...,2];l=(.3*r+.59*g+.11*b);w=np.clip((np.minimum(r,g)/np.maximum(b,1)-.35)/.5,0,1)[...,None]
    blue=np.dstack([l*.50+138,l*.62+92,l*.78+46]);o=a*(.55+.45*w)+blue*(.45*(1-w));y=np.linspace(0,1,a.shape[0])[:,None,None];return o*(1-.35*y**6)+np.array([222,212,198])*.35*y**6
sky('kloofendal_48d_partly_cloudy_puresky','sky.webp',4096,day)
sky('mud_road_puresky','grey.webp',1024,lambda a:a*.86)
