# the edit: Kuri's chosen music (from the New York video he sent), cuts on its beats, a film look, black bars top and bottom
import subprocess as sp,os,glob
F='n4/';O=['a','m','b','c','d','e','can','ele','h','i','j','k','l','z']
# seconds in the music where each shot has to start
B=[0,3.07,3.94,5.74,7.50,9.25,10.68,12.10,13.12,14.30,15.61,17.15,20.43,20.97]
END=26.42;fr=lambda t:round(t*24);L=[]
os.makedirs('j4',exist_ok=True);[os.remove(f) for f in glob.glob('j4/*')]
k=0
for i,s in enumerate(O):
    n=fr(B[i+1] if i+1<len(B) else END)-fr(B[i]);P=sorted(glob.glob(F+s+'/*.jpg'));
    print(s,n,len(P))
    for j in range(n):os.symlink(os.path.abspath(P[min(j,len(P)-1)]),f'j4/{k:05d}.jpg');k+=1
look="eq=contrast=1.07:saturation=1.05:gamma=1.03,curves=r='0/0.012 0.25/0.235 0.5/0.505 0.75/0.775 1/0.985':g='0/0.012 0.5/0.495 1/0.975':b='0/0.035 0.25/0.27 0.5/0.49 0.75/0.72 1/0.93',vignette=angle=PI/7.5,noise=alls=5:allf=t"
def out(name,audio):
    sp.run(['ffmpeg','-v','error','-y','-framerate','24','-i','j4/%05d.jpg','-i',audio,'-vf',look+',pad=1920:1080:0:138:black,format=yuv420p','-c:v','libx264','-crf','18','-maxrate','18M','-bufsize','36M','-preset','medium','-c:a','aac','-b:a','256k','-af',f'afade=out:st={END-.6}:d=0.6','-t',str(END),'-movflags','+faststart',name],check=True)
out('/home/claude/out/diskover-kigali-teaser-2.mp4','/home/claude/ref/song.wav')
import re,numpy as np,wave
src=open('cut.py').read();exec(src[src.index('def put'):src.index('inner=')].replace('def put','def _x():pass\ndef put',1),dict(np=np),ns:={}) if 0 else None
sr=48000;A=np.zeros(int(END*sr)+sr);rng=np.random.default_rng(4)
def put(t,x,g):
    i=max(0,int(t*sr));x=x[:len(A)-i];A[i:i+len(x)]+=x*g
exec(src[src.index('def whoosh'):src.index('inner=')])
for b in B[1:]:put(b-.43,whoosh(),.45)
for b in(B[2],B[4],B[8],B[11],B[12],B[13]):put(b,boom(),.6)
put(B[2],car(1.8,70,120),.10);put(B[8],car(1.18,330,210),.13);put(B[9],car(1.3,250,330),.12);put(B[10],car(1.54,300,400),.12)
t=np.arange(int(1.75*sr))/sr;put(B[4]+.1,np.sin(2*np.pi*13*t)**8*rng.normal(size=len(t))*np.minimum(1,(1.75-t)/.6),.12)
A=np.tanh(A);w=wave.open('sfx4.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((A*32000).astype('<i2').tobytes());w.close()
sp.run(['ffmpeg','-v','error','-y','-i','/home/claude/out/diskover-kigali-teaser-2.mp4','-i','sfx4.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-ac','2','-t',str(END),'-movflags','+faststart','/home/claude/out/diskover-kigali-teaser-2-no-music.mp4'],check=True)
print(k,'frames')
