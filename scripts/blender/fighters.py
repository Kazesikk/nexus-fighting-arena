# Armor profiles, mask families and articulated power suits
profiles=[
('Kaizen','e4ebf1','f03019','23eaff',1,0),
('Ember','a82320','ff9526','ff6015',.89,1),
('Cryon','74bbdc','173b88','8fffff',1.06,2),
('Onyx','49495c','ffb341','ffb032',1.34,3),
('Nyx','59419e','e03685','ff4eb3',.84,4),
('Atlas','e0b776','12426e','00ffbb',1.23,5),
('Volt','f7bd19','272634','c8ff23',.95,6),
('Nexus','364079','bd8134','bd71ff',1.13,7)]
def fighter(i):
    name,shellcolor,cloth,light,w,family=profiles[i]
    dark=mat("Graphite","161c2b",.45)
    steel=mat("Gunmetal","424955",.63,.32)
    armor=mat("Ceramic",shellcolor,.27,.31)
    trim=mat("Signal",cloth,.13)
    gold=mat("Titanium","c49351" if family in [0,1,3,5,7] else "adc2db",.61,.3)
    glow=mat("Flux",light,.22,.21,3.8)
    black=mat("Carbon","070a13",.08,.57)
    # Packed micro-weave texture on the under-suit.
    m=mats[black]
    tex=bpy.data.images.new(name+" fibre",64,64)
    tex.pixels=[v for x in range(64) for y in range(64) for v in ([.055+.036*((x+y+i)%5<2),.067,.105,1])]
    tex.pack()
    tn=m.node_tree.nodes.new('ShaderNodeTexImage')
    tn.image=tex
    m.node_tree.links.new(tn.outputs[0],next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED").inputs['Base Color'])
    bones={'Base':((0,0,1.04),None),'Chest':((0,0,1.14),'Base'),'Mask':((.02,0,1.75),'Chest'),'Stream':((-.11,0,1.71),'Chest')}
    for s,k in [(-1,'R'),(1,'L')]:
        for b,z,y,p in [('Arm',1.57,.267,'Chest'),('Fist',1.225,.267,'Arm'+k),('Hip',1.04,.119,'Base'),('Knee',.56,.119,'Hip'+k),('Boot',.1,.119,'Knee'+k)]:
            bones[b+k]=((0,y*s*w,z),p)
    rig=link(name,bpy.data.armatures.new(name+' • Drive'))
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for b,(v,p) in bones.items():
        bone=rig.data.edit_bones.new(b)
        bone.head=v
        bone.tail=Vector(v)+Vector((0,0,.115))
        if p: bone.parent=rig.data.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    b='Base'
    loft(b,black,0,0,[(.93,.11,.14*w),(1.02,.16,.215*w),(1.14,.135,.17*w)])
    for z in [1.035,1.083]:loft(b,steel,0,0,[(z,.167,.224*w),(z+.037,.162,.221*w)])
    box(b,gold,(.16,0,1.075),(.036,.16,.098))
    box(b,black,(.18,0,1.075),(.012,.13,.076))
    box(b,glow,(.19,0,1.075),(.008,.066,.016))
    b='Chest'
    loft(b,dark,0,0,[(1.06,.12,.166*w),(1.25,.134,.172*w),(1.51,.19,.272*w),(1.63,.12,.244*w),(1.73,.09,.11*w)])
    for j in range(4):
        z=1.12+j*.069
        loft(b,steel if j%2==0 else dark,.013,0,[(z,.14+j*.008,(.156+j*.011)*w,0,0,-.018),(z+.055,.148+j*.008,(.169+j*.011)*w),(z+.062,.14+j*.008,(.167+j*.011)*w)],10)
    loft(b,armor,0,0,[(1.356,.155,.19*w,0,0,-.037),(1.425,.19,.244*w),(1.554,.215,.286*w),(1.625,.164,.254*w),(1.66,.125,.18*w)],12,.71)
    for s in [-1,1]:
        for j,c in enumerate([dark,gold,glow]):
            box(b,c,(.205+j*.005,.098*w*s,1.535+j*.007),(.025,.205*w-j*.035,.072-j*.026),(22*s,0,0))
        for j in range(3):box(b,steel,(.17,s*(.168+j*.012)*w,1.435+.021*j),(.037,.045,.009),(0,0,25*s))
    box(b,black,(.217,0,1.52),(.028,.104,.104),(45,0,0))
    box(b,glow,(.235,0,1.52),(.012,.056,.056),(45,0,0))
    # Layered gaiter and windblown tails
    for j in range(4):
        z=1.61+j*.032
        loft(b,trim if family!=2 else armor,0,0,[(z,.184-j*.015,.227*w-j*.019,0,0,-.02),(z+.04,.193-j*.015,.23*w-j*.019,0,0,-.009),(z+.058,.172-j*.015,.21*w-j*.019)],16)
    if family in [0,1,4,6]:
        for j in range(2 if family!=6 else 1):
            rings=[]
            for a in range(15):
                f=a/14
                x=-.09-(1.14 if j==0 else .78)*f
                y=.043+sin(f*6+j)*.10
                z=1.70+(.105 if j==0 else -.10)*f+.065*sin(f*8+j)
                r=(.066 if j==0 else .041)*(1-f**6)+.002
                rings.append([(x,y+dy,z+dz) for dy,dz in [(0,r),(.028,0),(0,-r),(-.012,0)]])
            shell('Stream',trim,rings)
    else:
        for j in range(3):
            box('Stream',gold if j==0 else armor,(-.2-j*.025,0,1.58-j*.08),(.09,.4*w,.085),(0,12,0))
    b='Mask'
    loft(b,black,.033,0,[(1.711,.081,.078),(1.78,.139,.129),(1.90,.153,.143),(1.98,.126,.118),(2.018,.06,.065)],16)
    loft(b,armor,-.007,0,[(1.793,.133,.137,0,0,.059),(1.899,.184,.151,0,0,.025),(1.99,.148,.135,-.012),(2.028,.084,.093,-.035),(2.037,.041,.046,-.053)],12,.82)
    # Split visor, respirator, inlaid brow, cheek guards and ear capsules
    loft(b,dark,.076,0,[(1.717,.091,.072,.022),(1.756,.123,.106),(1.811,.146,.119,0,0,.018),(1.835,.107,.116)],10,.76)
    for s in [-1,1]:
        fin(b,dark,.024*s,[(.199,1.797),(.12,1.81),(-.026,1.873),(.026,1.946),(.135,1.946),(.203,1.912)],.097,s)
        box(b,glow,(.197,.063*s,1.866),(.022,.151,.023),(13*s,0,10*s))
        box(b,steel,(.199,.062*s,1.905),(.029,.161,.029),(15*s,0,10*s))
        box(b,armor,(.163,.044*s,1.945),(.073,.085,.062),(12*s,-29,0))
        box(b,glow,(.168,.135*s,1.882),(.069,.016,.018),(0,14,0))
        fin(b,glow,.124*s,[(.147,1.863),(.032,1.905),(.086,1.876)],.005,s)
        fin(b,armor,.118*s,[(.21,1.90),(.162,1.951),(-.07,1.988),(-.118,1.895),(.046,1.927)],.025,s)
        fin(b,armor,.10*s,[(.177,1.755),(.104,1.73),(-.005,1.784),(.042,1.862),(.172,1.814)],.022,s)
        for j in range(4):
            box(b,black,(.156-j*.019,.132*s,1.78+j*.009),(.01,.012,.043),(0,-26,0))
        for j,c in enumerate([dark,gold,black,glow]):
            box(b,c,(-.024,(.147+j*.011)*s,1.852),(.116-j*.028,.02,.116-j*.028),(0,45,0),.34)
        lengths=[(.334,2.139),(.217,2.222),(.279,2.085),(.141,2.025),(.045,2.215),(.282,1.933),(.322,1.999),(.093,2.255)]
        dx,h=lengths[family]
        for j in range([2,4,3,1,1,3,2,3][family] if i<8 else 0):
            x=.048-.039*j
            z=1.92-.04*j
            fin(b,armor if j%2==0 else trim,.119*s,[(x+.049,z),(x,z+.06),(-dx-.043*j,h-.09*j),(x-.127,z-.016),(x-.041,z-.042)],.041,s,.02)
            fin(b,gold if j%2==0 else glow,.18*s,[(x+.012,z),(x-.02,z+.026),(-dx+.063-.042*j,h-.04-.09*j)],.005,s)
    for j in range(3):box(b,steel,(.215-j*.01,0,1.806-.019*j),(.02,.075,.009))
    if i<8 and family in [1,2,4,7]:
        for j in range(-2,3):
            fin(b,trim if family!=2 else glow,.038*j,[(.087,1.97),(.004,2.073),(-.18-.048*j,2.24-.036*abs(j)),(-.148,1.975)],.03)
    if i<8 and family==4:
        loft(b,armor,0,0,[(1.948,.405,.405),(1.99,.386,.386),(2.109,.089,.089)],24)
    if i<8 and family in [5,7]:
        for j in range(22):
            a=tau*j/22
            box(b,glow if j%3==0 else gold,(-.26,.322*cos(a),1.81+.322*sin(a)),(.039,.032,.082),(math.degrees(a),0,0))
    for s,k in [(-1,'R'),(1,'L')]:
        y=s*w*.267
        b='Arm'+k
        loft(b,dark,0,y,[(1.16,.071,.074),(1.26,.087,.081),(1.405,.112*w,.10*w),(1.56,.112*w,.123*w),(1.634,.08,.08)])
        for j in range(3):
            z=1.30+j*.044
            loft(b,steel if j!=1 else trim,0,y,[(z,.113*w,.106*w),(z+.032,.114*w,.107*w)])
        for j in range(2+(family in [3,5,7])*2):
            z=1.438+j*.068
            r=(.155-j*.009)*w*(1.15 if family in [3,5] else 1)
            loft(b,armor if j%2 else steel,0,y,[(z,r*.93,r*.93),(z+.021,r,r),(z+.103,r*.91,r*.9),(z+.15,r*.53,r*.59)],10,.69)
            loft(b,gold,0,y,[(z+.016,r*1.01,r*1.01),(z+.029,r*1.01,r*1.01)],10,.69)
        for j in range(3):box(b,glow if j==1 else dark,(-.036+j*.036,y+s*.147*w,1.554),(.019,.016,.063),(0,-24,0))
        b='Fist'+k
        bulk=w*(1.24 if family in [1,3,5] else 1)
        loft(b,black,0,y,[(.826,.08,.072),(.96,.075,.08),(1.115,.103*bulk,.095*bulk),(1.245,.078,.073)])
        for j in range(3):
            z=.933+j*.078
            r=(.084+.012*j)*bulk
            loft(b,armor if j!=1 else steel,0,y,[(z,r,r),(z+.06,r+.013,r+.013,0,0,-.024),(z+.078,r,r,0,0,-.024)],10,.75)
            loft(b,glow if j!=2 else gold,0,y,[(z,r+.003,r+.003),(z+.009,r+.005,r+.005)],10,.75)
        fin(b,armor,.063*s*bulk+y,[(.073,.953),(.114,1.069),(-.07,1.281),(-.112,1.082),(-.064,.951)],.046,s)
        fin(b,glow,.119*s*bulk+y,[(.05,.997),(-.063,1.195),(-.037,1.056)],.005,s)
        box(b,dark,(0,y,.854),(.179,.157,.161),cut=.31)
        for j in range(4):
            u=(j-1.5)*.043
            box(b,steel,(u,y,.796+abs(u)*.32),(.041,.149,.061),(0,0,0),.26)
            box(b,gold if j in [1,2] else armor,(u,y+s*.066,.835+abs(u)*.22),(.038,.03,.066))
        box(b,black,(.085,y,.872),(.055,.105,.099),(0,-26,0))
        b='Hip'+k
        y=s*w*.119
        loft(b,black,0,y,[(.49,.082,.08),(.64,.093,.092),(.837,.138*w,.116*w),(.972,.124*w,.112*w),(1.084,.097,.083)])
        for j in range(2):
            z=.661+j*.199
            loft(b,steel,0,y,[(z,.132*w,.119*w),(z+.044,.134*w,.121*w)])
        fin(b,armor if family!=0 else dark,y+.075*s,[(.09,.696),(-.075,.627),(-.136,.871),(-.096,1.012),(.087,.994),(.139,.866)],.058*w,s)
        if family in [1,4,5,7]:
            fin(b,trim,y+.123*s,[(.074,1.045),(-.193,.52),(-.277,.663),(-.115,1.097)],.027,s)
        box(b,trim,(0,y+.142*s*w,.868),(.061,.021,.206),(0,23,0))
        b='Knee'+k
        loft(b,dark,0,y,[(.064,.076,.074),(.209,.079,.077),(.391,.114*w,.092*w,-.016),(.538,.084,.076),(.606,.061,.071)])
        loft(b,armor,.015,y,[(.155,.076,.079),(.208,.089,.083),(.416,.113*w,.104*w),( .491,.094,.084,0,0,.034)],10,.7)
        for j in range(3):
            z=.255+j*.069
            box(b,steel,(.105+(z-.24)*.15,y,z),(.032,.15,.043),(0,7,0))
        box(b,dark,(.082,y,.542),(.126,.177,.195),(0,0,0),.38)
        box(b,gold,(.139,y,.537),(.038,.129,.114),(45,0,0))
        box(b,glow,(.161,y,.54),(.019,.072,.03))
        b='Boot'+k
        loft(b,black,.043,y,[(.005,.183,.105),(.041,.19,.111),(.081,.185,.106),(.121,.126,.096,-.04),(.197,.085,.081,-.054)],10,.64)
        loft(b,steel,.051,y,[(.047,.186,.113),(.081,.184,.114),(.103,.163,.098)],10,.66)
        box(b,trim,(.147,y,.11),(.154,.181,.045),(0,8,0),.28)
    if i>=8:trim_suit(i,w)
    mesh(name+" shell",rig)
    kits(w,rig)
    animate(rig,i)
