import shutil,os,re,cv2,hashlib
S='/home/claude/diskoverus/';D=S+'explore/kigali/';G='/home/claude/game/'
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
for f in os.listdir(G):shutil.copy(G+f,D+f)
shutil.copy('node_modules/three/build/three.min.js',D)
# the wild areas page
V=lambda f:hashlib.sha1(open(D+f,'rb').read()).hexdigest()[:8]
A=('nyungwe','akagera','volcanoes','kivu')
def sub(f,L):
    s=open(D+f).read()
    for a,b in L:
        assert a in s,(f,a[:70]);s=s.replace(a,b)
    open(D+f,'w').write(s)
hv='{'+','.join(f"'a_{k}{e}':'{V('a_'+k+e)}'" for k in A for e in('.json','.png','_c.jpg'))+'}'
sub('park_life.js',[("fetch('beasts.json')",f"fetch('beasts.json?v={V('beasts.json')}')"),("fetch('suv.json')",f"fetch('suv.json?v={V('suv.json')}')")])
sub('park_game.js',[("fetch('parks.json')",f"fetch('parks.json?v={V('parks.json')}')"),("J('assets.json')",f"J('assets.json?v={V('assets.json')}')"),("J('people.json')",f"J('people.json?v={V('people.json')}')")])
sub('park_land.js',[('async function loadArea(k){','const AV='+hv+',av=f=>f+"?v="+AV[f];async function loadArea(k){'),('fetch(`a_${k}.json`)','fetch(av(`a_${k}.json`))'),('loadImg(`a_${k}.png`)','loadImg(av(`a_${k}.png`))'),('loadImg(`a_${k}_c.jpg`)','loadImg(av(`a_${k}_c.jpg`))')])
sub('parks.html',[('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js'),('href="https://diskoverus.com/"','href="/"'),('<title>Explore Rwanda</title>','<title>Explore Rwanda in 3D: Nyungwe, Akagera, Volcanoes, Lake Kivu | Diskover Us</title>\n<link rel="canonical" href="https://diskoverus.com/explore/kigali/parks.html"><link rel="icon" href="/favicon.ico" sizes="any"><meta property="og:site_name" content="Diskover Us"><meta property="og:type" content="website"><meta property="og:url" content="https://diskoverus.com/explore/kigali/parks.html"><meta property="og:image" content="https://diskoverus.com/explore/kigali/t_volcanoes.jpg"><meta name="twitter:card" content="summary_large_image">')])
q=open(D+'parks.html').read();q=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>','<link rel="stylesheet" href="/assets/fonts.css">',q);q=re.sub(r'<script src="([a-z_.]+\.js)">',lambda m:f'<script src="{m[1]}?v={V(m[1])}">',q);open(D+'parks.html','w').write(q)
i=open(D+'index.html').read()
def rep(a,b):
    global i
    assert a in i,a[:80];i=i.replace(a,b)
rep('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js')
rep('<script>window.claude?.hot?.snapshot?.(()=>({}))</script>\n','')
i=re.sub(r'<meta name="claude:search"[^>]*>\n','',i)
i=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>','<link rel="stylesheet" href="/assets/fonts.css">',i)
i=i.replace('href="https://diskoverus.com/','href="/').replace('<link rel="canonical" href="/','<link rel="canonical" href="https://diskoverus.com/')
rep('<title>Diskover Kigali</title>','<title>Diskover Kigali in 3D | Diskover Us</title>\n<link rel="canonical" href="https://diskoverus.com/explore/kigali/"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">\n<meta property="og:site_name" content="Diskover Us"><meta property="og:type" content="website"><meta property="og:url" content="https://diskoverus.com/explore/kigali/"><meta property="og:image" content="https://diskoverus.com/explore/kigali/cover.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://diskoverus.com/explore/kigali/cover.jpg">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Diskover Kigali">')
V=lambda f:hashlib.sha1(open(D+f,'rb').read()).hexdigest()[:8]
g=open(D+'game.js').read()
for f in('city.json','people.json','assets.json','fleet.json','f1.json'):
    assert f"fetch('{f}')" in g;g=g.replace(f"fetch('{f}')",f"fetch('{f}?v={V(f)}')")
open(D+'game.js','w').write(g)
l=open(D+'land.js').read();assert "'land.png'" in l;open(D+'land.js','w').write(l.replace("'land.png'",f"'land.png?v={V('land.png')}'"))
i=re.sub(r'<script src="([a-z.]+\.js)">',lambda m:f'<script src="{m[1]}?v={V(m[1])}">',i)
open(D+'index.html','w').write(i)
H=open(S+'_headers').read()
if '/explore/kigali/*.json' not in H:open(S+'_headers','a').write('\n# the 3D city: big files carry a version in their address, so devices can keep them\n/explore/kigali/*.json\n  Cache-Control: public, max-age=31536000, immutable\n\n/explore/kigali/*.js\n  Cache-Control: public, max-age=31536000, immutable\n')
m=cv2.imread('h1.png');cv2.imwrite(D+'cover.jpg',cv2.resize(m,(1200,630),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,84])
cv2.imwrite(S+'assets/explore-kigali.webp',cv2.resize(m,(1600,840),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite(S+'assets/explore-kigali-phone.webp',cv2.resize(m[:,300:1500],(800,630),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78])
# homepage section is edited by hand in index.html (Kuri wants it last); only the count is refreshed here
N=int(re.search(r'SPOTN=(\d+)',open('/home/claude/spotn.txt').read())[1]);h=open(S+'index.html',encoding='utf-8').read();h,k=re.subn(r'\d+ places to find',f'{N} places to find',h);assert k==1;open(S+'index.html','w',encoding='utf-8').write(h)
b=open(S+'build_footer.py',encoding='utf-8').read()
l='<a href="{root}explore/kigali/">Diskover Kigali in 3D</a>'
if l not in b:b=b.replace('        <a href="{root}news.html">Travel updates</a>\n','        '+l+'\n        <a href="{root}news.html">Travel updates</a>\n');open(S+'build_footer.py','w',encoding='utf-8').write(b)
x=open(S+'sitemap.xml').read()
if 'explore/kigali' not in x:x=x.replace('</urlset>','  <url><loc>https://diskoverus.com/explore/kigali/</loc><lastmod>2026-12-24</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>\n</urlset>');open(S+'sitemap.xml','w').write(x)
r=open(S+'_redirects').read()
if '/explore ' not in r:open(S+'_redirects','a').write(('' if r.endswith('\n') else '\n')+'\n# 3D city: only Kigali for now\n/explore /explore/kigali/ 302\n')

x=open(S+'sitemap.xml').read()
if 'parks.html' not in x:x=x.replace('</urlset>','  <url><loc>https://diskoverus.com/explore/kigali/parks.html</loc><lastmod>2026-12-25</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>\n</urlset>');open(S+'sitemap.xml','w').write(x)
w=open(S+'places/rwanda.html',encoding='utf-8').read()
if 'explore/kigali/#' not in w:
    a='<a class="map-cta" href="../index.html">Explore Rwanda on the map &rarr;</a>';assert a in w
    w=w.replace(a,a+' <a class="map-cta" href="../explore/kigali/">Walk around Kigali in 3D &rarr;</a>',1)
    for t,k in{'Visit the Kigali Genocide Memorial':'kigali-genocide-memorial','Spend a morning at Kigali':'kimironko-market','Eat at a Kigali brochette spot':'biryogo-car-free-street'}.items():
        p=w.index('data-title="'+t);q=w.index('</p>',p)+4;w=w[:q]+f'<a class="pc-credit" href="../explore/kigali/#place={k}" style="color:var(--brass);font-size:13px;font-weight:600">See it in 3D &rarr;</a> '+w[q:]
    open(S+'places/rwanda.html','w',encoding='utf-8').write(w)
