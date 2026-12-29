    w=lambda a,b:(a/10-496.2,b/10+4286)
    R=lambda L:[[n,*w(a,b),*( [y] if y else [])] for n,a,b,y in L]
    def go(L,py=None):
        for r in g.evaluate(WALK,[R(L),py]):print(*r)
    x,z=w(790,1290);go([('court',805,1060,356.2),('porch',805,1015,356.3),('lobby',805,975,356.3)],[x,z,356.2]);shot(2.6)
    go([('bar side',790,965,356.3),('lounge',735,905,356.3),('lounge n',820,890,356.3),('gallery',898,900,356.3),('stair top',899,939,356.3),('half way',846,939,354.2),('hall',785,939,352.2),('hall 2',780,890,352.2)]);shot(.9)
    go([('pool door',832,875,352.2),('terrace',832,840,352.2),('past table',900,790,352.2),('deck',955,760,352.2),('pool edge',930,712,352.2),('in the pool',930,650,350.9)]);shot(-2.4,.3)
    g.evaluate("()=>{P.body.v=1.4}")
    go([('swim',870,560,350.9),('climb out',800,592,352.2),('deck end',790,520,352.2),('towards stairs',742,560,352.2),('stairs foot',741,712,352.2)] if 0 else [('swim',870,560,350.9),('climb out',845,628,352.2),('deck',800,640,352.2),('garden stairs foot',741,725,352.2),('garden stairs top',741,613,356.2),('terrace up',700,613,356.2),('lawn stairs',650,565,356.2),('lawn',650,500,355.0),('lawn far',650,330,355.0)]);shot(.3,.2)
    go([('back up',650,515,None),('terrace',650,600,356.2),('to door',692,800,356.2),('lobby again',705,845,356.3),('lounge',735,905,356.3),('upstairs foot',790,965,356.3),('foot',789,939,356.3),('up half',846,939,358.2),('landing',899,939,360.2),('roof',925,939,360.2),('roof mid',935,850,360.2),('roof edge',1040,750,360.2)]);shot(-2.6,.12)
    go([('restaurant roof back',925,905,360.2),('landing',899,939,360.2),('down',846,939,358.2),('foot',789,939,356.3),('lobby',790,965,356.3),('front',805,985,356.3),('out',805,1020,356.3),('court',805,1062,356.2),('court nw',420,960,356.2),('play court',330,600,356.2)]);shot(.5,.2)
    go([('hall',0,0,0)] if 0 else [])
