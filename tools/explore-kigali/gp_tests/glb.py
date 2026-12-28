import sys,io,json
sys.path.insert(0,'/home/claude/w')
from t import *
from PIL import Image,ImageDraw
CDN='https://cdn.jsdelivr.net/gh/eriCKuri/Game-Assets@main/';DR='https://www.gstatic.com/draco/versioned/decoders/1.5.6/'
def hook(g,log):
    def r(route):
        u=route.request.url;log.append(u.split('/')[-1])
        f='/home/claude/glb/repo/'+u[len(CDN):] if u.startswith(CDN) else '/home/claude/glb/tool/node_modules/three-160/examples/jsm/libs/draco/'+u[len(DR):]
        try:route.fulfill(status=200,body=open(f,'rb').read(),headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/wasm' if f.endswith('wasm') else 'application/octet-stream'})
        except FileNotFoundError:route.fulfill(status=404,body='',headers={'Access-Control-Allow-Origin':'*'})
    g.context.route(CDN+'**',r);g.context.route(DR+'**',r)
