from tailor import *
import cv2
def art(W,H,f):im=np.zeros((H,W,4),np.uint8);f(im);return im[...,:]
def rgba(c,a=255):return tuple(int(v) for v in hx(c))+(a,)
def graphic(cols,seed=1):            # a small abstract block print in East African colours
    r=np.random.RandomState(seed)
    def f(im):
        H,W=im.shape[:2]
        for i in range(5):
            for k in range(4):
                x,y=k*W//4,i*H//5;c=rgba(cols[(i*3+k)%len(cols)]);t=(i+k+seed)%4
                if t==0:cv2.rectangle(im,(x+3,y+3),(x+W//4-3,y+H//5-3),c,-1)
                elif t==1:cv2.fillPoly(im,[np.array([(x+W//8,y+2),(x+W//4-2,y+H//5-3),(x+2,y+H//5-3)])],c)
                elif t==2:cv2.ellipse(im,(x+W//8,y+H//10),(W//9,H//12),0,0,360,c,-1)
                else:
                    for q in range(3):cv2.line(im,(x+3,y+6+q*10),(x+W//4-3,y+6+q*10),c,4)
    return art(160,200,f)
def crane(im):                        # a grey crowned crane, drawn by hand
    H,W=im.shape[:2];P=lambda *a:np.array(a,np.int32);g,k,w,r,y,b=[rgba(c) for c in('#8d96a0','#1c1d22','#f4f1e8','#c8382b','#e3b13a','#5a3420')]
    cv2.ellipse(im,(84,118),(40,26),25,0,360,g,-1);cv2.ellipse(im,(104,134),(34,16),40,0,360,b,-1);cv2.ellipse(im,(78,112),(22,14),25,0,360,w,-1);cv2.polylines(im,[P((58,100),(50,80),(56,60),(54,44))],False,g,13);cv2.circle(im,(54,40),13,k,-1);cv2.ellipse(im,(56,42),(6,8),0,0,360,w,-1);cv2.fillPoly(im,[P((42,38),(22,44),(42,46))],k);cv2.circle(im,(52,54),4,r,-1)
    for a in range(-7,8):x=int(58+a*3.4);cv2.line(im,(57,30),(x+6,8+abs(a)),y,2)
    for x in(82,94):cv2.line(im,(x,140),(x-2,196),k,4);cv2.line(im,(x-2,196),(x-14,198),k,3)
def hills(im):
    P=lambda *a:np.array(a,np.int32);cv2.circle(im,(104,44),22,rgba('#e88a3a'),-1)
    for q,c in((P((0,120),(40,50),(84,120)),'#2f7f78'),(P((50,120),(96,40),(150,120)),'#c0503a'),(P((104,120),(150,62),(200,120)),'#3a6f9a')):cv2.fillPoly(im,[q],rgba(c))
    cv2.rectangle(im,(0,116),(200,126),rgba('#7a3f28'),-1)
def flower(im):
    for(x,y,s)in((50,40,15),(84,84,12),(40,120,13)):
        cv2.line(im,(x,y),(x-6,y+34),rgba('#4f7d3a'),4)
        for a in range(5):t=a*1.2566;cv2.circle(im,(int(x+math.cos(t)*s*.75),int(y+math.sin(t)*s*.75)),int(s*.5),rgba('#d9603a'),-1)
        cv2.circle(im,(x,y),int(s*.42),rgba('#f0c23a'),-1)
K1=['#1f3f4a','#d49b2a','#c25a3e','#f0e2c0','#2f7f78'];KIT=['#2a3560','#d49b2a','#c25a3e','#2f7f78','#f0dfb8']
Y0,Y1=1.02,1.5
def shoes(c,sole='#f2efe8',c2=None,lace='#f4f4f0'):
    f=c.m('foot');c.fill(f,sole,.5);c.fill(f&(c.y>.026),c.shoe if False else sole,.5);c.fill(f&(c.y>.028),c2 and c2 or sole,.9);return f
def sneaker(c,body,sole,acc,k=1.):
    f=c.m('foot');c.fill(f,body,.8);c.fill(f&(c.y<.03),sole,.3);c.fill(f&(c.y>=.03)&(c.z<-.05),acc,.4);c.fill(f&(c.y>.035)&(c.y<.06)&(abs(c.z-.05)<.03)&(abs(c.b.N[...,0])>.6),acc,.3);c.puff(.006,'foot');w=c.vg('foot')&(c.p[:,1]>.095);c.p[w,1]=.095+(c.p[w,1]-.095)*.35
def leather(c,body,sole='#2a1a12'):f=c.m('foot');c.fill(f,hx(body)*.82,.6);c.fill(f&(c.y<.02),sole,.3)
def cargo(c,col,y=.62,w=.13,h=.16,sew=None):
    k=c.col(col,4);R=c.b.rest
    for sd in(-1,1):
        x=np.interp(y,[R[15][1],R[14][1]],[R[15][0],R[14][0]]);q=c.vg('pants')&(abs(c.b.p[:,1]-y)<.08)&(c.b.p[:,0]*sd>0);X=np.percentile(c.p[q,0]*sd,96);z=c.p[q,2].mean();c.box([sd*(X+.004),y,z],[.034,h,w],14 if sd>0 else 17,k);c.box([sd*(X+.010),y+h*.42,z],[.034,h*.24,w*1.05],14 if sd>0 else 17,k)
def jog(knee=1.04,ank=.8,top=1.,y0=.1):return lambda y:np.interp(y,[.04,y0,y0+.05,.3,.5,.75,.86],[ank,ank,min(1.05,ank+.22),knee,knee,top,1])
def seams(c,col,y0=.98):             # jeans or chinos: pockets, fly, side seam
    P=c.m('pants');c.line([(-.03,y0-.01),(-.03,y0-.13)],.0016,col,P);[c.line([(s*.075,y0),(s*.125,y0-.1)],.002,col,P) for s in(-1,1)]
    for s in(-1,1):c.line([(s*.045,y0-.09),(s*.13,y0-.09),(s*.13,y0-.2),(s*.088,y0-.225),(s*.045,y0-.2),(s*.045,y0-.09)],.002,col,P,front=False)
def bagbox(c,centre,size,cell,bone,R=np.eye(3),flap=None):c.box(centre,size,bone,cell,R);flap is not None and c.box(np.array(centre)+R@np.array([0,size[1]*.22,size[2]*.12]),[size[0]*1.03,size[1]*.52,size[2]*1.0],bone,flap,R)
def yaw(a):return np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def cross(c,cell,sd=1,y0=1.42,y1=.93,w=.014):   # strap from one shoulder to the other hip, front and back
    a=[(y0+.045,-sd*.95),(y0-.03,-sd*.72),(1.28,-sd*.38),(1.14,sd*.1),(1.03,sd*.62),(y1+.02,sd*1.15)];b=[(y0+.045,-sd*.95-sd*.0),(y0-.02,-sd*2.35),(1.28,-sd*2.75),(1.12,sd*3.0),(1.02,sd*2.45),(y1+.02,sd*1.95)];c.strap(a,w,cell);c.strap(b,w,cell)
def hip(c,cell,sd,size,y=.9,flap=None,a=1.5):p=c.surf(y,sd*a,size[2]*.5+.004);bagbox(c,p,size,cell,0,yaw(sd*a),flap)
def held(c,sd,down,cell,size,handle,flap=None,round_=False,drop=.17):
    p,d,side,fw,b=c.hand(sd);R=np.stack([fw,-d,side],1);top=p+d*.02;q=p+d*(drop+size[1]/2)
    if round_:
        n=14;V=[];U=[];F=[]
        for i in range(7):
            t=i/6;r=(.72+.34*math.sin(t*2.3+.25));
            for k in range(n+1):a=k/n*6.2832;V.append(q+R@np.array([math.cos(a)*size[0]/2*r,(t-.5)*size[1],math.sin(a)*size[2]/2*r]));U.append((mir(k/n*4),1-t))
        for i in range(6):
            for k in range(n):a=i*(n+1)+k;F+=[[a,a+1,a+n+1],[a+1,a+n+2,a+n+1]]
        c.add(V,F,U,b,cell)
    else:bagbox(c,q,size,cell,b,R,flap)
    for o in(-1,1):
        w=size[0]*.24;P=[q+R@np.array([-w,size[1]*.48,o*size[2]*.3]),top+fw*-w*.62+side*o*.012,top+side*o*.006,top+fw*w*.62+side*o*.012,q+R@np.array([w,size[1]*.48,o*size[2]*.3])];t=np.linspace(0,4,13);P=np.array(P);c.tube(np.stack([np.interp(t,range(5),P[:,k]) for k in range(3)],1),.0055,b,handle,5)
def weave(c1,c2,c3):
    im=np.zeros((46,44,3));
    for y in range(46):
        for x in range(44):q=((x//3+y//3)%2);im[y,x]=hx(c1)*(.86+.2*q)
    for y0,cc in((12,c2),(30,c3)):
        for x in range(44):
            h=abs(x%11-5);im[y0+h:y0+h+4,x]=hx(cc)
    return im
def kiti(cols):
    im=np.zeros((46,44,3))+hx(cols[0])
    for y in range(46):
        for x in range(44):d=abs(x%22-11)+abs(y%23-11.5);im[y,x]=hx(cols[1] if d<4 else cols[2] if d<7 else cols[3] if d<10 else cols[0])
    return im
def pack_(c,cell,flap,strapc,s=1.):
    z=c.surf(1.24,3.1416,0)[2];b=2;c.box([0,1.22,z-.075*s],[.28*s,.4*s,.15*s],b,cell,bev=.3);c.box([0,1.14,z-.165*s],[.21*s,.17*s,.05*s],b,flap,bev=.3);c.box([0,1.36,z-.082*s],[.285*s,.1*s,.16*s],b,flap,bev=.4)
    for sd in(-1,1):c.strap([(1.47,sd*2.2),(1.475,sd*1.0),(1.41,sd*.62),(1.3,sd*.52),(1.18,sd*.66),(1.1,sd*1.25)],.018,strapc)
def coat(c,y0,y1,cell,gap=.5,flare=.02,off=.012,back=1.,n=36,legs=True,tuck=False):   # the part of a long coat below the hip
    V=[];U=[];F=[];W=[];J=[];m=7;K=c.vg('top','pants');q=c.p[K]
    def ext(y):k=q[abs(q[:,1]-max(y,.80))<.035];return np.percentile(abs(k[:,0]),98),np.percentile(k[:,2],98),-np.percentile(k[:,2],2)
    e0=np.array(ext(y0))
    for i in range(m+1):
        t=i/m;y=y0+(y1-y0)*t;ex=np.maximum(np.array(ext(y)),e0*.985)+off+flare*t-(.022 if i==0 and tuck else 0);gp=gap*(.7+.3*t)
        for k in range(n+1):
            a=gp+(k/n)*(2*math.pi-2*gp);sx,cz=math.sin(a),math.cos(a);u=2/2.5;x=np.sign(sx)*abs(sx)**u*ex[0];z=np.sign(cz)*abs(cz)**u*(ex[1] if cz>0 else ex[2]);V.append([x,y,z]);U.append((mir(k/n*4),t));l=.5*t;sd=float(sst(-.09,.09,np.array(x)));J.append([0,14,17,0]);W.append([1-l,l*sd,l*(1-sd),0])
    for i in range(m):
        for k in range(n):a=i*(n+1)+k;F+=[[a,a+n+1,a+1],[a+1,a+n+1,a+n+2]]
    c.add(V,F,U,(np.array(J),np.array(W,float)),cell)
def locs(c,pts,L,r,cell,out=.03,down=1.,bead=None,jit=.25,n=6,part=0.,beads=.4):   # part: front locks are swept to the side of the face
    for ph,el in pts:
        l=L*(1+rng.uniform(-jit,jit));sg=1 if ph>=0 else -1;P=[]
        if part and abs(ph)<part:
            for t in np.linspace(0,1,5):a=abs(ph)+(part+.1*rng.rand()-abs(ph))*t;e=el+(max(8,el-40)-el)*t*(1-abs(ph)/part*.3);d=c.dirv(sg*a,math.radians(e));P.append(c.b.hc+d*(c.b.srad(d)-.004+.014*min(1,t*4)))
            d=c.dirv(sg*part,.1)
        else:d=c.dirv(ph,math.radians(el));p0=c.b.hc+d*(c.b.srad(d)-.004);o=np.array([d[0],0,d[2]]);o/=np.linalg.norm(o)+1e-9;P=[p0,p0+d*out]
        v=d*.55+np.array([0,.12,0])
        for i in range(n):
            t=(i+1)/n;v=v*(1-.55*down)+np.array([0,-1,0])*.55*down+rng.randn(3)*.06;q=P[-1]+v/np.linalg.norm(v)*l/n;e=q-c.b.hc;hr=c.b.srad(e/np.linalg.norm(e))+.014
            if np.linalg.norm(e)<hr and q[1]>c.b.hc[1]-.11:q=c.b.hc+e/np.linalg.norm(e)*hr
            P.append(q)
        c.tube(P,r,5,cell,5,taper=.75)
        if bead is not None and rng.rand()<beads:c.ball(P[-2],r*1.35,5,bead,6)
def ring_pts(els,n,fr=36,side=2,back=-30,jit=4):
    o=[]
    for i,e in enumerate(els):
        for k in range(n):
            ph=(k+.5*(i%2))/n*2*math.pi-math.pi;ln=np.interp(abs(math.degrees(ph)),[0,35,62,80,100,180],[fr,fr-2,fr-13,side+6,side,back])
            o.append((ph,ln+(88-ln)*e+rng.uniform(-jit,jit)))
    return o
def hoops(c,cell,r=.016):
    for sd in(-1,1):c.ring([sd*.077,c.b.eye[1]-.058,c.b.hc[2]+.012],r,.0018,5,cell,axis=(1,0,.25),n=14)
def watch(c,sd,cell,face):
    c._h=None
    R=c.b.rest;a,b=(8,9) if sd>0 else(12,13);d=R[b]-R[a];d/=np.linalg.norm(d);p=R[b]-d*.035;c.ring(p,.032,.0065,b,cell,axis=d,n=14,sq=(1,.8));u=np.cross(d,[0,0,1]);u/=np.linalg.norm(u);c.ball(p+np.array([0,0,1])*.026+u*.01,[.016,.016,.008],b,face,8)
def bracelets(c,sd,cells):
    c._h=None
    R=c.b.rest;a,b=(8,9) if sd>0 else(12,13);d=R[b]-R[a];d/=np.linalg.norm(d)
    for i,k in enumerate(cells):c.ring(R[b]-d*(.02+.013*i),.031,.0055,b,k,axis=d,n=14,sq=(1,.8))
def lips(c,col='#8a3f3a',a=.35):
    v=np.exp(-(c.x/.021)**4-((c.y-c.b.eye[1]+.0625)/.0085)**4)*(c.m('head')&c.fr);c.tint(c.m('head'),col,a*v)
def stubble(c,col,y0,y1,xw,a,z=None,shape=None):   # beard or moustache
    q=c.m('head')&(c.b.N[...,2]>-.35);v=sst(xw,xw-.012,abs(c.x))*sst(y0-.006,y0+.004,c.y)*sst(y1+.004,y1-.005,c.y)*q*(c.z>c.b.hc[2]+.03);n=np.clip(rng.randn(TH,TW)*.18+1,.5,1.4);c.tint(q,col,np.clip(v*a*n,0,1))
def longer(c,y0,y1,col,gap,off=.006,flare=.004,knit=False,trim=None):   # lengthen an open jacket below the hip
    im=np.zeros((128,128,3))+hx(col)
    if knit:im*=(.9+.16*(.5+.5*np.sin(np.arange(128)/128*6.283*10)))[None,:,None]
    if trim:im[118:]=hx(trim)
    im+=rng.randn(128,128,1)*3;coat(c,y0,y1,c.cell(np.clip(im,0,255)),gap=gap,off=off,flare=flare,tuck=True)
def mou(c,col,a,w=.028,h=.0055):v=np.exp(-(c.x/w)**4-((c.y-c.b.eye[1]+.0525+abs(c.x)*.12)/h)**4)*(c.m('head')&(c.b.N[...,2]>0));c.tint(c.m('head'),col,a*v*np.clip(rng.randn(TH,TW)*.2+1,.4,1.3))
def beard(c,col,a):
    y=c.y-c.b.eye[1];x=abs(c.x);v=np.maximum(sst(-.068,-.078,y)*sst(-.15,-.13,y),sst(.045,.058,x)*sst(.0,-.03,y)*sst(-.15,-.13,y))*(c.b.N[...,2]>-.25)*(c.z>c.b.hc[2]+.02);n=np.clip(rng.randn(TH,TW)*.2+1,.4,1.3);c.tint(c.m('head'),col,a*v*n);mou(c,col,a*.9)
def bun(c,k,r,n=3):
    d=c.dirv(3.1416,math.radians(70));p=c.b.hc+d*c.b.srad(d)
    c.ball(p+d*r*.35,r*.8,5,k,12)
    for i in range(n):q=r*(1-.2*i);c.ring(p+d*(.006+i*r*.42),q*.72,q*.36,5,k,axis=d+rng.randn(3)*.06,n=16)
def sweater(c,Y):          # long knitted sleeves over the shirt's rolled ones
    S=c.m('sleeve','top');c.fill(S,Y,.4);c.knit(S,.016);q=c.m('skin')&(c.b.arm<.93);c.T[q]=hx(Y);c.knit(q,.016);c.bare(.42,1.42,.9)
def plaidcell(a,b,l,p=.085):
    def f(im,x,y):
        u=(x/p+.2)%1<.42;v=(y/p)%1<.42;k=(u*.5+v*.5)[...,None]*.92;im=im*(1-k)+hx(b)*k;q=(((x/p+.4)%1<.05)|((y/p+.2)%1<.05))[...,None]*.7;return (im*(1-q)+hx(l)*q)*.84
    return f
CAST=[]
def who(f):CAST.append(f);return f
# ============================================================ men
@who
def jeanclaude():
    c=Char('jeanclaude','mCasual','brown',h=1.0);c.open(0.075);O='#4b5320'
    c.fill(c.m('top','sleeve','collar'),O,.75);rib='#3a4119';c.fill(c.m('collar'),rib,.8);c.fill(c.m('top')&(c.y<1.015),rib,.8);c.fill(c.m('sleeve')&(c.b.arm>.94),rib,.8);T=c.m('top');[c.line([(s*.075,1.43),(s*.07,1.2),(s*.075,1.0)],.004,'#8f8a6a',T) for s in(-1,1)];[c.line([(s*.13,1.17),(s*.165,1.06)],.004,'#2e3413',T) for s in(-1,1)]
    c.fill(c.m('inner'),'#1a1a1c',.7);front(c,'#1f1f22',graphic(['#d9d4c4','#a8864a','#d9d4c4'],3));c.fill(c.m('pants'),'#2e3133',.7);c.legs(jog(1.08,.72));cargo(c,'#2a2d2f',.6);sneaker(c,'#e2e3de','#ecece6','#2f5a3a');c.puff(.012,'top','sleeve',f=lambda p:1);c.puff(.004,'pants')
    c.scalp(fr=33,side=8,back=-22,soft=6);c.fade(.007,c.curl('#1c1613'));mou(c,'#17110d',.45);k=c.col('#4b4f50');[c.strap(q,.013,k) for q in([(1.468,.95),(1.39,.72),(1.28,.35),(1.2,.05),(1.12,-.5),(1.08,-1.2)],[(1.468,.95),(1.4,2.35),(1.28,2.8),(1.15,3.58),(1.09,4.38),(1.08,5.08)])];p=c.surf(1.2,.12,.03);c.box(p,[.21,.095,.055],2,k,yaw(.1)@np.array([[.86,.5,0],[-.5,.86,0],[0,0,1.]]),bev=.4);z=c.col('#8f9296');watch(c,1,c.col('#17181a'),z);return c
@who
def david():
    c=Char('david','mCasual','deep',h=1.0);c.open(0.07);O='#c05a3e';c.fill(c.m('top','sleeve','collar'),O,.45);T=c.m('top');c.pocket(.115,1.3,.085,.095,'#8f3d28',T);[c.line([(s*.07,1.42),(s*.062,1.0)],.0022,'#8f3d28',T) for s in(-1,1)];S=c.m('sleeve');c.fill(S&(c.b.arm>.62),O,.9);c.skinny(S&(c.b.arm>.7));c.slim(.7,.74,'sleeve')
    c.fill(c.m('inner'),'#f0e9d8',.6);front(c,'#f0e9d8');c.fill(c.m('pants'),'#c0a67c',.5);seams(c,'#92794f');c.legs(jog(.94,.78));c.skinny(c.m('pants')&(c.y<.075));leather(c,'#9a5a34','#5c3a21');c.puff(.004,'top')
    c.scalp(fr=36,side=6,back=-25);k=c.rope('#2a1d15');locs(c,ring_pts((.12,.36,.6,.82),15,back=-8),.062,.0085,k,out=.022,down=.3);beard(c,'#1a130f',.72);c.glasses('#1c1917',.0225);b=c.col('#5c3a21');bracelets(c,1,[b,c.col('#2b1a12'),b]);return c
@who
def eric():
    c=Char('eric','mSuit','deep',h=1.02);N='#22304f';c.fill(c.m('top','sleeve'),N,.95);T=c.m('top');L=islands(dict(i=c.b.i,u=c.b.u,p=c.b.p));c.drop=np.isin(L[c.b.i[:,0]],[24,25]);I=c.m('inner');c.fill(I,'#b9d0e6',.05);c.line([(0,1.5),(0,1.18)],.0016,'#86a3c2',I);[c.line([(0,y),(.0003,y)],.0045,'#f1f4f7',I) for y in(1.24,1.31,1.38,1.45)];[c.line([(s*.058,1.5),(s*.105,1.36),(s*.006,1.19)],.0026,'#121a2e',T) for s in(-1,1)];c.rect(.085,1.31,.14,1.318,'#f0efe8',T);[c.rect(s*.13-.05,1.06,s*.13+.05,1.066,'#121a2e',T) for s in(-1,1)];c.rect(-.012,1.1,.012,1.118,'#121a2e',T)
    c.fill(c.m('pants'),'#5a6b38',.4);seams(c,'#3c4d1f',.95);c.legs(jog(.92,.8));leather(c,'#5a2d1d');c.scalp(fr=33,side=8,back=-24,soft=5);k=c.col('#4a2e1b');held(c,-1,None,k,[.38,.27,.09],c.col('#3a2213'),flap=c.col('#583720'),drop=.1);watch(c,1,c.col('#b9bcc0'),c.col('#f2f2ee'));return c
@who
def faustin():
    c=Char('faustin','mCasual','deep',hair='#2a2420',h=1.);c.open(0.06);V='#a39373';c.plaid(c.m('sleeve','collar'),'#a83238','#232a4a','#e6d9c0',.085);c.fill(c.m('top'),V,.8);T=c.m('top');sh=T&(abs(c.x)>.155)&(c.y>1.3);c.plaid(sh,'#a83238','#232a4a','#e6d9c0',.085);c.plaid(c.m('inner'),'#a83238','#232a4a','#e6d9c0',.085);front(c,'#a83238',paint=plaidcell('#a83238','#232a4a','#e6d9c0'));k=c.col('#9a8a69',6);k2=c.col('#8a7b5b',5)
    for s in(-1,1):
        for y,h,w in((1.33,.095,.095),(1.1,.14,.12)):p=c.surf(y,s*.62,.011);c.box(p,[w,h,.024],2 if y>1.2 else 1,k,yaw(s*.62));c.box(p+np.array([0,h*.36,.004]),[w*1.05,h*.34,.028],2 if y>1.2 else 1,k2,yaw(s*.62))
    c.line([(-.058,1.42),(-.055,1.0)],.0035,'#6a5d42',T);c.line([(.058,1.42),(.055,1.0)],.0035,'#6a5d42',T);c.fill(c.m('pants'),'#45463c',.8);c.rect(-.2,.42,.2,.62,'#3b3c36',c.m('pants'));c.legs(jog(1.04,.92));cargo(c,'#3e3f37',.7,.12,.14);leather(c,'#7d4a28','#33251a');c.puff(.012,'foot');c.puff(.012,'top')
    c.scalp('#3a332e',fr=38,side=4,back=-26);c.fade(.005,c.curl('#4a423c'),e0=.1,side=10);mou(c,'#2b2420',.95,.034,.007);S=c.m('sleeve');c.skinny(S&(c.b.arm>.8));c.slim(.8,.76,'sleeve')
    p,d,side,fw,b=c.hand(1);h=c.col('#a99a75',6);hb=c.col('#5a4a30');R=np.stack([d,side,fw],1);q=p+d*.15+side*.02;n=20;Vv=[];U=[];F=[]
    for i,(r,z) in enumerate(((.001,.105),(.055,.1),(.082,.07),(.09,.012),(.105,0),(.17,-.012),(.175,-.006))):
        for a in range(n+1):t=a/n*6.2832;Vv.append(q+d*math.cos(t)*r+fw*math.sin(t)*r+side*z);U.append((a/n,i/6))
    for i in range(6):
        for a in range(n):g=i*(n+1)+a;F+=[[g,g+1,g+n+1],[g+1,g+n+2,g+n+1]]
    c.add(Vv,F,U,b,h);c.ring(q+side*.018,.0905,.006,b,hb,axis=side,n=20);return c
@who
def alphonse():
    c=Char('alphonse','mCasual','brown',hair='#8f8c88',h=.975);c.open(0.045);Y='#d49b2a';T=c.m('top','sleeve','collar');c.fill(T,Y,.5);c.knit(T);c.fill(c.m('collar'),'#aec6de',.6);c.stripes(c.m('collar'),'#7f9fc2',.012,.25,.7);I=c.m('inner');c.fill(I,'#b9d0e6',.4);u,v=c.around();c.tint(I,'#6f93bd',(((u/.012)%1<.2)|((v/.012)%1<.2))*.6);c.line([(0,1.52),(0,1.0)],.0018,'#7f9fc2',I)
    front(c,'#b9d0e6',paint=lambda im,x,y:np.where((((x/.012)%1<.2)|((y/.012)%1<.2))[...,None],im*.86,im)*np.where(abs(x)<.0015,.7,1)[...,None]);t=c.m('top');[c.line([(s*.066,1.44),(s*.058,1.0)],.009,'#b9841f',t) for s in(-1,1)];[c.line([(.062,y),(.0625,y)],.0065,'#5a3a1c',t) for y in(1.06,1.13,1.2,1.27)];[c.rect(s*.125-.05,1.075,s*.125+.05,1.083,'#a87818',t) for s in(-1,1)];c.fill(c.m('top')&(c.y<.985),'#b9841f',.6)
    c.fill(c.m('pants'),'#262d3c',.8);seams(c,'#161b26');c.legs(jog(.94,.84));leather(c,'#6b3a22');c.scalp('#9a9793',fr=43,side=4,back=-26);c.fade(.011,c.curl('#a8a5a0'),e0=.0,side=8,fr=40,back=-14);mou(c,'#a39e97',.9,.032,.0065);q=c.m('head')&(abs(abs(c.x)-.033)<.022)&(abs(c.y-c.b.eye[1]-.022)<.006);c.tint(q,'#a8a39c',.3)
    c.glasses('#6a5a48',.0225,round_=False);p,d,side,fw,b=c.hand(-1);w=c.rope('#7a4a26');P=[p+fw*.075+d*-.0,p+fw*.05-d*.028,p-d*.02,p+d*.1,p+d*.45,p+d*.80];t=np.linspace(0,5,20);P=np.array(P);c.tube(np.stack([np.interp(t,range(6),P[:,k]) for k in range(3)],1),.0105,b,w,7,taper=.8);return c
# ============================================================ women
def wjacket(c,col,hem=None,col2=None):c.fill(c.m('top','sleeve'),col,1.0)
@who
def keza():
    c=Char('keza','mCasual','warm',face='wSuit',h=.965,xs=.9,fem=1.,smile=.5);c.open(0.075);O='#65703f';D='#2c2e2a';A=c.m('top','sleeve');c.fill(A,O,.5);t=c.m('top');I=c.m('inner');c.fill(I,'#232427',.5);front(c,'#2a2b2f',below=(1.055,c.sk));c.fill(c.m('collar'),D,.6);c.fill(t&(c.y<1.075),D,.6);c.skinny((t|I)&(c.y<1.035));c.puff(-.006,'top',f=lambda p:sst(1.05,1.03,p[:,1]));c.fill(c.m('sleeve')&(c.b.arm>.93),D,.6)
    [c.rect(s*.115-.045,1.3,s*.115+.045,1.33,D,t) for s in(-1,1)];[c.pocket(s*.115,1.27,.085,.09,'#30361d',t,flap=False) for s in(-1,1)]
    c.fill(c.m('pants'),'#c8b48c',.5);c.legs(jog(1.12,.72,1.06));cargo(c,'#bca67c',.6,.13,.17);sneaker(c,'#e6e2d8','#f0ede4','#8f7450');c.puff(.012,'foot');c.puff(.014,'top','sleeve',f=lambda p:sst(1.05,1.09,p[:,1]));c.puff(-.012,'top',f=lambda p:sst(1.06,1.03,p[:,1]))
    c.scalp(fr=36,side=2,back=-34,rows=9);k=c.rope('#2b1c14');locs(c,ring_pts((.02,.2,.4),17,back=-30),.27,.0072,k,out=.012,down=.95,n=8,part=1.45);bun(c,k,.047);g=c.col('#d8ae4a');hoops(c,g,.019);b=c.col('#5f6a3a');cross(c,b,sd=-1);hip(c,b,-1,[.2,.15,.07],flap=c.col('#55602f'));lips(c);return c
@who
def ineza():
    c=Char('ineza','wSuit','deep',h=.98,fem=.3,smile=.4);N='#26304a';c.fill(c.m('top','sleeve'),N,1.);T=c.m('top');I=c.m('inner');c.fill(I,'#f5efe0',.5);c.fill(c.m('pants'),N,1.)
    q=T&c.fr&(c.y>1.14)&(c.y<1.5);# lapels: the band beside the blouse
    xl=np.interp(c.y,[1.13,1.3,1.42,1.5],[.012,.045,.062,.07]);lap=q&(abs(c.x)<xl+np.interp(c.y,[1.13,1.3,1.4,1.5],[.012,.05,.055,.03]));c.pattern(lap,KIT,.055);c.pattern(c.m('sleeve')&(c.b.arm>.86),KIT,.055);c.fill(I&(abs(c.x)>.4),N,.8);[c.pattern(T&c.fr&(abs(c.x-s*.115)<.045)&(abs(c.y-1.02)<.014),KIT,.03) for s in(-1,1)]
    seams(c,'#161c2e',.98);c.legs(lambda y:np.interp(y,[.05,.2,.5,.8,.86],[.62,.7,.84,1,1]));c.skinny(c.m('pants')&(c.y<.12));c.skinny(c.m('foot')&(c.y>.035)&(c.z<.03));f=c.m('foot');c.fill(f&((c.y<=.035)|(c.z>=.03)),'#1f2540',.5)
    c.scalp('#2a1c15',fr=35,side=4,back=-28);c.shell(lambda p,e:.014+.016*float(sst(.2,1.2,np.array(e))),c.curl('#36251c'),fr=35,side=3,back=-27,bump=.003,tap=5,m=16);hoops(c,c.col('#d8ae4a'),.012);bs=c.cell(weave('#d8bd84','#a8743a','#c25a3e'));held(c,-1,None,bs,[.3,.2,.2],c.col('#8a5a32'),round_=True,drop=.12);lips(c,a=.5);return c
@who
def ganza():
    c=Char('ganza','mCasual','brown',face='wSuit',h=.95,xs=.9,fem=.7,smile=1.);c.open(0.085);Y='#d0982f';T=c.m('top','sleeve','collar');c.fill(T,Y,.35);c.knit(T);t=c.m('top');I=c.m('inner');c.fill(I,'#f2ead9',.4);front(c,'#f2ead9',graphic(['#c25a3e','#2f7f78','#d49b2a','#3a5a8a','#e6c86a'],2),w=.115);[c.line([(s*.068,1.44),(s*.06,1.0)],.009,'#a87818',t) for s in(-1,1)];[c.line([(.064,y),(.0645,y)],.0065,'#5a3a1c',t) for y in(1.06,1.13,1.2)]
    c.fill(c.m('pants'),'#4c6d96',.6);seams(c,'#c9a45c',.95);c.legs(lambda y:np.interp(y,[.05,.12,.3,.5,.8,.86],[1.3,1.28,1.2,1.08,1.02,1]));c.fill(c.m('pants')&(c.y<.15)&(c.y>.085),'#8fa9c6',.6);leather(c,'#8a5532','#e6dfd0');c.puff(.012,'top','sleeve','collar');c.puff(.004,'foot');longer(c,1.0,.76,Y,.42,knit=True,trim='#a87818')
    c.scalp(fr=36,side=2,back=-34,rows=5);k=c.rope('#1f1713')
    for ph,el in((-.45,52),(.45,52),(-1.25,42),(1.25,42),(0,82),(-2.1,40),(2.1,40),(3.14,48),(-2.75,8),(2.75,8),(-1.6,72),(1.6,72)):
        d=c.dirv(ph,math.radians(el));p=c.b.hc+d*c.b.srad(d)
        for i,(r,h)in enumerate(((.022,.004),(.0175,.018),(.011,.031))):c.ring(p+d*h,r*.62,r*.62,5,k,axis=d,n=10)
    c.glasses('#4a3524',.022);hoops(c,c.col('#d8ae4a'),.015);b=[c.col(x) for x in('#c25a3e','#2f7f78')];bracelets(c,1,[b[0],b[1],b[0]]);bracelets(c,-1,[b[1],b[0]]);im=weave('#e6dac0','#a8432f','#4a2e1b');held(c,1,None,c.cell(im),[.3,.32,.05],c.col('#d9c9a8'),drop=.14);lips(c,a=.4);return c
@who
def umutoni():
    c=Char('umutoni','wSuit','warm',h=1.0,smile=.4);S='#c09a68';c.fill(c.m('top','sleeve'),S,.6);t=c.m('top');I=c.m('inner');G2='#1f6b48';c.fill(I,G2,.5);o=t&c.fr&(abs(c.x)<np.interp(c.y,[.84,1.0,1.12,1.5],[.075,.06,.045,.04]));c.fill(o,G2,.6);c.fill(o&(c.y<1.02),'#efe6d4',.7);c.fill(I&(abs(c.x)>.4),S,.6)
    [c.line([(s*.05,1.5),(s*.115,1.34),(s*.05,1.13),(s*.07,.84)],.0032,'#8a683c',t) for s in(-1,1)];[c.line([(s*.11,y),(s*.1105,y)],.0085,'#5a3a1c',t) for s in(-1,1) for y in(1.05,1.17)];k=c.cell(np.clip(hx(S)*(1+rng.randn(46,44,1)*.03),0,255));coat(c,.985,.5,k,gap=.40,off=.016);c.fill(c.m('sleeve')&(c.b.arm>.88)&(c.b.arm<.91),'#8a683c',.6)
    c.fill(c.m('pants'),'#efe6d4',.8);c.legs(lambda y:np.interp(y,[.05,.3,.5,.86],[1.12,1.05,1,1]));leather(c,'#a8643a');c.puff(.012,'top','sleeve');c.scalp(fr=37,side=2,back=-36,rows=13);d=c.dirv(3.1416,math.radians(-24));p=c.b.hc+d*(c.b.srad(d)+.02);r=c.rope('#231812');[c.ring(p+d*i*.012,.036-i*.011,.015,5,r,axis=d,n=16) for i in range(3)];c.ball(p,.032,5,r,10);b=c.col('#a5592f');held(c,1,None,b,[.32,.24,.13],c.col('#7d4122'),flap=c.col('#9a5029'),drop=.1);hoops(c,c.col('#d8ae4a'),.007);lips(c,a=.55);return c
@who
def mukamana():
    c=Char('mukamana','mCasual','brown',face='wSuit',hair='#77736f',h=.93,xs=.92,fem=.5,smile=.9);c.open(0.06);V='#2b4470';t=c.m('top','collar');c.fill(t,V,.5);c.quilt(t);TU=['#d9cbb4','#b9a585','#cdbd9f','#a08a68','#c9b796'];c.pattern(c.m('sleeve','inner'),TU,.05);front(c,'#ddd0ba',y0=.97,paint=lambda im,x,y:im*(1-.13*(((abs((x/.04)%1-.5)+abs((y/.05)%1-.5))%.34<.1)&(abs(x)>.012))[...,None]));sh=c.m('top')&(abs(c.x)>.158)&(c.y>1.3);c.pattern(sh,TU,.05);[c.line([(s*.064,1.44),(s*.058,1.0)],.0045,'#16233f',t) for s in(-1,1)];longer(c,1.03,.8,'#cdbd9f',.0,off=.004);im=np.zeros((128,128,3));K=TU
    for y in range(128):
        for x in range(128):d=abs(x%32-16)+abs(y%42-21);im[y,x]=hx(K[1] if d<6 else K[0] if d<11 else K[3] if d<15 else K[2])
    c.cells[-1]=im
    c.fill(c.m('pants'),'#d4c4a8',.5);c.legs(jog(1.02,.86));leather(c,'#4a2e1b','#2a1a10');c.puff(.018,'top','collar',f=lambda p:sst(.16,.14,abs(p[:,0])))
    c.scalp('#6a6662',fr=38,side=3,back=-32);c.shell(lambda p,e:.032+.012*sst(.4,1.3,np.array(e)),c.curl('#827d78',.35),fr=38,side=4,back=-31,bump=.005,m=16,tap=4);g=c.col('#a5592f');b=c.col('#8a4a28');cross(c,b,sd=1);hip(c,b,1,[.24,.19,.09],flap=g)
    e=c.surf(1.33,0,.03);k=c.col('#5a4030')
    for s in(-1,1):c.ring(e+np.array([s*.03,0,.004]),.022,.002,2,k,axis=(0,.1,1),n=14);c.tube([c.surf(1.35,s*.25,.022),c.surf(1.42,s*.6,.016),c.surf(1.47,s*1.2,.014)],.0018,3,k,4)
    watch(c,1,b,c.col('#e6d9b0'));hoops(c,c.col('#e6dfd0'),.006);lips(c,a=.45);return c
# ============================================================ teens
def hoodie(c,col,lin):
    c.fill(c.m('top','sleeve','inner'),col,1.);c.fill(c.m('collar'),lin,.9);t=c.m('top','inner');c.fill(t&(c.y<.955)&(c.y>.9),col,1.);return t
@who
def kevin():
    c=Char('kevin','mHood','deep',face='mCasual',h=.94,head=1.06,xs=.95,kid=.35,smile=.5);O='#2e5f43';t=hoodie(c,O,'#28533a');c.fill(c.m('inner')&(c.y<.95),'#ece8dd',.5);c.line([(0,1.42),(0,1.415)],.02,O,t);c.decal(graphic(['#c9b25a','#c9b25a'],5),0,1.25,.15,t);[c.line([(s*.03,1.44),(s*.034,1.33)],.004,'#e0dcc8',t) for s in(-1,1)];c.line([(-.12,1.06),(-.075,1.14),(.075,1.14),(.12,1.06),(.12,.98)],.0035,'#1d4230',t);c.line([(-.12,1.06),(-.12,.98)],.0035,'#1d4230',t)
    c.fill(c.m('pants'),'#c2b280',.8);cargo(c,'#b5a470',.58,.13,.17);c.legs(jog(1.08,.9,1.04));f=c.m('foot');sneaker(c,'#2b2b2b','#c9a878','#3a3a3a');c.puff(.01,'top','sleeve');c.scalp();k=c.rope('#1f1713');locs(c,[(p,e) for p in(-.8,-.5,-.2,.1,.4,.75) for e in(38,)]+[(p,12) for p in(-1.5,1.5,-2.2,2.2,2.8,-2.8)],.075,.0075,k,out=.02,down=.7);bn=c.cell(np.stack([np.outer(np.ones(128),(.75+.3*(np.arange(128)%16<8)))]*3,2)*hx('#a08c68'));c.shell(lambda p,e:.013+.02*sst(.9,1.5,np.array(e)),bn,fr=44,side=24,back=-6)
    P=[]
    for i in range(29):ph=i/28*2*math.pi;el=math.radians(c.line_el(ph if ph<math.pi else ph-2*math.pi,44,24,-6)+4);d=c.dirv(ph,el);P.append(c.b.hc+d*(c.b.srad(d)+.008))
    c.tube(P,.0165,5,bn,7,cap=False,flat=.55,vk=1);g=c.col('#6f6a45');pack_(c,g,c.col('#7f7950'),c.col('#4a4630'))
    p,d,side,fw,b=c.hand(-1);im=np.zeros((46,44,3))
    for y in range(46):
        for x in range(44):im[y,x]=hx(['#2f8f86','#e2b13a','#c8503a','#4a7fb0'][int(((x+y)//8)%4)])*(.85+.15*((x//4+y//4)%2))
    R=np.stack([fw,-d,side],1);q=p+d*.3+side*-.02;bd=c.cell(im);c.box(q,[.2,.76,.014],b,bd,R,bev=.3)
    for o in(-.27,.27):c.box(q+R@np.array([0,o,-.022]),[.15,.03,.02],b,c.col('#8f9396') if o<0 else len(c.cells)-1,R);[c.ball(q+R@np.array([w,o,-.036]),[.026,.026,.026],b,len(c.cells)-1,8) for w in(-.085,.085)]
    return c
def track(c,b,mid,acc):
    t=c.m('top','inner');S=c.m('sleeve');c.fill(c.m('top','sleeve','inner','collar'),b,.9);yv=1.27+abs(c.x)*.55;c.fill(t&(c.y<yv-.035),mid,.9);c.fill(t&(abs(c.y-yv)<.035),acc,.8);c.line([(0,1.5),(0,.92)],.003,'#d9dce0',t);c.fill(t&(c.y<.955),b,.9);return t
@who
def eriks():
    c=Char('eriks','mHood','brown',face='mCasual',h=.97,head=1.04,xs=.95,kid=.25,smile=.3);t=track(c,'#1f3054','#1f7f86','#e2ad35');S=c.m('sleeve');u=abs(abs(c.b.ar)-.2);c.tint(S,'#e2ad35',((c.b.ar>.95)&(c.b.ar<1.25))*1.);c.tint(S,'#3aa0a0',((c.b.ar>1.35)&(c.b.ar<1.6))*1.);P=c.m('pants');c.fill(P,'#1f3054',.9);c.tint(P,'#e2ad35',((abs(c.b.N[...,0])>.9)&(abs(c.z+.01)<.012))*1.);c.tint(P,'#3aa0a0',((abs(c.b.N[...,0])>.86)&(abs(c.z-.02)<.009))*1.);c.legs(jog(.98,.76));sneaker(c,'#f0efe8','#f5f3ec','#2f5a96');c.puff(.005,'top')
    c.scalp(fr=34,side=8,back=-22);c.fade(.03,c.curl('#1d1612'),box=.6);g=c.col('#3d434c');h=c.col('#8f97a3');nk=c.b.rest[4]+np.array([0,.01,.012]);c.ring(nk+np.array([0,.0,0]),.092,.011,3,g,axis=(0,1,-.25),n=22,a0=.55,a1=5.73)
    for s in(-1,1):p=nk+np.array([s*.055,-.028,.083]);c.ball(p,[.03,.034,.02],3,g,10);c.ball(p+np.array([0,0,.012]),[.022,.026,.014],3,h,10)
    b=c.col('#2c456e');p,d,side,fw,bn=c.hand(-1);q=p+d*.24;[c.ball(q+fw*t*.225,np.abs(fw)*.02+np.abs(d)*.1+np.abs(side)*.1,bn,b,12) for t in(-1,1)];c.tube([q+fw*t for t in(-.24,-.225,-.12,0,.12,.225,.24)],.125,bn,b,12,flat=1.);[c.ring(q+fw*t,.128,.007,bn,h,axis=fw,n=16) for t in(-.13,.13)];[c.tube([q+fw*-.13+side*o*.03-d*.12,p+fw*-.05+side*o*.01,p+fw*.05+side*o*.01,q+fw*.13+side*o*.03-d*.12],.008,bn,h,5) for o in(-1,1)];return c
@who
def aline():
    c=Char('aline','mCasual','deep',face='wSuit',h=.92,head=1.05,xs=.87,fem=.8,kid=.3,smile=.7);c.open(0.08);D='#7f9fbf';c.fill(c.m('top','sleeve'),D,1.);t=c.m('top');I=c.m('inner');c.fill(I,'#f4f0e6',.4);c.skinny(I&(c.y<1.08));front(c,'#f4f0e6',graphic(['#c25a3e','#d49b2a','#2f7f78'],4),below=(1.085,c.sk),w=.11);PT=['#c98a6a','#e6c9a0','#b0553f','#5f8f86','#e6c9a0'];c.pattern(c.m('collar'),PT,.045);c.pattern(c.m('sleeve')&(c.b.arm>.88),PT,.045)
    c.fill(c.m('pants'),'#8fa88a',.5);cargo(c,'#84a07f',.6,.12,.15);c.legs(jog(1.08,.72,1.05));[c.line([(s*.01,.985),(s*.016,.88)],.003,'#e6e9e0',c.m('pants')) for s in(-1,1)];sneaker(c,'#f3efe8','#f8f5ee','#e8a08f');c.puff(.012,'foot');c.puff(.012,'top','sleeve')
    c.scalp(fr=37,side=2,back=-35,rows=15);k=c.rope('#1f1612');bun(c,k,.055,4);hoops(c,c.col('#d8ae4a'),.021);b=c.col('#6f6a45');cross(c,b,sd=1,w=.007);hip(c,b,1,[.15,.12,.05],y=.98,flap=c.col('#7f7950'),a=1.1);lips(c,a=.35);return c
@who
def sandra():
    c=Char('sandra','mCasual','brown',face='wSuit',h=.94,head=1.04,xs=.87,fem=.6,kid=.25,smile=.3);c.open(0.08);cs=('#8a3048','#2a2430','#c98a96',.08);A=c.m('top','sleeve','collar');c.plaid(A,*cs);t=c.m('top');I=c.m('inner');c.fill(I,'#2b2b2d',.5);front(c,'#2b2b2d',graphic(['#b9b6ac','#8f8c84'],7),w=.12);[c.line([(s*.068,1.44),(s*.06,1.0)],.0035,'#4a1a28',t) for s in(-1,1)];longer(c,1.03,.8,'#8a3048',.5);y,x=np.mgrid[0:128,0:128];im=np.zeros((128,128,3))+hx('#8a3048');im[(x%64<27)|(y%50<21)]=(hx('#8a3048')+hx('#2a2430'))/2;im[(x%64<27)&(y%50<21)]=hx('#2f2632');im[(x%64==36)|(y%50==30)]=hx('#c98a96');c.cells[-1]=im
    c.fill(c.m('pants'),'#5c6238',.5);cargo(c,'#525832',.58,.13,.17);c.legs(lambda y:np.interp(y,[.05,.14,.2,.35,.5,.86],[.82,.84,1.04,1.12,1.06,1]));f=c.m('foot')|(c.m('pants')&(c.y<.19));c.fill(f,'#222224',.7);c.puff(.006,'foot');c.puff(.012,'top','sleeve')
    c.scalp(fr=35,side=8,back=-26);k=c.curl('#6b1f28',.9);k2=c.curl('#2a1a18')
    for i in range(80):
        ph=rng.uniform(-1.0,1.0)+(3.1416 if rng.rand()<.35 else 0);el=rng.uniform(38,90);d=c.dirv(ph,math.radians(el));c.ball(c.b.hc+d*(c.b.srad(d)+rng.uniform(.010,.045)),rng.uniform(.015,.024),5,k if rng.rand()<.75 else k2,6)
    b=c.col('#8a7a52');cross(c,b,sd=-1);hip(c,b,-1,[.24,.2,.09],flap=c.col('#7c6d48'));x=c.col('#3a2a20');c.ring(c.b.rest[4]+np.array([0,-.035,.012]),.066,.004,4,x,axis=(0,1,.35),n=20);bracelets(c,1,[x,c.col('#8f7a4a'),x]);lips(c,a=.45);return c
@who
def fabrice():
    c=Char('fabrice','mShirt','brown',face='mCasual',h=.9,head=1.08,xs=.9,kid=.6,smile=.6);Y='#d09a35';S=c.m('sleeve');t=c.m('top');sweater(c,Y);c.fill(c.m('collar','inner'),'#a9c3de',.7);c.fill(t&(c.y<.945),'#a9c3de',.7);c.fill(t&(c.y>=.945)&(c.y<.985),'#b8862a',.7);c.fill(c.m('pants'),'#c4a87c',.8);seams(c,'#98805a',.97);c.legs(jog(.96,.82));sneaker(c,'#3a7a5a','#f0ede2','#f0ede2');c.puff(.008,'top','sleeve')
    c.scalp(fr=34,side=8,back=-22);c.glasses('#2a2420',.024);pack_(c,c.col('#8a6238'),c.col('#75512c'),c.col('#5c3f22'));return c
# ============================================================ children
KID=dict(head=1.44,legs=.9,xs=.86,face='wSuit',kid=1.,smile=1.)
def shorts(c,y0,sock=None,sockc=None):
    P=c.m('pants');c.skinny(P&(c.y<y0));c.legs(lambda y:np.interp(y,[.05,.12,.3,.42,y0-.02,y0+.005,.86],[.56,.54,.66,.6,.66,1.06,1.03]))
    if sock:c.fill(P&(c.y<sock),sockc,.4)
def front(c,col,img=None,w=.105,cy=1.24,below=None,y0=.985,y1=1.425,paint=None):   # the shirt seen between two open jacket panels
    H,W=440,190;X=.095;im=np.zeros((H,W,3))+hx(col);Y=np.linspace(y1,y0,H)[:,None]*np.ones((1,W));XX=np.linspace(-X,X,W)[None]*np.ones((H,1))
    if below:im[Y<below[0]]=hx(below[1]) if isinstance(below[1],str) else below[1]
    if paint:im=paint(im,XX,Y)
    if img is not None:
        h=w*img.shape[0]/img.shape[1];a=int((w/2/X/2)*W*2);b=int(h/(y1-y0)*H);o=cv2.resize(img,(a,b),interpolation=cv2.INTER_AREA).astype(float);x0=(W-a)//2;yy=int((y1-cy-h/2)/(y1-y0)*H);k=o[...,3:]/255;im[yy:yy+b,x0:x0+a]=im[yy:yy+b,x0:x0+a]*(1-k)+o[...,:3]*k
    im*=(1+.05*np.sin(XX*70+Y*22)*sst(1.4,1.1,Y))[...,None]
    B=c.b;V=[];U=[];F=[];n=9;m=10;bk=c.vg('inner')&(B.p[:,2]>.05);c.p[bk,2]-=.03*(1-sst(1.34,1.41,B.p[bk,1]));q=B.vg1&(abs(B.p[:,0])<.1)&(B.p[:,2]>.05);R=c.p[q]
    for i in range(m+1):
        y=y1+(y0-y1)*i/m;k=abs(R[:,1]-y)<.045;z=np.percentile(R[k,2],25) if k.sum()>2 else .14
        for j in range(n+1):u=j/n;x=(u*2-1)*X;V.append([x,y,z-.010+.010*(1-(u*2-1)**2)-(.012 if i==0 else 0)]);U.append((u,i/m))
    for i in range(m):
        for j in range(n):a=i*(n+1)+j;F+=[[a,a+n+1,a+1],[a+1,a+n+1,a+n+2]]
    c.add(V,F,U,c.wt(V),c.cell(np.clip(im,0,255)))
def tee(c,t=.36,k=.72):S=c.m('sleeve');c.skinny(S&(c.b.arm>t));c.skinny(c.m('skin')&(c.b.arm<.8),.9);c.bare(t)
@who
def kezakid():
    c=Char('kezakid','mCasual','brown',h=.72,**KID);c.open(0.08);Y='#e6bb3c';A=c.m('top','sleeve','collar');c.fill(A,Y,.5);u,v=c.around();lf=((np.sin(u*95+np.sin(v*60)*1.6)*np.sin(v*80)>.55))*.75;c.tint(A,'#f6e6a0',lf);c.fill(c.m('inner'),'#f6f2e6',.4);front(c,'#f6f2e6',art(160,210,crane),w=.125,cy=1.22);t=c.m('top');[c.line([(s*.07,1.43),(s*.062,1.0)],.0025,'#a87f1c',t) for s in(-1,1)];c.pocket(.12,1.3,.07,.075,'#a87f1c',t);tee(c,.42,.7)
    c.fill(c.m('pants'),'#2f4a8a',.7);c.line([(-.2,.555),(.2,.555)],.006,'#f2f2ee',c.m('pants'));shorts(c,.54,.17,'#f4f1ea');sneaker(c,'#f0e6d8','#f6f1e6','#d98a5a');c.puff(.012,'foot');c.scalp();k=c.rope('#241812');bd=c.col('#f0b93a');locs(c,ring_pts((.05,.3,.58),16,fr=40,back=-26),.1,.0088,k,out=.018,down=.85,bead=bd,part=.95,beads=.3);p,d,side,fw,b=c.hand(1);im=kiti(['#2f8f8f','#e8b53a','#d9604a','#2f8f8f']);R=np.stack([fw,-d,side],1);q=p+d*.2;x=c.cell(im);y=c.col('#d9604a');c.box(q,[.23,.3,.11],b,x,R,bev=.35);c.box(q+R@np.array([0,-.05,.065]),[.18,.13,.04],b,y,R,bev=.35);c.tube([q+R@np.array([-.04,.15,0]),p+fw*-.02,p+fw*.02,q+R@np.array([.04,.15,0])],.007,b,y,5);lips(c,a=.3);return c
@who
def gisa():
    c=Char('gisa','mCasual','deep',h=.75,**KID);c.open(0.07);A=c.m('top','sleeve');c.pattern(A,['#c0563a','#e2a83a','#2f7f7f','#f2dfae','#8a3a28'],.085);rb='#1f5a5f';c.fill(c.m('collar'),rb,.7);c.fill(c.m('top')&(c.y<1.0),rb,.7);c.fill(c.m('sleeve')&(c.b.arm>.93),rb,.7);c.fill(c.m('inner'),'#f4f0e6',.4);front(c,'#f4f0e6');t=c.m('top');[c.line([(s*.07,1.43),(s*.066,1.0)],.004,rb,t) for s in(-1,1)];c.fill(c.m('pants'),'#66713f',.75);[c.line([(s*.012,.985),(s*.016,.9)],.003,'#f0ece0',c.m('pants')) for s in(-1,1)];c.legs(jog(1.08,.74,1.04));sneaker(c,'#d9983a','#f2efe6','#1f7f80');c.puff(.012,'top','sleeve');c.puff(.012,'foot')
    c.scalp(fr=34,side=10,back=-18);c.fade(.034,c.curl('#1c1511'),box=.6);return c
@who
def manzi():
    c=Char('manzi','mShirt','deep',h=.8,**dict(KID,head=1.34,legs=.93));D='#0f5a34';Y='#e0b23c';t=c.m('top');S=c.m('sleeve');c.fill(t|S,D,.6);c.fill(c.m('collar'),D,.6);c.fill(c.m('inner'),c.sk,.4);c.line([(-.075,1.5),(0,1.41),(.075,1.5)],.009,Y,t|c.m('collar'));[c.line([(s*.17,1.4),(s*.135,1.2),(s*.155,.92)],.006,Y,t) for s in(-1,1)];c.fill(S&(c.b.arm>.31)&(c.b.arm<.345),Y,.5);tee(c,.345,.7);c.rect(-.2,.885,.2,.9,Y,t)
    c.line([(-.2,1.0),(.2,1.0)],.0,Y,t);c.fill(c.m('pants'),D,.6);[c.line([(s*.165,.95),(s*.172,.6)],.007,Y,c.m('pants')) for s in(-1,1)];c.line([(-.22,.575),(.22,.575)],.006,Y,c.m('pants'));shorts(c,.56,.4,D);P=c.m('pants');c.fill(P&(c.y<.385)&(c.y>.365),Y,.3);c.fill(P&(c.y<.35)&(c.y>.335),Y,.3);sneaker(c,'#2f5fa8','#e8c23a','#e8c23a');c.puff(.012,'foot');c.scalp(fr=34,side=8,back=-22)
    # a football under the arm
    ph=(1+5**.5)/2;ic=np.array([v for a in(-1,1) for b in(-ph,ph) for v in((0,a,b),(a,b,0),(b,0,a))],float);ic/=np.linalg.norm(ic[0]);yy,xx=np.mgrid[0:128,0:128]/127.;t,f=yy*math.pi,xx*2*math.pi;dv=np.stack([np.sin(t)*np.sin(f),np.cos(t),np.sin(t)*np.cos(f)],-1);dd=np.sort(dv@ic.T,-1)[...,::-1];im=np.zeros((128,128,3))+242;im[(dd[...,0]-dd[...,1]<.02)&(dd[...,0]<.93)]=120;im[dd[...,0]>.925]=26
    p,d,side,fw,b=c.hand(1);q=p-d*.02+np.array([-.085,-.02,.05]);c.ball(q,.108,b,c.cell(im),18,uvk=1.);return c
@who
def inezakid():
    c=Char('inezakid','mShirt','brown',h=.82,**dict(KID,head=1.32,legs=.95));Y='#d49a3a';sweater(c,Y);t=c.m('top');c.decal(art(200,130,hills),0,1.23,.21,t);c.fill(t&(c.y<.945),'#b07c26',.8);c.fill(c.m('collar'),'#b07c26',.5);c.fill(c.m('inner'),Y,.3);c.fill(c.m('pants'),'#5f83ab',.9);f=art(120,160,flower);[c.decal(f,s*.1,.5,.085,c.m('pants')) for s in(-1,1)];seams(c,'#c9a45c',.93);c.legs(lambda y:np.interp(y,[.05,.12,.3,.5,.86],[.84,.84,.94,.98,1]));c.fill(c.m('pants')&(c.y<.165)&(c.y>.115),'#a9c0d9',.6);c.skinny(c.m('pants')&(c.y<.1));sneaker(c,'#8a5236','#f2ece0','#6f4028');c.puff(.008,'top','sleeve')
    c.scalp(fr=36,side=2,back=-36,rows=7);k=c.curl('#1f1612',.8);r=c.rope('#1f1612')
    for s in(-1,1):
        d=c.dirv(s*1.25,math.radians(56));p=c.b.hc+d*(c.b.srad(d)+.035);c.ball(p,.05,5,k,14,noise=.09);[c.ball(p+np.array([rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1)])*.032,rng.uniform(.02,.028),5,k,7) for _ in range(12)];h=[(s*x,-6) for x in(1.15,)];locs(c,h,.13,.0065,r,out=.01,down=1.,bead=c.col('#e0b23c') if s<0 else len(c.cells)-1)
    g=c.cell(weave('#a8672f','#8a5226','#c08a4a'));b=c.col('#7a4826');cross(c,b,sd=1);hip(c,g,1,[.2,.17,.08],flap=b);lips(c,a=.3);return c
@who
def shema():
    c=Char('shema','mShirt','brown',h=.665,**dict(KID,head=1.5,legs=.87));t=c.m('top');S=c.m('sleeve');A=t|S|c.m('collar');c.fill(A,'#f6eee0',.4);c.stripes(A,'#e2703a',.034,.48);c.fill(c.m('inner'),c.sk,.3);tee(c,.36,.7);J='#466a94';bib=(c.y<1.12)&t|t&c.fr&(abs(c.x)<.1)&(c.y<1.33)|t&~c.fr&(abs(c.x)<np.interp(c.y,[1.1,1.42],[.16,.03]))&(c.y<1.42);c.fill(bib,J,.8);K='#c9a45c'
    [c.line([(s*.09,1.32),(s*.1,1.42),(s*.105,1.5)],.016,J,t|c.m('collar')) for s in(-1,1)];[c.line([(s*.09,1.32),(s*.0901,1.32)],.012,'#d8ae4a',t) for s in(-1,1)];c.line([(-.1,1.12),(-.1,1.33),(.1,1.33),(.1,1.12)],.002,K,t);c.pocket(0,1.23,.11,.1,K,t,flap=False);c.line([(-.2,1.07),(.2,1.07)],.0022,K,t);c.line([(-.2,1.045),(.2,1.045)],.0022,K,t);c.fill(c.m('pants'),J,.9);seams(c,K,.93);c.legs(lambda y:np.interp(y,[.05,.14,.3,.5,.86],[1.02,1.05,1.08,1.05,1.02]));c.fill(c.m('pants')&(c.y<.17)&(c.y>.1),'#8fabc9',.6);leather(c,'#4a4a48','#2a2623');c.puff(.012,'foot')
    c.scalp(fr=36,side=3,back=-30);c.shell(lambda p,e:.024+.012*sst(.5,1.2,np.array(e)),c.curl('#241812',.8),fr=36,side=5,back=-28,bump=.006,m=15,tap=4);b=c.col('#8a8256');cross(c,b,sd=1);hip(c,b,1,[.2,.17,.08],flap=c.col('#7c744b'));p,d,side,fw,bn=c.hand(-1);k=c.col('#4a3a2c');g=c.col('#cfe3ec');q=p+d*.17;c.tube([p-d*.02,p+d*.11],.008,bn,k,6);c.ring(q,.056,.007,bn,c.col('#8f9498'),axis=side,n=20);c.ball(q,[.004,.054,.054] if abs(side[0])>.6 else [.054,.004,.054],bn,g,14);return c
