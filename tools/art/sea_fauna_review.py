# Render orthographic front/profile and three-quarter view at a consistent
# framing after removing NLA evaluation. Does not overwrite approved meshes.
import bpy,os,sys,math
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1]
for name in ['flyingFish','seaJelly','tideSnake','waveOctopus']:
 bpy.ops.wm.open_mainfile(filepath=os.path.join(out,name+'.blend'))
 scene=bpy.context.scene
 for o in scene.objects:
  if o.animation_data:o.animation_data_clear()
  if o.type=='MESH':o.rotation_euler=(0,0,0)
 bpy.context.view_layer.update()
 verts=[o.matrix_world@Vector(v) for o in scene.objects if o.type=='MESH' for v in o.bound_box]
 lo=Vector([min(v[i] for v in verts) for i in range(3)]);hi=Vector([max(v[i] for v in verts) for i in range(3)])
 c=(lo+hi)/2;size=max(hi.x-lo.x,hi.y-lo.y,hi.z-lo.z)*1.16
 for o in list(scene.objects):
  if o.type in ['CAMERA','LIGHT']:bpy.data.objects.remove(o,do_unlink=True)
 bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=size;scene.camera=cam
 for pos,power,sz in [((-3,-4,5),500,5),((4,-2,3),230,4),((2,4,5),290,3)]:
  bpy.ops.object.light_add(type='AREA',location=c+Vector(pos));o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=sz;o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler()
 scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.65,.70,.8,1);scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.5
 scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_x=460;scene.render.resolution_y=460;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.view_settings.view_transform='Standard'
 for view,offset in [('front',(0,-7,0)),('side',(7,0,0)),('threequarter',(4,-7,2.3)),('back',(0,7,0)),('opposite',(-7,0,0))]:
  cam.location=c+Vector(offset);cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
  scene.render.filepath=os.path.join(out,name+'-'+view+'.png');bpy.ops.render.render(write_still=True)
