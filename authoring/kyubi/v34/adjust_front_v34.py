"""Preserve the approved V32 profile exactly. Only X widths of the localized
ear-root edit are reduced toward V27. No changes to Y, Z, eyes, tail or motion."""
import bpy, numpy as np, json, hashlib
from pathlib import Path
P=Path(__file__).parent;out=P/'v34'
o=bpy.data.objects['Kyubi_Body_Continuous'];root=bpy.data.objects['Kyubi_Root'];m=o.data
before=np.array([tuple(v.co) for v in m.vertices],dtype=np.float32)
hashes={x.name:hashlib.sha256(np.asarray([tuple(v.co) for v in x.data.vertices],dtype=np.float32).tobytes()).hexdigest() for x in root.children if x.type=='MESH' and x!=o}
# Obtain previous X widths from the exact source mesh, not a guessed contour.
with bpy.data.libraries.load(str(P/'v27/kyubi_color_motion_v27.blend'),link=False) as (data_from,data_to):
 data_to.objects=['Kyubi_Body_Continuous']
original=data_to.objects[0];old=np.array([tuple(v.co) for v in original.data.vertices],dtype=np.float32)
assert old.shape==before.shape
delta=before-old;changed=np.linalg.norm(delta,axis=1)>1e-7
assert changed.sum()==295
# Retain modest 15% of the width fill while preserving all side-profile coordinates.
for i,v in enumerate(m.vertices):
 if changed[i]:v.co.x=float(old[i,0]+delta[i,0]*.36)
bpy.data.objects.remove(original,do_unlink=True)
m.update()
after=np.array([tuple(v.co) for v in m.vertices],dtype=np.float32)
assert np.array_equal(before[:,1:],after[:,1:])
assert np.array_equal(before[~changed],after[~changed])
for x in root.children:
 if x.name in hashes:assert hashlib.sha256(np.asarray([tuple(v.co) for v in x.data.vertices],dtype=np.float32).tobytes()).hexdigest()==hashes[x.name]
report={'source':'V32 approved side profile','old_width':'V27','retained_added_width_fraction':.36,'vertices_with_changed_x':int(np.sum(before[:,0]!=after[:,0])),'max_x_reduction':float(np.max(np.abs(before[:,0]-after[:,0]))),'all_Y_and_Z_exactly_equal':True,'other_mesh_hashes_unchanged':True}
(out/'front-width-verification.json').write_text(json.dumps(report,indent=2))
s=bpy.context.scene;s.frame_set(1);s.camera=bpy.data.objects['Review threequarter']
bpy.ops.wm.save_as_mainfile(filepath=str(out/'kyubi_color_motion_v34.blend'))
bpy.ops.object.select_all(action='DESELECT');root.select_set(True)
for ob in root.children:ob.select_set(True)
bpy.context.view_layer.objects.active=root
bpy.ops.export_scene.gltf(filepath=str(out/'kyubi_color_motion_v34.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=True,export_animation_mode='SCENE')
for name in ['front','side','threequarter']:
 s.camera=bpy.data.objects['Close expression-'+name];s.render.filepath=str(out/('color-'+name+'.png'));bpy.ops.render.render(write_still=True)
s.display.shading.color_type='SINGLE';s.view_settings.exposure=0
for name in ['front','side','threequarter']:
 s.camera=bpy.data.objects['Close expression-'+name];s.render.filepath=str(out/('clay-'+name+'.png'));bpy.ops.render.render(write_still=True)
