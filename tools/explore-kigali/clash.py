# All scripts share one name space: put them in one file and let node look for names used twice. Run from explore/kigali.
import re,subprocess
for page in('index.html','parks.html'):
    L=[f for f in re.findall(r'<script src="([\w.]+\.js)',open(page).read()) if f!='three.min.js'];open('/tmp/all.js','w').write('\n'.join(open(f).read() for f in L));r=subprocess.run(['node','--check','/tmp/all.js'],capture_output=True,text=True);print(page,len(L),'scripts','OK' if not r.returncode else [l for l in r.stderr.split('\n') if 'Error' in l])
