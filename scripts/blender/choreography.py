# Short pose phrases. Every entry has an intended transition or performance use.
def choreography(i,poses,rest,breath,hero,duck,brace,jump,flinch,win,start,run,strikes):
    def offset(p,**changes):
        a=p[:]
        for k,v in changes.items():a[['lean','jab','reach','elbow','hand','front','shin','rear','calf','tail'].index(k)]+=v
        return a
    def phrase(name,*parts):
        t=1;frames=[]
        for pose,length in parts:
            frames.append((t,pose));t+=length
        poses[name]=frames
    salute=offset(hero,jab=-36,reach=-101,lean=9,tail=19)
    low=offset(duck,jab=-18,reach=-24,elbow=-20,hand=-23)
    high=offset(brace,jab=-32,reach=-15,elbow=-17,hand=-10)
    flow=offset(breath,lean=-7,front=9,rear=-13,calf=9,tail=-23)
    bow=offset(hero,lean=34,reach=12,hand=15,tail=-39)
    stagger=offset(flinch,front=-19,calf=22,reach=-19,tail=-9)
    retreat=offset(run,lean=-41,front=13,shin=34,elbow=-61,hand=-72)
    launch=offset(jump,lean=-26,front=34,rear=-46,reach=-19,hand=21)
    # Personality and stance loops
    phrase('breathe',(hero,18),(flow,19),(hero,1))
    phrase('focus',(rest,12),(high,7),(salute,21),(rest,1))
    phrase('taunt',(hero,7),(win,5),(salute,12),(win,6),(hero,1))
    phrase('bow',(hero,11),(bow,15),(hero,1))
    phrase('signal',(rest,5),(salute,8),(high,4),(rest,1))
    phrase('inspect',(hero,16),(brace,13),(breath,16),(hero,1))
    phrase('restless',(rest,8),(flow,4),(breath,8),(rest,1))
    phrase('ready',(hero,5),(low,7),(high,6),(rest,1))
    # Locomotion
    phrase('reverse',(rest,7),(retreat,6),(flow,8),(rest,1))
    phrase('sprint',(run,5),(jump,4),(offset(run,front=48,rear=-62,shin=36,calf=-41),5),(run,1))
    phrase('land',(jump,3),(duck,4),(breath,5),(rest,1))
    phrase('leap',(duck,3),(launch,7),(jump,5),(run,1))
    phrase('double',(jump,4),(launch,5),(win,4),(jump,1))
    phrase('glide',(launch,4),(run,6),(jump,1))
    phrase('airBack',(jump,6),(retreat,4),(launch,1))
    phrase('pivot',(rest,4),(hero,4),(flow,3),(rest,1))
    phrase('rise',(duck,3),(flow,6),(hero,4),(rest,1))
    phrase('stop',(run,3),(low,4),(rest,1))
    # Reform guard, react and regain footing
    for name,p,q,n in [('parry',high,salute,3),('shove',low,strikes[3],4),('breakout',duck,win,4),
      ('crumple',flinch,duck,6),('stumble',retreat,stagger,6),('guardHit',brace,retreat,3),
      ('recoil',high,flinch,4),('sidestep',flow,run,5),('slip',stagger,low,5),('kneel',bow,duck,8),
      ('counter',salute,strikes[1],3),('recover',stagger,flow,7)]:
        phrase(name,(rest,n),(p,n+1),(q,n+2),(rest,1))
    # Context-specific normals with separate airborne, crouched and advancing support legs.
    for prefix,lower,windup in [('air',jump,launch),('crouch',duck,low),('step',run,rest),('turn',retreat,flow)]:
        for j,move in enumerate(['jab','cross','kick']):
            attack=strikes[j][:];attack[5:9]=lower[5:9]
            if j==2:attack[5:7]=[-93 if prefix!='crouch' else -72,-112 if prefix=='air' else -78]
            attack[0]+=dict(air=7,crouch=18,step=5,turn=-9)[prefix]
            phrase(prefix+move,(lower,2),(windup,2+j*2),(attack,3),(lower,1))
    # Alternate follow-through for each special, super and ultimate.
    for j,end in enumerate(strikes[3:]):
        alt=offset(end,lean=-9+(j%3)*7,tail=-22,reach=8,hand=-16)
        phrase('chain'+str(j),(breath,3),([flow,low,start][j%3],3+j//3),(alt,3),(run,5),(rest,1))
    for j,seq in enumerate([(0,1,2),(0,0,4),(1,2,7),(2,5,8),(1,3,9),(0,5,10),(2,6,12),(0,3,13)]):
        a,b,c=[strikes[k] for k in seq]
        phrase('combo'+str(j),(rest,4),(a,3),(brace,4),(b,3),(start,6),(c,6),(rest,1))
    # Entrance, celebration and defeat beats
    for name,seq in [('victory', [breath,win,salute]),('salute',[rest,salute,bow]),('defiant',[duck,high,win]),
       ('triumph',[run,hero,win]),('loss',[flinch,stagger,bow]),('exhausted',[brace,duck,bow]),
       ('intro',[win,hero,rest]),('tagIn',[run,low,rest]),('rival',[hero,high,rest]),('challenge',[salute,win,rest])]:
        phrase(name,(hero,7),(seq[0],9),(seq[1],9),(seq[2],1))
    assert len(poses)==100,len(poses)
    # Give each suit its own timing accents, forward lean and guard width.
    mass=profiles[i][4]
    for name,seq in poses.items():
        tuned=[]
        for frame,p in seq:
            t=frame*.18+i
            tuned.append((frame,offset(p,lean=(1-mass)*11+sin(t)*1.7,jab=(1-mass)*14,reach=cos(t)*3.8,elbow=sin(i)*5.5,hand=cos(t*.8)*4,tail=sin(i+frame*.12)*7)))
        poses[name]=tuned
