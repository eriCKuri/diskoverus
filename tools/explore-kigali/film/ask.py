import sys,os,time,re
from PIL import Image,ImageDraw
# ask.py NAME sheet.jpg  <  lines "id|js"
D='/home/claude/film/cam/'+sys.argv[1]+'/';ids=[]
for l in sys.stdin.read().split('\n'):
    if '|' not in l:continue
    i,j=l.split('|',1);i=i.strip();ids.append(i)
    for e in('jpg','txt'):
        if os.path.exists(D+i+'.'+e):os.remove(D+i+'.'+e)
    open(D+i+'.tmp','w').write(j);os.rename(D+i+'.tmp',D+i+'.js')
T=time.time();im=[]
for i in ids:
    while not any(os.path.exists(D+i+'.'+e) for e in('jpg','txt')) and time.time()-T<570:time.sleep(.3)
    time.sleep(.2)
    if os.path.exists(D+i+'.jpg'):im.append((i,Image.open(D+i+'.jpg').convert('RGB').resize((800,450))))
    elif os.path.exists(D+i+'.txt'):print(i,open(D+i+'.txt').read()[:700])
    else:print(i,'late')
if im:
    n=3;r=-(-len(im)//n);S=Image.new('RGB',(800*n,450*r))
    for k,(i,m) in enumerate(im):S.paste(m,(k%n*800,k//n*450));ImageDraw.Draw(S).text((k%n*800+8,k//n*450+6),i,fill='yellow')
    S.save(sys.argv[2],quality=88)
print(round(time.time()-T),'s')
