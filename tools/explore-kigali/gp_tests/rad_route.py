    k=g.evaluate("()=>({d:KC2.door,i:KC2.radIn,o:KC2.radOut})");d,yu=k['d'];i=k['i'];o=k['o'];print(k)
    ux,uz=(o[0]-d[0]),(o[1]-d[1]);L=(ux*ux+uz*uz)**.5;ux/=L;uz/=L;at=lambda s:(d[0]+ux*s,d[1]+uz*s)
    def go(L,py=None):
        for r in g.evaluate(WALK,[[[n,*p,*( [y] if y else [])] for n,p,y in L],py]):print(*r)
    import math
    yaw=math.atan2(ux,uz);a=at(-7);go([('door',at(-1),yu),('desk',at(3),yu)],[a[0],a[1],yu]);shot(yaw)
    go([('stairs',at(8),None),('lower hall',at(12),154.17),('court',at(17),None)]);shot(yaw)
    go([('to the pool',(1034,-108),154.05),('in the pool',(1027,-106),152.86),('swim',(1024,-99),152.86)]);shot(yaw,.25)
    go([('round the island',(1034,-100),None),('out of the pool',(1040,-108),154.05),('court north',(1046,-126),154.05),('up the path',(1052,-133),None),('square',(1061,-142),None)]);shot(yaw)
