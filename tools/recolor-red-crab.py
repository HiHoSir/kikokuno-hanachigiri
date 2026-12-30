"""Generate approved redback crab color assets from the original stoneback crab.
Reuses the original geometry, UVs, rig and animations. Run in repo root."""
from pathlib import Path
from PIL import Image
import numpy as np
import struct,json,io

src=Path('game/assets/opponents/crab.glb').read_bytes()
n=struct.unpack_from('<I',src,12)[0]
meta=json.loads(src[20:20+n]); binary=src[28+n:]
v=meta['bufferViews'][meta['images'][0]['bufferView']]
start=v.get('byteOffset',0); length=v['byteLength']
im=Image.open(io.BytesIO(binary[start:start+length])).convert('RGB')
def recolor(im,red=.015,capSat=.65,capV=.93,clawV=.88):
 a=np.asarray(im).astype(np.float32)/255
 hsv=np.asarray(im.convert('HSV')).astype(np.float32)/255
 h,s,V=hsv[:,:,0],hsv[:,:,1],hsv[:,:,2]
 # The original crab has a low-saturation gray stone cap, gold moss, and orange legs.
 # Warm mineral red on the cap, iron-rust claws, darker sienna moss. Keep ivory teeth
 # and golden eyes recognizable; retain painted shading and outlines.
 gray=(1-np.clip((s-.27)/.17,0,1))*np.clip((V-.13)/.20,0,1)*np.clip((.89-V)/.14,0,1)
 moss=np.clip((h-.095)/.03,0,1)*np.clip((.225-h)/.06,0,1)*np.clip((s-.28)/.17,0,1)
 orange=np.clip((h+.015)/.04,0,1)*np.clip((.12-h)/.025,0,1)*np.clip((s-.35)/.18,0,1)
 white=np.clip((.32-s)/.16,0,1)*np.clip((V-.68)/.18,0,1)
 grey=gray*(1-white)
 # Blend RGB in succession rather than recolor black outline or bright facial features.
 pieces=[(grey,red,capSat,capV),(orange,.013,.76,clawV),(moss,.075,.73,.73)]
 out=a.copy()
 for mask,hue,sat,lum in pieces:
  target=np.stack([np.full_like(h,hue),np.full_like(s,sat),np.clip(V*lum,0,1)],-1)
  t=np.asarray(Image.fromarray(np.uint8(np.clip(target,0,1)*255),'HSV').convert('RGB')).astype(np.float32)/255
  m=mask[:,:,None]
  out=out*(1-m)+t*m
 final=Image.fromarray(np.uint8(np.clip(out,0,1)*255),'RGB')
 return final

if __name__=='__main__':
 final=recolor(im)
 buf=io.BytesIO();final.save(buf,format='JPEG',quality=93,subsampling=0);tex=buf.getvalue()
 # Keep offsets after the edited buffer aligned, preserve geometry, rig and animation bytes.
 padded=tex+b'\x00'*((-len(tex))%4)
 oldEnd=start+length;end=oldEnd+((-oldEnd)%4)
 delta=len(padded)-(end-start)
 clone=json.loads(json.dumps(meta));clone['bufferViews'][meta['images'][0]['bufferView']]['byteLength']=len(tex)
 for other in clone['bufferViews']:
  if other.get('byteOffset',0)>=end:other['byteOffset']=other.get('byteOffset',0)+delta
 newBin=binary[:start]+padded+binary[end:]
 clone['buffers'][0]['byteLength']=len(newBin)
 enc=json.dumps(clone,separators=(',',':')).encode();enc+=b' '*((-len(enc))%4)
 glb=struct.pack('<4sII',b'glTF',2,28+len(enc)+len(newBin))+struct.pack('<I4s',len(enc),b'JSON')+enc+struct.pack('<I4s',len(newBin),b'BIN\x00')+newBin
 Path('game/assets/opponents/redCrab.glb').write_bytes(glb)
 print('redCrab GLB',len(glb))
 for old,new in [('river-stone-crab-cel.webp','redCrab.webp'),('crab-left.webp','redCrab-left.webp'),('crab-right.webp','redCrab-right.webp'),('crab-back.webp','redCrab-back.webp')]:
  original=Image.open(Path('game/assets/opponents')/old).convert('RGBA')
  color=recolor(original.convert('RGB'));color.putalpha(original.getchannel('A'))
  color.save(Path('game/assets/opponents')/new,'WEBP',lossless=True)
