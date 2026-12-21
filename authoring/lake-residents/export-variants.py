"""Blender 4.3: blender -b <variant.blend> -P export-variants.py -- <output.bin>.
Use the rigged lake variants; export only a grounded, relaxed outdoor standing pose.
The editable source still contains the original walking action.
"""
import bpy, struct, sys
import numpy as np

s=bpy.context.scene
s.frame_set(1)
o=next(o for o in s.objects if o.type=='MESH')
node=next(n for n in o.active_material.node_tree.nodes if n.type=='TEX_IMAGE' and n.image.name.startswith('湖畔の村・NPC仕上げ色'))
image=node.image
w,h=image.size
pixels=np.empty(w*h*4,dtype=np.float32)
image.pixels.foreach_get(pixels)
pixels=pixels.reshape(h,w,4)
dg=bpy.context.evaluated_depsgraph_get()
# Export the opening stance of the walking take without altering the source.
bpy.context.view_layer.update()
source=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
temp=bpy.data.objects.new('QA export',source)
s.collection.objects.link(temp)
mod=temp.modifiers.new('Mobile silhouette','DECIMATE')
mod.ratio=min(1,6000/len(source.vertices))
bpy.context.view_layer.update()
me=bpy.data.meshes.new_from_object(temp.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
me.calc_loop_triangles()
uv=me.uv_layers.active
col=np.zeros((len(me.vertices),3));num=np.zeros(len(me.vertices))
for loop in me.loops:
 u,v=uv.data[loop.index].uv
 x=max(0,min(w-1,int(u*w))); y=max(0,min(h-1,int(v*h)))
 col[loop.vertex_index]+=pixels[y,x,:3];num[loop.vertex_index]+=1
assert min(num)>0
col=np.rint(np.clip(col/num[:,None],0,1)*255).astype('uint8')
pts=[o.matrix_world@v.co for v in me.vertices]
base=min(p.z for p in pts)
inds=[v for t in me.loop_triangles for v in t.vertices]
assert len(pts)<65536 and min(inds)>=0
out=sys.argv[sys.argv.index('--')+1]
with open(out,'wb') as f:
 f.write(struct.pack('<4sII',b'LNC1',len(pts),len(inds)))
 for p,c in zip(pts,col): f.write(struct.pack('<fffBBBx',p.x,p.z-base,-p.y,*c))
 f.write(np.array(inds,dtype='<u2').tobytes())
print(f'{out}: {len(pts)} vertices; {len(inds)//3} triangles; {max(p.z for p in pts)-base:.3f} m')
