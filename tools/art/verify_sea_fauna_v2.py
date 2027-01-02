"""Validate original and new raw buffers, including exact pose/animation
preservation and the narrow facial-patch correction. Run in bundle directory."""
import json,struct,hashlib
from pathlib import Path
import numpy as np
import sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'game/assets/opponents'
def unpack(path):
    raw=path.read_bytes();l=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+l]);return j,raw[28+l:]
def data(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
    dt={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];n={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
    return np.frombuffer(b,dtype=dt,count=a['count']*n,offset=off).reshape((-1,n))
for name,triangles in [('flyingFish',1820),('seaJelly',860),('tideSnake',860),('waveOctopus',860)]:
    a,ab=unpack(root/(name+'.glb'));v,vb=unpack(root/(name+'-painterlyV2.glb'))
    for key in ['nodes','scenes','meshes','animations','accessors','materials']:
        assert a[key]==v[key],(name,key)
    changed=0;eye_faces=0;vertices=0;faces=0
    for mesh in a['meshes']:
        for p in mesh['primitives']:
            ids=p['attributes']
            assert np.array_equal(data(a,ab,ids['POSITION']),data(v,vb,ids['POSITION']))
            vertices+=a['accessors'][ids['POSITION']]['count']
            no=data(a,ab,ids['NORMAL']);nv=data(v,vb,ids['NORMAL'])
            flipped=np.any(no!=nv,axis=1)
            assert np.all(no[flipped,2]<0)
            assert np.array_equal(no[flipped],-nv[flipped]);changed+=np.sum(flipped)
            ao=data(a,ab,p['indices']).reshape(-1,3);av=data(v,vb,p['indices']).reshape(-1,3)
            faces+=len(ao);diff=np.any(ao!=av,axis=1)
            assert np.array_equal(ao[diff][:,[0,2,1]],av[diff])
            assert np.all(flipped[ao[diff]])
            eye_faces+=np.sum(diff)
            uv=data(v,vb,ids['TEXCOORD_0']);assert np.all((uv>0)&(uv<1))
    assert eye_faces==triangles
    for anim in a['animations']:
        for samp in anim['samplers']:
            for k in ['input','output']:assert np.array_equal(data(a,ab,samp[k]),data(v,vb,samp[k]))
    assert len(v['images'])==1 and len(v['meshes'])<=8 and len(v['animations'])==2
    print(name, f'{vertices} verts, {faces} triangles, {len(v["meshes"])} parts, 2 clips; same geometry positions/size/anim; {eye_faces} eye triangles corrected')
