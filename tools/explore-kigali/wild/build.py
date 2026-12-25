# Turns heights and map data into one small picture and one text file per area:  a_<area>.png (height + land cover)  a_<area>.json (trails, roofs, water, anchors)
import numpy as np,cv2,json,pickle,math,sys
from scipy.ndimage import gaussian_filter,distance_transform_edt,label,maximum_filter,minimum_filter,map_coordinates,binary_dilation,binary_erosion
from dem import AREA
CUT=pickle.load(open('/home/claude/wild/cut.pkl','rb'));OUT='/home/claude/game/'
PT={'primary':0,'trunk':0,'secondary':1,'tertiary':1,'unclassified':1,'residential':1,'service':1,'track':1,'path':2,'footway':2,'steps':3,'cycleway':2,'pedestrian':1,'living_street':1}
def simp(p,e):
    p=np.asarray(p,np.float64);keep=np.zeros(len(p),bool);keep[[0,-1]]=1;st=[(0,len(p)-1)]
    while st:
        a,b=st.pop()
        if b<=a+1:continue
        d=p[b]-p[a];L=np.hypot(*d) or 1e-9;q=p[a+1:b]-p[a];r=np.abs(q[:,0]*d[1]-q[:,1]*d[0])/L if L>1e-6 else np.hypot(q[:,0],q[:,1]);i=int(r.argmax())
        if r[i]>e:keep[a+1+i]=1;st+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
def run(k):
    a=AREA[k];S,n=a['s'],a['n'];c=S/(n-1);h=np.load(f'/home/claude/wild/{k}.npy').astype(float);lon0,lat0=a['c'];kx=111320*math.cos(math.radians(lat0));ky=110574;d=CUT[k]
    xy=lambda q:[(q[0]-lon0)*kx,-(q[1]-lat0)*ky];gi=lambda x:(np.asarray(x)+S/2)/c
    hat=lambda X,Z,H=None:map_coordinates(h if H is None else H,[gi(Z),gi(X)],order=1,mode='nearest')
    # ---- water: the height tiles show lakes as perfectly level ground
    lakes=[];wat=np.zeros((n,n),bool);lev=np.zeros((n,n));raw=h.copy();h=gaussian_filter(h,.7)
    rng=maximum_filter(raw,3)-minimum_filter(raw,3);lb,m=label(rng<.35);sz=np.bincount(lb.ravel())
    for i in np.argsort(-sz[1:])[:12]+1:
        if sz[i]*c*c<2.2e5 or k in('nyungwe','volcanoes'):continue
        b=lb==i;L=float(np.median(raw[b]));b=binary_dilation(b,iterations=1)&(raw<L+.8);wat|=b;lev[b]=L;lakes.append([round(L,2),b])
    if k=='volcanoes':   # the crater lake: a bowl just inside the summit rim
        X,Z=xy([29.4850,-1.4602]);j,i=int(gi(Z)),int(gi(X));w=raw[j-16:j+17,i-16:i+17];q=np.unravel_index(np.argmin(np.where(np.hypot(*np.mgrid[-16:17,-16:17])<9,w,1e9)),w.shape);cy,cx=j-16+q[0],i-16+q[1];L=raw[cy,cx]+5;f,_=label(raw<L);b=(f==f[cy,cx])&(np.hypot(*(np.mgrid[:n,:n]-np.array([cy,cx])[:,None,None]))<14);print(' crater',(cx*c-S/2),(cy*c-S/2),'level',L,'cells',b.sum(),'rim',raw[cy-14:cy+15,cx-14:cx+15].max());wat|=b;lev[b]=L;lakes.append([round(float(L),2),b])
    if k=='kivu':   # narrow bays sit a little below the open lake in the height tiles: they are water too
        L,b=lakes[0];lo2=(raw<L+.45)|b;f,_=label(lo2);b=f==np.bincount(f[b]).argmax();b=binary_erosion(binary_dilation(b,iterations=2),iterations=2)&(raw<L+1.5);sz2=label(~b);cn=np.bincount(sz2[0].ravel());b|=(sz2[0]>0)&(cn[sz2[0]]<12);X,Z=xy([29.30837,-2.01757]);yy,xx=np.mgrid[:n,:n];nr=np.hypot(xx-gi(X)+6,yy-gi(Z)-8)*c<430;ld=binary_erosion(binary_dilation(~b&nr,iterations=13),iterations=13)&nr;add=ld&b;b&=~ld;di=distance_transform_edt(ld)*c;h=np.where(add,np.maximum(h,L+.4+di*.32),h);h=np.where(ld&~add,np.maximum(h,L+.4+np.minimum(di,60)*.25),h);h=np.where(nr,gaussian_filter(h,1.6),h)
        wat[:]=b;lev[b]=L;lakes=[[round(L,2),b]]
    W=[]
    if lakes:
        ins=distance_transform_edt(wat)*c;out=distance_transform_edt(~wat)*c
        for L,b in lakes:
            depth=2.5+.09*(distance_transform_edt(b)*c);h=np.where(b,L-np.minimum(22,depth-1.2),h);near=(distance_transform_edt(~b)*c);h=np.where(~b&(near<60),np.maximum(h,L+.25+near*.012),h);ys,xs=np.where(b);W.append([L]+[round(float(v*c-S/2),1) for v in(xs.min()-2,ys.min()-2,xs.max()+2,ys.max()+2)])
            low=(~wat)&(h<L+.2)&(np.arange(n)[None]>=xs.min()-3)&(np.arange(n)[None]<=xs.max()+3)&(np.arange(n)[:,None]>=ys.min()-3)&(np.arange(n)[:,None]<=ys.max()+3);h=np.where(low,L+.3,h)
    # ---- trails and roads
    P=[];mask=np.zeros((2048,2048),np.uint8);road=np.zeros_like(mask);px=lambda p:np.round((np.asarray(p)+S/2)/S*2048*16).astype(np.int32)
    for f in d['roads_lines']:
        g=f['geometry']['coordinates'];g=[g] if f['geometry']['type']=='LineString' else g;t=PT.get(f['properties'].get('highway'))
        if t is None:continue
        if t==1 and f['properties'].get('surface')=='asphalt':t=0
        for q in g:
            q=np.array([xy(v) for v in q]);ok=(np.abs(q)<S/2-20).all(1)
            idx=np.where(ok)[0]
            if len(idx)<2:continue
            for seg in np.split(idx,np.where(np.diff(idx)>1)[0]+1):
                if len(seg)<2:continue
                r=simp(q[seg],.5 if k!='volcanoes' else .9);P.append([t]+[[round(float(v),1) for v in p] for p in r]);w={0:7,1:4.5,2:1.8,3:1.8}[t]*2048/S;cv2.polylines(mask,[px(r)],False,255 if t!=0 else 128,max(1,round(w)),cv2.LINE_AA,4)
                if t<2:cv2.polylines(road,[px(r)],False,255,1,cv2.LINE_AA,4)
    # ---- roofs
    B=[]
    for f in d['buildings_polygons']:
        g=f['geometry']['coordinates'];g=g[0] if f['geometry']['type']=='Polygon' else g[0][0];q=np.array([xy(v) for v in g],np.float32)
        if (np.abs(q)>S/2-15).any():continue
        (x,z),(w,l),an=cv2.minAreaRect(q)
        if min(w,l)<2.2:continue
        B.append([round(float(x),1),round(float(z),1),round(float(w),1),round(float(l),1),round(math.radians(an),2)])
    # ---- land cover at 2048: R forest, G bare ground or trail, B farmland, and a value for reeds in the height picture
    gg=np.linspace(0,n-1,2048);H2=cv2.resize(h.astype(np.float32),(2048,2048),interpolation=cv2.INTER_CUBIC);sl=np.hypot(*np.gradient(gaussian_filter(H2,2)))/(S/2048);R=np.random.RandomState(5);no=lambda s,a=1:cv2.resize(R.rand(int(2048/s)+2,int(2048/s)+2).astype(np.float32),(2048,2048),interpolation=cv2.INTER_CUBIC)*a
    nz=no(96)*.5+no(40)*.3+no(14)*.2;occ=np.zeros((2048,2048),np.uint8)
    for b in B:q=px([b[:2]])[0]//16;cv2.circle(occ,(int(q[0]),int(q[1])),1,255,-1)
    db=distance_transform_edt(occ==0)*S/2048;dr=distance_transform_edt(road==0)*S/2048;w2=cv2.resize(wat.astype(np.float32),(2048,2048))>.5;dw=distance_transform_edt(~w2)*S/2048 if wat.any() else np.full((2048,2048),1e4)
    reed=np.zeros((2048,2048),np.uint8)
    for f in d['waterways_polygons']:
        if f['properties'].get('natural')!='wetland':continue
        g=f['geometry']['coordinates']
        for q in(g if f['geometry']['type']=='Polygon' else [r for p in g for r in p])[:1]:cv2.fillPoly(reed,[px([xy(v) for v in q])],255,cv2.LINE_AA,4)
    if k=='nyungwe':fo=np.clip(.86+.3*nz,0,1);fo*=np.clip((db-14)/12,0,1)*np.clip((dr-7)/8,0,1);fo=np.where(reed>128,.06,fo);fa=np.zeros_like(fo)
    if k=='volcanoes':
        fm=np.clip((560-db)/260,0,1);line=2640+(nz-.5)*90;fo=np.clip((H2-line)/45,0,1);alp=np.clip((H2-3720)/450,0,1);fo=fo*(1-alp*.96)*(.8+.35*nz);fa=np.clip(1-(H2-line+30)/40,0,1);wild=np.clip((db-850)/350,0,1)*(1-alp);fa*=1-wild;fo=np.maximum(np.maximum(fo,fa*(nz>.66)*.30),wild*(.75+.3*nz))
    if k=='akagera':
        up=np.clip((H2-1420)/120,0,1);fo=np.clip((nz-.52)*3.2,0,.55)+np.clip(1-dw/90,0,1)*.6;fo=np.clip(fo+up*(sl>.18)*.25,0,.85)*np.clip((dr-7)/8,0,1);fa=np.zeros_like(fo);west=np.clip((-2600-(gg*c-S/2))/500,0,1)[None]*np.clip((700-db)/500,0,1);fa=west;fo*=1-west*.7
    if k=='kivu':fo=np.clip((nz-.55)*4,0,.75)+np.clip((sl-.42)*2,0,.4)+np.clip(1-dw/45,0,1)*.25;fo*=np.clip((db-6)/10,0,1)*np.clip((dr-5)/6,0,1);fa=np.clip(1.1-fo*1.4,0,1)*np.clip((db-3)/6,0,1);isl=np.zeros_like(fo)
    fo=np.where(w2,0,fo);C=np.dstack([(np.clip(fa,0,1)*255),np.maximum(mask,0),np.clip(fo,0,1)*255]).astype(np.uint8)   # cv2 is BGR: B farm, G trail, R forest
    cv2.imwrite(OUT+f'a_{k}_c.jpg',C,[cv2.IMWRITE_JPEG_QUALITY,86])
    lo=math.floor(h.min());u=.05;v=np.round((h-lo)/u).astype(np.int64);assert v.max()<65536;r2=cv2.resize(reed,(n,n),interpolation=cv2.INTER_AREA);cv2.imwrite(OUT+f'a_{k}.png',np.dstack([r2,(v&255).astype(np.uint8),(v>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,9])   # R high, G low, B reeds
    if len(B)>9000:
        near=[xy(q) for q in((29.5257,-1.4441),(29.598,-1.4325),(29.5636,-1.4308),(29.5095,-1.4600),(29.556,-1.4282))];bd=lambda b:min(math.hypot(b[0]-p[0],b[1]-p[1]) for p in near);R2=np.random.RandomState(3);B=[b for b in B if bd(b)<1500 or R2.rand()<max(.07,.55-bd(b)/9000)][:9000]
    J=dict(name=k,c=a['c'],s=S,n=n,kx=round(kx,2),ky=ky,lo=lo,u=u,w=W,p=P,b=B);json.dump(J,open(OUT+f'a_{k}.json','w'),separators=(',',':'));print(k,'water',[w[0] for w in W],'paths',len(P),'roofs',len(B));np.save(f'/home/claude/wild/{k}_h.npy',h);cv2.imwrite(f'/home/claude/wild/{k}_c.png',cv2.resize(C,(600,600),interpolation=cv2.INTER_AREA))
for k in(sys.argv[1:] or AREA):run(k)
