# Districts beyond the opening set. Stage lanes keep a fixed competition scale.
venues=json.loads((base/'src/venues.json').read_text(encoding='utf-8'))
def landmarks(i,block,ring,rng):
    ink,deck,metal,sign,light,back,haze=range(7)
    R=rng.uniform
    C=rng.choice
    title,_,sun,sky,_=venues[i-6]
    rock=mat('Cliff',{'Crimson Canyon':'9f3f29','Midnight Beach':'2a2a3e','Frozen Citadel':'98aed8','Thunder Peak':'34234a','Inferno Kingdom':'4c1f23'}.get(title,'63557a' if i>21 else '8b6550'),.14,.72)
    soft=mat('Garden',('254e46' if i in (20,24,28) else '731d38' if i==21 else sky),.05,.72)
    face=mat('Marble',('e2b974' if i<22 else '9eb2da'),.26,.42)
    def shaft(m,x,y,z,r,h,n=12):
        loft('',m,x,y,[(z,r,r),(z+h,r,r)],n)
    def peak(x,y,z,r,h,m=rock):
        loft('',m,x,y,[(z,r,r),(z+.38*h,.89*r,.83*r,.22*r),(z+.79*h,.39*r,.46*r,-.16*r),(z+h,.041,.046,.16*r)],7)
    def tree(x,y,z,s,kind=0):
        shaft(rock,x,y,z,.082*s,2.4*s,7)
        for k in range(5):
            a=k*tau/5
            px=x+cos(a)*s*.36;py=y+sin(a)*s*.36
            if kind:
                box('',soft,(x+.51*s*cos(a),y+.51*s*sin(a),z+s*2.35),(1.4*s,.27*s,.047*s),(0,14,k*72))
            else:
                r=R(.38,.75)*s;v=z+s*R(1.82,2.44)
                loft('',soft if k%3 else haze,px,py,[(v,.022,.021),(v+.31*s,r,r),(v+.62*s,.66*r,.66*r),(v+.86*s,.031,.023)],7)
                block(sign,px,py,v-.22,.026,.026,.36)
    def col(x,y,z,h,m=face,r=.24):
        shaft(m,x,y,z,r,h)
        for u in [z,z+h-.3]:
            shaft(m,x,y,u,r*1.42,.25)
            shaft(sign,x,y,u+.25,r*1.36,.044)
    def arch(x,y,z,r):
        for j in range(12):
            u=(j+.5)*tau/24
            block(face if j%3 else rock,x+r*cos(u),y,z+r*sin(u),.28,.6,.271*r,-math.degrees(u))
    def ridge():
        for j in range(21):
            x=R(-24,24)
            peak(x,R(10,18),-3,R(1.74,4),R(3.2,8.4),C([back,haze,rock]))
    def city(n):
        for j in range(-n,n+1):
            x=j*1.48;h=R(.3,5.4)
            block(C([ink,back,deck]),x,11,h/2-1,1.3,1.82,h+2)
            for k in range(8):
                block(C([light,haze,haze,sign]),x,10.06,h-.48*k-.14,R(.26,1.13),.04,.046)
            shaft(metal,x,11,h,.028,.76)
    # Coastal, canyon and waterfall layouts are grouped by their shared terrain.
    i={28:29,29:30,30:28}.get(i,i)
    # Ground elevated structures against the recessed scenery plane.
    if i in (7,8,10,11,14,15,16,17,18,19,20,21,22,25,26,28,30,31,34,35,37,39):
        block(rock if 14<=i<32 else ink,0,9,-1.47,39,12,2.95)
        block(metal,0,3.04,-.055,38,.22,.21)
    # Urban landmarks
    if i in [6,12,13]:
        city(14)
        if i==6:
            for x in [-5.4,5.4]:
                shaft(ink,x,4,-1,.81,4.76,8)
                for j in range(11):shaft(sign if j%4 else metal,x,4,.34*j,.83,.052,8)
                peak(x,4,3.76,.81,1.7)
            for x in range(-9,10):block(metal,x,2.8,.26,.04,.05,.5)
            block(light,0,2.8,.55,22,.046,.031)
        else:
            for j in range(4 if i==12 else 2):
                z=.76+j*1.17 if i==12 else j*2
                y=5+j*.87
                for m,h in [(deck,.25),(light,.046)]:
                    block(m,0,y+.34*(m==deck),z,29,.63 if m==deck else .08,h,(-1)**j*6)
                for x in [-9,-3,3,9]:
                    block(ink,x,y+.31,z/2-1,.37,.45,z+3.1)
            if i==13:
                for x in [-5,5]:
                    for j in range(5):block(sign,x,3+j*1.18,1.86,.047,.061,4.59,14 if x>0 else -14)
    if i in [7,8,10,11]:
        for x in range(-12,13,3):
            block(back,x,8,1.94,2.94,.97,7.3)
            block(ink,x,7.42,4,2.76,.21,1)
            block(light,x,7.26,3.91,2.41,.054,.084)
            block(deck,x+1.42,6.99,2,.19,.3,5)
            if i==7:
                shaft(haze,x,6,.17,.79,2.77)
                for z in [.2,2.99]:shaft(metal,x,6,z,.96,.29)
                for j in [-1,0,1]:block(sign,x+j*.39,5.29,1.73,.064,.076,2.33)
            if i==8:
                ring(metal,x,6,2.05,1.14,.2,25,True,4)
                for j in range(9):block(rock,x,6.2,2,.19,.34,2,20*j)
                for j in range(4):block(sign,x+.52*j,4.8,.49,.21,.24,.64,22)
            if i==10:
                block(ink,x,6.79,1.87,2.14,.27,2.61)
                block(sign,x,6.56,3.43,2.38,.2,.187)
            if i==11:
                for j in range(5):block(haze,x+j*.15,7.2,2,.075,.09,2.19)
        if i==11:
            shaft(light,0,5,-.4,.43,5.6)
            for j in range(8):shaft(metal,0,5,.31+j*.56,.87+.43*cos(j),.13)
        if i==10:
            block(deck,0,5,4.8,25,6,.36)
            for x in [-6,-3,3,6]:block(face,x,4,2,.34,.34,5.21)
    if i==9:
        for j in range(15):
            y=3+j*1.13;r=3.04+.117*j
            for s in [-1,1]:block(sign,s*r,y,2,.038,.053,7)
            block(light,0,y,2+r,2*r,.051,.056)
            block(light,0,y,2-r,2*r,.051,.056)
            for q in range(3):box('',back,(s*R(2,7)*(-1)**q,y,R(.7,4.7)),(.4,.4,.4),(q*41,51,j*37))
    # Ruins and temples
    if 14<=i<=23 or i in [25,28,30,31,37]:ridge()
    if i in [14,20,21]:
        for j in range(-7,8):
            x=2.27*j;y=5.5+.019*x*x
            for z in [0,2.46] if i==14 else [0]:
                if i==20 and j%4==0:continue
                col(x,y,z,1.72)
                arch(x+1.13,y,z+1.62,1.114)
                block(rock,x,y,z+2.81,2.32,.81,.28)
            if i==20:
                tree(x,y+1,.4,R(.7,1.75))
                for k in range(6):shaft(soft,x+R(-.68,.7),y-.46,1.78,.024,R(.56,1.44),5)
            if i==21:
                block(soft,x,y-.3,1.72,.91,.057,2.35)
                box('',sign,(x,y-.35,1.61),(.45,.034,.45),(0,45,0))
                block(rock,x,y,3.28,2.43,.88,.84)
                peak(x,y,3.7,.58,1,face)
    if i in [15,22]:
        for j in range(-8,9):
            x=j*1.78;z=R(.19,1.9)
            block(rock,x,7,z*.5-1,1.78,1.33,z+2)
            if j%2==1:
                h=z+R(1.6,3.32)
                shaft(face if i==22 else rock,x,7,z,.98,h-z,8)
                for k in range(5):block(light,x-.38+.19*k,6.13,z+.84,.081,.094,.47)
                if i==22:peak(x,7,h,.97,2.17,face)
                else:
                    for k in range(3):block(rock,x-.77+.77*k,7,h,.43,1.25,.78)
        for x in [-4,4]:
            if i==22:peak(x,3,-.48,.93,3.25,metal)
            else:block(rock,x,4,1.33,.81,.93,4.31,-8 if x>0 else 8)
    if i in [16,18,19]:
        for j in range(10):
            block(rock,0,4+j*.44,j*.089-.1,8,.52,.28)
        if i==18:
            for j in range(15):
                r=6.1-j*.372
                block(rock,0,14,j*.388,r*2,r*2,.39)
                block(face,0,13.93-r,j*.388,1.42,.07,.29)
            for x in [-4.33,4.33]:peak(x,4,-1,.52,5,face)
        if i==16:
            for j in range(3):
                r=4.2-j
                block(soft,0,9,j*1.63+1,r*2,2.4,1.71)
                for k in range(-3,4):col(k*r*.297,7.62,j*1.63+.19,1.58,face,.12)
                loft('',face,0,9,[(j*1.63+1.76,r*1.76,3),(j*1.63+2.32,r*.91,1)],4)
        if i==19:
            for x in [-6,-3,3,6]:
                col(x,4,0,4,rock)
                block(rock,x,4,4.01,4,.41,.42)
            for x in [-4.5,4.5]:
                shaft(rock,x,4,3.4,.028,.67)
                loft('',face,x,4,[(1.94,.77,.77),(2.18,.59,.59),(3.16,.52,.52),(3.49,.12,.12)])
                shaft(sign,x,4,1.88,.8,.084)
    if i in [17,23,29,39]:
        if i==39:
            for j in range(9):
                block(ink,0,6+j*.61,.48+j*.39,32,.66,.41)
                block(sign if j%4==0 else metal,0,5.65+j*.61,.4+j*.39,29,.047,.071)
                for k in range(57):block(C([light,sign,rock,haze]),R(-13,13),5.87+j*.61,.86+j*.39,.068,.12,.113)
            for x in [-6,6]:
                col(x,5,0,4,metal)
                for q in range(12):block(light,x+(q%4)*.31,4.65,4+.26*(q//4),.266,.088,.213)
        elif i==23:
            for j in range(22):
                x=R(-14,14)
                peak(x,R(5,11),-1,R(1.01,3.5),R(2,6),ink)
                block(sign,x,4.7,.14,.12,.15,R(1,2.97),17)
            block(sign,0,4,-.78,27,6,1.7)
        else:
            for s in [-1,1]:
                for j in range(13):
                    x=s*R(2.56,11);h=R(2,6);r=R(.4,1.47)
                    if i==17:peak(x,R(4,8),-.7,r,h,C([haze,face,metal]))
                    else:block(rock,x,R(4,9),h*.5-1,2*r,r,h+2)
            if i==17:
                for j in range(4):shaft(rock,0,7,j*.19,2.68-.36*j,.22)
            else:
                block(haze,0,7.47,1.29,5.78,.41,6.83)
                for j in range(70):block(C([sign,light,metal]),R(-2.87,2.87),R(6.7,7.24),1.25,R(.034,.32),.041,R(5.4,7.1))
                for x in [-3.1,3.2]:tree(x,5,.05,1.38)
    # Biomes and orbital sites
    if i==24:
        for j in range(36):
            x=R(-13,13)
            if abs(x)>1.3:tree(x,R(3,14),-.41,R(.9,2.65))
    if i==25:
        for s in [-1,1]:
            x=3.4*s
            for j in range(8):
                block(light,x,7,5.5-.57*j,.041,.044,.83,(1 if j%2 else -1)*47)
                x+=s*.17
    if i==26:
        for x in [-8,-4,0,4,8]:
            shaft(ink,x,8,0,1.7,1.3)
            loft('',haze,x,8,[(1.3,1.73,1.73),(2.15,1.54,1.54),(2.74,.81,.81),(2.89,.02,.02)],18)
            for j in range(5):block(light,x+.53*j-1,6.36,.74,.19,.08,.51)
        for k in range(48):shaft(C([rock,sign,soft]),R(-11,11),R(3,5),-.7,.04,R(.84,1.81))
    if i in [27,32,38]:
        for j in range(20):
            x=R(-18,18);y=R(6,17);z=R(.12,5.31);r=R(.61,2.11)
            loft('',rock,x,y,[(z-r*1.74,.14,.11),(z-r*.33,r,r),(z,r*.93,r*.93)],7)
            shaft(soft,x,y,z,.94*r,.13,7)
            if i==27:tree(x,y,z,R(.26,.65))
            elif i==32:
                for n in range(6):box('',C([sign,face]),(x+.23*cos(tau*n/6),y,z+.6+.23*sin(tau*n/6)),(.44,.086,.093),(0,-60*n,0))
            else:peak(x,y,z,r*.38,1.07,metal)
    if i in [28,30]:
        for j in range(-8,9):
            if i==30:
                block(rock,j*2.26,6,1.34,2.55,3.56,R(2.3,6.5))
                for k in range(5):block(face,j*2.26,4.18,k*.63,2.18,.14,.07)
            else:
                block(back,j*2.21,6,-.33,2.29,3.61,.62)
                for q in range(6):block(C([light,haze,sign]),R(-15,15),R(3,9),0,R(.18,1.28),.04,.018)
        if i==28:
            for x in [-6,-4,5,7]:tree(x,4,0,1.62,1)
    if i in [31,34,35]:
        for x in [-9,-6,-3,3,6,9]:
            if i==31:
                shaft(metal,x,6,0,.115,1.76)
                loft('',face,x,6,[(1.46,.17,.17),(1.7,.83,.83),(2.02,1.04,1.04)])
                shaft(sign,x,6,1.72,.017,.93)
            else:
                col(x,5,0,4.7,metal,.39)
                block(ink,x,5,4.33,3.22,.91,.88)
                for j in range(4):block(sign,x,4.56,1+j*.41,.35,.052,.054)
                if i==34:
                    for j in range(6):box('',C([haze,metal]),(R(-7,7),R(5,12),R(.43,5.66)),(.58,.58,.58),(22,j*31,45))
                else:ring(face,x,6,2.51,1.61,.071,24,True,4)
    if i in [33,36,38]:
        radius=2.86
        for n in range(3):ring([sign,rock,light][n],0,7,2.62,radius+.21*n,.057+.06*n,72,True,9 if n==1 else 0)
        if i==36:
            for n in range(60):
                a=tau*n/60
                block(face,2.53*cos(a),6.89,2.62+2.53*sin(a),.44 if n%5==0 else .19,.11,.067,-n*6)
        if i==33:
            shaft(ink,0,6,-.12,2.17,.23)
            for x in [-5,5]:peak(x,5,-1,1.53,6.42,ink)
    if i==37:
        for x in [-6,-3,3,6]:
            col(x,4,0,5.92)
            for j in range(12):
                block(light,x+j*.25,4,4.71-2.7*sin(j*.26),.31,.07,.054,40*cos(j*.26))
                block(face,x+j*.25,4,2.35-1.35*sin(j*.26),.027,.027,4.71-2.7*sin(j*.26))
        block(rock,0,4,.28,24,.82,.22)
    mesh(title)
    if i in [10,12,13]:
        for j in range(4):
            block(deck,j*3.23,4.9,1.15,3.16,.52,1.44)
            block(sign,j*3.23,4.58,.81,3.11,.07,.09)
            for q in range(6):block(light,j*3.23+q*.5-1.2,4.6,1.46,.39,.083,.46)
        mesh('Transit')
    elif i in [8,11,17,33,34,35,36,38]:
        if i==36:
            block(face,0,6.4,3.61,.115,.084,2.19)
            block(sign,.79,6.4,2.62,1.7,.08,.13)
        else:
            for k in range(13):
                a=k*tau/13
                box('',C([face,sign,metal]),(2.04*cos(a),6,2.62+2.04*sin(a)),(.14,.31,.51),(0,-math.degrees(a),0))
        data=mesh('Dial')
        for v in data.data.vertices:v.co.z-=2.62
        data.location.z=2.62
