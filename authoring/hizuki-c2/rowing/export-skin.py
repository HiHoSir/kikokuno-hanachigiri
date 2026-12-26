import bpy,numpy as np
rig=bpy.data.objects['Hizuki_C2_Rig']; names=[b.name for b in rig.data.bones]
coords=[]; weights=[]
for ob in bpy.data.objects:
 if ob.type!='MESH' or '当たり補助' in ob.name: continue
 v=np.empty(len(ob.data.vertices)*3,dtype=np.float32); ob.data.vertices.foreach_get('co',v); v=v.reshape(-1,3)
 w=np.zeros((len(v),len(names)),np.float32)
 group={g.index:names.index(g.name) for g in ob.vertex_groups if g.name in names}
 for p in ob.data.vertices:
  for g in p.groups:
   if g.group in group: w[p.index,group[g.group]]=g.weight
 coords.append(v);weights.append(w)
np.savez('source/hizuki_skin.npz',coords=np.concatenate(coords),weights=np.concatenate(weights),names=names,heads=np.array([b.head_local[:] for b in rig.data.bones]),tails=np.array([b.tail_local[:] for b in rig.data.bones]))
