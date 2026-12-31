"""Keep the approved mesh/UVs/animation verbatim, shrink opaque diffuse atlas.
The source PNG remains in the editable archive. Runtime JPEG at 91 quality.
"""
import sys,struct,json,io
from PIL import Image
src,dst=sys.argv[1:3]
b=open(src,'rb').read()
n=struct.unpack_from('<I',b,12)[0]
j=json.loads(b[20:20+n]);old=b[28+n:];images=j['images']
assert len(images)==1 and images[0]['mimeType']=='image/png'
idx=images[0]['bufferView'];new=bytearray()
for i,v in enumerate(j['bufferViews']):
 offset=v.get('byteOffset',0);data=old[offset:offset+v['byteLength']]
 if i==idx:
  buf=io.BytesIO();Image.open(io.BytesIO(data)).convert('RGB').save(buf,format='JPEG',quality=91,subsampling=0,optimize=True)
  data=buf.getvalue()
 v['byteOffset']=len(new);v['byteLength']=len(data);new.extend(data);new.extend(b'\0'*((-len(new))%4))
images[0]['mimeType']='image/jpeg';j['buffers'][0]['byteLength']=len(new)
meta=json.dumps(j,separators=(',',':')).encode();meta+=b' '*((-len(meta))%4)
out=struct.pack('<4sII',b'glTF',2,12+8+len(meta)+8+len(new))+struct.pack('<I4s',len(meta),b'JSON')+meta+struct.pack('<I4s',len(new),b'BIN\0')+new
open(dst,'wb').write(out);print(len(b),'->',len(out))
