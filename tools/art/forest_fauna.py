"""Editable procedural draft meshes for the three indigenous Shizukumori foes.
Blender background: blender -b -t 2 --python tools/art/forest_fauna.py -- OUTDIR
All visible parts share one packed palette atlas; no effects baked into meshes.
"""
import bpy, math, sys, os
from mathutils import Vector
from math import sin, cos, pi
out=sys.argv[sys.argv.index('--')+1]
os.makedirs(out,exist_ok=True)

def start(name, colors):
 bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
 global mat,parts,palette
 palette=colors;parts={}
 img=bpy.data.images.new(name+'-palette',width=128,height=16,alpha=False)
 img.pixels=[c for y in range(16) for x in range(128) for c in (*colors[min(len(colors)-1,x*len(colors)//128)],1)]
 img.pack()
 mat=bpy.data.materials.new(name+'-paint');mat.use_nodes=True
 bs=mat.node_tree.nodes.get('Principled BSDF')
 tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Closest'
 mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.8

def part(o,col,group):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.clear();o.data.materials.append(mat)
 uv=o.data.uv_layers.active or o.data.uv_layers.new()
 for p in o.data.polygons:
  p.use_smooth=True
  for idx in p.loop_indices: uv.data[idx].uv=((col+.5)/len(palette),.5)
 parts.setdefault(group,[]).append(o);return o

def oval(p,scale,color,g='body',rot=(0,0,0)):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=p)
 o=bpy.context.object;o.scale=scale;o.rotation_euler=rot;return part(o,color,g)

def tube(points,radii,col,g='body',sides=10):
 verts=[];faces=[]
 for i,(p,r) in enumerate(zip(points,radii)):
  v=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
  a=t.cross(Vector((0,0,1)))
  if a.length<.01:a=t.cross(Vector((0,1,0)))
  a.normalize();b=t.cross(a).normalized()
  for j in range(sides):
   q=v+r*(cos(2*pi*j/sides)*a+sin(2*pi*j/sides)*b);verts.append(tuple(q))
  if i:
   for j in range(sides):faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j))
 faces += [tuple(reversed(range(sides))),tuple(range((len(points)-1)*sides,len(points)*sides))]
 mesh=bpy.data.meshes.new(g+'-sweep');mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new(g+'-root',mesh);bpy.context.collection.objects.link(o);return part(o,col,g)

def finish(name,pivots,poses):
 # Merge each rigid component but preserve separate joint origins and UVs.
 root=bpy.data.objects.new(name+'-root',None);bpy.context.collection.objects.link(root)
 nodes={}
 for g,objs in parts.items():
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name=name+'-'+g
  bpy.context.scene.cursor.location=pivots.get(g,(0,0,0));bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
  o.parent=root;nodes[g]=o
 for label,frames in poses.items():
  for g,o in nodes.items():
   if not o.animation_data:o.animation_data_create()
   o.rotation_euler=(0,0,0)
   for frame,rots in frames:
    o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
   action=o.animation_data.action;action.name=label+'-'+g
   tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
 bpy.context.scene.render.fps=24
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,name+'.blend'))
 bpy.ops.export_scene.gltf(filepath=os.path.join(out,name+'.glb'),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)

# Front -Y. Grounded body, jointed six legs, divided shell and proud horns.
start('armoredBeetle',[(.10,.14,.09),(.18,.25,.13),(.36,.43,.19),(.06,.07,.045),(.54,.41,.12),(.91,.64,.17),(.12,.085,.05),(.34,.23,.11)])
oval((0,.10,.44),(.39,.57,.29),0)
for q in [-1,1]:
 oval((q*.19,.14,.53),(.20,.52,.25),1,rot=(0,q*.13,q*.02))
 tube([(q*.06,-.26,.61),(q*.09,.08,.775),(q*.09,.37,.72),(q*.04,.6,.54)],[.024,.023,.024,.012],2)
oval((0,-.39,.43),(.29,.27,.21),0)
oval((0,-.60,.43),(.20,.19,.15),3)
for q in [-1,1]:
 oval((q*.16,-.68,.47),(.065,.07,.06),5)
 tube([(q*.07,-.69,.46),(q*.18,-.84,.57),(q*.22,-.86,.78),(q*.13,-.89,.90)],[.067,.064,.047,.010],6)
 for i,y in enumerate([-.32,.02,.39]):
  g='left' if q<0 else 'right'
  tube([(q*.28,y,.43),(q*.50,y-.095,.30),(q*.61,y+.10,.075),(q*.67,y+.17,.06)],[.053,.045,.035,.012],6,g)
finish('armoredBeetle',{'left':(-.25,0,.40),'right':(.25,0,.40)},{'idle':[(1,{}),(14,{'left':(.04,0,.04),'right':(-.04,0,-.04)}),(29,{})],'attack':[(1,{}),(9,{'left':(.13,0,.14),'right':(.13,0,-.14),'body':(.10,0,0)}),(15,{'body':(-.28,0,0)}),(30,{})]})

# Owl silhouette: full head and facial disks, individual overlapping feathers.
start('forestOwl',[(.27,.16,.085),(.45,.28,.14),(.66,.45,.24),(.85,.72,.48),(.15,.095,.06),(.97,.75,.26),(.05,.04,.027),(.80,.43,.13)])
oval((0,0,.83),(.39,.29,.48),0)
oval((0,-.18,.84),(.31,.17,.41),2)
oval((0,-.015,1.22),(.38,.29,.33),1)
for q in [-1,1]:
 oval((q*.153,-.257,1.23),(.191,.12,.197),3)
 oval((q*.141,-.353,1.24),(.091,.037,.102),5)
 oval((q*.141,-.380,1.24),(.054,.021,.063),6)
 oval((q*.126,-.399,1.269),(.014,.007,.016),3)
 tube([(q*.25,.02,1.36),(q*.30,.015,1.52),(q*.32,.04,1.60)],[.084,.057,.005],0)
 group='left' if q<0 else 'right'
 oval((q*.33,.06,.89),(.18,.23,.32),1,group,rot=(0,q*.14,0))
 for i in range(5):
  oval((q*(.35+.037*i),.04+.028*i,.81-.046*i),(.069,.105,.275),0 if i%2 else 1,group,rot=(0,-q*.24,0))
 for j in range(3):
  tube([(q*.14,-.03,.44),(q*.15,-.04,.18),(q*(.10+j*.05),-.17,.09)],[.045,.035,.015],7)
tube([(0,-.35,1.19),(0,-.44,1.18),(0,-.40,1.10)],[.074,.048,.002],7)
for i in range(12):
 oval(((i%3-1)*.115,-.30+.04*(i//3),.65+.10*(i//3)),(.033,.017,.055),1,rot=(0,.1*(i%3-1),.15))
finish('forestOwl',{'left':(-.26,0,1.03),'right':(.26,0,1.03)},{'idle':[(1,{}),(19,{'body':(0,0,.022),'left':(0,.05,0),'right':(0,-.05,0)}),(36,{})],'attack':[(1,{}),(9,{'left':(0,-1.15,-.08),'right':(0,1.15,.08),'body':(.13,0,0)}),(16,{'left':(0,.36,.10),'right':(0,-.36,-.10),'body':(-.16,0,0)}),(28,{})]})

# Snake: smooth low S-coil flowing into a raised neck and tapered head.
start('forestSnake',[(.15,.31,.12),(.26,.43,.16),(.48,.59,.22),(.71,.66,.32),(.10,.18,.07),(.89,.64,.15),(.05,.04,.025),(.67,.13,.08)])
points=[(-.64,.52,.10),(-.43,.73,.10),(-.10,.66,.12),(.38,.49,.14),(.56,.21,.15),(.35,-.02,.18),(-.1,.06,.19),(-.30,-.15,.25),(-.20,-.41,.40),(0,-.47,.60),(0,-.49,.87),(0,-.60,.99)]
# Catmull–Rom interpolation makes the body continuous.
path=[];r=[]
for i in range(len(points)-1):
 a,b,c,d=[Vector(points[max(0,min(len(points)-1,j))]) for j in [i-1,i,i+1,i+2]]
 for k in range(5):
  t=k/5;v=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
  path.append(tuple(v));r.append(.025+.12*sin(min(1,(i+t)/5)*pi/2))
path.append(points[-1]);r.append(.13)
tube(path,r,0)
for i in range(4,len(path)-4,7):
 p=path[i];a=path[i-1];b=path[i+1];yaw=math.atan2(b[0]-a[0],b[1]-a[1]);oval((p[0],p[1],p[2]+r[i]*.66),(.116,.066,.058),2,rot=(0,0,-yaw))
oval((0,-.65,1.01),(.19,.23,.125),1,'head')
oval((0,-.79,.976),(.135,.12,.069),3,'head')
for q in [-1,1]:
 oval((q*.14,-.70,1.067),(.057,.042,.046),5,'head')
 oval((q*.16,-.73,1.074),(.020,.025,.037),6,'head')
finish('forestSnake',{'head':(0,-.5,.96)},{'idle':[(1,{}),(22,{'head':(0,0,.16)}),(44,{})],'attack':[(1,{}),(10,{'head':(.17,0,-.18),'body':(.05,0,.06)}),(18,{'head':(-.21,0,.04),'body':(-.11,0,0)}),(31,{})]})
