import json
from shapely.geometry import Polygon
from shapely.ops import unary_union
W=lambda c:(c[0]/10-496.2,c[1]/10+4286);R=lambda p:[round(p[0],2),round(p[1],2)]
P0=Polygon([W(q) for q in[(712,115),(735,66),(775,50),(870,215),(1180,700),(1165,775),(1015,940),(905,960),(905,850),(745,866),(728,790),(722,560)]]);HALL=Polygon([W(q) for q in[(757,860),(905,846),(905,950),(757,950)]]);LN=Polygon([W(q) for q in[(712,118),(722,550),(600,548),(530,478),(490,520),(437,580),(330,425),(430,290),(560,200)]])
f='/home/claude/diskoverus/explore/kigali/city.json';C=json.load(open(f));a=C['lev'][0];o=lambda p:[R(q) for q in p.exterior.coords][:-1]
C['lev']=[a,[355,o(LN.buffer(-.5)),2.2],[350.85,o(unary_union([P0.buffer(4,join_style='mitre'),HALL.buffer(3,join_style='mitre')])),5]]
json.dump(C,open(f,'w'),separators=(',',':'))
