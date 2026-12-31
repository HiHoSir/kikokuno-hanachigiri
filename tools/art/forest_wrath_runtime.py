"""Texture and rig the user-approved V09 shape without replacing the original.
blender -b -t 2 --python tools/art/forest_wrath_runtime.py -- V09.blend OUTDIR
"""
import bpy, sys, os, math, hashlib
import numpy as np
from mathutils import Vector
from math import sin, cos, pi
source,out=sys.argv[sys.argv.index('--')+1:][:2]
assert hashlib.sha256(open(source,'rb').read()).hexdigest()=='700abdf9828685dd3e7e4256f99b5696a85289d816927600952d2f0b275c07d3', 'Approved shape SHA mismatch'
os.makedirs(out,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(source))
rng=np.random.default_rng(52937)
N=256; x,y=np.meshgrid(np.linspace(0,1,N),np.linspace(0,1,N))
def smooth_noise(wx,wy,seed):
 rr=np.random.default_rng(seed);a=rr.random((wy+1,wx+1))
 xx=x*wx;yy=y*wy;i=np.minimum(wx-1,xx.astype(int));j=np.minimum(wy-1,yy.astype(int))
 u=xx-i;v=yy-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (1-v)*((1-u)*a[j,i]+u*a[j,i+1])+v*((1-u)*a[j+1,i]+u*a[j+1,i+1])
def rgb(hex):
 return np.array([int(hex[i:i+2],16)/255 for i in (0,2,4)])
def mixing(a,b,t):
 return a[None,None,:]*(1-t[...,None])+b[None,None,:]*t[...,None]
def moss(seed):
 noise=.56*smooth_noise(35,43,seed)+.30*smooth_noise(68,74,seed+21)+.14*smooth_noise(10,12,seed+9)
 t=np.clip((noise-.20)/.63,0,1);c=mixing(rgb('51502b'),rgb('999642'),t)
 whitish=np.clip((smooth_noise(13,19,seed+5)-.81)*3.4,0,.45)
 return c*(1-whitish[...,None])+rgb('c0b8a0')*whitish[...,None]
palette=['795843','8e674c','654737','ac7b56','91664b','5c4231','76513a','6c503b']
atlas=np.zeros((N*4,N*4,4),dtype=np.float32);atlas[:,:,3]=1
for k in range(16):
 seed=200+k*53;n=smooth_noise(8,4,seed);m=smooth_noise(48,11,seed+1)
 if k<12:
  # Fiber follows each swept root's UV, with broken longitudinal cracks,
  # narrow light edges, broad colored ridges and chest/face tone variation.
  u=x+.047*np.sin(y*5.1+seed)+.020*np.sin(y*13+seed*.3)+(n-.5)*.055
  fiber=np.sin(u*pi*2*26+np.sin(y*11)*.62);fine=np.sin(u*pi*2*82+y*4)
  crack=np.maximum(0,np.cos(u*pi*2*13+2*n))**18
  tone=.85+.18*fiber+.055*fine+.10*(m-.5)+.18*(n-.5)-.22*crack
  c=rgb(palette[k%8])[None,None,:]*tone[...,None]
  if k>=8:
   patch=smooth_noise(12,12,seed+2)*.51+smooth_noise(24,30,seed+3)*.23+.35*np.exp(-((y-(.22+.16*(k%2)))/.27)**2)
   mask=np.clip((patch-.48)*12,0,1)
   c=c*(1-mask[...,None])+moss(seed+12)*mask[...,None]
 elif k==12:c=moss(seed)
 elif k==13:
  v=np.exp(-abs(x-.5)*90);c=mixing(rgb('73862c'),rgb('c3d059'),.22+.48*n+.12*m)
  c=c*(1-v[...,None]*.25)
 elif k==14:
  # Amber slit recessed under carved brows; edges fade to dark wood.
  glow=np.exp(-((y-.48)/.22)**4-((x-.52)/.43)**8)
  c=mixing(rgb('2b2018'),rgb('efaa38'),glow)
 else:c=mixing(rgb('33251b'),rgb('5a3b24'),n*.40)
 i=k%4;j=k//4;atlas[j*N:(j+1)*N,i*N:(i+1)*N,:3]=np.clip(c,0,1)
img=bpy.data.images.new('Wrath painted bark atlas',width=N*4,height=N*4,alpha=False)
img.pixels.foreach_set(atlas.flatten());img.filepath_raw=os.path.join(out,'forest-wrath-bark.png');img.file_format='PNG';img.save();img.pack()
mat=bpy.data.materials.new('Wrath bark and moss');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF');tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.87
parts={}
cols=['Torso and rib roots','Head and mask','Crown and branches','Left arm','Right arm','Left leg','Right leg','Moss and shoots']
def assign_uv(o,k):
 mesh=o.data;n=len(mesh.vertices)
 rings=next((len(p.vertices) for p in mesh.polygons if len(p.vertices)>8 and n%len(p.vertices)==0),None)
 uv=mesh.uv_layers.active or mesh.uv_layers.new()
 # Preserve the sweep's original topology; assign the circumferential seam per face.
 if rings and n//rings>2:
  for poly in mesh.polygons:
   seam=any(mesh.loops[i].vertex_index%rings==0 for i in poly.loop_indices) and any(mesh.loops[i].vertex_index%rings==rings-1 for i in poly.loop_indices)
   for i in poly.loop_indices:
    vi=mesh.loops[i].vertex_index;u=(rings if seam and vi%rings==0 else vi%rings)/rings;v=(vi//rings)/(n//rings-1)
    uv.data[i].uv=((k%4+.02+.96*u)/4,(k//4+.02+.96*v)/4)
 else:
  a=np.array([tuple(v.co) for v in mesh.vertices]);dims=a.max(axis=0)-a.min(axis=0);axes=np.argsort(dims)[-2:]
  for loop in mesh.loops:
   v=a[loop.vertex_index];u=(v[axes[0]]-a[:,axes[0]].min())/max(.0001,dims[axes[0]]);w=(v[axes[1]]-a[:,axes[1]].min())/max(.0001,dims[axes[1]])
   uv.data[loop.index].uv=((k%4+.03+.94*u)/4,(k//4+.03+.94*w)/4)
 mesh.materials.clear();mesh.materials.append(mat)
for name in cols:
 for o in bpy.data.collections[name].objects:
  if o.type!='MESH':continue
  k=int(hashlib.sha256(o.name.encode()).hexdigest()[:4],16)%8
  n=o.name.lower()
  if 'eye recess' in n:k=14
  elif 'shoot leaf' in n:k=13
  elif 'moss lip' in n:k=12
  elif 'shoot stem' in n:k=12
  elif 'mask' in n or 'brow' in n:k=3
  elif 'core' in n or 'back rib' in n or 'undergrowth' in n:k=5
  elif any(word in n for word in ['forearm blade','shoulder spike','sole root','lower winding','pointed knotted','crest']):k=8+k%4
  assign_uv(o,k)
  if name in ['Head and mask','Crown and branches']:g='head'
  elif name=='Moss and shoots':
   center=sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices)
   g='left_arm' if center.x<0 else 'right_arm'
  elif name=='Torso and rib roots':g='body'
  else:g=name.lower().replace(' ','_')
  parts.setdefault(g,[]).append(o)
scene=bpy.context.scene;scene['source_sha256']='700abdf9828685dd3e7e4256f99b5696a85289d816927600952d2f0b275c07d3'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'forest-wrath-v09-textured.blend'),compress=True)
# Optimized runtime is a second file. Do not change the source mesh archive.
pivots={'left_arm':(-.358,.048,2.12),'right_arm':(.282,.048,2.12),'head':(0,.085,2.23),'body':(0,.08,1.38),'left_leg':(-.2,.08,1.35),'right_leg':(.2,.08,1.35)}
root=bpy.data.objects.new('WrathAnchor',None);scene.collection.objects.link(root);nodes={}
for g,objs in parts.items():
 for o in objs:
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
  # Each source sweep is eased down independently; keep small leaves/eyes whole.
  polys=len(o.data.polygons)
  if polys>180:
   mod=o.modifiers.new('Mobile root geometry','DECIMATE');mod.ratio=max(.16,min(.56,230/polys))
   bpy.ops.object.modifier_apply(modifier=mod.name)
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();obj=bpy.context.object;obj.name='Wrath-'+g
 bpy.context.scene.cursor.location=pivots[g];bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 obj.parent=root;nodes[g]=obj
animations={
 'idle':[(1,{}),(22,{'left_arm':(-.03,0,-.02),'right_arm':(-.02,0,.026),'head':(.024,.018,.012)}),(45,{'left_arm':(.02,0,.02),'right_arm':(.028,0,-.02),'head':(-.017,-.017,-.012)}),(68,{})],
 'attack':[(1,{}),(11,{'left_arm':(.28,-.12,-.15),'right_arm':(.12,.09,.10),'head':(-.07,0,.02)}),(22,{'left_arm':(-.67,-.16,.13),'right_arm':(-.38,.14,-.10),'head':(.11,.02,-.02)}),(33,{'left_arm':(-.25,0,0),'right_arm':(-.15,0,0),'head':(.05,0,0)}),(46,{})]
}
for label,frames in animations.items():
 for g,o in nodes.items():
  if not o.animation_data:o.animation_data_create()
  for frame,rots in frames:
   o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
  action=o.animation_data.action;action.name=label+'-'+g
  tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
# Keep all children selected for GLTF, without cameras or packed reference empties.
bpy.ops.object.select_all(action='DESELECT');root.select_set(True)
for o in nodes.values():o.select_set(True)
scene.render.fps=24
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'forest-wrath-v09-runtime.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(out,'forestWrath.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
# Neutral pose art review after export, not an asset replacement.
for o in nodes.values():
 if o.animation_data:o.animation_data_clear()
 o.rotation_euler=(0,0,0)
scene.cycles.samples=12;scene.render.resolution_x=700;scene.render.resolution_y=700;scene.render.resolution_percentage=100
cam=scene.camera
for label,loc in [('front',(0,-9,1.675)),('threequarter',(6,-9,3.4))]:
 cam.location=loc;cam.rotation_euler=(Vector((0,0,1.675))-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=os.path.join(out,label+'.png');bpy.ops.render.render(write_still=True)
