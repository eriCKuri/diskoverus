# Gives every script and the city map a version in its address, so nobody keeps an old copy. Run from explore/kigali.
import re,hashlib
V=lambda f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]
g=open('game.js').read();g=re.sub(r"fleet\.json\?v=\w+",'fleet.json?v='+V('fleet.json'),g);g=re.sub(r"city\.json\?v=\w+",'city.json?v='+V('city.json'),g);g=re.sub(r"kuri\.json\?v=\w+",'kuri.json?v='+V('kuri.json'),g);open('game.js','w').write(g)
for f,n in(('room.js','home3d.json'),('pinnacle.js','statue.json'),('more.js','air3d.json'),('more.js','town3d.json'),('more.js','tree3d.json'),('park_beasts.js','beasts.json'),('park_game.js','parks.json')):
    t=open(f).read();t=re.sub(re.escape(n)+r'\?v=\w+',n+'?v='+V(n),t);open(f,'w').write(t)
import glob
h=hashlib.sha1()
for f in sorted(glob.glob('cast/*')):h.update(open(f,'rb').read())
c=open('cast.js').read();c=re.sub(r"CV='\w+'","CV='"+h.hexdigest()[:8]+"'",c);open('cast.js','w').write(c)
for page in('index.html','parks.html'):
    h=open(page).read()
    for f in set(re.findall(r'<script src="([\w.]+\.js)',h)):h=re.sub(r'<script src="'+re.escape(f)+r'(\?v=\w+)?"',f'<script src="{f}?v={V(f)}"',h)
    open(page,'w').write(h)
