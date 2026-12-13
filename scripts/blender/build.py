"""Run via Blender MCP. Work in a private scene, write only its dependencies."""
import bpy, bmesh, json, math, random, contextlib, io
from math import sin,cos,tau,radians as rad
from mathutils import Vector, Euler
from pathlib import Path
base=Path(__file__).resolve().parents[2]
assets=base/'public/assets'
def module(name):
    p=Path(__file__).with_name(name+'.py')
    exec(compile(p.read_text(encoding="utf-8"),str(p),'exec'),globals())

def link(name,data):
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    return ob

def rgb(code):
    return [((int(code[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]]+[1.]
def mat(name,color,metal=0.1,rough=.39,lit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nd=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    nd.inputs['Base Color'].default_value=m.diffuse_color=rgb(color)
    nd.inputs['Metallic'].default_value=metal
    nd.inputs['Roughness'].default_value=rough
    if lit:
        nd.inputs['Emission Color'].default_value=rgb(color)
        nd.inputs['Emission Strength'].default_value=lit
    mats.append(m)
    return len(mats)-1

# Closed lofts from designed outlines and cross sections, joined by material.
def shell(b,m,rings):
    start=len(verts)
    n=len(rings[0])
    for ring in rings: verts.extend(ring)
    groups.setdefault(b,[]).extend(range(start,len(verts)))
    faces.append(list(reversed(range(start,start+n))))
    for j in range(len(rings)-1):
        a=start+j*n
        for i in range(n):
            l=a+(i+1)%n
            faces.append((a+i,l,l+n,a+n+i))
    faces.append(list(range(len(verts)-n,len(verts))))
    indices.extend([m]*(len(faces)-len(indices)))

def loft(b,m,x,y,sections,n=12,flat=.87):
    def curve(t):return math.copysign(abs(t)**flat,t)
    rings=[]
    for z,rx,ry,*extra in sections:
        dx,dy,slope=(extra+[0]*3)[:3]
        rings.append([(x+dx+rx*curve(cos(a)),y+dy+ry*curve(sin(a)),z+slope*cos(a)) for a in [(i+.5)*tau/n for i in range(n)]])
    shell(b,m,rings)

def box(b,m,pos,size,ang=(0,0,0),cut=.06):
    R=Euler(tuple(map(rad,ang))).to_matrix()
    x,y,z=[v*.5 for v in size]
    outline=[(x,y*(1-cut)),(x*(1-cut),y),(-x*(1-cut),y),(-x,y*(1-cut)),(-x,-y*(1-cut)),(-x*(1-cut),-y),(x*(1-cut),-y),(x,-y*(1-cut))]
    shell(b,m,[[tuple(R@Vector((i,j,h))+Vector(pos)) for i,j in outline] for h in [-z,z]])

def fin(b,m,y,outline,width,sign=1,ridge=.007):
    cx=sum(p[0] for p in outline)/len(outline)
    cz=sum(p[1] for p in outline)/len(outline)
    shell(b,m,[[(cx+(x-cx)*a,y+h*sign,cz+(z-cz)*a) for x,z in outline] for h,a in [(0,1),(width,1),(width+ridge,.7)]])

def mesh(name,arm=None):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    for m in mats:data.materials.append(m)
    data.polygons.foreach_set('material_index',indices)
    assert not data.validate(verbose=True),name
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    uv=data.uv_layers.new(name='Surface')
    uv.data.foreach_set("uv",[c for l in data.loops for v in [data.vertices[l.vertex_index].co] for c in [(v.x+v.y*.61)*1.5,v.z+v.y*.27]])
    ob=link(name,data)
    if arm:
        ob.parent=arm
        for group,ids in groups.items():
            ob.vertex_groups.new(name=group).add(ids,1.,'REPLACE')
        mod=ob.modifiers.new('Exoskeleton','ARMATURE')
        mod.object=arm
    data.update()
    print(name,len(verts),'vertices',len(faces),'polygons')
    verts.clear(); faces.clear(); indices.clear(); groups.clear()
    return ob

def studio(fighter):
    def point(obj,pos,target):
        obj.location=pos
        obj.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    scene.world=bpy.data.worlds.new("Atmosphere")
    scene.world.color=(.045,.055,.10)
    cam=scene.camera=link("Portrait" if fighter else "Stage",bpy.data.cameras.new("Cinema"))
    point(cam,(2.25,-2,1.64) if fighter else (0,-6,1.5),(0,0,1.61 if fighter else 1.36))
    cam.data.lens=97 if fighter else 27
    for i,(p,c,w) in enumerate([((2,-4,5),'E6F3FF',480),((-2,2,3),'FF5425',690),((-3,-1,2),'6C98FF',240)]):
        ob=link("Studio",bpy.data.lights.new("Softbox","AREA"))
        ob.data.energy=w if fighter else w*2
        ob.data.color=rgb(c)[:3]
        ob.data.size=3
        point(ob,p,(0,0,1))
    try: scene.render.engine='CYCLES'
    except TypeError: print('Cycles unavailable')
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100
    scene.render.resolution_x=384 if fighter else 640
    scene.render.resolution_y=384 if fighter else 360
    scene.render.film_transparent=fighter
    scene.render.filepath='//../public/assets/'+key+'.png'

module('fighters')
module('regalia')
module('choreography')
module('motion')
module('sets')
module('stages')
def build(index,character=True,render=False):
    global key,scene,mats,groups,verts,faces,indices
    key=('f' if character else 'a')+str(index)
    old=bpy.context.window.scene if bpy.context.window else bpy.context.scene
    mats,groups,verts,faces,indices=[],{},[],[],[]
    pools=['objects','meshes','armatures','actions','materials','cameras','lights','worlds','images']
    before={n:set(getattr(bpy.data,n)) for n in pools}
    scene=bpy.data.scenes.new("NEXUS_"+key)
    try:
        if bpy.context.window:bpy.context.window.scene=scene
        with bpy.context.temp_override(scene=scene,view_layer=scene.view_layers[0]):
            scene.render.fps=30
            scene.frame_start=1
            if character: fighter(index)
            else: arena(index)
            studio(character)
            scene.frame_set(1)
            bpy.context.view_layer.update()
            bpy.data.libraries.write(str(base/'blender'/(key+'.blend')),{scene},compress=True)
            with contextlib.redirect_stdout(io.StringIO()):
                result=bpy.ops.export_scene.gltf(filepath=str(assets/(key+'.glb')),use_active_scene=True,
                    export_animations=character, export_animation_mode="NLA_TRACKS",export_force_sampling=True,
                    export_anim_slide_to_zero=True,export_meshopt_compression_enable=True,export_cameras=False,export_lights=False)
            print(key,result,(assets/(key+'.glb')).stat().st_size)
            if render:
                scene.render.filepath=str(assets/(key+'.png'))
                bpy.ops.render.render(write_still=True,scene=scene.name)
    finally:
        if bpy.context.window:bpy.context.window.scene=old
        bpy.data.scenes.remove(scene)
        for pool in pools:
            data=getattr(bpy.data,pool)
            for item in set(data)-before[pool]:
                if item.users==0 or pool=='actions' and item.users==1 and item.use_fake_user:data.remove(item)
if __name__=='__main__':
    import sys
    for key in sys.argv[sys.argv.index('--')+1:]:build(int(key[1:]),key[0]=='f',True)
