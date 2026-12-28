from people import *
pale='#e2b294';fair='#d9a483';olive='#c48f69';asian='#dcae88';tan='#b07c58';mix='#99694a'
def strand(c,a,b=None):
    a=hx(a);b=hx(b) if b else a*1.5;n=cv2.GaussianBlur(rng.rand(1,44),(0,0),1.1);n=(n-n.min())/(n.max()-n.min());im=np.repeat((a*(.62+.5*n[...,None])+(b-a)*(n[...,None]>.8)*.5),46,0);return c.cell(np.clip(im,0,255))
def cap(c,k,th=.010,fr=36,side=6,back=-32,col=None):c.scalp(col,fr=fr,side=side,back=back);c.shell(lambda p,e:th,k,fr=fr,side=side,back=back,tap=3)
def fringe(c,k,L=30,r=.0125,w=.75,n=13,to=16,sweep=0.):     # hair over the forehead, following the skull
    for i in range(n):
        ph=(i/(n-1)*2-1)*w;e1=to+rng.uniform(-4,5);P=[]
        for t in np.linspace(0,1,6):a=ph*(.35+.65*t)+sweep*t;d=c.dirv(a,math.radians(66+(e1-66)*t));P.append(c.b.hc+d*(c.b.srad(d)+.012+.008*math.sin(t*3.1)))
        c.tube(P,r,5,k,5,taper=.45)
def mane(c,k,L,r=.014,n=17,rows=(.05,.25,.45,.65),part=1.25,back=-26,jit=.12,down=.95,k2=None,q=.0):
    P=ring_pts(rows,n,fr=36,side=4,back=back);locs(c,P if not k2 else [p for i,p in enumerate(P) if i%4],L,r,k,out=.012,down=down,part=part,jit=jit,n=7);k2 and locs(c,P[::4],L,r*1.05,k2,out=.014,down=down,part=part,jit=jit,n=7)
def curls(c,k,n,r=(.016,.024),th=(.006,.03),el=(10,90),k2=None,ph=None):
    for i in range(n):
        p=rng.uniform(-math.pi,math.pi) if ph is None else rng.uniform(*ph);lo=c.line_el(p,34,8,-22);e=max(rng.uniform(*el),lo+2);d=c.dirv(p,math.radians(e));c.ball(c.b.hc+d*(c.b.srad(d)+rng.uniform(*th)),rng.uniform(*r),5,k2 if k2 is not None and i%3==0 else k,6)
def spikes(c,k,n=60,L=.05,r=.012,up=.5):
    for i in range(n):
        p=rng.uniform(-math.pi,math.pi);lo=c.line_el(p,36,12,-18);e=rng.uniform(lo+4,88);d=c.dirv(p,math.radians(e));f=c.dirv(p,math.radians(max(e-34,lo-6)));a=c.b.hc+d*(c.b.srad(d)+.004);b=c.b.hc+d*(c.b.srad(d)+.022);z=c.b.hc+f*(c.b.srad(f)+.02+.012*rng.rand());c.tube([a,b,(b+z)/2+d*.008,z],r,5,k,5,taper=.35)
def phones(c,g='#33373d',h='#7f8690'):
    g=c.col(g);h=c.col(h);nk=c.b.rest[4]+np.array([0,.01,.012]);c.ring(nk,.092,.011,3,g,axis=(0,1,-.25),n=22,a0=.55,a1=5.73)
    for s in(-1,1):p=nk+np.array([s*.055,-.028,.083]);c.ball(p,[.03,.034,.02],3,g,10);c.ball(p+np.array([0,0,.012]),[.022,.026,.014],3,h,10)
def rips(c,ys,col=None):
    for s,y in ys:c.rect(s*.1-.04,y-.014,s*.1+.04,y+.014,c.sk if col is None else col,c.m('pants'));[c.line([(s*.1-.04,y+o),(s*.1+.04,y+o)],.0016,'#cfd8e0',c.m('pants')) for o in(-.006,.006)]
def splash(c,mask,cols,n=140,r=.03):
    u,v=c.around()
    for i in range(n):q=mask&(((u-rng.uniform(-.5,.5))/r)**2+((v-rng.uniform(.4,1.6))/(r*rng.uniform(.5,1.1)))**2<1);c.tint(q,cols[i%len(cols)],.85)
def patch(c,mask,cols,p=.075):
    u,v=c.around();a=np.floor(u/p).astype(int);b=np.floor(v/p).astype(int);C=np.array([hx(x) for x in cols]);o=C[(a*3+b*5+(a*b)%3)%len(cols)];d=np.clip(1+(c.b.det-1)*.6,.6,1.4)[...,None];c.T=np.where(mask[...,None],o*d,c.T).astype(np.float32)
def dino(im):
    P=lambda *a:np.array(a,np.int32);g=rgba('#4f9a4a');cv2.ellipse(im,(100,110),(46,34),0,0,360,g,-1);cv2.fillPoly(im,[P((60,100),(6,128),(66,136))],g);cv2.polylines(im,[P((128,92),(142,62),(140,44))],False,g,22);cv2.ellipse(im,(154,38),(24,14),0,0,360,g,-1);[cv2.line(im,(x,130),(x,168),g,17) for x in(82,120)];[cv2.fillPoly(im,[P((x,y),(x+16,y-2),(x+6,y-16))],rgba('#e8893a')) for x,y in((58,90),(76,80),(96,78),(116,74),(120,52))];cv2.circle(im,(158,34),4,rgba('#16181a'),-1)
def fox(im):
    P=lambda *a:np.array(a,np.int32);o,w,k=rgba('#d8652a'),rgba('#f6ecd9'),rgba('#33211a');cv2.fillPoly(im,[P((18,14),(66,46),(134,46),(182,14),(176,92),(100,168),(24,92))],o);cv2.fillPoly(im,[P((24,92),(78,96),(100,168))],w);cv2.fillPoly(im,[P((176,92),(122,96),(100,168))],w);cv2.circle(im,(70,86),8,k,-1);cv2.circle(im,(130,86),8,k,-1);cv2.circle(im,(100,160),10,k,-1)
def zeros(im):[cv2.putText(im,'00',(18,110),cv2.FONT_HERSHEY_DUPLEX,4.0,rgba(q),t) for q,t in(('#c8472f',24),('#1f2f55',12))]
def swirl(im):
    cs=['#e2574c','#3a7fc0','#e8b53a','#4f9a6a','#8a5aa8']
    for i in range(10):a=i*.628;cv2.ellipse(im,(int(100+48*math.cos(a)),int(100+48*math.sin(a))),(38,13),math.degrees(a),0,360,rgba(cs[i%5]),-1)
    cv2.circle(im,(100,100),16,rgba('#2a2f3a'),-1)
S=lambda **k:dict(k,nose=1.)
VIS=[]
def who(f):VIS.append(f);return f
# ============================================================ men
@who
def marcus():
    c=Char('marcus','mHood','brown',face='mCasual',h=1.02,smile=.3);O='#66703f';c.fill(c.m('top','sleeve'),O,.8);c.fill(c.m('collar','inner'),'#232427',.6);t=c.m('top');[c.pocket(s*.115,1.28,.09,.1,'#30361d',t) for s in(-1,1)];c.fill(t&(c.y<.955),'#34381f',.8);c.fill(c.m('inner')&(c.y<.95),'#ecebe4',.5);c.fill(c.m('sleeve')&(c.b.arm>.94),'#34381f',.8);c.fill(c.m('pants'),'#33353a',.7);cargo(c,'#2c2e32',.6);c.legs(jog(1.08,.74));sneaker(c,'#dcdcd8','#e8e8e3','#b5b8ba');c.puff(.008,'top','sleeve')
    c.scalp(fr=34,side=8,back=-28,rows=8);r=c.rope('#1c1613');locs(c,[(3.14+x,-6) for x in(-.35,-.12,.12,.35)],.06,.007,r,out=.012,down=.9);beard(c,'#17110d',.75);k=c.col('#26282b');[c.strap(q,.013,k) for q in([(1.468,.95),(1.39,.72),(1.28,.35),(1.2,.05),(1.12,-.5),(1.08,-1.2)],[(1.468,.95),(1.4,2.35),(1.28,2.8),(1.15,3.58),(1.09,4.38),(1.08,5.08)])];c.box(c.surf(1.2,.12,.03),[.21,.095,.055],2,k,yaw(.1)@np.array([[.86,.5,0],[-.5,.86,0],[0,0,1.]]),bev=.4);return c
@who
def liam():
    c=Char('liam','mCasual',fair,h=1.0,smile=.4,nose=1.);c.open(.07);O='#a8502f';c.fill(c.m('top','sleeve','collar'),O,.55);T=c.m('top');[c.pocket(s*.115,1.3,.085,.095,'#6f3018',T) for s in(-1,1)];c.bare(.74);c.skinny(c.m('sleeve')&(c.b.arm>.74));c.fill(c.m('inner'),'#eee2cb',.5);front(c,'#eee2cb',graphic(['#c0563a','#2f6f6a','#d49b2a'],9),w=.12);c.fill(c.m('pants'),'#5a7fa6',.9);seams(c,'#c9a45c');rips(c,[(1,.52),(-1,.48),(1,.68)]);c.fill(c.m('pants')&(c.y<.16)&(c.y>.1),'#9db8d2',.6);c.legs(jog(.92,.86));leather(c,'#8a6238');beard(c,'#5a3a22',.55)
    k=strand(c,'#5f3f27','#8a5f3a');cap(c,k,.014,side=2,back=-34,col='#5a3b25');bun(c,k,.036);c.glasses('#8a6a3a',.0205);b=c.col('#4a2e1b');bracelets(c,1,[b,b]);bracelets(c,-1,[b]);return c
@who
def kenji():
    c=Char('kenji','mSuit',asian,h=.99,smile=.4,nose=.7);L=islands(dict(i=c.b.i,u=c.b.u,p=c.b.p));c.drop=np.isin(L[c.b.i[:,0]],[24,25]);c.fill(c.m('top','sleeve'),'#2b3a5c',.9);I=c.m('inner');c.fill(I,'#b4b7bb',.2);T=c.m('top');[c.line([(s*.058,1.5),(s*.105,1.36),(s*.006,1.19)],.0026,'#161f36',T) for s in(-1,1)];c.fill(c.m('pants'),'#646c48',.4);c.legs(jog(.92,.8));sneaker(c,'#e6e6e2','#efefea','#d0d2d2');k=strand(c,'#1b1a1c','#4a4a50');c.scalp('#2c2b2d',fr=38,side=10,back=-24);c.shell(lambda p,e:.024*float(sst(.1,.9,np.array(e))),k,fr=40,side=14,back=-10,tap=5);fringe(c,k,w=.5,n=7,to=42,sweep=.5);pack_(c,c.col('#4c525a'),c.col('#3d4249'),c.col('#3a3f46'),.95);return c
@who
def mateo():
    c=Char('mateo','mCasual',tan,h=1.03,smile=.2,nose=.6);c.open(.065);A=c.m('top','sleeve');c.plaid(A,'#9a4438','#26304f','#d8b9a0',.095);c.fill(c.m('collar'),'#e6d6b4',.9);t=c.m('top');[c.line([(s*.068,1.44),(s*.06,1.0)],.007,'#e6d6b4',t) for s in(-1,1)];[c.pocket(s*.115,1.3,.09,.1,'#3a1c1c',t) for s in(-1,1)];c.fill(c.m('inner'),'#46484a',.5);front(c,'#46484a');c.fill(c.m('pants'),'#5a5145',.8);[c.line([(s*.05,.66),(s*.15,.66),(s*.15,.36),(s*.05,.36)],.0025,'#8f8166',c.m('pants')) for s in(-1,1)];leather(c,'#a5713f','#3a2a1c');c.puff(.012,'foot');c.puff(.01,'top','sleeve','collar');c.scalp('#1d1714',fr=34,side=6,back=-24);beard(c,'#1a130f',.7);c.ring(c.b.rest[4]+np.array([0,-.035,.012]),.066,.0025,4,c.col('#c4c8cc'),axis=(0,1,.35),n=20);return c
@who
def arthur():
    c=Char('arthur','mCasual',pale,hair='#b9b6b1',h=.98,smile=.4,nose=1.);c.open(.05);Y='#c4933f';A=c.m('top','sleeve');c.fill(A,Y,.45);c.knit(A);c.fill(c.m('collar','inner'),'#a9c3de',.5);front(c,'#a9c3de',paint=lambda im,x,y:im*np.where(abs(x)<.0015,.7,1)[...,None]);t=c.m('top');[c.line([(s*.066,1.44),(s*.06,1.0)],.009,'#9a7029',t) for s in(-1,1)];[c.line([(.064,y),(.0645,y)],.0065,'#5a3a1c',t) for y in(1.06,1.13,1.2,1.27)];c.fill(c.m('pants'),'#2c3850',.8);seams(c,'#161b26');leather(c,'#6b3a22');k=strand(c,'#a9a6a1','#dedbd6');c.scalp('#a8a5a0',fr=42,side=6,back=-30);c.shell(lambda p,e:.020*float(sst(.0,.9,np.array(e)))+.004,k,fr=44,side=8,back=-24,tap=5);mou(c,'#b9b5ae',.9,.034,.0075);c.glasses('#4a3a2a',.021);b=c.col('#7a4526');cross(c,b,sd=-1);hip(c,b,-1,[.29,.23,.1],flap=c.col('#8a5230'));return c
# ============================================================ women
F=dict(face='wSuit',xs=.9)
@who
def aisha():
    c=Char('aisha','mCasual','warm',h=.97,fem=.8,smile=.5,**F);c.open(.078);L='#c3a4dc';A=c.m('top','sleeve','collar');c.fill(A,L,.3);u,v=c.around();q=abs((v/.062)%1-.5)*2;c.T=np.where(A[...,None],c.T*(1.06-.34*sst(.72,1,q))[...,None],c.T).astype(np.float32);I=c.m('inner');c.fill(I,'#f4f1ea',.4);c.skinny(I&(c.y<1.08));front(c,'#f4f1ea',below=(1.085,c.sk));c.fill(c.m('pants'),'#8fa88a',.5);cargo(c,'#84a07f',.6,.12,.15);c.legs(jog(1.1,.72,1.05));sneaker(c,'#e8dccb','#f3efe6','#5f82ad');c.puff(.008,'foot');c.puff(.026,'top','sleeve','collar',f=lambda p:sst(1.0,1.05,p[:,1]))
    c.scalp(fr=36,side=2,back=-34,rows=9);k=c.curl('#2e1f17',.9);d=c.dirv(3.14,math.radians(76));p0=c.b.hc+d*(c.b.srad(d)+.045);c.ball(p0,.062,5,k,14,noise=.08)
    for i in range(34):v=rng.randn(3);v/=np.linalg.norm(v);c.ball(p0+v*.055,rng.uniform(.018,.028),5,k,6)
    hoops(c,c.col('#d8ae4a'),.017);b=c.col('#cbb594');cross(c,b,sd=-1);hip(c,b,-1,[.2,.15,.07],flap=c.col('#bfa884'));lips(c);return c
@who
def chloe():
    c=Char('chloe','mCasual',pale,h=.97,fem=.7,smile=.8,nose=1.,**F);c.open(.085);Y='#cf9a45';T=c.m('top','sleeve','collar');c.fill(T,Y,.35);c.knit(T);c.fill(c.m('inner'),'#efe4cf',.4);front(c,'#efe4cf',paint=lambda im,x,y:np.where((abs(x)<.0016)[...,None],im*.75,np.where(((abs(x)<.004)&(abs((y/.075)%1-.5)<.05))[...,None],im*.6,im)));t=c.m('top');[c.line([(s*.068,1.44),(s*.06,1.0)],.009,'#a5742a',t) for s in(-1,1)];c.fill(c.m('pants'),'#3f679a',.6);seams(c,'#c9a45c',.95);c.legs(lambda y:np.interp(y,[.05,.12,.3,.5,.8,.86],[1.3,1.28,1.2,1.08,1.02,1]));c.skinny(c.m('pants')&(c.y<.1));leather(c,'#94532d','#c08a55');c.puff(.012,'top','sleeve','collar');longer(c,1.0,.76,Y,.42,knit=True,trim='#a5742a')
    k=strand(c,'#8f4525','#c06a3a');cap(c,k,.012,side=2,back=-34,col='#7a3a20');bun(c,k,.05);locs(c,[(s*1.35,14) for s in(-1,1)]+[(s*1.0,30) for s in(-1,1)],.14,.0055,k,out=.01,down=.95,jit=.1);im=np.zeros((92,88,3))+hx('#eee4d0')
    for x,y,q in((20,30,'#d8573a'),(46,24,'#3f7f5a'),(68,40,'#d9a23a'),(30,58,'#3a6fa0'),(58,64,'#c0503a')):cv2.circle(im,(x,y),9,hx(q).tolist(),-1)
    held(c,1,None,c.cell(im),[.3,.34,.05],c.col('#e3d6bd'),drop=.12);lips(c,'#b5564a',.4);return c
@who
def maya():
    c=Char('maya','mCasual',tan,h=.96,fem=.9,smile=.2,nose=.6,**F);c.open(.075);A=c.m('top','sleeve','collar');c.fill(A,'#26272a',1.);t=c.m('top');[c.line(q,.0028,'#b9bcc0',t) for q in([(.075,1.43),(.062,1.0)],[(-.075,1.43),(-.062,1.0)],[(.09,1.33),(.15,1.24)],[(-.09,1.33),(-.15,1.24)],[(.1,1.12),(.16,1.08)],[(-.1,1.12),(-.16,1.08)])];ST=lambda im,x,y:np.where(((y/.026)%1<.42)[...,None],hx('#26282d'),im);c.fill(c.m('inner'),'#f1eee6',.4);front(c,'#f1eee6',paint=ST);c.fill(c.m('pants'),'#3d434d',.7);rips(c,[(1,.52),(-1,.52),(1,.7),(-1,.72)]);c.legs(jog(.84,.72,.96));f=c.m('foot')|(c.m('pants')&(c.y<.19));c.fill(f,'#1c1c1e',.7);c.puff(.008,'foot');k=strand(c,'#1d1816','#3d322d');cap(c,k,.014,side=2,back=-34);mane(c,k,.17,r=.012,n=17,rows=(.05,.25,.45),jit=.25,down=.85);fringe(c,k,w=.65,to=14);phones(c);lips(c,'#7a2f33',.5);return c
@who
def sofia():
    c=coatwoman('sofia',olive);k=strand(c,'#33211a','#6a4632');cap(c,k,.014,side=2,back=-34,col='#2c1c15');mane(c,k,.30,r=.014,n=19,rows=(.05,.22,.4),down=.93,jit=.1);return c
@who
def helen():
    c=Char('helen','mCasual',pale,hair='#c9c8c6',h=.95,fem=.5,smile=.8,nose=1.,xs=.92,face='wSuit');c.open(.06);V='#2b4470';t=c.m('top','collar');c.fill(t,V,.5);c.quilt(t);I=c.m('inner','sleeve');c.fill(I,'#f1ece0',.4);c.stripes(I,'#26355a',.045,.36);sh=c.m('top')&(abs(c.x)>.158)&(c.y>1.3);c.fill(sh,'#f1ece0',.4);c.stripes(sh,'#26355a',.045,.36);front(c,'#f1ece0',paint=lambda im,x,y:np.where(((y/.045)%1<.36)[...,None],hx('#26355a'),im));[c.line([(s*.064,1.44),(s*.058,1.0)],.0045,'#16233f',c.m('top')) for s in(-1,1)];c.fill(c.m('pants'),'#cdb795',.5);c.fill(c.m('pants')&(c.y<.2)&(c.y>.15),'#d9c6a6',.5);c.skinny(c.m('pants')&(c.y<.15));c.legs(lambda y:np.interp(y,[.05,.15,.16,.4,.86],[.62,.64,.98,.98,1]));leather(c,'#cfc0a4','#eee9de');c.puff(.018,'top','collar',f=lambda p:sst(.16,.14,abs(p[:,0])))
    k=strand(c,'#b5b3b0','#efeeec');cap(c,k,.012,side=0,back=-32,col='#a9a7a4');spikes(c,k,70,r=.0125);b=c.col('#8a4a28');cross(c,b,sd=1);hip(c,b,1,[.24,.19,.09],flap=c.col('#a5592f'));hoops(c,c.col('#e6dfd0'),.006);lips(c,'#b5605a',.4);return c
def coatwoman(n,sk):
    c=Char(n,'wSuit',sk,h=1.0,smile=.4,nose=.7);B0='#c09a68';c.fill(c.m('top','sleeve'),B0,.6);t=c.m('top');I=c.m('inner');G2='#1f6b48';c.fill(I,G2,.5);o=t&c.fr&(abs(c.x)<np.interp(c.y,[.84,1.0,1.12,1.5],[.075,.06,.045,.04]));c.fill(o,G2,.6);c.fill(o&(c.y<1.02),'#efe6d4',.7);c.fill(I&(abs(c.x)>.4),B0,.6);[c.line([(s*.05,1.5),(s*.115,1.34),(s*.05,1.13),(s*.07,.84)],.0032,'#8a683c',t) for s in(-1,1)];[c.line([(s*.11,y),(s*.1105,y)],.0085,'#5a3a1c',t) for s in(-1,1) for y in(1.05,1.17)];k=c.cell(np.clip(hx(B0)*(1+rng.randn(46,44,1)*.03),0,255));coat(c,.985,.5,k,gap=.40,off=.016);c.fill(c.m('pants'),'#efe6d4',.8);c.legs(lambda y:np.interp(y,[.05,.3,.5,.86],[1.12,1.05,1,1]));leather(c,'#a8643a')
    g=c.col('#1c1a18');e=c.surf(1.3,0,.012);[c.ball(e+np.array([s*.026,0,0]),[.022,.02,.006],2,g,10) for s in(-1,1)];b=c.col('#a5592f');held(c,-1,None,b,[.32,.24,.13],c.col('#7d4122'),flap=c.col('#9a5029'),drop=.1);hoops(c,c.col('#d8ae4a'),.007);lips(c,'#a5423f',.55);return c
# ============================================================ teens
@who
def jordan():
    c=Char('jordan','mHood','deep',face='mCasual',h=.95,head=1.05,xs=.95,kid=.3,smile=.4);O='#33807c';t=hoodie(c,O,'#296965');c.fill(c.m('inner')&(c.y<.95),'#ece8dd',.5);c.line([(0,1.42),(0,1.415)],.02,O,t);c.decal(graphic(['#e2d6a8','#e2d6a8'],8),0,1.25,.16,t);[c.line([(s*.03,1.44),(s*.034,1.33)],.004,'#e0dcc8',t) for s in(-1,1)];c.line([(-.12,1.06),(-.075,1.14),(.075,1.14),(.12,1.06),(.12,.98)],.0035,'#1d504d',t);c.fill(c.m('pants'),'#c2ad84',.7);seams(c,'#98845c',.97);c.legs(jog(1.0,.86));sneaker(c,'#26272a','#f0eee6','#f0eee6');c.puff(.01,'top','sleeve');c.scalp();k=c.rope('#1f1713');locs(c,[(p,38) for p in(-.8,-.45,-.1,.25,.6,.9)]+[(p,8) for p in(-1.5,1.5,-1.9,1.9,-2.4,2.4,2.9,-2.9)],.1,.0078,k,out=.02,down=.8)
    bn=c.cell(np.stack([np.outer(np.ones(128),(.75+.3*(np.arange(128)%16<8)))]*3,2)*hx('#3c4e6b'));c.shell(lambda p,e:.013+.02*sst(.9,1.5,np.array(e)),bn,fr=44,side=24,back=-6);P=[]
    for i in range(29):ph=i/28*2*math.pi;d=c.dirv(ph,math.radians(c.line_el(ph if ph<math.pi else ph-2*math.pi,44,24,-6)+4));P.append(c.b.hc+d*(c.b.srad(d)+.008))
    c.tube(P,.0165,5,bn,7,cap=False,flat=.55,vk=1);pack_(c,c.col('#50565e'),c.col('#444a52'),c.col('#33383f'));p,d,side,fw,b=c.hand(-1);im=np.zeros((128,128,3))+hx('#34383d')
    for i in range(40):cv2.line(im,tuple(int(v) for v in rng.randint(0,128,2)),tuple(int(v) for v in rng.randint(0,128,2)),(hx('#59636b')).tolist(),1)
    cv2.ellipse(im,(64,64),(26,10),30,0,360,hx('#4f8fb0').tolist(),3);R=np.stack([fw,-d,side],1);q=p+d*.3+side*-.02;c.box(q,[.2,.76,.014],b,c.cell(im),R,bev=.3);w=c.col('#c9a878')
    for o in(-.27,.27):c.box(q+R@np.array([0,o,-.022]),[.15,.03,.02],b,w,R);[c.ball(q+R@np.array([x,o,-.036]),[.026,.026,.026],b,w,8) for x in(-.085,.085)]
    return c
@who
def hana():
    c=Char('hana','mCasual',asian,face='wSuit',h=.91,head=1.07,xs=.86,fem=.6,kid=.4,smile=.5,nose=1.);c.open(.075);c.fill(c.m('top','sleeve','collar'),'#8fafd0',.9);t=c.m('top');[c.decal(art(60,60,lambda im,q=q:(cv2.circle(im,(30,30),26,rgba(q),-1),cv2.circle(im,(30,30),12,rgba('#fbf3e6'),-1))),x,y,.045,t) for x,y,q in((.12,1.38,'#e88aa8'),(-.13,1.3,'#e8c23a'),(.14,1.12,'#7fc08a'),(-.12,1.1,'#e88aa8'))];c.fill(c.m('inner'),'#f6f2ec',.4);front(c,'#f6f2ec',graphic(['#e88aa8','#f0b0c0'],6),w=.09)
    P=c.m('pants');c.skinny(P);c.fill(P&(c.y>.62),'#26262b',.5);c.legs(lambda y:np.interp(y,[.05,.1,.2,.24,.3,.42,.6,.64,.86],[.9,.95,.98,.8,.7,.64,.72,.95,1]));c.fill(P&(c.y<.215),'#f3eef0',.6);y,x=np.mgrid[0:128,0:128];im=np.zeros((128,128,3))+hx('#31426f');im[(x%32<10)|(y%32<9)]=hx('#1f2a4a');im[(x%32==20)|(y%32==20)]=hx('#9fb4dc');im[:,::16]*=.7;coat(c,1.02,.66,c.cell(im),gap=0.,off=.012,flare=.05,n=44,tuck=True);sneaker(c,'#f3eaec','#fbf6f4','#e6a5b8');c.puff(.012,'foot');c.puff(.012,'top','sleeve')
    k=strand(c,'#dc7f9f','#f7bccb');cap(c,k,.016,side=2,back=-34,col='#c56a8a');mane(c,k,.13,r=.0145,n=19,rows=(.05,.25,.45),jit=.06,down=1.);fringe(c,k,w=.72,n=14,to=13);[c.ball(c.b.hc+c.dirv(s*1.0,.55)*(c.b.srad(c.dirv(s*1.0,.55))+.035),[.012,.007,.016],5,c.col('#7fa8e0') if s<0 else len(c.cells)-1,6) for s in(-1,1)];g=c.col('#7fc04a');cross(c,g,sd=-1,w=.007);p=c.surf(1.0,-.7,.04);c.ball(p,[.075,.06,.035],0,g,14);w=c.col('#fbfbf6');[c.ball(p+np.array([s*.035,.055,.01]),[.022,.022,.02],0,g,8) for s in(-1,1)];[c.ball(p+np.array([s*.035,.058,.026]),[.012,.012,.008],0,w,8) for s in(-1,1)];c.ring(c.b.rest[4]+np.array([0,.012,.006]),.056,.0055,4,c.col('#1c1a1e'),axis=(0,1,.3),n=20,sq=(1,1));lips(c,'#c8566a',.45);return c
@who
def leo():
    c=Char('leo','mHood',mix,face='mCasual',h=.99,head=1.03,xs=.95,kid=.15,smile=.4,nose=.4);t=c.m('top','inner');A=c.m('top','sleeve','inner','collar');c.fill(A,'#e2702a',.8);yv=1.25+abs(c.x)*.55;c.fill(t&(c.y<yv),'#f2efe8',.7);c.fill(t&(c.y<yv-.06),'#2f55a8',.8);c.line([(0,1.5),(0,.92)],.003,'#e6e9ee',t);S1=c.m('sleeve');c.fill(S1&(c.b.arm>.42),'#2f55a8',.8);[c.tint(S1,q,((c.b.ar>a)&(c.b.ar<a+.2))*1.) for q,a in(('#f2efe8',.95),('#e2702a',1.2),('#f2efe8',1.45))];P=c.m('pants');c.fill(P,'#2f55a8',.8);n=abs(c.b.N[...,0]);c.tint(P,'#e2702a',((n>.9)&(abs(c.z+.01)<.011))*1.);c.tint(P,'#f2efe8',((n>.86)&(abs(c.z-.018)<.009))*1.);[c.line([(s*.012,.985),(s*.016,.88)],.003,'#f0ece0',P) for s in(-1,1)];c.legs(jog(.98,.76));sneaker(c,'#eceae4','#f3f1ea','#e2702a');c.puff(.005,'top')
    c.scalp('#2a1c14',fr=34,side=8,back=-22);curls(c,c.curl('#3a271b',.8),90,el=(34,90),r=(.013,.02),th=(.004,.026));phones(c);g=c.col('#363c46');pack_(c,g,c.col('#2c323b'),g,.95);return c
@who
def zoe():
    c=Char('zoe','mCasual','#ecc3aa',face='wSuit',h=.94,head=1.04,xs=.87,fem=.6,kid=.2,smile=.0,nose=1.);c.open(.08);cs=('#5c5468','#2e2c38','#a89ab5',.08);c.plaid(c.m('top','sleeve','collar'),*cs);c.fill(c.m('inner'),'#2f2e2f',.5);front(c,'#2f2e2f',graphic(['#b5423a','#d9cdb0','#5f7f4a'],11),w=.12);longer(c,1.0,.8,'#5c5468',.5);y,x=np.mgrid[0:128,0:128];im=np.zeros((128,128,3))+hx('#5c5468');im[(x%64<27)|(y%50<21)]=(hx('#5c5468')+hx('#2e2c38'))/2;im[(x%64<27)&(y%50<21)]=hx('#33313c');im[(x%64==36)|(y%50==30)]=hx('#a89ab5');c.cells[-1]=im
    c.fill(c.m('pants'),'#68683f',.5);cargo(c,'#5e5e38',.58,.13,.17);c.legs(lambda y:np.interp(y,[.05,.14,.2,.35,.5,.86],[.82,.84,1.04,1.12,1.06,1]));f=c.m('foot')|(c.m('pants')&(c.y<.2));c.fill(f,'#222224',.7);c.puff(.01,'foot');c.puff(.012,'top','sleeve');k=strand(c,'#20222a','#3a3f4c');k2=strand(c,'#2f5f95','#5f9ad0');cap(c,k,.014,side=2,back=-34,col='#1c1e25');mane(c,k,.15,r=.012,n=17,rows=(.05,.25,.45,.65),jit=.3,down=.8,k2=k2);fringe(c,k,w=.7,to=13,sweep=.15);b=c.col('#6a5236');cross(c,b,sd=-1);hip(c,b,-1,[.27,.22,.1],flap=c.col('#5c4630'));p=c.surf(.92,-1.5,.12);[c.ball(p+yaw(-1.5)@np.array([x,y,0]),[.014,.014,.014],0,c.col(q),6) for x,y,q in((-.06,.02,'#d8573a'),(.02,.05,'#e8c23a'),(.07,.0,'#3a8fb0'))];x=c.col('#1c1a1e');c.ring(c.b.rest[4]+np.array([0,.012,.006]),.056,.006,4,x,axis=(0,1,.3),n=20);bracelets(c,1,[x,x]);lips(c,'#8a3f48',.5);return c
@who
def tariq():
    c=Char('tariq','mShirt',olive,face='mCasual',h=.91,head=1.08,xs=.9,kid=.6,smile=.6,nose=.7);Y='#2c6b4a';sweater(c,Y);t=c.m('top');c.fill(c.m('collar','inner'),'#efe4cc',.7);c.fill(t&(c.y<.945),'#efe4cc',.7);c.fill(t&(c.y>=.945)&(c.y<.985),'#225539',.7);c.fill(c.m('pants'),'#c4a372',.8);seams(c,'#98805a',.97);c.legs(jog(.96,.82));sneaker(c,'#efece2','#c08a55','#2f7a50');c.puff(.008,'top','sleeve');k=strand(c,'#221813','#4a3628');c.scalp('#241a15',fr=36,side=10,back=-24);c.shell(lambda p,e:.026*float(sst(.15,.9,np.array(e))),k,fr=38,side=14,back=-6,tap=5);fringe(c,k,w=.5,n=8,to=40,sweep=-.45);c.glasses('#2a2420',.0225);pack_(c,c.col('#b59a70'),c.col('#a58a60'),c.col('#8f7650'));return c
# ============================================================ children
KD=lambda **k:dict(KID,**k)
@who
def kai():
    c=Char('kai','mCasual',asian,h=.74,nose=1.,**KID);c.open(.075);Y='#edbd3a';c.fill(c.m('top','collar'),'#86a9cb',.9);c.fill(c.m('sleeve','inner'),Y,.4);t=c.m('top');[c.line([(s*.075,1.43),(s*.066,1.0)],.004,'#5f7f9f',t) for s in(-1,1)];tee(c,.42,.7);front(c,Y,art(180,190,dino),w=.12,cy=1.23);c.fill(c.m('pants'),'#2c3f66',.7);[c.line([(s*.012,.985),(s*.016,.9)],.003,'#f0ece0',c.m('pants')) for s in(-1,1)];shorts(c,.5,.17,'#f4f1ea');sneaker(c,'#4f9fd0','#f3f1ea','#8ac04a');c.puff(.012,'foot');k=strand(c,'#1d1b1d','#45434a');cap(c,k,.012,side=8,back=-26);spikes(c,k,90,r=.0125);fringe(c,k,w=.75,n=10,to=22);g=c.col('#3f8f62');pack_(c,g,c.col('#357a54'),g,.85);lips(c,a=.25);return c
@who
def lily():
    c=Char('lily','mHood','#efc4a8',h=.72,nose=1.,**KID);K='#e9b0c8';A=c.m('top','sleeve','collar');c.fill(A,K,.5);splash(c,A,['#f6dc8a','#bfe0e6','#f7e6ee','#c9b0e0'],110,.022);t=c.m('top');[c.pocket(s*.12,1.07,.09,.09,'#b57a94',t) for s in(-1,1)];I=c.m('inner');c.fill(I,'#f5efe6',.4);c.stripes(I,'#e88a8a',.03,.4);c.fill(I&(c.y<1.3),'#7195bd',.6);P=c.m('pants');c.fill(P,'#7195bd',.7);shorts(c,.55);c.fill(P&(c.y<.6)&(c.y>.545),'#a5c0dc',.5);c.fill(P&(c.y<.33),'#f4f1ea',.4);c.stripes(P&(c.y<.33),'#8fb0d8',.03,.35);f=c.m('foot')|(P&(c.y<.27));c.fill(f,'#d8413c',.6);c.p[c.vg('pants')&(c.b.p[:,1]<.275)]=(lambda q:q)(c.p[c.vg('pants')&(c.b.p[:,1]<.275)]);c.puff(.018,'pants',f=lambda p:(p[:,1]<.27)*1.);c.puff(.01,'foot');longer(c,.98,.78,K,.3)
    k=strand(c,'#b9743f','#e0a56a');cap(c,k,.010,side=2,back=-34,col='#9a5f35');fringe(c,k,w=.7,n=12,to=26);im=np.zeros((128,128,3))+hx(K);[cv2.circle(im,(int(rng.randint(128)),int(rng.randint(128))),int(rng.randint(6,13)),hx(q).tolist(),-1) for q in['#f6dc8a','#bfe0e6','#f7e6ee','#c9b0e0']*5];h=c.cell(im);c.shell(lambda p,e:.034,h,fr=52,side=30,back=-50,tap=2.2);P2=[]
    for i in range(27):ph=-math.pi/2*1.16+i/26*math.pi*1.16;d=c.dirv(ph,math.radians(c.line_el(ph,52,30,-50)-1));P2.append(c.b.hc+d*(c.b.srad(d)+.026))
    c.tube(P2,.013,5,h,7);[c.ball(c.b.hc+c.dirv(s*.95,1.05)*(c.b.srad(c.dirv(s*.95,1.05))+.05),[.03,.03,.014],5,h,10) for s in(-1,1)]
    for s in(-1,1):
        q=c.b.hc+np.array([s*.105,.01,.045]);[c.ball(q+np.array([s*.018*math.sin(i*.9),-.024*i,.01]),[.017,.017,.017],5,k,7) for i in range(7)]
    b=c.col('#b08a5a');cross(c,b,sd=1,w=.008);hip(c,b,1,[.16,.13,.06],flap=c.col('#c09a68'),a=1.1);p,d,side,fw,bn=c.hand(-1);w=c.col('#a5713f');n=c.col('#5f9ad0');m=c.col('#eef4f6');up=-d;c.tube([p+d*.62,p,p+up*.62],.011,bn,w,6);q=p+up*.76;c.ring(q,.13,.009,bn,n,axis=side,n=22)
    for i in range(5):c.ring(q+side*(-.03-.035*i),.125-.022*i,.0025,bn,m,axis=side,n=16)
    for i in range(10):a=i*.628;v=up*math.cos(a)+fw*math.sin(a);c.tube([q+v*.125,q+v*.05-side*.17],.002,bn,m,4)
    lips(c,'#c8605a',.35);return c
@who
def nia():
    c=Char('nia','mCasual','brown',h=.73,**KID);c.open(.08);A=c.m('top','sleeve','collar');patch(c,A,['#e8b53a','#6fb8c4','#b08ad0','#e88aa0','#8ac08a','#5f8fd0']);c.knit(A,.014);t=c.m('top');[c.line([(s*.07,1.44),(s*.063,1.0)],.007,'#d8743a',t) for s in(-1,1)];c.fill(c.m('inner'),'#f5efe0',.4);front(c,'#f5efe0',graphic(['#e2574c','#3a9f9a','#e8b53a','#d86a9a'],12),w=.13);c.fill(c.m('pants'),'#d95f92',.6);u,v=c.around();P=c.m('pants');c.T=np.where(P[...,None],c.T*(.9+.14*(np.sin(u*520)>0))[...,None],c.T).astype(np.float32);c.legs(lambda y:np.interp(y,[.05,.12,.3,.5,.86],[.92,.92,.98,1,1]));c.fill(P&(c.y<.16)&(c.y>.1),'#e88ab0',.5);sneaker(c,'#f0eee8','#f7f5ef','#e2703a');c.puff(.012,'top','sleeve');c.puff(.01,'foot')
    c.scalp(fr=36,side=2,back=-36,rows=7);k=c.curl('#241812',.8);r=c.rope('#241812');bd=[c.col(q) for q in('#e2574c','#3a8fd0','#e8c23a')]
    for s in(-1,1):
        d=c.dirv(s*1.2,math.radians(58));p=c.b.hc+d*(c.b.srad(d)+.032);c.ball(p,.045,5,k,14,noise=.09);[c.ball(p+rng.uniform(-.026,.026,3),.022,5,k,7) for _ in range(8)]
        for j,(ph,e) in enumerate(((.95,16),(1.25,4),(1.5,0))):locs(c,[(s*ph,e)],.12,.0062,r,out=.01,down=1.,jit=.05);q=c.b.hc+c.dirv(s*(ph+.05),-.65)*.128;[c.ball(q+np.array([0,-.016*i,0]),.0085,5,bd[(i+j)%3],6) for i in range(3)]
    g=c.col('#8f6ac0');pack_(c,g,c.col('#7a57aa'),g,.85);lips(c,a=.35);return c
@who
def lucas():
    c=Char('lucas','mHood',tan,h=.78,**dict(KID,head=1.38),nose=.8);W='#f1efe8';N='#26365c';R='#c94a34';t=c.m('top','inner');c.fill(t,W,.6);c.fill(c.m('sleeve'),N,.7);c.fill(c.m('sleeve')&(c.b.arm<.38),R,.7);c.fill(t&(c.y>1.36+0*c.x)&(abs(c.x)>.1),R,.7);c.fill(c.m('collar'),N,.8);c.line([(0,1.42),(0,1.415)],.02,W,t);c.decal(art(140,200,zeros),0,1.24,.2,t);c.line([(-.12,1.06),(-.075,1.13),(.075,1.13),(.12,1.06),(.12,.98)],.0035,'#b9b6ac',t);P=c.m('pants');c.fill(P,'#35383c',.7);c.line([(-.2,.525),(.2,.525)],.006,'#d9dbdd',P);shorts(c,.51,.2,'#f4f1ea');sneaker(c,'#3a86c8','#f3f1ea','#e8e6e0');c.puff(.01,'foot');k=strand(c,'#33231a','#5f4532');cap(c,k,.006,side=2,back=-30,col='#2c1e16');fringe(c,k,w=.5,n=8,to=30,sweep=.3)
    b=c.col('#c4b594');c.shell(lambda p,e:.034,b,fr=46,side=26,back=0,tap=2);V=[];U=[];F=[]
    for i in range(2):
        for j in range(9):a=math.pi-.75+j/8*1.5;d=c.dirv(a,.06);q=c.b.hc+d*(c.b.srad(d)+.02);V.append(q+(np.array([math.sin(a)*.3,0,-1])*.075*math.cos((j/8-.5)*2.6)+np.array([0,-.03,0]) if i else 0));U.append((j/8,i))
    for j in range(8):F+=[[j,j+9,j+1],[j+1,j+9,j+10],[j,j+1,j+9],[j+1,j+10,j+9]]
    c.add(V,F,U,5,c.col('#7f7a6c'));ball_(c,-1);lips(c,a=.25);return c
def ball_(c,sd):
    ph=(1+5**.5)/2;ic=np.array([v for a in(-1,1) for b in(-ph,ph) for v in((0,a,b),(a,b,0),(b,0,a))],float);ic/=np.linalg.norm(ic[0]);yy,xx=np.mgrid[0:128,0:128]/127.;t,f=yy*math.pi,xx*2*math.pi;dv=np.stack([np.sin(t)*np.sin(f),np.cos(t),np.sin(t)*np.cos(f)],-1);dd=np.sort(dv@ic.T,-1)[...,::-1];im=np.zeros((128,128,3))+242;im[(dd[...,0]-dd[...,1]<.02)&(dd[...,0]<.93)]=120;im[dd[...,0]>.925]=26;p,d,side,fw,b=c.hand(sd);c.ball(p-d*.02+np.array([-sd*.085,-.02,.05]),.108,b,c.cell(im),18)
@who
def elias():
    c=Char('elias','mHood',mix,h=.76,**KID);G1='#a9abad';t=c.m('top','inner');c.fill(t,'#f0ece4',.6);S1=c.m('sleeve');c.fill(S1,'#2b3a58',.7);q=t|(S1&(c.b.arm<.38));c.fill(S1&(c.b.arm<.38),'#f0ece4',.6);splash(c,q,['#e88a7a','#7fb8d8','#f0c85a','#8ac08a','#b89ad0'],190,.02);c.fill(c.m('collar')|t&(c.y<1.09),G1,.7);c.line([(0,1.42),(0,1.415)],.02,G1,t);c.decal(art(200,200,swirl),0,1.24,.15,t);P=c.m('pants');c.fill(P,'#5f7696',.7);c.line([(-.2,.535),(.2,.535)],.006,'#d9dfe6',P);c.legs(lambda y:np.interp(y,[.05,.12,.3,.42,.52,.525,.86],[.6,.58,.70,.66,.72,1.06,1.03]));c.fill(P&(c.y<.52),'#2b3346',.4);sneaker(c,'#4a4038','#f0ece2','#f0ece2');c.puff(.01,'foot');c.scalp('#2c1d15',fr=36,side=4,back=-28);curls(c,c.curl('#3a261a',.8),130,el=(0,90));g=c.col('#3f7a74');pack_(c,g,c.col('#356a64'),g,.85);lips(c,a=.25);return c
@who
def emma():
    c=Char('emma','mShirt',mix,h=.77,**KD(head=1.38,legs=.93),nose=.5);Y='#cf8f30';sweater(c,Y);t=c.m('top');c.decal(art(180,200,fox),0,1.24,.17,t);c.fill(t&(c.y<.945),'#a87022',.8);c.fill(c.m('collar'),'#a87022',.5);c.fill(c.m('inner'),Y,.3);c.fill(c.m('pants'),'#3f5f85',.9);f=art(120,160,flower);[c.decal(f,s*.1,.52,.095,c.m('pants')) for s in(-1,1)];seams(c,'#c9a45c',.93);c.legs(lambda y:np.interp(y,[.05,.12,.3,.5,.86],[.92,.92,.98,1,1]));c.fill(c.m('pants')&(c.y<.165)&(c.y>.105),'#8fa9c4',.6);sneaker(c,'#6a4a38','#f2ece0','#5a3c2c');c.puff(.01,'top','sleeve','foot');c.scalp('#33211a',fr=36,side=2,back=-34);k=c.curl('#4a2f20',.9);d=c.dirv(2.6,math.radians(62));p=c.b.hc+d*(c.b.srad(d)+.025)
    for i in range(60):v=rng.randn(3);v/=np.linalg.norm(v);q=p+v*np.array([.055,.07,.055])+np.array([0,-.09*rng.rand()**2,-.02]);c.ball(q,rng.uniform(.018,.027),5,k,6)
    c.ball(p,.055,5,k,10);curls(c,k,46,r=(.012,.017),th=(.002,.012));c.glasses('#a5673a',.0235);b=c.col('#8a5a34');cross(c,b,sd=1);hip(c,b,1,[.19,.15,.08],flap=c.col('#9a683e'));lips(c,a=.3);return c
if __name__=='__main__':
    import sys,json,time,os;os.makedirs('out',exist_ok=True);A=CAST+VIS;n=sys.argv[1:]
    for f in A:
        if not n or f.__name__ in n or (n==['v'] and f in VIS):t=time.time();c=f().pack();o=c.save('.');json.dump(o,open(f'out/{f.__name__}.json','w'),separators=(',',':'));print(f.__name__,len(c.o['i']),c.cut,round(time.time()-t,1),flush=True)
