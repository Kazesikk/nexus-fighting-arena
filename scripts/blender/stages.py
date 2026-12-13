def arena(i):
    rng=random.Random(310+i)
    rand=rng.uniform
    pick=rng.choice
    ink=mat("Bedrock","15172b",.45)
    deck=mat("Deck","35354a",.51,.31)
    alloy=mat("Rails","696686",.54)
    warm,cool=[("ff473a","50d4ff"),("ffa637","ffd2a0"),("33cfff","8880ff"),("f0307e","ffcfa4"),("9155ff","5dfff9"),("9fc9ff","fc7a32")][i] if i<6 else (venues[i-6][2],['aaf4ff','ffedba','f1deff'][i%3])
    a=mat("Neon",warm,.17,.24,2.1)
    c=mat("Halo",cool,.05,.27,1.35)
    distant=mat("Distant","312243",0,.81)
    dim=mat("Glass","443e62",.35,.27,.25)
    def block(m,x,y,z,w,d,h,angle=0):box('',m,(x,y,z),(w,d,h),(0,angle,0))
    def ring(m,x,y,z,r,thick,count=48,vertical=True,skip=0):
        for j in range(count):
            if skip and j%skip==0:continue
            u=tau*j/count
            pos=(x+r*cos(u),y,z+r*sin(u)) if vertical else (x+r*cos(u),y+r*sin(u),z)
            box('',m,pos,(thick,thick,r*tau/count*1.02) if vertical else (thick,r*tau/count*1.02,thick),(0,-math.degrees(u),0) if vertical else (0,0,math.degrees(u)))
    # Inset modular platform with service channels and luminous engraved arcs.
    block(ink,0,0,-.165,22,6,.24)
    for x in range(-10,11):
        for y in range(-3,4):
            block(deck if abs(y)<2 else ink,x,y,-.047,.992,.99,.094)
        for y in [-1,1]:
            block(a if x%4==0 else alloy,x,y*1.58,.001,.95,.024,.004)
            block(c,x,y*2.39,.003,.98,.014,.006)
            if x%2==0:
                for j in range(5):box('',alloy,(x+j*.1-.2,y*1.81,.004),(.033,.20,.004),(0,0,30))
    ring(alloy,0,0,.002,1.44,.009,80,False)
    ring(a,0,0,.004,1.39,.013,80,False,4)
    for x in [-5.55,5.55]:
        for j in range(4):block(a,x,.2*j-.3,.007,.08,.105,.006)
    if i>=6:
        landmarks(i,block,ring,rng)
        return
    if i==0:
        for j in range(-10,11):
            block(deck,j,2.63,.24,.084,.14,.53)
            block(a,j,2.61,.44,.06,.17,.065)
        for h in [.26,.54]:block(alloy,0,2.64,h,22,.087,.063)
        block(a,0,2.59,.528,22,.013,.012)
        for layer in range(3):
            y=6+layer*5
            for j in range(-10,11):
                x=j*(1.71+layer*.65)+rand(-.34,.34)
                h=rand(-1.35,3.8+layer*1.2) if abs(x)>2.7 else rand(-2,1.6)
                w=rand(.71,1.63+layer*.4)
                block([ink,distant,dim][layer],x,y,h/2-2,w,1.51,h+4)
                block(ink,x,y,h+.12,w*.7,1,.24)
                block(pick([a,c,dim]),x,y-.77,h-.12,w*.94,.034,.027)
                if j%3:
                    block(alloy,x,y,h+.49,.033,.036,.87)
                    block(a,x,y,h+.94,.048,.045,.045)
                for k in range(14):
                    if h-k*.26<-.95:break
                    for n in range(4):
                        if rng.random()<.54:block(pick([dim,dim,dim,a,c]),x+(n-1.5)*w/5,y-.777,h-.32-k*.26,w*.115,.04,.05)
                if layer==0 and j%2==0:
                    block(pick([a,c]),x-w*.44,y-.79,h-1,.035,.038,1.96)
        for x in [-6,6]:
            block(ink,x,3.6,2,.22,.46,4)
            for j in [-1,1]:block(c,x+j*.086,3.32,2,.027,.02,3.92)
            block(ink,x,3.2,2.6,.69,.19,2)
            for j in range(5):
                block(a,x,3.08,2+j*.29,.43,.018,.056,32)
                block(a,x+.09,3.08,1.93+j*.29,.24,.02,.034,-32)
    elif i in [1,3]:
        # Courtyard and mountain ridges
        for j in range(27):
            x=rand(-25,25)
            loft('',distant,x,rand(12,21),[(-4,5,4),(rand(.4,4),2,2),(rand(4.3,7),.12,.13,rand(-2,2))],7)
        for x in [-8,-4.5,4.5,8]:
            if i==1:
                for z,r,h,m in [(0,.69,1,deck),(.52,.56,.11,alloy),(2.21,.38,3.4,deck),(3.8,.48,.12,a),(4,.58,.3,alloy),(4.36,.71,.44,deck)]:
                    loft('',m,x,4,[(z-h/2,r,r),(z+h/2,r,r)],14)
                for j in [-1,1]:block(a,x+j*.17,3.636,2.1,.033,.022,2.74)
            else:
                block(ink,x,4,2,.38,.48,5)
                for z in [3.8,4.2]:block(ink,x,4,z,6,1,.2)
                for j in [-1,1]:
                    loft('',a,x+j*.66,3.8,[(2.66,.08,.08),(2.78,.19,.19),(3.19,.18,.18),(3.25,.09,.09)])
                    block(ink,x+j*.66,3.8,3.55,.026,.027,.7)
        if i==1:
            for j in range(7):block(deck,0,5+j*.7,.081*j,9,.7,.15)
            ring(a,0,8,2.4,1.67,.075)
            ring(alloy,0,8,2.4,1.87,.17,36,True,3)
        else:
            for j in range(5):
                z=.3+j*1.08
                r=2.3-j*.311
                block(ink,0,9,z,r*1.22,2,1)
                for x in range(-3,4):block(c,x*r*.151,7.99,z,.073,.04,.44)
                loft('',ink,0,9,[(z+.35,r*1.42,r*1.42),(z+.75,r*.81,r*.81)],4)
            block(ink,0,9,5.88,.12,.1,1.65)
    elif i==2:
        for j in range(82):
            x=rand(-18,18);y=rand(4,17);h=rand(.21,6)*min(1,abs(x)*.28+.05)
            r=rand(.32,1.21)
            loft('',pick([distant,alloy,dim,deck]),x,y,[(-3,r,r),(h*.6,r*.78,r*.78,.15),(h,.01,.012,.59)],6)
            block(pick([c,a]),x+.09,y-r*.85,h*.3,.023,.054,h*.64,6)
    elif i==4:
        for j in range(6):ring([a,ink,alloy,c][j%4],0,6+j,2.1,2.1+.36*j,.03+j*.04,36,True,7)
        for j in range(90):
            x=rand(-15,15);r=rand(.08,.58)
            box('',pick([deck,ink,dim]),(x,rand(4,15),rand(-2,7)),(r,r,r*1.7),(rand(0,90),j*27,45))
    else:
        for y in [4,8,13]:
            block(deck,0,y,.09,32,.61,.41)
            for x in [-10,-6,6,10]:
                block(ink,x,y,2,.76,.98,8,x*2)
                block(a,x,y-.5,2,.095,.15,8,x*2)
            block(deck,0,y,5,32,1,1)
            block(c,0,y-.53,4.6,32,.05,.067)
        for j in range(7):block(alloy,0,11,j*.16,24,.29,.037)
    mesh('District '+str(i))
    if i in [0,4,5]:
        if i==0:
            block(ink,0,8,2.88,1.63,.32,.182)
            block(c,0,7.8,2.87,1.67,.08,.042)
        else:ring(c,0,5,2.1,2.05,.045,32,True,4)
        mesh('Orbit')
