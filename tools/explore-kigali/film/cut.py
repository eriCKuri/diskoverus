# joins the scenes, makes whooshes and hits on the cuts, adds Kuri's own song
import subprocess as sp,numpy as np,wave
X='-c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -video_track_timescale 15360'.split()
run=lambda a:sp.run(a,check=True)
def trim(src,a,b,out):run(['ffmpeg','-v','error','-y','-i',src,'-vf',f'trim=start_frame={round(a*30)}:end_frame={round(b*30)},setpts=PTS-STARTPTS','-an',*X,out])
dur=lambda f:float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
cuts=[('P.mp4',0,3.9),('AB.mp4',2.4,8.5),('Q.mp4',0,10.5),('G.mp4',0,4.0),('J.mp4',0,3.5),('H.mp4',0,3.5),('E.mp4',0,3.4),('F.mp4',0,4.2),('R.mp4',0,4.2),('Z.mp4',0,4.3)]
L=[];T=[0]
for i,(f,a,b) in enumerate(cuts):o=f'x_{i}.mp4';trim(f,a,min(b,dur(f)),o);L.append(o);T.append(T[-1]+dur(o))
open('list3.txt','w').write(''.join(f"file '{o}'\n" for o in L));run('ffmpeg -v error -y -f concat -safe 0 -i list3.txt -c copy -an v3.mp4'.split())
D=dur('v3.mp4');sr=48000;n=int(D*sr)+sr;A=np.zeros(n);rng=np.random.default_rng(3)
def put(t,x,g):
    i=max(0,int(t*sr));x=x[:n-i];A[i:i+len(x)]+=x*g
def whoosh(d=.7):
    m=int(d*sr);w=rng.normal(size=m);k=np.linspace(0,1,m);o=np.zeros(m);y=0
    c=.02+.22*np.exp(-((k-.62)/.2)**2)
    for i in range(m):y+=c[i]*(w[i]-y);o[i]=y
    return o*np.exp(-((k-.62)/.22)**2)*2.2
def boom(d=1.3,f=52):
    t=np.arange(int(d*sr))/sr;return np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*18))/18))*np.exp(-t*3.6)
def car(d,f0,f1):
    t=np.arange(int(d*sr))/sr;k=t/d;f=f0+(f1-f0)*k;p=2*np.pi*np.cumsum(f)/sr;s=sum(np.sin(p*h+h)/h for h in(1,2,3,4,6,8));return np.tanh(s*1.1)*np.minimum(1,np.minimum(t/.12,(d-t)/.25))
inner=[T[2]+2.7,T[2]+5.4,T[2]+8.0,T[8]+2.3]
for t in T[1:-1]+inner:put(t-.43,whoosh(),.34)
for t in(T[2],T[2]+2.7,T[7],T[8],T[9]):put(t,boom(),.5)
put(T[7]+.2,car(4.0,120,330),.10);put(T[8],car(2.3,250,340),.11);put(T[8]+2.3,car(1.9,300,390),.10)
A=np.tanh(A);w=wave.open('sfx3.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((A*32000).astype('<i2').tobytes());w.close()
run(['ffmpeg','-v','error','-y','-i','v3.mp4','-ss','46.55','-i','/home/claude/diskoverus/explore/kigali/k_2.mp3','-i','sfx3.wav','-filter_complex',f'[1:a]aresample=48000,volume=0.85,afade=in:d=0.5,afade=out:st={D-2.4}:d=2.3[m];[2:a]pan=stereo|c0=c0|c1=c0[s];[m][s]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.93[a]','-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-t',str(D),'-movflags','+faststart','diskover-kigali-teaser.mp4'])
print(D,T)
