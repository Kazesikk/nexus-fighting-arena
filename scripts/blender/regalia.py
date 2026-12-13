# Distinct helms, mantles, back silhouettes and optional modular costumes.
import json
newcomers=json.loads((base/'src/champions.json').read_text(encoding='utf-8'))
# Crest language per champion, in roster order
crowns='wind storm sun wave prism frame pixel coil mirror fin zero veil raven lens eclipse veil glass stone star flame shield moon orion pulse orbit titan bell wind frost rune leaf stone shield clock twin flame wing helix void crown'.split()
for j,(name,style,faction,bio,element,color,cloth,light,w,speed,dmg,defense) in enumerate(newcomers):
    profiles.append((name,color,cloth,light,w,[0,3,1,6,2,5,4,0,3,6,2,4,0,1,7,4,6,3,5,1,3,4,0,2,7,3,4,6,2,5,0,3,5,7,6,1,0,2,7,5][j]))

def trim_suit(i,w):
    dark,steel,armor,trim,gold,glow,black=range(7)
    j=i-8; style=crowns[j]; F=newcomers[j][2]
    b='Mask'
    # Helm is layered over a smaller standard respirator.
    if style in ['frame','zero','prism','mirror','pixel','lens','void']:
        length=.187+(.02 if style in ['zero','lens'] else 0)
        loft(b,armor,.021,0,[(1.754,.119,.099),(1.802,.174,.14),(1.964,.193,.165),(2.035,.157,.141),(2.061,.11,.08)],8,.61)
        box(b,black,(length,0,1.876),(.099,.312,.163),(0,0,0),.44)
        for k in range(1+j%3):
            box(b,glow,(length+.051,0,1.922-k*.047),(.014,.22-k*.037,.022),(0,0,0),.13)
        for s in [-1,1]:
            box(b,trim,(.013,.177*s,1.914),(.181,.059,.16),(0,14,0),.4)
            box(b,glow,(.018,.209*s,1.916),(.119,.012,.022),(0,14,0))
            if style=='prism':
                for d in range(3):box(b,armor,(-.159,.134*s,1.84+.08*d),(.087,.071,.302),(0,-51,0))
    elif style in ['veil','bell','moon','glass']:
        loft(b,trim,-.034,0,[(1.61,.189,.24,-.133),(1.94,.214,.192),(2.047,.17,.156),(2.107,.097,.073)],12)
        for s in [-1,1]:
            fin(b,armor,.126*s,[(.24,1.937),(.047,2.067),(-.193,1.968),(-.169,1.659),(.079,1.672),(.038,1.868)],.045,s)
            for k in range(3):
                box(b,gold,(-.056-k*.035,.169*s,1.676-.015*k),(.018,.014,.235),(0,4,0))
        if style=='bell':loft(b,gold,0,0,[(1.965,.317,.307),(1.992,.322,.32),(2.11,.104,.094),(2.144,.021,.022)],16)
    elif style in ['stone','frost','titan','shield','rune','storm']:
        loft(b,armor,0,0,[(1.735,.131,.116),(1.811,.179,.146),(1.945,.212,.176),(2.06,.144,.123)],8,.5)
        for s in [-1,1]:
            fin(b,trim,.101*s,[(.202,1.985),(.094,2.19),(-.113,2.084),(-.17,1.873)],.043,s)
            box(b,dark,(.202,.074*s,1.861),(.07,.169,.107),(11*s,0,7*s))
            box(b,glow,(.239,.066*s,1.849),(.019,.12,.021),(11*s,0,7*s))
            for k in range(3):box(b,gold,(.177,.108*s,1.784-.02*k),(.066,.065,.012))
        if style=='titan':
            for k in range(13):
                a=k*.19
                box(b,trim,(-.17+.27*cos(a),0,1.99+.27*sin(a)),(.062,.066,.148),(0,90-math.degrees(a),0))
    elif style in ['wind','wave','fin','raven','leaf','wing','orion','flame']:
        for s in [-1,1]:
            for k in range(2+j%4):
                le=.26+.042*(j%4)-.032*k
                fin(b,[trim,armor,steel,glow][k%4],(.108+.014*k)*s,[(.143,1.98-.03*k),(-.083,2.045-.043*k),(-le,2.135-.076*k),(-.146,1.946-.047*k),(.059,1.927-.03*k)],.032,s)
        if style in ['raven','orion','wind']:fin(b,gold,-.037,[(.12,1.928),(.312,1.836),(.308,1.763),(.1,1.807)],.074)
    else:
        for k in range(5+j%3):
            a=k*tau/(5+j%3)
            x,y=.144*cos(a),.141*sin(a)
            loft(b,armor if k%2 else gold,x,y,[(1.96,.053,.051),(2.047,.051,.041), (2.144+.08*sin(k*i),.007,.007,.06*cos(a),.06*sin(a))],5)
    b='Chest'
    if style in ['clock','sun','star','orbit','void','moon','pulse','twin','eclipse','crown','helix']:
        radius=.362+.033*(i%4)
        for k in range(28):
            if style=='moon' and 7<k<19:continue
            a=k*tau/28
            box(b,glow if k%4==0 else gold,(-.23,radius*cos(a),1.78+radius*sin(a)),(.033,.039 if k%4 else .099,.086),(math.degrees(a),0,0))
            if style in ['star','sun','crown'] and k%2==0:
                box(b,trim,(-.261,(radius+.083)*cos(a),1.78+(radius+.083)*sin(a)),(.047,.154,.034),(math.degrees(a),0,0))
    for s,k in [(-1,'R'),(1,'L')]:
        y=.273*s*w
        # Faction costumes share an armor frame, with distinct force, cloth, and flight systems.
        if F in [0,2,4]:
            for q in range(3 if F==2 else 2):
                fin('Base',trim if q==0 else armor,(.154+.024*q)*w*s,[(.139,1.124),(-.148,1.128),(-.331-q*.05,.37+.117*q),(.07,.592+.07*q)],.027,s)
        if F==1:
            for q in range(2+i%3):
                box(b,armor,(-.219,y*.63,1.441+q*.087),(.214,.121,.072),(0,-14,0))
                box(b,glow,(-.325,y*.63,1.418+q*.087),(.026,.092,.032),(0,-14,0))
        if style in ['raven','wing','leaf','wind','wave','helix']:
            for q in range(4+i%3):
                ang=(-34+q*14)*s
                box(b,trim if q%2 else armor,(-.29,y+s*.049*q,1.597+.055*q),(.079,.076,.492+.022*q),(ang,-31,-12*s))
                box(b,glow,(-.379,y+s*.049*q,1.764+.055*q),(.017,.077,.092),(ang,-31,-12*s))
        if F in [3,5]:
            for q in range(2+i%3):
                box('Base',trim,(0,.127*s,1.11-q*.059),(.37,.22,.022),(0,0,9*s))
            for q in range(5):box(b,gold,(.217,.073*s+.019*s*q,1.57-.031*q),(.023,.026,.032),(0,9,0))
        if w>1.09 or style in ['frame','twin','mirror','pulse']:
            r=.141*w
            loft('Arm'+k,trim if i%2 else armor,0,y,[(1.429,r,r),(1.608,r*1.35,r*1.28),(1.746,r*1.09,r*.98),(1.82,.043,.039)],8,.61)
            for q in range(3):box('Arm'+k,glow,(-.088+q*.066,y+r*1.22*s,1.611),(.024,.014,.113),(0,23,0))
        if style in ['pixel','frost','stone','glass','prism','flame']:
            for q in range(3):
                loft('Arm'+k,glow if q==1 else armor,-.054*q,y+.042*q*s,[(1.493,.051,.071),(1.614,.082,.062),(1.84+.068*q,.007,.007,-.05*q,.054*q*s)],5)
        if F==4:
            for q in range(4):
                box('Arm'+k,gold if q%2 else trim,(0,y+.112*s,1.376+.055*q),(.273,.088,.051),(0,0,0),.2)
            for q in range(3):box('Knee'+k,trim,(.12,.119*w*s,.291+q*.043),(.022,.194,.036))
        if F in [1,5]:
            for q in range(3):
                box('Fist'+k,glow if q==1 else trim,(-.106,y,.99+q*.068),(.083,.218,.048),(0,-19,0))
    if style in ['pixel','twin','helix','clock','pulse','void']:
        for q in range(6):
            a=q*tau/6
            box('Stream',glow if q%2 else trim,(-.34,.53*cos(a),1.39+.38*sin(a)),(.067,.093,.094),(37*q,q*11,45))

def kits(w,rig):
    # Separate skinned geometry per outfit. No additional draw calls for hidden sets.
    for variant in range(1,5):
        for s,k in [(-1,'R'),(1,'L')]:
            y=.267*w*s
            if variant==1:
                fin('Chest',3,.144*s,[(.05,1.64),(-.173,1.728),(-.443,.493),(-.34,.61),(-.178,.417)],.097,s)
                fin('Mask',3,.134*s,[(.085,1.933),(.028,2.138),(-.189,2.081),(-.203,1.734),(-.072,1.793)],.043,s)
            if variant==2:
                for q in range(3):box('Arm'+k,1,(-.033*q,y,1.456+q*.074),(.422,.362*w,.065),(0,-19,0),.32)
                for q in range(3):box('Hip'+k,1,(0,.21*w*s,.771+q*.075),(.341,.134,.069),(0,-22,0))
            if variant==3:
                for q in range(5):
                    a=q*.34
                    box('Chest',4,(-.215,(.29+.031*q)*s,1.556+q*.098),(.051,.079,.488),(-38*s,-19,0))
                for q in range(3):box('Mask',4,(.031,.126*s,2.02+q*.046),(.139,.021,.038),(0,-6,0))
            if variant==4:
                for q in range(4):
                    box('Stream',5,(-.37,.327*s+.112*q*s,1.571+.089*q),(.025,.327,.024),(42*s,0,0))
                    box('Fist'+k,5,(0,y,1.07+.057*q),(.212,.211,.017),(0,-22,0))
        piece=mesh('Kit'+str(variant),rig)
        piece.hide_render=True
