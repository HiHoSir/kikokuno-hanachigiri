"""Editable Shizukumori blue-green forest snake, shape+paint revision.
Blender -b -t 2 --python forest_snake.py -- OUTDIR
Runs after paint_snake.py. Same two rigid meshes and original animation timings.
"""
import bpy, math, sys, os
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
out=sys.argv[sys.argv.index('--')+1];os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# All visible meshes share one painted palette/UV atlas.
img=bpy.data.images.load(str(Path(__file__).with_name('forestSnake-paint.png')));img.pack()
mat=bpy.data.materials.new('forestSnake painted scales');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF')
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.87
parts={}
def attach(o,group):
    o.data.materials.clear();o.data.materials.append(mat)
    for f in o.data.polygons:f.use_smooth=True
    parts.setdefault(group,[]).append(o)
    return o
def mesh(name,verts,faces,uvs,group):
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    uv=m.uv_layers.new()
    for p,coords in zip(m.polygons,uvs):
        for idx,xy in zip(p.loop_indices,coords):uv.data[idx].uv=xy
    # mesh face orientation outward
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    return attach(o,group)
def patchUV(i,a,b):
    return ((768+(i%2)*128+5+118*a)/1024,1-(768+(i//2)*64+4+56*b)/1024)
def oval(p,scale,color,g='head',rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=9,location=p)
    o=bpy.context.object;o.scale=scale;o.rotation_euler=rot
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    uv=o.data.uv_layers.active
    for idx in range(len(uv.data)):uv.data[idx].uv=patchUV(color,*uv.data[idx].uv)
    return attach(o,g)
def cat(points):
    path=[]
    for i in range(len(points)-1):
        a,b,c,d=[Vector(points[max(0,min(len(points)-1,j))]) for j in [i-1,i,i+1,i+2]]
        for k in range(6):
            t=k/6;v=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
            path.append(v)
    path.append(Vector(points[-1]));return path
def swept(name,path,radii,group,uvfunc,side=24,flatten=1):
    verts=[];faces=[];uvs=[];N=len(path)
    prev_a=None
    for i,(p,r) in enumerate(zip(path,radii)):
        t=(path[min(i+1,N-1)]-path[max(0,i-1)]).normalized()
        # Rotation-minimising frame. Project the previous cross-section's
        # sideways axis onto the next cross-section, even at vertical neck.
        a=prev_a-t*prev_a.dot(t) if prev_a is not None else t.cross(Vector((0,0,1)))
        if a.length<.005:a=t.cross(Vector((0,1,0)))
        if a.length<.005:a=Vector((-1,0,0))
        a.normalize()
        if name=='long serpent body':
            # Keep belly down along the low ground coils and forward on the raised neck.
            f=i/(N-1)
            canonical=t.cross(Vector((0,0,1))) if f<.70 else Vector((-1,0,0))-t*t.dot(Vector((-1,0,0)))
            if canonical.length>.01:
                canonical.normalize()
                factor=.65 if f<.70 else min(.45,(f-.70)*3.0)
                a=a.lerp(canonical,factor).normalized()
        prev_a=a.copy();b=a.cross(t).normalized()
        for j in range(side):
            th=j*2*pi/side
            q=p+r*(cos(th)*b*flatten+sin(th)*a);verts.append(tuple(q))
    for i in range(N-1):
        for j in range(side):
            j2=(j+1)%side
            faces.append((i*side+j,i*side+j2,(i+1)*side+j2,(i+1)*side+j))
            uvs.append([uvfunc(j/side,i/(N-1)),uvfunc((j+1)/side,i/(N-1)),uvfunc((j+1)/side,(i+1)/(N-1)),uvfunc(j/side,(i+1)/(N-1))])
    faces.extend([tuple(reversed(range(side))),tuple(range((N-1)*side,N*side))])
    uvs.extend([[uvfunc(j/side,0) for j in range(side-1,-1,-1)],[uvfunc(j/side,1) for j in range(side)]])
    return mesh(name,verts,faces,uvs,group)
# A real tapered serpentine body: tail at left rear, low spacious S-turn,
# rising neck slightly tilted forwards. No separate glued patches.
pts=[(-.72,.39,.033),(-.53,.63,.055),(-.20,.67,.084),(.23,.56,.114),(.52,.32,.130),(.53,.01,.142),(.19,-.10,.147),(-.21,.015,.143),(-.38,-.16,.153),(-.26,-.43,.245),(-.08,-.40,.44),(-.015,-.43,.68),(0,-.50,.86),(0,-.57,.985)]
path=cat(pts);r=[]
for i,p in enumerate(path):
    t=i/(len(path)-1)
    ri=.027+.125*min(1,math.sin(min(1,t/.47)*pi/2))
    ri-=.043*max(0,(t-.74)/.26)
    r.append(ri)
    # avoid penetrating ground or unnatural necklace kink
    p.z=max(p.z,ri*.91+.018)
swept('long serpent body',path,r,'body',lambda u,v:((3+1018*u)/1024,1-(5+758*v)/1024),side=24,flatten=.90)
# Continuous wedge-shaped head: wide jaw hinges, narrowed nose; upper crown
# falls toward flat snout instead of a sphere. Head rotates around neck joint.
rings=[(-.47,.962,.094,.090),(-.55,1.003,.127,.105),(-.63,1.024,.164,.094),(-.71,1.022,.145,.078),(-.81,1.003,.104,.056),(-.88,.992,.062,.042),(-.90,.992,.016,.014)]
verts=[];faces=[];uvs=[];S=28
def hu(u,v):return ((5+758*u)/1024,1-(773+246*v)/1024)
for y,z,w,h in rings:
    for j in range(S):
        t=j*2*pi/S
        verts.append((w*sin(t),y,z+h*cos(t)))
for i in range(len(rings)-1):
    for j in range(S):
        faces.append((i*S+j,i*S+(j+1)%S,(i+1)*S+(j+1)%S,(i+1)*S+j))
        uvs.append([hu(j/S,i/(len(rings)-1)),hu((j+1)/S,i/(len(rings)-1)),hu((j+1)/S,(i+1)/(len(rings)-1)),hu(j/S,(i+1)/(len(rings)-1))])
faces.extend([tuple(reversed(range(S))),tuple(range((len(rings)-1)*S,len(rings)*S))]);uvs.extend([[hu(j/S,0) for j in range(S-1,-1,-1)],[hu(j/S,1) for j in range(S)]])
mesh('shaped upper head',verts,faces,uvs,'head')
# Subtle, tapered jaw and an intentional mouth seam on both sides.
oval((0,-.735,.959),(.126,.147,.036),0)
for q in [-1,1]:
    # mouth runs from rounded snout to hinge; dark painted curve flush into cheek
    seam=cat([(q*.059,-.88,.967),(q*.099,-.826,.970),(q*.136,-.747,.967),(q*.152,-.650,.981),(q*.127,-.582,.987)])
    swept('mouth seam',seam,[.004,.006]+[.006]*(len(seam)-4)+[.004,.002],'head',lambda u,v:patchUV(2,.5,.5),side=8)
    # Eyes sit at the forward lateral cheek, not atop a toy head.
    oval((q*.139,-.691,1.046),(.034,.064,.042),1,rot=(0,q*.27,-q*.30))
    oval((q*.158,-.705,1.047),(.017,.048,.026),3,rot=(0,q*.23,-q*.30))
    oval((q*.169,-.718,1.048),(.008,.013,.023),4,rot=(0,q*.20,-q*.30))
    oval((q*.176,-.725,1.060),(.005,.007,.007),5)
    # Brow raises toward outer temple; angular, muted, not angry cartoon eyebrow.
    brow=cat([(q*.112,-.751,1.066),(q*.158,-.726,1.076),(q*.168,-.688,1.080),(q*.157,-.648,1.084),(q*.118,-.615,1.084)])
    swept('brow ridge',brow,[.009+.006*sin(pi*i/(len(brow)-1)) for i in range(len(brow))],'head',lambda u,v:patchUV(1,u,v),side=12)
    oval((q*.081,-.848,1.012),(.009,.014,.009),2,rot=(0,0,-q*.45))
# Preserve runtime contract of original two meshes and animation pivots.
root=bpy.data.objects.new('forestSnake-root',None);bpy.context.collection.objects.link(root)
nodes={}
for g,objs in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
    o=bpy.context.object;o.name='forestSnake-'+g
    bpy.context.scene.cursor.location=(0,-.5,.96) if g=='head' else (0,0,0)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.parent=root;nodes[g]=o
poses={'idle':[(1,{}),(22,{'head':(0,0,.16)}),(44,{})],'attack':[(1,{}),(10,{'head':(.17,0,-.18),'body':(.05,0,.06)}),(18,{'head':(-.21,0,.04),'body':(-.11,0,0)}),(31,{})]}
for label,frames in poses.items():
    for g,o in nodes.items():
        if not o.animation_data:o.animation_data_create()
        o.rotation_euler=(0,0,0)
        for frame,rots in frames:
            o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
        action=o.animation_data.action;action.name=label+'-'+g
        tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
bpy.context.scene.render.fps=24
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'forestSnake.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(out,'forestSnake.glb'),export_format='GLB',export_image_format='JPEG',export_image_quality=90,export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
