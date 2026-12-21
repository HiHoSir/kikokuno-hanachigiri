"""Blender 4.3: blender -b <variant.blend> -P export-textured.py -- <mesh.bin> <atlas.png>."""
import bpy, math, struct, sys
from array import array

out,color_out=sys.argv[sys.argv.index('--')+1:]
scene=bpy.context.scene
scene.frame_set(1)
actor=next(o for o in scene.objects if o.type=='MESH')
atlas=next(n.image for n in actor.active_material.node_tree.nodes
    if n.type=='TEX_IMAGE' and n.image.name.startswith('湖畔の村・NPC仕上げ色'))
assert atlas.packed_file
with open(color_out,'wb') as f: f.write(atlas.packed_file.data)

dg=bpy.context.evaluated_depsgraph_get()
mesh=bpy.data.meshes.new_from_object(actor.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
temp=bpy.data.objects.new('Mobile export',mesh)
scene.collection.objects.link(temp)
decimate=temp.modifiers.new('Mobile silhouette','DECIMATE')
decimate.ratio=min(1,6000/len(mesh.vertices))
bpy.context.view_layer.update()
data=bpy.data.meshes.new_from_object(temp.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
data.calc_loop_triangles()
uv=data.uv_layers.active.data
points=[actor.matrix_world@v.co for v in data.vertices]
floor=min(p.z for p in points)
verts=[]; indices=array('H'); assigned={}
for triangle in data.loop_triangles:
 for vertex,loop in zip(triangle.vertices,triangle.loops):
  u,v=uv[loop].uv
  assert -.0001<=u<=1.0001 and -.0001<=v<=1.0001
  u16,v16=(round(min(1,max(0,t))*65535) for t in (u,v))
  # Coincident positions can legitimately have different UVs at a seam.
  key=(vertex,u16,v16)
  if key not in assigned:
   assert len(verts)<65535
   assigned[key]=len(verts)
   q=points[vertex]
   verts.append((round(q.x*8192),round((q.z-floor)*8192),round(-q.y*8192),u16,v16))
  indices.append(assigned[key])
with open(out,'wb') as f:
 f.write(struct.pack('<4sII',b'LNC2',len(verts),len(indices)))
 for v in verts: f.write(struct.pack('<hhhHH',*v))
 if sys.byteorder!='little': indices.byteswap()
 f.write(indices.tobytes())
print(f'{out}: {len(verts)} UV vertices, {len(indices)//3} triangles, original packed atlas copied')
