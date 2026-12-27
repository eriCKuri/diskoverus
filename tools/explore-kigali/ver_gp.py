# Gives every script the city page loads, and f1.json, a version made from its contents. Run after any change. Prints what changed.
import re,hashlib,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../explore/kigali/')
V=lambda f:hashlib.sha1(open(D+f,'rb').read()).hexdigest()[:8]
g=open(D+'game.js',encoding='utf-8').read();n,k=re.subn(r"fetch\('f1\.json(\?v=\w+)?'\)",f"fetch('f1.json?v={V('f1.json')}')",g);assert k==1,k
if n!=g:open(D+'game.js','w',encoding='utf-8').write(n);print('f1.json')
i=open(D+'index.html',encoding='utf-8').read()
def one(m):
    t=f'<script src="{m[1]}?v={V(m[1])}">'
    if t!=m[0]:print(m[1])
    return t
n=re.sub(r'<script src="([\w.]+\.js)(?:\?v=\w+)?">',one,i);assert n.count('<script src=')==i.count('<script src=');open(D+'index.html','w',encoding='utf-8').write(n)
