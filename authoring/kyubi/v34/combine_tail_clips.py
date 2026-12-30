# Merge simultaneously playing shape-key clips into one idle clip, no changes
# to accessors or mesh data; preserve GLB's binary buffer byte-for-byte.
import struct,json,sys
from pathlib import Path
p=Path(sys.argv[1]);a=p.read_bytes();size,t=struct.unpack_from('<II',a,12);j=json.loads(a[20:20+size]);rest=a[20+size:]
clips=j['animations'];assert len(clips)==9
samplers=[];channels=[]
for c in clips:
 off=len(samplers);samplers+=c['samplers']
 for ch in c['channels']:channels.append({**ch,'sampler':ch['sampler']+off})
j['animations']=[{'name':'Kyubi_Idle','samplers':samplers,'channels':channels}]
assert len(channels)==9 and len(set(ch['target']['node'] for ch in channels))==9
b=json.dumps(j,separators=(',',':')).encode();b+=b' '*((-len(b))%4);p.write_bytes(struct.pack('<III',0x46546c67,2,20+len(b)+len(rest))+struct.pack('<II',len(b),0x4e4f534a)+b+rest)
print('One idle clip, 9 independent morph tracks; bytes',p.stat().st_size)
