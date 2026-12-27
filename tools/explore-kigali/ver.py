# Gives every script and the city map a version in its address, so nobody keeps an old copy. Run from explore/kigali.
import re,hashlib
V=lambda f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]
g=open('game.js').read();g=re.sub(r"city\.json\?v=\w+",'city.json?v='+V('city.json'),g);open('game.js','w').write(g)
for f,n in(('park_beasts.js','beasts.json'),('park_game.js','parks.json')):
    t=open(f).read();t=re.sub(re.escape(n)+r'\?v=\w+',n+'?v='+V(n),t);open(f,'w').write(t)
for page in('index.html','parks.html'):
    h=open(page).read()
    for f in set(re.findall(r'<script src="([\w.]+\.js)',h)):h=re.sub(r'<script src="'+re.escape(f)+r'(\?v=\w+)?"',f'<script src="{f}?v={V(f)}"',h)
    open(page,'w').write(h)
