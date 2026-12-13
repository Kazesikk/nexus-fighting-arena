# Pose channels use absolute sagittal angles, in degrees. Leg drop is solved
# against the lowest supporting ankle so the feet stay on the stage.
def animate(rig,i):
    data=rig.animation_data_create()
    sway=[0,12,-7,7,-12,16,5,-4][i] if i<8 else (i*13)%31-15
    # lean, lead upper arm/forearm, rear upper arm/forearm, lead thigh/shin, rear thigh/shin, scarf
    rest=[8+sway*.22,-48-sway,-128+sway,-16+sway,-139+sway,-41,2,6,40,0]
    breath=[12+sway*.22,-52-sway,-132+sway,-21+sway,-147+sway,-45,5,3,45,-8]
    brace=[15,-51,-162,-53,-148,-53,7,0,49,13]
    duck=[31,-55,-124,-24,-129,-90,26,-32,85,18]
    run=[29,-62,-131,28,-52,-57,-8,19,53,4]
    flinch=[-21,-9,-64,21,-24,-36,3,2,39,22]
    jump=[18,-82,-126,29,-91,-96,-19,7,80,-21]
    start=[-8,-21,-95,36,-80,-49,7,-3,44,13]
    hero=[5,-23-sway*.6,-60,-5,-42,-23,8,7,26,0]
    win=[-7,-146,-204,12,-49,-19,6,6,19,16]
    poses={
      'idle':[(1,rest),(30+i%9,breath),(59+(i%9)*2,rest)],
      'select':[(1,hero),(34,hero[:1]+[-30,-63,-9,-46]+hero[5:9]+[-11]),(67,hero)],
      'enter':[(1,hero),(14,duck),(21,brace),(34,rest)],
      'walk':[(1,rest),(7,[-2,-21,-96,-46,-136,-28,34,-8,39,8]),(14,[14,-16,-124,-57,-134,6,37,-40,4,-7]),(21,[7,-43,-123,-30,-112,-6,36,-25,26,8]),(28,rest)],
      'dash':[(1,breath),(4,run),(9,run),(13,rest)],
      'back':[(1,rest),(5,flinch),(10,brace)],
      'jump':[(1,breath),(5,jump),(12,jump),(18,run),(22,rest)],
      'duck':[(1,rest),(4,duck),(16,duck)],
      'block':[(1,rest),(3,brace),(15,brace)],
      'shield':[(1,rest),(3,[2,-87,-176,-79,-171,-48,5,1,44,11]),(16,brace)],
      'low':[(1,rest),(4,duck[:1]+brace[1:5]+duck[5:]),(16,duck[:1]+brace[1:5]+duck[5:])],
      'hit':[(1,rest),(3,flinch),(6,flinch),(10,breath)],
      'win':[(1,rest),(13,duck),(23,win),(55,win)],
      'down':[(1,flinch),(9,[-56,-22,-55,19,24,-58,-17,-5,57,35]),(20,[-88,15,34,32,14,-82,-82,-74,-90,66]),(60,[-88,15,34,32,14,-82,-82,-74,-90,66])],
      'evade':[(1,rest),(5,[-37,-63,-135,-21,-111,-59,7,-13,55,18]),(12,rest)]
    }
    strikes=[
        [18,-84,-90,-27,-134,-55,-3,26,44,12],
        [31,-21,-139,-88,-99,-64,6,26,58,-5],
        [-13,-32,-132,41,-52,-98,-109,2,17,19],
        [27,-88,-96,-78,-86,-64,7,13,51,13],
        [25,-114,-148,22,-82,-58,-15,2,58,8],
        [27,-89,-83,-21,-131,-77,18,14,66,-16],
        [-31,-77,-142,21,-88,-73,-79,6,22,18],
        [16,-145,-192,-141,-196,-37,7,18,36,26],
        [33,-49,-105,-82,-121,-89,7,15,41,12],
        [31,-98,-93,-97,-96,-63,11,14,42,-7],
        [-12,-113,-144,-61,-152,-125,-127,5,24,18],
        [19,-134,-162,-121,-152,-58,-4,24,57,-19],
        [38,-95,-96,50,-55,-83,9,38,64,16],
        [-21,-153,-165,-128,-156,-113,-148,4,36,23]]
    for j,end in enumerate(strikes):
        label=['jab','cross','kick'][j] if j<3 else 'art'+str(j-3)
        peak=[4,6,8,7,6,5,5,9,6,9,8,11,14,13][j]
        end=end.copy()
        end[0]+=sway*.32
        end[1]-=sway*.26
        end[4]+=sway*.42
        end[9]+=sway
        if i%2 and j in [0,1,3,5,8,10,12]:
            end[1:5]=end[3:5]+end[1:3]
        poses[label]=[(1,rest),(max(2,peak-3),[start,duck,brace,jump][(j+i)%4] if j>1 else breath),(peak,end),(peak+2,end),(peak+5,breath),(2*peak+4,rest)]
    choreography(i,poses,rest,breath,hero,duck,brace,jump,flinch,win,start,run,strikes)
    for name,keys in poses.items():
        act=bpy.data.actions.new(name)
        data.action=act
        for frame,(lean,a,u,c,v,h,k,l,t,f) in keys:
            drop=min(-.045,max(.46*cos(rad(s))+.48*cos(rad(r)) for r,s in [(h,k),(l,t)])-.94)
            if name=='jump':drop=-.025
            angles={'Base':(0,0,0),'Chest':(0,lean,-13 if name!='select' else -5),'Mask':(0,-lean*.66+3,14),'Stream':(0,f-lean,0),
            'ArmL':(11,a-lean,0),'ArmR':(-12,c-lean,0),'FistL':(-5,u-a,0),'FistR':(6,v-c,0),
            'HipL':(4,h,0),'HipR':(-4,l,0),'KneeL':(0,k-h,0),'KneeR':(0,t-l,0),'BootL':(0,-k,0),'BootR':(0,-t,0)}
            for b,ang in angles.items():
                bone=rig.pose.bones[b]
                basis=bone.bone.matrix_local.to_quaternion()
                bone.rotation_quaternion=basis.inverted()@Euler(tuple(map(rad,ang)),'XYZ').to_quaternion()@basis
                bone.keyframe_insert('rotation_quaternion',frame=frame,group=b)
                if b=='Base':
                    bone.location=basis.inverted()@Vector((0,0,drop))
                    bone.keyframe_insert('location',frame=frame,group=b)
        track=data.nla_tracks.new()
        track.name=name
        strip=track.strips.new(name,1,act)
        data.action=None
        track.mute=name!='idle'
    print(len(data.nla_tracks),'actions',len(rig.pose.bones),'bones')
