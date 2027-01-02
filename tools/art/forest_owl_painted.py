"""森梟 V2: single-atlas three-part rigid character, original idle/attack keys.
blender -b -t 2 --python forest_owl_painted.py -- OUTDIR
All geometry and texture are reproducible (deterministic seeded paint).
"""
import bpy, math, sys, os, random
import numpy as np
from mathutils import Vector
from math import sin,cos,pi
out=sys.argv[sys.argv.index('--')+1]; os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
rng=np.random.default_rng(1881)
N=192; cols=4; rows=4
A=np.ones((rows*N,cols*N,4),dtype=np.float32)
# warm ochre, dusk rust and cedar bark; layered broad strokes and scattered fine markings
# tiles: mantle, belly, face disk, outer primaries, wing covert, cream feather, beak/talon, iris, pupil, dark feather, tail, accent
colors=[(.38,.245,.152),(.66,.49,.29),(.79,.68,.49),(.42,.29,.175),(.55,.38,.23),(.80,.69,.49),(.34,.25,.13),(.88,.64,.19),(.035,.026,.018),(.19,.13,.10),(.43,.30,.18),(.96,.88,.70),(.36,.24,.155),(.38,.255,.158)]
Y,X=np.mgrid[0:N,0:N]; u=X/(N-1); v=Y/(N-1)
for i,c in enumerate(colors):
    # Isolated paint tiles use a four-pixel padding in the sampling coordinates.
    broad=np.zeros((N,N)); strokes=np.zeros_like(broad)
    for j in range(22):
        cx,cy=rng.uniform(0,1,2); dx=rng.uniform(.035,.17); dy=rng.uniform(.045,.29)
        a=rng.uniform(-.6,.6); r=(u-cx)*cos(a)+(v-cy)*sin(a); t=-(u-cx)*sin(a)+(v-cy)*cos(a)
        broad+=rng.uniform(-.28,.18)*np.exp(-(r/dx)**2-(t/dy)**2)
    for j in range(140):
        cx,cy=rng.uniform(0,1,2); dx=rng.uniform(.003,.018); dy=rng.uniform(.012,.085)
        a=rng.uniform(-.32,.32); r=(u-cx)*cos(a)+(v-cy)*sin(a); t=-(u-cx)*sin(a)+(v-cy)*cos(a)
        strokes+=rng.uniform(-.14,.14)*np.exp(-(r/dx)**2-(t/dy)**2)
    shade=.97+broad*.62+strokes*.85+.035*np.sin(u*130+v*18)*np.sin(v*19)
    if i in [0,1,4,5,9,12,13]:
        # Flatter, irregular feather spotting: broken dark shafts and buff brush strokes,
        # rather than a highly regular scallop pattern.
        fy=(v+.014*np.sin(27*u))*12; rid=np.floor(fy); q=(u*16+rid*.50+.12*np.sin(rid*8.5))%1-.5
        curve=(fy%1)-(.13+.64*q*q+.05*np.sin(u*37+rid*5))
        ff=np.exp(-(curve/.045)**2)
        shaft=np.exp(-(q/.064)**2)*np.maximum(0,np.sin((fy%1)*pi))
        fleck=np.exp(-((q-.22)/.12)**2)*np.maximum(0,np.sin((fy%1+.2)*pi))
        shade*=1-.04*ff-.18*shaft+.13*fleck
        shade+=.025*np.sin(u*98+np.sin(v*83)*2+v*44)*np.sin(v*47+u*29)
        shade+=.022*np.sin(u*205+v*75)
    if i in [3,10]:
        # irregular flight-feather banding, central warm quill, side barbs
        shade*=1-.43*np.maximum(0,np.sin((v+u*.06+np.sin(u*9)*.017)*pi*8))+.15*np.exp(-((u-.50)/.043)**2)
        shade+=.065*np.sin(v*150+np.abs(u-.5)*38)
        shade*=1-.21*(np.abs(u-.5)*2)**3
    if i==4:
        shade*=.91+.23*np.sin((v+u*.045+.018*np.sin(u*8))*pi*5.8)
    if i==2: # soft radial face-disc striations
        a=np.arctan2(v-.5,u-.5)
        shade*=.89+.11*np.sin(a*49+np.hypot(u-.5,v-.5)*12)+.08*np.cos(a*17)
    if i==7:
        R=np.hypot(u-.5,v-.5); a=np.arctan2(v-.5,u-.5); shade*=.88+.10*np.sin(a*80)+.18*np.sin(a*34)+.10*np.cos(R*20)
    if i in [6,8,11]: shade=1.+(shade-1)*.20
    if i==12:
        # Feathered creamy breast on the front of the actual torso, no applied bib.
        d=np.abs(u-.75); edged=.123+.014*np.sin(v*68)+.012*np.cos(v*41)
        breast=np.clip((edged-d)/.028,0,1)*np.clip((v-.10)/.16,0,1)*np.clip((.90-v)/.17,0,1)
        base=np.array(c)[None,None,:]*(1-breast[:,:,None])+np.array([.72,.57,.36])[None,None,:]*breast[:,:,None]
        marks=np.zeros_like(u)
        for jj in range(53):
            cx=rng.uniform(.62,.88); cy=rng.uniform(.22,.84)
            mark=np.exp(-((u-cx)/rng.uniform(.0035,.007))**2-((v-cy)/rng.uniform(.012,.030))**2)
            marks=np.maximum(marks,mark*.53*rng.uniform(.65,1.0))
        shade*=1-marks*breast
    elif i==13:
        # warm cheek petals and cream facial masks are painted onto the continuous
        # volume, rather than modeled as attached coins.
        left=np.sqrt(((u-.684)/.077)**2+((v-.555)/.177)**2)
        right=np.sqrt(((u-.816)/.077)**2+((v-.555)/.177)**2)
        distance=np.minimum(left,right)+.044*np.sin(v*140+u*87)+.027*np.cos(u*133)
        ring=np.clip((1.10-distance)/.23,0,1)
        interior=np.clip((.94-distance)/.15,0,1)
        base=np.array(c)[None,None,:]*(1-ring[:,:,None])+np.array([.22,.145,.09])[None,None,:]*ring[:,:,None]
        cream=np.array([.77,.65,.45])[None,None,:]
        base=base*(1-interior[:,:,None])+cream*interior[:,:,None]
        # Painted brow feather shadow grows out of the head into the upper eye,
        # tapered toward each outer cheek and broken into feather wisps.
        for center,sign in [(.684,-1),(.816,1)]:
            du=(u-center)*sign
            hood=np.exp(-((v-(.655+.7*du))/.032)**2)*np.exp(-(du/.059)**4)
            hood*=.74+.21*np.cos(u*198+v*83)
            base=base*(1-hood[:,:,None]*.62)+np.array([.30,.18,.105])[None,None,:]*(hood[:,:,None]*.62)
    else: base=np.array(c)[None,None,:]
    A[(i//cols)*N:(i//cols+1)*N,(i%cols)*N:(i%cols+1)*N,:3]=np.clip(base*shade[:,:,None],0,1)
img=bpy.data.images.new('mori-fukuro-painted-atlas',width=cols*N,height=rows*N,alpha=False)
img.pixels.foreach_set(A.flatten()); img.pack()
mat=bpy.data.materials.new('forestOwl-painted');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF')
tex=mat.node_tree.nodes.new('ShaderNodeTexImage'); tex.image=img;tex.interpolation='Linear'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.86
parts={}
def uvloc(i,u,v):
    return (((i%cols)*N+5+u*(N-10))/(cols*N),((i//cols)*N+5+v*(N-10))/(rows*N))
def bind(o,tile,group,smooth=True,custom=None):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.clear();o.data.materials.append(mat)
    uv=o.data.uv_layers.active or o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        p.use_smooth=smooth
        for idx in p.loop_indices:
            a,b=custom[o.data.loops[idx].vertex_index] if custom else uv.data[idx].uv
            uv.data[idx].uv=uvloc(tile,a,b)
    parts.setdefault(group,[]).append(o);return o
def oval(p,scale,tile,g='body',rot=(0,0,0),segments=24,rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings,location=p)
    o=bpy.context.object;o.scale=scale;o.rotation_euler=rot
    return bind(o,tile,g)
def tube(points,radii,tile,g='body',sides=10):
    verts=[];uv=[];faces=[]
    for i,(p,r) in enumerate(zip(points,radii)):
        vec=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
        a=t.cross(Vector((0,0,1)))
        if a.length<.01:a=t.cross(Vector((0,1,0)))
        a.normalize();b=t.cross(a).normalized()
        for j in range(sides):
            q=vec+r*(cos(2*pi*j/sides)*a+sin(2*pi*j/sides)*b);verts.append(tuple(q));uv.append((j/sides,i/(len(points)-1)))
            if i: faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j))
    faces += [tuple(reversed(range(sides))),tuple(range((len(points)-1)*sides,len(points)*sides))]
    return mesh(verts,uv,faces,tile,g)
def mesh(vertices,uv,faces,tile,g,smooth=True):
    m=bpy.data.meshes.new(g+'-sculpt'); m.from_pydata(vertices,[],faces);m.update()
    o=bpy.data.objects.new(g+'-sculpt',m);bpy.context.collection.objects.link(o)
    # ensure orientation on closed shapes (face directions deliberately supplied)
    return bind(o,tile,g,smooth,uv)
# A feather is a curved tapered lenticular surface, rather than separate bean-shaped pills.
# Front faces outward toward -Y; model axes match original Blender rig.
def feather(root,tip,width,tile,g='body',bend=-.025):
    r=Vector(root);t=Vector(tip); d=t-r; side=Vector((d.z,0,-d.x)).normalized()
    if side.length<.01: side=Vector((1,0,0))
    verts=[];uv=[];faces=[];rings=7;sides=8
    for i in range(rings):
        f=i/(rings-1); p=r+d*f+Vector((0,bend*sin(pi*f),0))
        w=width*(.26 if i==0 else .025 if i==rings-1 else sin(pi*(.09+.9*f))**.72)
        for j in range(sides):
            a=2*pi*j/sides
            q=p+side*(cos(a)*w)+Vector((0,sin(a)*w*.26,0))
            verts.append(q);uv.append(((cos(a)+1)*.5,f))
            if i:faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j))
    faces += [tuple(reversed(range(sides))),tuple(range((rings-1)*sides,rings*sides))]
    return mesh(verts,uv,faces,tile,g)
def painted_torso(p,scale,tile=12):
    verts=[];uv=[];faces=[]; n=40; r=26
    for j in range(r+1):
        f=j/r; ph=pi*f
        for k in range(n+1):
            a=2*pi*k/n
            verts.append((p[0]+scale[0]*sin(ph)*cos(a),p[1]+scale[1]*sin(ph)*sin(a),p[2]-scale[2]*cos(ph)))
            uv.append((k/n,f))
            if j and k:
                b=j*(n+1)+k; faces.append((b-n-2,b-n-1,b,b-1))
    return mesh(verts,uv,faces,tile,'body')
# compact, naturally crouched owl silhouette; head narrower than body, feathered shoulders.
painted_torso((0,.025,.78),(.387,.348,.50))
painted_torso((0,-.043,1.196),(.365,.304,.313),13)
# tail extends behind body and is a visible fan of individually tapered flight feathers.
for i,q in enumerate([-.16,-.08,0,.08,.16]):
    feather((q*.65,.25,.66),(q*1.12,.58,.24+.04*abs(i-2)),.083,10)
# layered feather neck bib edges, chest and flanks. Keep chest coherent and free of ornament overload.
for q in [-1,1]:
    # Horned-owl feather tufts, pointed and swept slightly outwards.
    feather((q*.205,-.019,1.35),(q*.365,.015,1.575),.055,9)
    feather((q*.178,-.026,1.366),(q*.295,-.008,1.586),.047,4)
    feather((q*.234,.010,1.34),(q*.380,.036,1.49),.044,0)
    feather((q*.227,-.045,1.37),(q*.317,-.033,1.535),.024,5)
    # eye socket: narrower amber irises under a hood, dark ink contour
    oval((q*.139,-.326,1.226),(.095,.025,.075),8,rot=(0,q*.18,0))
    oval((q*.139,-.346,1.225),(.075,.027,.067),7,rot=(0,q*.15,0))
    oval((q*.139,-.369,1.224),(.036,.010,.050),8,rot=(0,q*.13,0))
    oval((q*.125,-.380,1.248),(.009,.006,.010),11,segments=12,rings=8)
    # brow starts low beside beak then arches over socket; painted cream/dark overlap
    tube([(q*.053,-.333,1.279),(q*.105,-.345,1.281),(q*.159,-.337,1.300),(q*.215,-.308,1.308),(q*.248,-.275,1.290)],[.006,.011,.014,.011,.0035],0)
    feather((q*.068,-.315,1.304),(q*.237,-.274,1.342),.009,4,bend=-.005)
    # shoulder bulk and nested wing primaries extend down body
    g='left' if q<0 else 'right'
    oval((q*.286,.055,.89),(.184,.231,.345),0,g,rot=(0,q*.20,q*.06))
    # primary feathers, broad banded tips
    for i in range(6):
        x=q*(.300+.025*i);z=.99-.029*i
        feather((x,-.028+.032*i,z),(q*(.290+.032*i),.080+.055*i,.30+.024*i),.070,3,g,bend=-.028)
    # overlapping middle and upper coverts
    for j in range(3):
        for i in range(4):
            x=q*(.303+.033*i);z=1.02-j*.110-.030*i
            feather((x,-.111+.023*i,z),(x+q*.014,-.085+.035*i,z-.175),.056,4 if (i+j)%3 else 0,g)
    # stout feathered tarsi and closed hooked talons, anchored at z≈0.06
    oval((q*.145,-.018,.34),(.080,.080,.115),0)
    tube([(q*.143,-.041,.296),(q*.15,-.078,.169),(q*.15,-.105,.121)],[.047,.041,.043],6)
    for j in range(3):
        x=q*.150+(j-1)*.055
        tube([(q*.15,-.103,.134),(x,-.165,.091),(x,-.214,.082),(x,-.246,.069)],[.033,.025,.020,.004],6)
        tube([(x,-.214,.092),(x,-.255,.098),(x,-.273,.072)],[.018,.016,.003],8)
# hooked compact horn beak, not a big triangular nose
oval((0,-.315,1.191),(.055,.045,.061),6)
tube([(0,-.344,1.214),(0,-.385,1.177),(0,-.354,1.124)],[.041,.030,.005],6)
# Exact existing pivots and timings (3 objects, rotation tracks).
root=bpy.data.objects.new('forestOwl-root',None);bpy.context.collection.objects.link(root)
pivots={'left':(-.26,0,1.03),'right':(.26,0,1.03)}
nodes={}
for g,objs in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name='forestOwl-'+g
    bpy.context.scene.cursor.location=pivots.get(g,(0,0,0));bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.parent=root;nodes[g]=o
poses={'idle':[(1,{}),(19,{'body':(0,0,.022),'left':(0,.05,0),'right':(0,-.05,0)}),(36,{})],'attack':[(1,{}),(9,{'left':(0,-1.15,-.08),'right':(0,1.15,.08),'body':(.13,0,0)}),(16,{'left':(0,.36,.10),'right':(0,-.36,-.10),'body':(-.16,0,0)}),(28,{})]}
for label,frames in poses.items():
    for g,o in nodes.items():
        if not o.animation_data:o.animation_data_create()
        o.rotation_euler=(0,0,0)
        for frame,rots in frames:
            o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
        action=o.animation_data.action;action.name=label+'-'+g
        tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
bpy.context.scene.render.fps=24
bpy.context.scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'forestOwl.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(out,'forestOwl.glb'),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
