# Real heights for each area: open terrain tiles, brought on to a square grid in metres. Also trails, roads, water and roofs from OpenStreetMap.
import numpy as np,cv2,math,os,subprocess,json,pickle
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
AREA={'nyungwe':dict(c=(29.2035,-2.4790),s=8000,n=641),'akagera':dict(c=(30.7450,-1.8980),s=16000,n=801),'volcanoes':dict(c=(29.5200,-1.4640),s=20000,n=1001),'kivu':dict(c=(29.3380,-2.0480),s=12000,n=801)}
def tile(z,x,y):
    f=f'/home/claude/wild/dem/{z}_{x}_{y}.png'
    if not os.path.exists(f):subprocess.run(['curl','-sf','-m','60','-o',f,f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],check=True)
    m=cv2.imread(f).astype(np.float64);return m[:,:,2]*256+m[:,:,1]+m[:,:,0]/256-32768
def heights(a,z=13):
    lon0,lat0=a['c'];S=a['s'];n=a['n'];kx=111320*math.cos(math.radians(lat0));ky=110574;g=np.linspace(-S/2,S/2,n);X,Z=np.meshgrid(g,g)   # z grows to the south
    lon=lon0+X/kx;lat=lat0-Z/ky;N=2**z;u=(lon+180)/360*N;la=np.radians(lat);v=(1-np.log(np.tan(la)+1/np.cos(la))/math.pi)/2*N;x0,x1,y0,y1=int(u.min()-.1),int(u.max()+.1),int(v.min()-.1),int(v.max()+.1)
    M=np.block([[tile(z,x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)]);return map_coordinates(M,[(v-y0)*256-.5,(u-x0)*256-.5],order=3,mode='nearest'),kx,ky
if __name__=='__main__':
    for k,a in AREA.items():
        h,kx,ky=heights(a);np.save(f'/home/claude/wild/{k}.npy',h.astype(np.float32));print(k,round(h.min()),round(h.max()),'cell',a['s']/(a['n']-1))
        s=np.gradient(gaussian_filter(h,1));sh=np.clip(.55-(s[1]+s[0])/(a['s']/(a['n']-1))*.6,0,1);cv2.imwrite(f'/home/claude/wild/{k}_v.png',cv2.resize((sh*255).astype(np.uint8),(600,600)))
