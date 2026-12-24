# Cut Kuri's generated fronts to exact floors and pack them in one sheet
from PIL import Image,ImageFilter
import numpy as np,json
U='/mnt/user-data/uploads/%s-image.jpg';S=512
L=[ # file, x0,x1, rows from ground up, width in metres, tint 1/0, sign box (x0,x1,y0,y1 in source px) or None
('0605790b',0,1024,[(208,1016)],4.0,1,0),('d0b38c29',0,1024,[(208,1012)],4.0,1,0),('6ff41ee8',0,1024,[(60,760)],4.7,1,0),
('8b3dcd5c',0,1024,[(92,1020)],4.3,1,(130,895,115,275)),('f49e6aa2',0,1024,[(92,1004)],4.3,1,(148,878,135,275)),('cbda9f35',0,1024,[(200,1000)],4.3,1,(108,915,234,400)),('cafe43c3',0,1024,[(88,1000)],4.3,1,(166,857,108,316)),('26ab7d85',0,1024,[(176,990)],4.3,0,(238,787,191,308)),
('59c00bc4',0,1024,[(542,1024),(60,542)],6.5,1,0),('c242cdc0',0,1024,[(606,1020),(150,606)],6.2,1,0),('9f9df30b',0,1024,[(573,905),(152,573)],8.7,1,0),('d98b5615',0,1024,[(620,1012),(165,620)],7.7,0,0),
('cea702f2',0,512,[(848,1020),(661,848),(475,661),(288,475)],8.8,1,0),('b90e5074',0,514,[(868,1022),(698,868),(527,698),(356,527)],9.6,0,0),('e272b60b',0,512,[(846,1022),(662,846),(478,662),(292,478)],8.8,0,0),
('33735e2e',0,512,[(900,1022),(783,900),(661,783),(538,661)],13.4,0,0),('997456e1',8,392,[(886,1018),(746,886),(608,746),(470,608)],9.0,0,0),('64f149a7',0,1024,[(812,1020),(578,812),(344,578),(110,344)],14.,1,0),
('a7fc7946',14,526,[(722,1018),(498,718)],5.6,0,0),('9025ad09',0,1024,[(180,1012)],5.,0,0),('fee4a4a3',0,1024,[(530,1012),(142,530)],7.5,0,0),('72eb4288',0,1024,[(745,1010),(494,745),(234,494)],12.8,1,0)]
N=len(L);G=5;A=Image.new('RGB',(G*S,G*S));M=[]
def wrapx(im,k=26):     # soften the join where a picture repeats sideways
    a=np.asarray(im).astype(np.float32);w=a.shape[1];o=a.copy()
    for i in range(k):
        t=.5*(1-i/k);o[:,i]=a[:,i]*(1-t)+a[:,w-1-i]*t;o[:,w-1-i]=a[:,w-1-i]*(1-t)+a[:,i]*t
    return Image.fromarray(o.clip(0,255).astype(np.uint8))
for i,(f,x0,x1,R,W,ti,sg) in enumerate(L):
    im=Image.open(U%f).convert('RGB');n=len(R);t=Image.new('RGB',(S,S));e=[round(S-S*k/n) for k in range(n+1)]
    for k,(a,b) in enumerate(R):t.paste(im.crop((x0,a,x1,b)).resize((S,e[k]-e[k+1]),Image.LANCZOS),(0,e[k+1]))
    if ti:                       # even out the daylight so every wall takes its own colour well
        a=np.asarray(t).astype(np.float32);m=np.median(a[a.min(2)>170],axis=0) if (a.min(2)>170).sum()>500 else np.array([225,225,225]);a=a*(236/m);t=Image.fromarray(a.clip(0,255).astype(np.uint8))
    t=wrapx(t);A.paste(t,(i%G*S,i//G*S));y0,y1=R[0]
    M.append([W,n,ti]+([round((sg[0]-x0)/(x1-x0),3),round((sg[1]-x0)/(x1-x0),3),round((y1-sg[3])/(y1-y0),3),round((y1-sg[2])/(y1-y0),3)] if sg else [0,0,0,0]))
A.save('game/walls.jpg',quality=84);print(N,json.dumps(M).replace(' ',''))
# roof sheet as grey relief, sideways and up it already repeats
r=Image.open(U%'34d3638f').convert('L').resize((512,512),Image.LANCZOS);a=np.asarray(r).astype(np.float32);a=a/a.mean()*150;Image.fromarray(a.clip(0,255).astype(np.uint8)).save('game/roof.jpg',quality=82)
# plaster wall with stone foot, and stone for the bases
p=Image.open(U%'7fea8e58').convert('RGB');wrapx(p.crop((0,300,1024,1024)).resize((512,256),Image.LANCZOS),40).save('game/plaster.jpg',quality=82)
s=wrapx(p.crop((0,852,1024,1022)),30);q=Image.new('RGB',(1024,510));w=np.asarray(s)
for k,o in enumerate((0,390,720)):q.paste(Image.fromarray(np.roll(w,o,1)[:,:: (1 if k%2==0 else -1)]),(0,k*170))
q.resize((512,256),Image.LANCZOS).save('game/stone.jpg',quality=82)
Image.open(U%'57b453f9').convert('RGB').resize((256,256),Image.LANCZOS).save('game/fabric.jpg',quality=84)
