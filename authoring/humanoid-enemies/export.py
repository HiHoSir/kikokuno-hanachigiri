"""Run in Blender 4.3: blender -b -t 8 --python export.py -- MASTER_DIR OUTPUT_DIR [Wind|Water|Earth|Fire].
Creates single-atlas rigid-actor GLB with two actor-local motions; original masters untouched.
"""
import bpy, math, os, sys, json, struct, array
from mathutils import Vector as V, Quaternion as Q
from mathutils.bvhtree import BVHTree
args=sys.argv[sys.argv.index('--')+1:]
src,dest=args[:2]; selected=args[2:] or ['Wind','Water','Earth','Fire']
ids={'Wind':'windWoman','Water':'kawahime','Earth':'stonePrincess','Fire':'fireWoman'}
def lin_to_srgb(x):return 12.92*x if x<.0031308 else 1.055*x**(1/2.4)-.055
def ensure_obj(o):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def bake(el):
 bpy.ops.wm.open_mainfile(filepath=os.path.join(src,el+'.blend'))
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=1
 # Convert and apply all existing jewellery curves and finish modifiers.
 for o in sorted(list(bpy.data.objects),key=lambda x: 'stitch' in x.name):
  if o.type not in ('MESH','CURVE'):continue
  ensure_obj(o)
  was_curve=o.type=='CURVE'
  if was_curve and 'stitch' in o.name:
   # Front-facing embroidery relief is a very thin ribbon instead of a tube.
   # Preserve the sampled surface path, reduce the bevel geometry to 2 triangles per segment.
   vs=[];fs=[];r=o.data.bevel_depth
   material=o.data.materials[0]
   for sp in o.data.splines:
    pts=[V(pt.co[:3]) for pt in sp.points]
    pts=pts[::2]+([pts[-1]] if (len(pts)-1)%2 else [])
    # The approved relief paths were authored on the master cloth. Re-seat them
    # on its simplified surface so decimation does not hide sections of the motif.
    if not pts:continue
    wx=(o.matrix_world@pts[0]).x
    target=bpy.data.objects['Sewn sleeve '+('-1' if wx<0 else '1')] if 'sleeve' in o.name else bpy.data.objects['Kimono lower outer panel']
    tree=BVHTree.FromPolygons([target.matrix_world@v.co for v in target.data.vertices],[tuple(f.vertices) for f in target.data.polygons])
    inv=o.matrix_world.inverted();projected=[]
    for q in pts:
     w=o.matrix_world@q;loc,no,idx,dist=tree.ray_cast(V((w.x,-2,w.z)),V((0,1,0)))
     if loc is not None:projected.append(inv@(loc+V((0,-.0038,0))))
    pts=projected
    if len(pts)<2:continue
    start=len(vs)
    for i,q in enumerate(pts):
     tangent=pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]
     side=V((-tangent.z,0,tangent.x))
     if side.length<1e-7:side=V((1,0,0))
     side.normalize();vs.extend([q-side*r,q+side*r])
     if i:fs.append((start+2*i-2,start+2*i,start+2*i+1,start+2*i-1))
   name=o.name;mw=o.matrix_world.copy()
   bpy.data.objects.remove(o,do_unlink=True)
   mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
   o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.matrix_world=mw;o.data.materials.append(material);ensure_obj(o)
   was_curve=False
  if was_curve:
   o.data.bevel_resolution=0;o.data.resolution_u=1
   bpy.ops.object.convert(target='MESH')
  for m in list(o.modifiers):
   try:
    if m.type=='SUBSURF':o.modifiers.remove(m);continue
    bpy.ops.object.modifier_apply(modifier=m.name)
   except Exception as e:print('modifier',o.name,m.name,e)
  # Snapshot generated coordinates before joining, preserving source color ramps.
  if not o.data.vertices:continue
  lo=[min(v.co[i] for v in o.data.vertices) for i in range(3)]
  hi=[max(v.co[i] for v in o.data.vertices) for i in range(3)]
  at=o.data.attributes.get('sourceGenerated') or o.data.attributes.new('sourceGenerated','FLOAT_VECTOR','POINT')
  for v,d in zip(o.data.vertices,at.data):d.vector=[(v.co[i]-lo[i])/max(1e-9,hi[i]-lo[i]) for i in range(3)]
  # Retain source anatomy and facial geometry, reduce dense UV-sphere eyes,
  # garment tessellation and tiny metal decorations proportionally.
  n=len(o.data.polygons)
  ratio=1
  if was_curve:ratio=.80 if n<150 else .40
  elif o.name.startswith('Eye'):ratio=.065
  elif o.name.startswith('Continuous sewn'):ratio=.24
  elif o.name.startswith('01 Wrap'):ratio=.16
  elif o.name.startswith('11 Wide obi'):ratio=.65
  elif o.name.startswith(('Kimono lower','Sewn sleeve')):ratio=.075
  elif n>300 and not o.name.startswith('model'):ratio=.10
  elif o.name.startswith('model') and n>1000:ratio=.60
  if ratio<1:
   mod=o.modifiers.new('Mobile reduction','DECIMATE');mod.ratio=ratio
   bpy.ops.object.modifier_apply(modifier=mod.name)
 # Replace Generated coordinates with the saved per-mesh values. Base color remains untouched.
 for m in bpy.data.materials:
  if not m.use_nodes:continue
  nt=m.node_tree
  for n in list(nt.nodes):
   if n.type=='TEX_COORD':
    links=list(n.outputs['Generated'].links)
    if links:
     a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='sourceGenerated'
     for l in links:
      target=l.to_socket;nt.links.remove(l);nt.links.new(a.outputs['Vector'],target)
  b=nt.nodes.get('Principled BSDF')
  if not b:continue
  emi=nt.nodes.new('ShaderNodeEmission');inp=b.inputs['Base Color']
  if inp.is_linked:nt.links.new(inp.links[0].from_socket,emi.inputs['Color'])
  else:emi.inputs['Color'].default_value=inp.default_value
  nt.links.new(emi.outputs[0],nt.nodes.get('Material Output').inputs['Surface'])
 meshes=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.polygons)]
 bpy.ops.object.select_all(action='DESELECT')
 for o in meshes:o.select_set(True)
 bpy.context.view_layer.objects.active=bpy.data.objects['model']
 bpy.ops.object.join();o=bpy.context.object;o.name='Body'
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 # All materials are painted onto the one shared atlas. Smart UV plus padding.
 ensure_obj(o)
 if not o.data.uv_layers:o.data.uv_layers.new(name='Atlas')
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
 bpy.ops.uv.smart_project(angle_limit=math.radians(69),island_margin=.002)
 bpy.ops.object.mode_set(mode='OBJECT')
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.002);bpy.ops.object.mode_set(mode='OBJECT')
 img=bpy.data.images.new('Paint',width=1792,height=1792,alpha=False);img.colorspace_settings.name='sRGB'
 for m in o.data.materials:
  nt=m.node_tree;node=nt.nodes.new('ShaderNodeTexImage');node.image=img;nt.nodes.active=node
 s.render.bake.margin=5;s.render.bake.use_clear=True
 bpy.ops.object.bake(type='EMIT')
 # save color as JPEG; standard glTF texture sRGB
 s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
 tex=os.path.join(dest,ids[el]+'.jpg');img.filepath_raw=tex;img.file_format='JPEG';img.save()
 import subprocess
 subprocess.run(['python3','-c','from PIL import Image; import sys; p=sys.argv[1]; im=Image.open(p).convert(\'RGB\'); im.save(p,quality=80,optimize=True,subsampling=0)',tex],check=True)
 # one rigid body, one texture and two procedural actor-local animations.
 o.data.calc_loop_triangles()
 positions=[];normals=[];uv=[];indices=[];vertex_map={}
 for tri in o.data.loop_triangles:
  for li in tri.loops:
   loop=o.data.loops[li];v=o.data.vertices[loop.vertex_index];x,y,z=v.co
   n=o.data.corner_normals[li].vector;u,vv=o.data.uv_layers.active.data[li].uv
   key=tuple(round(t,6) for t in (x,z,-y,n.x,n.z,-n.y,u,1-vv))
   ix=vertex_map.get(key)
   if ix is None:
    ix=len(positions)//3;vertex_map[key]=ix
    positions.extend(key[:3]);normals.extend(key[3:6]);uv.extend(key[6:])
   indices.append(ix)
 print(el,'triangles',len(indices)//3,'verts',len(positions)//3,flush=True)
 assert len(indices)//3<=36000
 glb(ids[el],positions,normals,uv,indices,open(tex,'rb').read(),dest)
def glb(id,p,n,uv,idx,jpeg,dest):
 data=bytearray();bv=[];acc=[]
 def add(b,target=None):
  while len(data)%4:data.append(0)
  d={'buffer':0,'byteOffset':len(data),'byteLength':len(b)}
  if target:d['target']=target
  bv.append(d);data.extend(b);return len(bv)-1
 def access(vals,typ,ctype=5126,target=None,bounds=False):
  k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[typ];code={5126:'f',5125:'I',5123:'H'}[ctype]
  a={'bufferView':add(struct.pack('<'+str(len(vals))+code,*vals),target),'componentType':ctype,'count':len(vals)//k,'type':typ}
  if bounds:a['min']=[min(vals[i::k]) for i in range(k)];a['max']=[max(vals[i::k]) for i in range(k)]
  acc.append(a);return len(acc)-1
 image=add(jpeg)
 pa=access(p,'VEC3',target=34962,bounds=True);na=access(n,'VEC3',target=34962);ua=access(uv,'VEC2',target=34962)
 ia=access(idx,'SCALAR',5123 if len(p)//3<65536 else 5125,34963)
 an=[]
 for name,times,raiseYs,tilts in [('Idle',[0,.8,1.6,2.4,3.2],[.19,.25,.19,.13,.19] if id=='windWoman' else [0,.012,0,.008,0],[0,.018,0,-.018,0]),('Cast',[0,.28,.55,.8,1.15],[.19,.28,.32,.23,.19] if id=='windWoman' else [0,.025,.055,.015,0],[0,-.045,.065,-.020,0])]:
  t=access(times,'SCALAR',bounds=True);trans=access([v for y in raiseYs for v in [0,y,0]],'VEC3')
  rot=[]
  for a in tilts:
   # tilt around glTF x axis; restrained whole-body cast, no deformed limbs
   rot.extend([math.sin(a/2),0,0,math.cos(a/2)])
  r=access(rot,'VEC4')
  an.append({'name':name,'samplers':[{'input':t,'output':trans,'interpolation':'LINEAR'},{'input':t,'output':r,'interpolation':'LINEAR'}],'channels':[{'sampler':0,'target':{'node':0,'path':'translation'}},{'sampler':1,'target':{'node':0,'path':'rotation'}}]})
 j={'asset':{'version':'2.0','generator':'Hanachigiri approved humanoid atlas'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'Rig','children':[1]},{'name':'Body','mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':pa,'NORMAL':na,'TEXCOORD_0':ua},'indices':ia,'material':0}]}],'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}}],'textures':[{'source':0}],'images':[{'bufferView':image,'mimeType':'image/jpeg'}],'animations':an,'accessors':acc,'bufferViews':bv,'buffers':[{'byteLength':len(data)}]}
 js=json.dumps(j,separators=(',',':')).encode();js+=b' ' * (-len(js)%4);data.extend(b'\0'*(-len(data)%4))
 result=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(data))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(data),b'BIN\0')+data
 assert len(result)<2500000,(id,len(result))
 with open(os.path.join(dest,id+'.glb'),'wb') as f:f.write(result)
 print('GLB',id,len(result),flush=True)
for el in selected:bake(el)
