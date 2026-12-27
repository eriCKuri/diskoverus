import sys,threading,http.server,functools,json,time
from playwright.sync_api import sync_playwright
R='/home/claude/diskoverus/explore/kigali'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_port
def start(p,w=1180,h=820,mobile=False,q=2):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
    c=b.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,device_scale_factor=1);g=c.new_page();g.errs=[]
    g.on('pageerror',lambda e:(g.errs.append(str(e)),print('ERR',str(e)[:400])));g.on('console',lambda m:print('CON',m.text[:900]) if m.type=='error' else 0)
    g.goto(f'http://127.0.0.1:{serve()}/index.html');g.set_default_timeout(240000)
    return b,g
