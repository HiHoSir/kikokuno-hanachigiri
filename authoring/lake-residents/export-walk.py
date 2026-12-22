"""Blender 4.3: blender -b actor.blend -P export-walk.py -- standing-uv.bin walk.bin.z
Project the existing armature's 30-frame walk onto the published UV vertex
order. Barycentric sampling carries decimated points without changing UVs.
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
frames=12;scale=2048
chunks=[]
for i in range(frames):
    sample=snapshot(1+30*i/frames);sample[:,2]-=sample[:,2].min()-floor
    delta=np.einsum('ijk,ij->ik',(sample-rest)[bind],weights)
    delta=delta[:,[0,2,1]]*[1,1,-1]
    code=np.round(delta*scale).astype('<i2')
    chunks.append(code)
packed=np.stack(chunks).reshape(-1).view(np.uint8).reshape(-1,2)
body=struct.pack('<4sIII',b'LWK1',n,frames,scale)+packed[:,0].tobytes()+packed[:,1].tobytes()
with open(out,'wb') as f: f.write(zlib.compress(body,9))
print(out,n,'vertices',frames,'frames; worst source error',round(worst,5),'m')
