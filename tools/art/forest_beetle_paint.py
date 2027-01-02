"""Editable, reproducible painterly revision for the original Shizukumori beetle.
Usage: blender -b --factory-startup --python tools/art/forest_beetle_paint.py -- OUTPUT_DIR
Original forest_fauna.py and assets are kept unchanged in the prior revision.
Single packed hand-painted-style atlas, three rigid animation groups, same pivots and clips.
"""
import bpy, math, sys, os, numpy as np
from mathutils import Vector
from math import sin,cos,pi,sqrt
out=sys.argv[sys.argv.index('--')+1];os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Moss-black shell, weathered dark brown chitin, antique gold edging.
colors=[(.24,.26,.15),(.34,.40,.20),(.46,.48,.25),(.15,.135,.085),(.40,.30,.17),(.91,.67,.20),(.24,.16,.10),(.37,.26,.14),(.060,.045,.026),(.57,.49,.27),(.68,.76,.42),(.39,.43,.22),(.67,.48,.23),(.93,.83,.57),(.12,.12,.075),(.43,.29,.14)]
# 16 textured square swatches, generous padded gutters. Deterministic layered
# brush variation, small breaks in mineral-like streaks, no random per-frame noise.
n=128;N=n*4;atlas=np.zeros((N,N,4),dtype=np.float32);atlas[:,:,3]=1
Y,X=np.mgrid[0:n,0:n].astype(np.float32);u=X/n;v=Y/n
for i,c in enumerate(colors):
 phase=i*3.12
 blot=(np.sin(u*19+np.sin(v*13+phase)*1.8)+np.cos(v*21+np.sin(u*9+phase)))*.090
 streak=np.sin((u+v*.36)*67+np.sin(v*24)*2.3+phase)*.045
 narrow=np.sin(u*118+v*17+np.sin(v*30)*1.2+phase)*.018
 patches=np.maximum(0,np.sin(u*32-v*22+np.sin(v*11)*3+phase))*.025
 shade=.96+blot+streak+narrow+patches
 if i in [5,8,13]:shade=.99+blot*.22
 tex=np.array(c)[None,None,:]*shade[:,:,None]+np.maximum(blot,0)[:,:,None]*np.array([.045,.031,.008])
 a=i%4*n;b=i//4*n;atlas[b:b+n,a:a+n,:3]=np.clip(tex,0,1)
img=bpy.data.images.new('armoredBeetle-painted-cel-atlas',width=N,height=N,alpha=False);img.pixels.foreach_set(atlas.flatten());img.pack()
mat=bpy.data.materials.new('worn-moss-chitin-painted');mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF')
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear';mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.76
parts={}
def part(o,col,g='body',uvs=None):
 bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.clear();o.data.materials.append(mat)
 uv=o.data.uv_layers.active or o.data.uv_layers.new()
 baseX=col%4*.25;baseY=col//4*.25
 for p in o.data.polygons:
  p.use_smooth=True
  for li in p.loop_indices:
   if uvs is not None:u,v=uvs[o.data.loops[li].vertex_index]
   else:u,v=uv.data[li].uv
   uv.data[li].uv=(baseX+.012+u*.226,baseY+.012+v*.226)
 parts.setdefault(g,[]).append(o);return o
def oval(p,scale,col,g='body',rot=(0,0,0),seg=16,rings=10):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=p);o=bpy.context.object;o.scale=scale;o.rotation_euler=rot;return part(o,col,g)
def custom(name,v,f,col,g='body',uv=None):
 bpy.ops.object.select_all(action='DESELECT')
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 return part(o,col,g,uv)
def tube(points,radii,col,g='body',sides=10):
 verts=[];faces=[];uv=[]
 for i,(p,r) in enumerate(zip(points,radii)):
  v=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
  a=t.cross(Vector((0,0,1)))
  if a.length<.01:a=t.cross(Vector((0,1,0)))
  a.normalize();b=t.cross(a).normalized()
  for j in range(sides):
   q=v+r*(cos(2*pi*j/sides)*a+sin(2*pi*j/sides)*b);verts.append(tuple(q));uv.append((j/sides,i/(len(points)-1)))
  if i:
   for j in range(sides):faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j))
 faces += [tuple(reversed(range(sides))),tuple(range((len(points)-1)*sides,len(points)*sides))]
 return custom(g+'-sweep',verts,faces,col,g,uv)
# Abdomen: underneath is dark and structural, with exposed staggered plates.
oval((0,.12,.405),(.385,.565,.255),3)
for i in range(5):
 y=-.16+i*.18;w=.32+.025*sin(i*.8)
 oval((0,y,.29),(w,.12,.118),[6,7,3,6,7][i],seg=14,rings=9)
# Each elytron has a real arched cross-section, full longitudinal split and
# a scalloped weathered edge, not intersecting solid balls.
def shellpos(q,u,a):
 y=.19+.52*(2*u-1); taper=(sin(pi*u)**.34)*(.90+.10*sin(u*pi))
 x=q*(.009+.405*taper*sin(a))
 z=.425+.315*(sin(pi*u)**.43)*cos(a)-.055*(u-.40)+.008*sin(a*11+u*16)**2
 return (x,y,z)
for q in [-1,1]:
 v=[];f=[];uv=[]
 ns=21;nt=13
 for i in range(ns):
  u=.015+.97*i/(ns-1)
  for j in range(nt):
   a=(pi/2+.18)*j/(nt-1);v.append(shellpos(q,u,a));uv.append((j/(nt-1),i/(ns-1)))
 for i in range(ns-1):
  for j in range(nt-1):
   a=i*nt+j;b=a+nt
   face=(a,b,b+1,a+1);f.append(tuple(reversed(face)) if q>0 else face)
 shell=custom('left-elytron' if q<0 else 'right-elytron',v,f,1,'body',uv)
 # Real ridges and seams; restrained brass-green glints whose thickness
 # changes along the rachis, rather than large smooth glossy reflections.
 for j,a in enumerate([.26,.57,.89,1.23,1.57]):
  ps=[shellpos(q,u,a) for u in [.08,.16,.27,.40,.54,.67,.79,.88,.94]]
  rs=[.003,.008,.012,.012,.011,.009,.006,.004,.002]
  ps=[(x,y,z+.006) for x,y,z in ps];tube(ps,rs,2 if j%2==0 else 11,sides=7)

# Continuous dark membrane below the two shell rims: no exposed backdrop,
# no coplanar duplicate stroked edges or zipper-like glints.
ps=[shellpos(1,u,0) for u in [.035,.07,.16,.25,.35,.45,.55,.65,.75,.85,.92,.965]]
tube([(0,y,z-.020) for x,y,z in ps],[.004,.015,.022,.023,.024,.024,.024,.024,.023,.022,.014,.004],14,sides=9)
# Pronotum flattened with shoulder plate and dark edge.
oval((0,-.24,.46),(.365,.33,.255),3)
oval((0,-.28,.52),(.332,.29,.243),0,rot=(.09,0,0))
for q in [-1,1]:
 oval((q*.23,-.28,.55),(.122,.24,.14),1,rot=(.20,q*.25,q*.27))
 tube([(q*.31,-.45,.54),(q*.345,-.29,.61),(q*.29,-.10,.65),(q*.14,.005,.69)],[.007,.018,.014,.004],11,sides=8)
# Head wider than neck, angled forward and framed by a dark brow.
oval((0,-.50,.42),(.249,.227,.18),6)
oval((0,-.58,.47),(.214,.153,.125),3)
oval((0,-.65,.386),(.163,.133,.076),6)
for q in [-1,1]:
 # Golden eye embedded between hard raised cheeks and angled eyebrows.
 oval((q*.177,-.65,.492),(.080,.057,.061),8,rot=(0,q*.18,q*.32))
 oval((q*.203,-.685,.50),(.061,.041,.041),5,rot=(0,q*.16,q*.31))
 oval((q*.212,-.720,.503),(.019,.015,.034),8,rot=(0,q*.14,q*.26))
 oval((q*.196,-.731,.515),(.010,.007,.010),13)
 tube([(q*.104,-.688,.526),(q*.154,-.711,.554),(q*.214,-.676,.551),(q*.24,-.613,.526)],[.012,.026,.028,.010],3,sides=8)
 # Paired fighting horns, sculpted like forked kabuto. Warm bronze friction edges.
 horn=[(q*.074,-.62,.485),(q*.135,-.75,.525),(q*.199,-.83,.607),(q*.216,-.86,.731),(q*.202,-.87,.846),(q*.159,-.87,.915)]
 tube(horn,[.076,.071,.061,.047,.030,.003],6,sides=13)
 tube([(q*.164,-.79,.612),(q*.205,-.832,.712),(q*.194,-.85,.823),(q*.158,-.862,.908)],[.010,.014,.009,.002],12,sides=8)
 tube([(q*.211,-.861,.742),(q*.263,-.878,.779),(q*.277,-.896,.855)],[.035,.024,.002],7,sides=10)
 # Short movable mandibles and articulated antennae.
 tube([(q*.095,-.73,.39),(q*.15,-.81,.355),(q*.12,-.88,.34),(q*.045,-.866,.34)],[.043,.035,.027,.003],7)
 tube([(q*.155,-.69,.42),(q*.27,-.79,.41),(q*.33,-.87,.47),(q*.34,-.91,.50)],[.018,.017,.014,.003],6)
 oval((q*.34,-.91,.50),(.033,.044,.023),7,rot=(0,0,q*.28))
 # Six jointed legs. Distinct knee caps, tapering tibiae and hooked tarsi.
 for i,(yy,spread) in enumerate([(-.36,-.14),(-.02,.005),(.34,.15)]):
  g='left' if q<0 else 'right'
  hip=(q*.265,yy,.407);knee=(q*(.47+.045*(i==1)),yy+spread,.344+.025*(i==1))
  ankle=(q*(.59+.035*(i==1)),yy+spread+.11,.105);toe=(q*(.66+.02*(i==1)),yy+spread+.20,.055)
  oval(hip,(.087,.079,.074),3,g)
  tube([hip,((hip[0]+knee[0])*.5,yy+spread*.55,.39),knee],[.069,.077,.053],7,g,sides=11)
  oval(knee,(.073,.050,.058),7,g)
  tube([knee,(q*.55,yy+spread+.07,.245),ankle],[.052,.048,.027],6,g,sides=11)
  tube([knee,(q*.54,yy+spread+.066,.249),ankle],[.009,.014,.006],9,g,sides=7)
  for k in [.40,.62]:
   p=tuple(knee[j]*(1-k)+ankle[j]*k for j in range(3));tube([p,(p[0]+q*.052,p[1]-.016,p[2]-.015)],[.016,.002],7,g,sides=6)
  oval(ankle,(.035,.037,.031),7,g)
  tube([ankle,toe,(toe[0]+q*.013,toe[1]+.034,.029)],[.028,.021,.002],7,g)
# Preserve original pivots and clips.
root=bpy.data.objects.new('armoredBeetle-root',None);bpy.context.collection.objects.link(root)
nodes={};pivots={'left':(-.25,0,.40),'right':(.25,0,.40)}
for g,objs in parts.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name='armoredBeetle-'+g
 bpy.context.scene.cursor.location=pivots.get(g,(0,0,0));bpy.ops.object.origin_set(type='ORIGIN_CURSOR');o.parent=root;nodes[g]=o
poses={'idle':[(1,{}),(14,{'left':(.04,0,.04),'right':(-.04,0,-.04)}),(29,{})],'attack':[(1,{}),(9,{'left':(.13,0,.14),'right':(.13,0,-.14),'body':(.10,0,0)}),(15,{'body':(-.28,0,0)}),(30,{})]}
for label,frames in poses.items():
 for g,o in nodes.items():
  o.rotation_euler=(0,0,0)
  for frame,rots in frames:o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
  action=o.animation_data.action;action.name=label+'-'+g;tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
bpy.context.scene.render.fps=24
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'armoredBeetle.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(out,'armoredBeetle.glb'),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
