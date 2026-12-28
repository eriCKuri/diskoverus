# A modern saloon of our own (no real make or badge). Also carries the flat pieces the police lettering is painted on.
# run: python3 saloon.py  -> adds "saloon" to explore/kigali/fleet.json
import json,os,base64,numpy as np
from body import *
from cars3 import cabin
BK,SV,GR='#0c0e10','#c3c8cc','#24282b'
def saloon():
    L,W,H=4.86,1.84,1.46;R=.335;zf,zr=1.42,-1.38
    s=Car([(2.26,.24),(2.375,.32),(2.42,.45),(2.425,.58),(2.40,.70),(2.32,.775),(2.05,.845),(1.60,.915),(1.10,.965),(.5,.985),(-.4,.995),(-1.2,1.02),(-1.75,1.045),(-2.10,1.055),(-2.30,1.045),(-2.385,.99),(-2.40,.80),(-2.425,.56),(-2.39,.36),(-2.24,.25),(-1.95,.20),(-.8,.17),(.8,.17),(1.95,.19)],
      [(.80,.17),(.865,.22),(.893,.36),(.905,.52),(.918,.68),(.915,.78),(.885,.90),(.82,.985),(.66,1.035),(.35,1.06),(0,1.068)],
      [(0,2.425),(.42,2.405),(.68,2.335),(.83,2.19),(.895,1.95),(.915,1.5),(.915,.6),(.915,-.6),(.915,-1.4),(.90,-1.95),(.845,-2.24),(.70,-2.37),(.40,-2.415),(0,-2.425)],H,L,W,h=.0125,kr=.075,kp=.09,ridge=[(.775,.028,.012)],arch=[(zf,R,.375),(zr,R,.375)])
    s.yi=.86;s.seal=.022
    s.join(s.shape([(1.16,.86),(1.02,.975),(.60,1.225),(.22,1.390),(-.02,1.440),(-.35,1.458),(-.75,1.440),(-1.10,1.375),(-1.50,1.225),(-1.84,1.075),(-2.0,1.02),(-1.8,.8),(0,.7)],
      [(.86,.72),(.852,.94),(.80,1.08),(.715,1.24),(.63,1.36),(.52,1.425),(.30,1.452),(0,1.458)],[(0,1.20),(.42,1.17),(.70,1.05),(.82,.80),(.85,.3),(.85,-.7),(.80,-1.4),(.66,-1.80),(.34,-1.96),(0,-1.99)],.06,.09),.05)
    s.hollow(.50,.045,1.02,-1.35)
    # doors' glass, with a black post between them
    s.side(spline([(.86,1.010),(.56,1.185),(.24,1.320),(.02,1.365),(-.17,1.372),(-.205,1.015)],4)if 0 else np.vstack([spline([(.90,1.005),(.60,1.160),(.30,1.292),(.08,1.345),(-.16,1.368)],4,False),[(-.205,1.360),(-.215,1.010)]]),.10)
    s.side(np.vstack([[(-.315,1.010),(-.30,1.366)],spline([(-.36,1.370),(-.72,1.350),(-1.02,1.275),(-1.17,1.195),(-1.24,1.120),(-1.20,1.050)],4,False)]),.10)
    s.end(spline([(0,1.015),(.42,1.01),(.68,1.00),(.735,1.03),(.67,1.17),(.585,1.30),(.50,1.368),(.34,1.395),(0,1.405)],6,False),1,2.45)
    s.end(spline([(0,1.10),(.40,1.095),(.62,1.095),(.66,1.125),(.60,1.24),(.52,1.33),(.40,1.365),(0,1.38)],6,False),-1,1.75)
    # lower grille and the two side mouths really go in
    x,y,z=s.ax
    for P in([(-.55,.30),(.55,.30),(.60,.345),(.50,.415),(-.50,.415),(-.60,.345)],[(.62,.33),(.80,.35),(.82,.46),(.76,.475),(.645,.415)]):s.cut=np.minimum(s.cut,smax(poly(s.X,s.Y2,spline(P)).T[:,:,None],np.maximum((2.22-z)[None,None,:],-(s.B+.09)),.012))
    s.build(15000);g=.0065
    # shut lines, handles, sills
    s.ribbon('s',[(.86,1.0),(.89,.80),(.90,.52),(.84,.30),(-.18,.28),(-.255,.32),(-.26,1.0)],g,BK,step=.05)
    s.ribbon('s',[(-.26,.32),(-.32,.28),(-.92,.28),(-1.02,.42),(-1.05,.62),(-1.18,.80),(-1.22,1.03)],g,BK,step=.05)
    for q in(-.06,-1.0):s.rbox((.918,.865,q),(.022,.026,.17),.010,None,both=True,layer='paint')
    s.ribbon('s',[(.98,.225),(-.96,.225)],.055,GR,off=.006);s.ribbon('s',[(.90,1.000),(-.20,1.003),(-1.20,1.040)],.014,SV,off=.006,step=.06)
    s.ribbon('t',[(.735,2.20),(.78,1.75),(.80,1.25),(.74,1.13)],g,BK,step=.05);s.ribbon('t',[(0,2.275),(.45,2.262),(.735,2.20)],g,BK,step=.05)
    s.ribbon('t',[(.70,-1.85),(.735,-2.05),(.70,-2.30)],g,BK,step=.05)
    # face: a wide slatted grille running into the lamps
    s.fill('f',spline([(-.56,.655),(0,.640),(.56,.655),(.60,.70),(.54,.755),(0,.765),(-.54,.755),(-.60,.70)],4),'#0b0d0f',.004,.045,both=False)
    for yy in(.662,.690,.718,.746):s.ribbon('f',[(-.545,yy+.004),(0,yy),(.545,yy+.004)],.008,SV,off=.012,both=False,step=.05)
    lp=spline([(.575,.660),(.70,.665),(.82,.700),(.872,.752),(.80,.778),(.68,.772),(.585,.752)],4);s.fill('f',lp,'#12161a',.005,.035)
    s.ribbon('f',[(.60,.678),(.71,.684),(.80,.712),(.845,.745)],.014,'#ffffff',off=.012,layer='light',step=.03)
    for q in(.655,.755):P,N=s.proj('f',[(q,.728)],.004);d=np.array([0,0,1.]);s.cyl(P[0]-d*.02,P[0]+d*.012,.030,'#9aa4aa',16,both=True);s.cyl(P[0],P[0]+d*.017,.020,'#f6fbff',14,'light',True)
    s.rbox((0,.355,2.225),(1.2,.13,.02),.004,'#070809')
    for yy in(.325,.36,.395):s.rbox((0,yy,2.30),(1.06,.007,.02),.002,'#2e3337')
    s.rbox((.72,.40,2.16),(.22,.17,.02),.004,'#070809',both=True)
    s.ribbon('f',[(-.70,.262),(0,.255),(.70,.262)],.030,GR,off=.012,both=False,step=.06)
    # tail: two part lamps, dark strip, reflectors, trim round the pipes
    s.fill('b',spline([(.44,.805),(.62,.800),(.80,.815),(.862,.88),(.82,.925),(.62,.925),(.46,.905)],4),'#4a0808',.005,.035)
    for yy,w in((.832,.018),(.868,.022),(.900,.012)):s.ribbon('b',[(.49,yy),(.65,yy),(.815,yy+.006)],w,'#ff2412',off=.012,layer='light',step=.04)
    s.ribbon('b',[(.50,.850),(.80,.853)],.007,'#ffd9c8',off=.013,layer='light',step=.05)
    s.ribbon('s',[(-2.16,.875),(-2.30,.880)],.050,'#7d0f0f',off=.006,step=.04)
    s.ribbon('b',[(.52,.420),(.78,.425)],.018,'#b01510',off=.006,step=.05)
    s.fill('b',spline([(-.62,.265),(0,.255),(.62,.265),(.68,.32),(.60,.355),(0,.36),(-.60,.355),(-.68,.32)],4),'#101214',.004,.05,both=False)
    s.ribbon('b',[(.46,.305),(.62,.308)],.036,SV,off=.010,step=.04);s.ribbon('b',[(.48,.305),(.60,.308)],.022,'#050505',off=.014,step=.04)
    s.fill('b',[(-.30,.66),(.30,.66),(.30,.79),(-.30,.79)],GR,.004,.06,both=False)
    # mirrors, wipers, aerial
    s.rbox((.985,1.035,.70),(.20,.115,.10),.045,None,both=True,layer='paint');s.rbox((.985,1.035,.647),(.165,.088,.006),.002,'#8fa3b0',both=True);s.cyl((.84,.985,.72),(.94,1.01,.71),.018,BK,8,both=True)
    s.ribbon('f',[(-.50,1.035),(.04,1.045)],.014,BK,off=.012,both=False);s.ribbon('f',[(.10,1.035),(.60,1.055)],.014,BK,off=.012,both=False)
    cabin(s,.97,.66,-.10,c='#2b2f33',o='#3a4046')
    s.rbox((0,.66,-.98),(1.24,.17,.50),.06,'#2b2f33');s.rbox((0,.94,-1.24),(1.24,.54,.14),.06,'#2b2f33',-.26);s.pbox((0,1.02,-1.55),(1.24,.02,.42),'#1b1d1f')
    for q in(.36,-.36):s.rbox((q,1.24,-1.31),(.24,.13,.08),.035,'#2b2f33',-.2)
    # where the lettering goes: flat maps laid on the body. uv: side = (z,y), top = (x,z), tail = (x,y)
    D=[]
    def lay(k,x0,x1,y0,y1,nx,ny,uv,off=.0045,flip=1,mask=None):
        U=np.array([(x,y) for y in np.linspace(y0,y1,ny+1) for x in np.linspace(x0,x1,nx+1)]);P,N=s.proj(k,U,off);I=[]
        for j in range(ny):
            for i in range(nx):
                a=j*(nx+1)+i;c=U[[a,a+1,a+nx+1,a+nx+2]].mean(0)
                if mask is not None and (mask(c) or abs(N[[a,a+1,a+nx+1,a+nx+2]].mean(0)[0])<.40):continue
                I+=[[a,a+1,a+nx+1],[a+1,a+nx+2,a+nx+1]]
        for m in((1,-1) if k=='s' else(1,)):
            p=P*[m,1,1];n=N*[m,1,1];i=np.array(I);f=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);bad=(f*n[i].sum(1)).sum(1)<0;i=i.copy();i[bad]=i[bad][:,[0,2,1]]
            t=(U-[x0,y0])/[x1-x0,y1-y0]
            if k=='s' and m==1:t[:,0]=1-t[:,0]                       # reads left to right on both sides
            if k=='b':t[:,0]=1-t[:,0]
            if k=='t':t[:,1]=1-t[:,1]                              # the bonnet reads from the front
            u0,v0,u1,v1=uv[0] if m==1 else uv[-1];D.append((p,n,np.c_[u0+t[:,0]*(u1-u0),v0+t[:,1]*(v1-v0)],i))
    ar=lambda c:min(np.hypot(c[0]-zf,c[1]-R),np.hypot(c[0]-zr,c[1]-R))<.392
    lay('s',-2.10,2.10,.24,.985,84,15,[(0,.75,1,1),(0,.5,1,.75)],mask=ar)
    lay('t',-.52,.52,1.42,1.92,13,6,[(0,.25,.5,.5)]);lay('b',-.40,.40,.925,1.03,10,3,[(.5,.25,1,.5)])
    return s,[[.80,R,zf,R,.215],[.80,R,zr,R,.215]],D
if __name__=='__main__':
    s,w,D=saloon();o=pack(s,w,True);b=lambda a:base64.b64encode(a.tobytes()).decode();P=np.vstack([d[0] for d in D]);N=np.vstack([d[1] for d in D]);U=np.vstack([d[2] for d in D]);I=[];k=0
    for d in D:I.append(d[3]+k);k+=len(d[0])
    o['decal']={'p':b((P*4000).round().astype(np.int16)),'n':b((N*127).round().astype(np.int8)),'u':b((U*65535).round().clip(0,65535).astype(np.uint16)),'i':b(np.vstack(I).astype(np.uint16))};print('decal',len(P))
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../explore/kigali/fleet.json');F=json.load(open(f));F['saloon']=o;json.dump(F,open(f,'w'),separators=(',',':'));print('fleet',os.path.getsize(f)//1024,'KB')
