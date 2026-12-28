# Second sheet of leaf pictures: trees that grow in Kigali. 4 x 2 cells of 512 px, drawn leaf by leaf, dark ones first.
# Row 0: umusave (Markhamia lutea) leaves, umusave with yellow flowers, feathery leaves (jacaranda, flamboyant, acacia), flamboyant flowers
# Row 1: grevillea, umuvumu (Ficus thonningii), African tulip tree flowers, jacaranda flowers
import cairocffi as C,math,random,sys
from PIL import Image
S=512;W,H=4*S,2*S;su=C.ImageSurface(C.FORMAT_ARGB32,W,H);g=C.Context(su)
R=random.Random(7);mix=lambda a,b,t:tuple(x+(y-x)*t for x,y in zip(a,b))
def leaf(x,y,a,L,w,c,rib=True):
    g.save();g.translate(x,y);g.rotate(a)
    for sgn,k in((1,.86),(-1,1.12)):
        g.move_to(0,0);g.curve_to(L*.25,sgn*w,L*.7,sgn*w*.85,L,0);g.close_path();g.set_source_rgb(*[min(1,v*k) for v in c]);g.fill()
    if rib:g.set_source_rgba(*[min(1,v*1.5) for v in c],.55);g.set_line_width(max(.7,w*.08));g.move_to(0,0);g.line_to(L*.95,0);g.stroke()
    g.restore()
def stem(x0,y0,x1,y1,w,c):g.set_source_rgb(*c);g.set_line_width(w);g.set_line_cap(C.LINE_CAP_ROUND);g.move_to(x0,y0);g.line_to(x1,y1);g.stroke()
def pinnate(x,y,a,L,pairs,ll,lw,c,droop=.25):
    px,py=x,y
    for i in range(pairs+1):
        t=(i+1)/(pairs+1);b=a+droop*t*t;nx,ny=px+math.cos(b)*L/(pairs+1),py+math.sin(b)*L/(pairs+1);stem(px,py,nx,ny,1.8,mix(c,(.25,.2,.1),.4));px,py=nx,ny
        k=.7+.45*math.sin(math.pi*min(1,t*.9+.1))
        if i<pairs:
            for s in(1,-1):leaf(px,py,b+s*(1.0+R.uniform(-.12,.12)),ll*k,lw*k,mix(c,(c[0]*1.35,c[1]*1.25,c[2]*1.1),R.random()*.6))
        else:leaf(px,py,b,ll*k,lw*k,c)
def feather(x,y,a,L,c,fine=7,wd=.24):          # twice-divided leaf: a comb of tiny leaflets on every side branch
    n=11
    for i in range(n):
        t=(i+1)/n;b=a+.25*t*t;px,py=x+math.cos(b)*L*t,y+math.sin(b)*L*t;l=L*wd*math.sin(math.pi*min(1,.18+t*.8))
        for s in(1,-1):
            q=b+s*1.02;ex,ey=px+math.cos(q)*l,py+math.sin(q)*l;stem(px,py,ex,ey,.8,mix(c,(.2,.2,.08),.3))
            for j in range(fine):
                u=(j+.6)/fine
                for z in(1,-1):leaf(px+(ex-px)*u,py+(ey-py)*u,q+z*1.05,L*.050,L*.0135,mix(c,(c[0]*1.4,c[1]*1.3,c[2]*1.1),R.random()*.55),False)
    stem(x,y,x+math.cos(a+.12)*L,y+math.sin(a+.12)*L,1.6,mix(c,(.3,.25,.12),.5))
def grev(x,y,a,L,c):                             # fern-like, deeply cut
    for i in range(10):
        t=(i+1)/10;b=a+.35*t*t;px,py=x+math.cos(b)*L*t,y+math.sin(b)*L*t;l=L*.34*math.sin(math.pi*min(1,.22+t*.76))
        for s in(1,-1):
            q=b+s*.78;leaf(px,py,q,l,l*.085,c,False)
            for u in(.35,.6,.8):
                for z in(1,-1):leaf(px+math.cos(q)*l*u,py+math.sin(q)*l*u,q+z*.6,l*.34*(1.1-u),l*.055,mix(c,(c[0]*1.5,c[1]*1.4,c[2]*1.5),R.random()*.5),False)
def petal(x,y,r,c,n=5,a0=0):
    for i in range(n):
        a=a0+i*6.283/n;g.save();g.translate(x+math.cos(a)*r*.55,y+math.sin(a)*r*.55);g.rotate(a);g.scale(1,.72);g.arc(0,0,r*.55,0,7);g.restore();g.set_source_rgb(*mix(c,(1,1,1),R.random()*.14-.02 if R.random()<.6 else 0));g.fill()
def cell(cx,cy,f):
    g.save();g.rectangle(cx*S+4,cy*S+4,S-8,S-8);g.clip();g.translate(cx*S+S/2,cy*S+S/2+(8 if cx==0 and cy==0 else 0));f();g.restore()
def lay(n,rmax,fn,layers=5):                     # from the back (dark, long) to the front (light, short)
    for q in range(layers):
        t=q/(layers-1)
        for i in range(n):
            a=(i+q*.37)/n*6.283+R.uniform(-.25,.25);r=R.uniform(0,.18+.28*t)*rmax*(1 if q else .3);fn(math.cos(a)*r,math.sin(a)*r,a+R.uniform(-.35,.35),t)
def scatter(n,rmax,fn,layers=6):                 # many small leaves all over an uneven cloud, never one big star
    lob=[(R.uniform(0,6.283),R.uniform(.35,.62)*rmax,R.uniform(.42,.62)*rmax) for _ in range(6)]+[(0,0,.6*rmax)]
    for q in range(layers):
        t=q/(layers-1)
        for i in range(n):
            a,d,s=R.choice(lob);b=R.random()*6.283;r=math.sqrt(R.random())*s*(1-.12*t);x,y=math.cos(a)*d+math.cos(b)*r,math.sin(a)*d+math.sin(b)*r;fn(x,y,math.atan2(y,x)+R.gauss(0,.9),t)
def twigs(n,r):
    for i in range(n):a=i/n*6.283+R.uniform(-.2,.2);stem(0,0,math.cos(a)*r,math.sin(a)*r,4,(.24,.17,.10))
gl=lambda t,d=(.055,.135,.030),l=(.19,.34,.085):mix(d,l,t*.8+R.uniform(0,.25))
def um():twigs(9,150);scatter(15,205,lambda x,y,a,t:pinnate(x,y,a,R.uniform(74,104),3,36,10,gl(t)))
def bell(x,y,r,c,d):petal(x,y,r,c,5,R.random()*6);g.set_source_rgb(*d);g.arc(x,y,r*.26,0,7);g.fill()
def umf():
    um()
    for i in range(9):
        a=R.random()*6.283;q=R.uniform(20,150);x,y=math.cos(a)*q,math.sin(a)*q
        for k in range(13):bell(x+R.gauss(0,17),y+R.gauss(0,17),R.uniform(8,12),mix((.93,.70,.06),(1,.83,.2),R.random()),(.55,.16,.05))
def fe():twigs(11,170);scatter(17,195,lambda x,y,a,t:feather(x,y,a,R.uniform(80,120),gl(t,(.06,.15,.03),(.25,.41,.10)),4,.27))
def flam():
    twigs(11,170);scatter(17,195,lambda x,y,a,t:feather(x,y,a,R.uniform(80,120),gl(t,(.06,.15,.03),(.23,.38,.09)),4,.27))
    for i in range(17):
        a=i*2.4;q=math.sqrt((i+.5)/17)*165;x,y=math.cos(a)*q,math.sin(a)*q
        for k in range(17):petal(x+R.gauss(0,16),y+R.gauss(0,16),R.uniform(7,11),mix((.70,.045,.02),(.95,.22,.05),R.random()),5,R.random()*6)
def gr():twigs(12,180);scatter(20,200,lambda x,y,a,t:grev(x,y,a+.1,R.uniform(78,120),gl(t,(.085,.15,.065),(.29,.38,.18))))
def fi():
    twigs(12,190)
    for q in range(7):
        t=q/6
        for i in range(120):a=R.random()*6.283;r=math.sqrt(R.random())*(225-22*t);leaf(math.cos(a)*r,math.sin(a)*r,a+R.uniform(-1.1,1.1),R.uniform(30,44),R.uniform(9,13),gl(t,(.030,.085,.022),(.15,.29,.065)))
def tul():
    twigs(9,150);scatter(15,205,lambda x,y,a,t:pinnate(x,y,a,R.uniform(80,110),4,32,11,gl(t,(.035,.10,.025),(.15,.29,.065))))
    for i in range(7):
        a=i*2.4+.6;q=math.sqrt((i+.5)/7)*135;x,y=math.cos(a)*q,math.sin(a)*q
        for k in range(8):b=k*.785;petal(x+math.cos(b)*21,y+math.sin(b)*21,R.uniform(12,16),mix((.80,.13,.02),(.98,.36,.06),R.random()),5,b)
        g.set_source_rgb(.28,.20,.07);g.arc(x,y,12,0,7);g.fill()
def ja():
    twigs(11,170);scatter(12,195,lambda x,y,a,t:feather(x,y,a,R.uniform(80,115),gl(t,(.07,.16,.035),(.22,.36,.10)),4,.27))
    for i in range(20):
        a=i*2.4;q=math.sqrt((i+.5)/20)*185;x,y=math.cos(a)*q,math.sin(a)*q
        for k in range(24):leaf(x+R.gauss(0,19),y+R.gauss(0,19),R.random()*6.283,R.uniform(13,20),R.uniform(4,6.5),mix((.27,.19,.55),(.55,.46,.86),R.random()),False)
for (x,y),f in(((0,0),um),((1,0),umf),((2,0),fe),((3,0),flam),((0,1),gr),((1,1),fi),((2,1),tul),((3,1),ja)):cell(x,y,f)
su.flush();im=Image.frombuffer('RGBA',(W,H),bytes(su.get_data()),'raw','BGRa',0,1);px=im.convert('RGBA')
# linear-ish values to screen values, and colour bled past the edges so distant trees get no dark rim
import numpy as np
a=np.asarray(px).astype('float32')/255;rgb=np.clip(a[...,:3],0,1)**(1/1.75);al=a[...,3]
import cv2
b=rgb*al[...,None];w=al.copy();out=rgb.copy();m=al<.02
for k in(5,17,61):
    B=cv2.blur(b,(k,k));Q=cv2.blur(w,(k,k));z=m&(Q>1e-3);out[z]=(B[z]/Q[z][:,None]);b=np.where(z[...,None],out,b);w=np.where(z,1,w);m=m&~z
r=(np.dstack([out,al])*255).astype('uint8');Image.fromarray(r,'RGBA').save(sys.argv[1],quality=62,exact=True,method=6)
for x in range(4):
    for y in range(2):c=al[y*S:(y+1)*S,x*S:(x+1)*S];v=rgb[y*S:(y+1)*S,x*S:(x+1)*S];print(x,y,'cover %.2f'%c.mean(),[round(float(q),2) for q in (v[c>.5]).mean(0)])
