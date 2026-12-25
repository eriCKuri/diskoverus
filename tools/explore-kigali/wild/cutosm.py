import json,zipfile,glob,pickle
BOX={'nyungwe':(29.150,-2.530,29.260,-2.430),'akagera':(30.670,-1.990,30.850,-1.800),'volcanoes':(29.400,-1.540,29.640,-1.400),'kivu':(29.270,-2.120,29.400,-1.990)}
out={k:{} for k in BOX}
for z in sorted(glob.glob('osm/*.zip')):
    zf=zipfile.ZipFile(z);n=[x for x in zf.namelist() if x.endswith('.geojson')][0];t=z.split('rwa_')[1][:-4]
    d=json.loads(zf.read(n));print(t,len(d['features']))
    for k in out:out[k][t]=[]
    def pts(g):
        c=g['coordinates']
        while isinstance(c[0],list) and isinstance(c[0][0],list):c=[p for q in c for p in q]
        return c if isinstance(c[0],list) else [c]
    for f in d['features']:
        P=pts(f['geometry']);x0=min(p[0] for p in P);x1=max(p[0] for p in P);y0=min(p[1] for p in P);y1=max(p[1] for p in P)
        for k,(a,b,c,e) in BOX.items():
            if x1>a and x0<c and y1>b and y0<e:out[k][t].append(f)
pickle.dump(out,open('cut.pkl','wb'))
for k in out:
    print('=====',k,{t:len(v) for t,v in out[k].items()})
    s=set()
    for t,v in out[k].items():
        for f in v:
            p=f['properties'];nm=p.get('name') or p.get('name:en')
            if nm:
                g=f['geometry']['coordinates']
                while isinstance(g[0],list):g=g[0]
                tag=[f"{q}={p[q]}" for q in('highway','natural','water','tourism','amenity','building','waterway','man_made','shop','historic') if p.get(q)]
                s.add((nm,','.join(tag[:2]),round(g[0],5),round(g[1],5)))
    seen=set()
    for q in sorted(s):
        if (q[0],q[1]) in seen:continue
        seen.add((q[0],q[1]));print('  ',*q)
