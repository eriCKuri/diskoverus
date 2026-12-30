import subprocess,os
from PIL import Image,ImageEnhance,ImageFilter,ImageDraw,ImageFont
import numpy as np
C='/home/claude/film/cam/';O='/home/claude/out/landscape/';os.makedirs(O,exist_ok=True)
def grade(f,gain=1.0,sat=1.08,con=.12,vig=.16,box=None):
    m=Image.open(C+f).convert('RGB')
    if box:m=m.crop(box)
    m=m.resize((1920,1080),Image.LANCZOS);a=np.asarray(m,np.float32)/255*gain
    a=np.clip(a,0,None);a=np.where(a>.8,.8+.2*np.tanh((a-.8)/.2),a)
    s=a*a*(3-2*a);a=a*(1-con)+s*con
    g=a.mean(2,keepdims=True);a=g+(a-g)*sat
    y,x=np.mgrid[0:1080,0:1920];r=((x/960-1)**2+(y/540-1)**2)/2;a*=(1-vig*r**1.5)[...,None]
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).filter(ImageFilter.UnsharpMask(1.2,45,2))
def font(n,s,ax=None):
    p='/home/claude/diskoverus/assets/fonts/';t=f'/tmp/{n}.ttf'
    if not os.path.exists(t):
        from fontTools.ttLib import TTFont
        q=TTFont(p+n+'.woff2');q.flavor=None;q.save(t)
    f=ImageFont.truetype(t,s)
    if ax:f.set_variation_by_axes(ax)
    return f
def ax(f,**k):return [k.get(a['name'].decode() if isinstance(a['name'],bytes) else a['name'],a['default']) for a in f.get_variation_axes()]
def title(m):
    m=m.copy();d=ImageDraw.Draw(m)
    F=font('fraunces-latin-opsz-normal',132);print(F.get_variation_axes());I=font('inter-latin-wght-normal',36);print(I.get_variation_axes())
    F.set_variation_by_axes([144 if b'ptical' in a['name'] else 600 if b'eight' in a['name'] else a['default'] for a in F.get_variation_axes()]);I.set_variation_by_axes([500])
    sh=Image.new('L',m.size,0);e=ImageDraw.Draw(sh);T=[((110,92),'Diskover Kigali',F,'#ffffff'),((118,258),'Walk it, drive it, race it. Free in your browser.',I,'#fff4e6'),((118,308),'diskoverus.com/explore/kigali',I,'#f3d9a4')]
    for p,t,f,c in T:e.text(p,t,font=f,fill=150)
    sh=sh.filter(ImageFilter.GaussianBlur(14));m.paste(Image.new('RGB',m.size,'#1a0f14'),(0,0),sh);d=ImageDraw.Draw(m)
    for p,t,f,c in T:d.text(p,t,font=f,fill=c)
    return m
S={'1-title':title(grade('hi/m4.jpg',1.12)),'2-convention-centre-car':grade('hi/k1.jpg',1.28,1.1,box=(20,0,2500,1395)),'3-race':grade('rf/08.jpg',1.05),'4-sky-wheel':grade('hi/k5.jpg',1.12),'5-amahoro-stadium':grade('hi/k9.jpg',1.1),'6-akagera-elephants':grade('park/p1.jpg',1.05)}
A=Image.new('RGB',(2400,900))
for i,(k,m) in enumerate(S.items()):m.save(O+k+'.jpg',quality=94,subsampling=0);A.paste(m.resize((1200//3*2,450)),(i%3*800,i//3*450))
A.save('/home/claude/film/land.jpg',quality=92)
m=grade('hi/m4.jpg',1.12);R='/home/claude/diskoverus/'
m.crop((0,36,1920,1044)).resize((1600,840),Image.LANCZOS).save(R+'assets/explore-kigali-sunset.webp',quality=84)
m.crop((330,0,1701,1080)).resize((800,630),Image.LANCZOS).save(R+'assets/explore-kigali-sunset-phone.webp',quality=84)
m.crop((96,0,1824,1080)).resize((800,500),Image.LANCZOS).save(R+'explore/kigali/kigali-sunset.jpg',quality=86)
