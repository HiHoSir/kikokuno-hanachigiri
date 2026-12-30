import json,struct,numpy as np
from pathlib import Path
def load(path):
 a=Path(path).read_bytes();n,_=struct.unpack_from('<II',a,12);j=json.loads(a[20:20+n]);binary=a[28+n:];return j,binary
def acc(j,b,i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
 dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
 return np.frombuffer(b,dt,count=a['count']*dim,offset=off).copy()
a,ab=load('v27/kyubi_color_motion_v27.glb');b,bb=load('v34/kyubi_color_motion_v34.glb')
nodes=lambda j:{n['name']:n for n in j['nodes']}
an,bn=nodes(a),nodes(b)
for i in range(1,10):
 name=f'Kyubi_Tail_{i:02}';ap=a['meshes'][an[name]['mesh']]['primitives'][0];bp=b['meshes'][bn[name]['mesh']]['primitives'][0]
 for k in ('POSITION','NORMAL','TEXCOORD_0'):
  assert np.array_equal(acc(a,ab,ap['attributes'][k]),acc(b,bb,bp['attributes'][k])),(name,k)
 for at,bt in zip(ap['targets'],bp['targets']):
  for k in at:assert np.array_equal(acc(a,ab,at[k]),acc(b,bb,bt[k])),(name,k)
# motion clip identical per tail target, exact times and weights
def chans(j):
 c=j['animations'][0];return {j['nodes'][t['target']['node']]['name']:c['samplers'][t['sampler']] for t in c['channels']}
ac,bc=chans(a),chans(b);assert set(ac)==set(bc) and len(ac)==9
for name in ac:
 for k in ('input','output'):assert np.array_equal(acc(a,ab,ac[name][k]),acc(b,bb,bc[name][k])),(name,k)
print('V34: all 9 tail POSITION NORMAL TEXCOORD and morph buffers equal V27; exact same animation key data.')
