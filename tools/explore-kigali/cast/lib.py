import json,base64,numpy as np,io,cv2
P=json.load(open('/home/claude/diskoverus/explore/kigali/people.json'))
d=lambda s,t:np.frombuffer(base64.b64decode(s),t)
def load(k):
    v=P[k];r=dict(p=d(v['p'],np.int16).reshape(-1,3)/8000.,n=d(v['n'],np.int8).reshape(-1,3)/127.,u=d(v['u'],np.uint16).reshape(-1,2)/65535.,j=d(v['j'],np.uint8).reshape(-1,4).astype(int),i=d(v['i'],np.uint16).reshape(-1,3).astype(int),rest=np.array(v['rest'],float))
    w=d(v['w'],np.uint8);r['w']=w.reshape(-1,4)/255. if len(w)==len(r['p'])*4 else None
    if r['w'] is None:print('w',len(w),len(r['p']))
    t=v['tex'];r['tex']=cv2.imdecode(np.frombuffer(base64.b64decode(t.split(',')[1]),np.uint8),1) if t.startswith('data') else cv2.imread('/home/claude/diskoverus/explore/kigali/'+t);return r
