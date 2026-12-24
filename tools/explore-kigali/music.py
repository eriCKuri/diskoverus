# Four original pieces for the in-game radio, composed and synthesised here. No samples, no other artist's work.
import numpy as np,subprocess,sys
SR=44100;R=np.random.RandomState(7)
hz=lambda m:440*2**((m-69)/12)
def env(n,a,d,s=0,r=0):
    t=np.arange(n)/SR;return np.minimum(t/max(a,1e-4),1)*(s+(1-s)*np.exp(-t/d))*np.clip((n/SR-t)/max(r,.004),0,1)
def lp(x,fc):
    from scipy.signal import butter,sosfilt;return sosfilt(butter(2,min(fc,SR*.45)/(SR/2),output='sos'),x)
def hp(x,fc):
    from scipy.signal import butter,sosfilt;return sosfilt(butter(2,fc/(SR/2),'high',output='sos'),x)
def bp(x,a,b):
    from scipy.signal import butter,sosfilt;return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
class Mix:
    def __init__(s,bpm,bars,tail=3):s.b=60/bpm;s.n=int(bars*4*s.b*SR);s.L=np.zeros((2,s.n+int(tail*SR)));s.S=np.zeros_like(s.L);s.bars=bars
    def put(s,x,beat,g=1,pan=0,send=0):
        i=int(beat*s.b*SR);e=min(len(x),s.L.shape[1]-i)
        if e<=0 or i<0:return
        for c,k in((0,np.cos((pan+1)*np.pi/4)),(1,np.sin((pan+1)*np.pi/4))):
            s.L[c,i:i+e]+=x[:e]*g*k*1.2
            if send:s.S[c,i:i+e]+=x[:e]*g*k*send
    def out(s,name,duck=None,gain=1):
        from scipy.signal import fftconvolve
        n=int(1.9*SR);t=np.arange(n)/SR;w=[]
        for c in(0,1):
            ir=R.randn(n)*np.exp(-t/.42);ir=lp(hp(ir,260),5200);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());w.append(fftconvolve(s.S[c],ir)[:s.L.shape[1]])
        x=s.L+np.array(w)*.55;N=s.n;y=x[:,:N].copy();tl=x[:,N:];y[:,:tl.shape[1]]+=tl      # the tail wraps round, so the loop has no seam
        y=np.array([hp(c,32) for c in y]);y*=gain/np.sqrt((y**2).mean())*.155;y=np.tanh(y*1.15)/np.tanh(1.15)*.93
        open('/tmp/m.f32','wb').write(y.T.astype(np.float32).tobytes())
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i','/tmp/m.f32','-c:a','libmp3lame','-b:a','112k','/home/claude/game/'+name],check=True);print(name,round(N/SR,1),'s')
def pluck(m,dur,bright=.5,damp=.996):   # a plucked string
    f=hz(m);n=int(dur*SR);p=SR/f;P=int(p);b=lp(R.uniform(-1,1,P+2),1200+9000*bright)[:P];from scipy.signal import lfilter
    x=np.zeros(n);x[:P]=b;a=np.zeros(P+2);a[0]=1;a[P]=-damp*.5;a[P+1]=-damp*.5;y=lfilter([1],a,x);y/=np.abs(y).max()+1e-9;return y*np.clip((n-np.arange(n))/(SR*.05),0,1)
def ep(m,dur,v=1):                      # soft electric piano
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m);return np.sin(2*np.pi*f*t+(1.1*v*np.exp(-t/.35))*np.sin(2*np.pi*f*t)+.35*v*np.exp(-t/.05)*np.sin(2*np.pi*f*14*t))*env(n,.004,1.1,.12,.12)
def pad(m,dur,fc=1400):
    n=int(dur*SR);t=np.arange(n)/SR;x=0
    for d in(-.09,.0,.08):
        f=hz(m+d);x=x+2*((f*t+R.rand())%1)-1
    x=lp(x,fc);return x*np.clip(t/.5,0,1)*np.clip((dur-t)/.5,0,1)*.3
def bass(m,dur,dr=1.4):
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m);return np.tanh(dr*(np.sin(2*np.pi*f*t)+.32*np.sin(4*np.pi*f*t)))*env(n,.006,.5,.45,.03)
def kick(l=.28,top=150,b=48):
    n=int(l*SR);t=np.arange(n)/SR;ph=2*np.pi*(b*t+(top-b)*.032*(1-np.exp(-t/.032)));return np.sin(ph)*np.exp(-t/.11)+.25*np.exp(-t/.003)*R.randn(n)
def logd(m,dur=.5):                     # log drum
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m);ph=2*np.pi*(f*t+f*1.1*.022*(1-np.exp(-t/.022)));return np.tanh(2.6*np.sin(ph)*np.exp(-t/.2))*env(n,.002,.35,0,.03)
def noise(l,a,b,d):
    n=int(l*SR);return bp(R.randn(n),a,b)*np.exp(-np.arange(n)/SR/d)*2.4
def shaker(v=1):n=int(.07*SR);t=np.arange(n)/SR;return hp(R.randn(n),6000)*np.minimum(t/.012,1)*np.exp(-t/.022)*v
def clap():
    x=noise(.22,900,3600,.05);
    for d in(.011,.022):i=int(d*SR);x[i:]+=noise(.22,900,3600,.05)[:len(x)-i]
    return x*.6
def rim():n=int(.06*SR);t=np.arange(n)/SR;return(np.sin(2*np.pi*1750*t)+.6*np.sin(2*np.pi*480*t))*np.exp(-t/.012)
def drum(f,l=.3,sl=.0):n=int(l*SR);t=np.arange(n)/SR;return(np.sin(2*np.pi*(f*t+f*.5*.02*(1-np.exp(-t/.02))))*np.exp(-t/.09)+.12*bp(R.randn(n),500,3000)*np.exp(-t/.012)*4)
def sun():
    M=Mix(104,32);pr=[[57,61,64,69],[62,66,69,74],[64,68,71,76],[62,66,69,73]];rt=[45,50,52,50]   # A  D  E  D
    rf=[[0,69],[.5,73],[.75,76],[1.5,73],[1.75,71],[2.5,69],[3,73],[3.25,76],[3.75,78]]
    for b in range(32):
        c=pr[b%4];q=b*4;full=b>=4;solo=16<=b<24;br=24<=b<26
        if not br:
            for k in([0,1.5,2.5] if b%2 else [0,2,2.75]):M.put(kick(),q+k,.95)
            for k in(1.5,3):M.put(rim(),q+k,.42,.2,.25)
            if b%8==7:[M.put(drum(f),q+3+i*.25,.5,.3-.2*i) for i,f in enumerate((210,180,150,120))]
        for i in range(16):M.put(shaker(1 if i%4==2 else .55),q+i*.25+(.03 if i%2 else 0),.34,-.3)
        if full and not br:
            for k in(.75,1.75,3.25):M.put(drum(260 if k<1 else 330,.18),q+k,.3,-.45,.15)
        for k,d in((0,.7),(1.5,.4),(2,.4),(2.75,.6),(3.5,.4)):M.put(bass(rt[b%4]-(0 if k!=2.75 else -7),d*M.b),q+k,.62)
        for k in(.5,1.25,2.5,3.25):
            for m in c[1:]:M.put(ep(m,.5),q+k,.12,.25,.35)
        # two guitars that answer each other
        tr={0:0,1:5,2:7,3:5}[b%4]
        sc=[57,59,61,62,64,66,68,69,71,73,74,76,78,80,81]
        for j,(k,m) in enumerate(rf):
            m=m+(0 if b%4==0 else {1:1,2:-1,3:1}[b%4] if m in(73,) else 0);n=min(sc,key=lambda s:abs(s-(m if b%2==0 else m-(tr>5)*1)));M.put(pluck(n,.7,.55,.994),q+k,.34,-.5,.3)
            if full and j%2==0:M.put(pluck(min(sc,key=lambda s:abs(s-(n-5))),.6,.4,.993),q+k+.25,.24,.55,.3)
        if solo:
            for k,m in([[0,81],[.75,78],[1.5,76],[2,78],[3,73]],[[0,74],[1,76],[1.5,78],[2.5,81]],[[0,80],[.5,78],[1.5,76],[2.75,71]],[[0,73],[1,74],[2,69]])[b%4]:M.put(pluck(m,1.4,.8,.9975),q+k,.42,.1,.6)
    M.out('m_sun.mp3')
def night():
    M=Mix(112,32);ch=[[53,56,60,63,67],[49,53,56,60,63],[56,60,63,67,70],[51,55,58,62,65]];rt=[41,37,44,39]    # Fm9 Dbmaj9 Abmaj9 Eb
    for b in range(32):
        q=b*4;c=ch[b//2%4];r=rt[b//2%4];lg=b>=8 and not 16<=b<18
        for k in range(4):M.put(kick(.3,120,46),q+k,.8 if b>=2 else .5)
        for i in range(16):M.put(shaker(.95 if i%4==2 else .5),q+i*.25+(.035 if i%2 else 0),.36,.35)
        if b>=4:
            for k in(1,3):M.put(clap(),q+k,.34,0,.35)
            for k in(.75,1.5,2.25,3.5):M.put(rim(),q+k,.22,-.5,.4)
        for k,d,v in((0,1.4,1),(1.5,.5,.6),(2.75,1.1,.8)) if b%2==0 else((.5,.7,.7),(1.75,.6,.7),(3,.9,.9)):
            for j,m in enumerate(c):M.put(ep(m,d,v),q+k,.135,-.35+.17*j,.5)
        if b%2==0:
            for m in c[1:4]:M.put(pad(m+12,8*M.b,1100),q,.17,0,.6)
        if lg:
            pt=[(0,0),(.75,0),(1.5,12),(2.25,7),(2.75,0),(3.5,10)] if b%2==0 else[(0,0),(.5,12),(1.25,7),(2,0),(2.5,3),(3,7),(3.5,12)]
            for k,o in pt:M.put(logd(r+o-(12 if r+o>50 else 0),.55),q+k,.72,0,.06)
        else:M.put(bass(r,3.4*M.b,1),q,.42)
        if b>=18 and b%4 in(1,3):
            for k,o in((1,72),(1.5,75),(2.25,79),(3,77)) if b%4==1 else((0,75),(1,72),(2.5,70)):M.put(ep(o,.9,.7),q+k,.2,.4,.9)
    M.out('m_night.mp3')
def calm():
    M=Mix(84,24,4);sc=[50,53,55,57,60,62,65,67,69,72,74,77]          # a five-note scale, plucked like an inanga
    pat=[[0,0],[.5,4],[1,5],[1.75,7],[2.5,5],[3,3],[3.5,4]];tun=[[7,5,8,7,None,5,4,None],[5,4,3,None,5,7,None,None],[8,9,8,7,5,None,7,None],[5,3,4,None,2,None,None,None]]
    for b in range(24):
        q=b*4;sh=[0,0,-1,0,1,0,-1,0][b%8]
        for k,i in pat:M.put(pluck(sc[max(0,min(11,i+sh))],2.4,.42,.9984),q+k+R.uniform(-.012,.012),.36,-.3,.55)
        M.put(pluck([38,38,36,38,41,38,36,38][b%8],3,.2,.9985),q,.5,0,.3)
        if b>=4:
            for k,i in enumerate(tun[b%4]):
                if i is not None:M.put(pluck(sc[i]+12,2.2,.6,.9982),q+k*.5,.3,.35,.8)
        if b>=8:
            for k,f,v in((0,95,.6),(1.5,170,.3),(2,95,.4),(2.75,170,.3),(3.5,215,.25)):M.put(drum(f,.35),q+k,v*.75,.15,.35)
            for i in range(8):M.put(shaker(.5 if i%2 else .8),q+i*.5,.16,-.5,.2)
        if b%4==0:
            for m in([50,57,65] if b%8==0 else[48,55,64]):M.put(pad(m,16*M.b,900),q,.16,0,.6)
    M.out('m_calm.mp3',gain=.85)
def race():
    M=Mix(142,40);rt=[38,38,34,36];ar=[0,7,12,15,12,7,14,12]          # D minor
    def saw(m,d,fc,q=1):
        n=int(d*SR);t=np.arange(n)/SR;f=hz(m);x=((f*t)%1+(f*1.006*t+.3)%1-1);return lp(x,fc)*env(n,.003,.16,.25,.02)
    for b in range(40):
        q=b*4;r=rt[b//2%4];br=16<=b<20;up=min(1,b/8) if b<16 else(.35+(b-16)*.16 if br else 1)
        if not br:
            for k in range(4):M.put(kick(.26,190,50),q+k,1)
            if b>=4:
                for k in(1,3):M.put(clap(),q+k,.42,0,.3);M.put(noise(.16,180,900,.06),q+k,.35)
        elif b==19:
            for i in range(16):M.put(noise(.09,300,2400,.03),q+i*.25,.12+.02*i)
        for i in range(16):
            M.put(saw(r+(12 if i%4==2 else 0),M.b*.24,500+2200*up),q+i*.25,.34)
            if b>=2:M.put(saw(r+24+ar[(i+b)%8],M.b*.3,900+5200*up),q+i*.25,.13,.5*np.sin(i*.8),.5)
        if b>=8:
            for i in range(8):M.put(hp(noise(.05,6000,14000,.018),6000),q+i*.5+.0,.35 if i%2 else .16,.3)
        if b%2==0:
            for m in(r+24,r+31,r+(27 if r in(38,)else 28)):M.put(pad(m,8*M.b,700+2600*up),q,.2,0,.5)
        if b>=20:
            for k,m,d in([(0,74,1.5),(1.5,77,.5),(2,81,1.6)],[(0,79,1),(1,77,1),(2,76,1.8)],[(0,74,1.5),(1.5,70,.5),(2,77,1.7)],[(0,76,1),(1,72,1),(2,79,1.8)])[b//1%4]:M.put(saw(m,d*M.b,3600)*1.2,q+k,.2,-.15,.7)
    M.out('m_race.mp3')
for f in(sun,night,calm,race):f()
