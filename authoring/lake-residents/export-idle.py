"""Export neutral standing deltas from the existing rig to the published UV vertex order.
Usage: blender -b actor.blend -P export-idle.py -- frame-one-uv.bin idle.bin.z
"""
import bpy, math, struct, sys, zlib
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

src,out=sys.argv[sys.argv.index('--')+1:]
raw=open(src,'rb').read()
magic,n,_=struct.unpack_from('<4sII',raw)
assert magic==b'LNC2'
ref=np.ndarray((n,3),dtype='<i2',buffer=raw,offset=12,strides=(10,2)).astype(np.float64)/8192
scene=bpy.context.scene
actor=next(o for o in scene.objects if o.type=='MESH')
rig=next(o for o in scene.objects if o.type=='ARMATURE')
assert list(rig.animation_data.action.frame_range)==[1.0,31.0]

def snapshot(t,tri=False):
    scene.frame_set(math.floor(t),subframe=t-math.floor(t))
    dg=bpy.context.evaluated_depsgraph_get()
    obj=actor.evaluated_get(dg); m=obj.to_mesh()
    coords=np.empty(len(m.vertices)*3,dtype=np.float32)
    m.vertices.foreach_get('co',coords);coords=coords.reshape((-1,3))
    world=np.array(actor.matrix_world)
    pts=coords@world[:3,:3].T+world[:3,3]
    if tri:
        m.calc_loop_triangles()
        faces=[tuple(x.vertices) for x in m.loop_triangles]
    obj.to_mesh_clear()
    return (pts,faces) if tri else pts

rest,tris=snapshot(1,True);floor=rest[:,2].min()
tree=BVHTree.FromPolygons([Vector(p) for p in rest],tris,all_triangles=True)
bind=np.zeros((n,3),dtype=np.int32); weights=np.zeros((n,3)); worst=0
# Cache seam duplicates so both sides move together and stay welded visually.
seen={}
for i,(x,y,z) in enumerate(ref):
    k=(x,y,z)
    if k not in seen:
        point,normal,index,d=tree.find_nearest(Vector((x,-z,y+floor)))
        a,b,c=tris[index]; A,B,C=rest[[a,b,c]]
        v,w,p=B-A,C-A,np.array(point)-A
        vv,ww,vw,vp,wp=np.dot(v,v),np.dot(w,w),np.dot(v,w),np.dot(v,p),np.dot(w,p)
        denom=vv*ww-vw*vw
        b1=(vp*ww-wp*vw)/denom if denom>1e-19 else 0
        c1=(wp*vv-vp*vw)/denom if denom>1e-19 else 0
        wts=np.clip([1-b1-c1,b1,c1],0,1);wts/=wts.sum()
        seen[k]=((a,b,c),wts)
        worst=max(d,worst)
    bind[i],weights[i]=seen[k]
assert worst<.055,f'mesh/source mismatch, worst {worst:.4f} m'
# Frame one is a walk pose, not a standing pose. Remove its gait offsets
# from the whole rig; use the original bind stance for legs and keep the
# frame-one relaxed arms so dress, hands and identity stay unchanged.
rig.animation_data.action=None
for bone in rig.pose.bones:
    if bone.name.startswith(('thigh.','shin.','foot.','toe.')):
        bone.matrix_basis.identity()
bpy.context.view_layer.update()
idle=snapshot(1)
idle[:,2]-=idle[:,2].min()-floor
delta=np.einsum('ijk,ij->ik',(idle-rest)[bind],weights)
delta=delta[:,[0,2,1]]*[1,1,-1]
# Use the same quantization as the walk offsets and preserve welded seams.
scale=2048
code=np.round(delta*scale).astype('<i2').reshape(-1)
packed=code.view(np.uint8).reshape(-1,2)
body=struct.pack('<4sIII',b'LWK1',n,1,scale)+packed[:,0].tobytes()+packed[:,1].tobytes()
with open(out,'wb') as f: f.write(zlib.compress(body,9))
for label,sample in [('walk',rest),('idle',idle)]:
    for side in [-1,1]:
        feet=sample[(sample[:,2]<sample[:,2].min()+.085)&(sample[:,0]*side>0)]
        print(label,side,'sole mean',feet.mean(axis=0),'bounds',feet.min(axis=0),feet.max(axis=0))
print(out,n,'vertices; worst source error',round(worst,5),'m')
