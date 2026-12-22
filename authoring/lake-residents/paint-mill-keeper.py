"""Derive a waterwheel keeper texture from the adopted fisher UV mesh.
Usage: python paint-mill-keeper.py fisher-uv.bin fisher.webp clean-male.png lake-mill-keeper.webp [comparison.jpg]
Requires numpy, scipy, Pillow. Mesh, animation and source textures are read-only.
"""
from pathlib import Path
import sys,struct
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,gaussian_filter
mesh,fishfile,cleanfile,out,*preview=sys.argv[1:]
img=Image.open(fishfile).convert('RGB'); w,h=img.size
a=np.float32(img)
p=Path(mesh).read_bytes()
assert p[:4]==b'LNC2'
nv,ni=struct.unpack_from('<II',p,4)
d=np.frombuffer(p,dtype='<u2',offset=12,count=nv*5).reshape(-1,5)
v=d[:,:3].copy().view('<i2').astype('f')/8192
uv=d[:,3:].astype('f')/65535
uv[:,1]=1-uv[:,1]
tri=np.frombuffer(p,dtype='<u2',offset=12+nv*10,count=ni).reshape(-1,3)
assert len(p)==12+nv*10+ni*2 and tri.max()<nv
def raster(coords,attrs,size,depth=None):
 w,h=size
 n=attrs.shape[1]
 grid=np.full((h,w,n),np.nan,np.float32)
 z=np.full((h,w),-np.inf,np.float32)
 for ids in tri:
  (ua,va),(ub,vb),(uc,vc)=coords[ids]
  den=(vb-vc)*(ua-uc)+(uc-ub)*(va-vc)
  if abs(den)<1e-9: continue
  left=max(0,int(np.ceil(min(ua,ub,uc))));right=min(w-1,int(np.floor(max(ua,ub,uc))))
  top=max(0,int(np.ceil(min(va,vb,vc))));bottom=min(h-1,int(np.floor(max(va,vb,vc))))
  if left>right or top>bottom: continue
  r,c=np.mgrid[top:bottom+1,left:right+1]
  wa=((vb-vc)*(c-uc)+(uc-ub)*(r-vc))/den
  wb=((vc-va)*(c-uc)+(ua-uc)*(r-vc))/den
  wc=1-wa-wb
  inds=(wa>=-1e-5)&(wb>=-1e-5)&(wc>=-1e-5)
  if depth is not None:
   dd=wa*depth[ids[0]]+wb*depth[ids[1]]+wc*depth[ids[2]]
   inds&=dd>=z[r,c]
   z[r[inds],c[inds]]=dd[inds]
  weights=np.stack((wa[inds],wb[inds],wc[inds]),axis=-1).astype('f')
  grid[r[inds],c[inds]]=weights@attrs[ids]
 return grid
uvcoords=uv*np.array([w,h],dtype='f')-.5
grid=raster(uvcoords,v,(w,h))
valid=np.isfinite(grid[:,:,0])
distance,where=distance_transform_edt(~valid,return_indices=True)
xyz=grid[tuple(where)]
x,y,z=np.moveaxis(xyz,-1,0)
r,g,b=np.moveaxis(a,-1,0)
def smooth(u,v,q):
 t=np.clip((q-u)/(v-u),0,1)
 return t*t*(3-2*t)
def bell(l,a,b,r,q):return smooth(l,a,q)*(1-smooth(b,r,q))
def mix(dst,src,f):
 global colors
 mask=np.clip(f,0,1).astype('f')[...,None]
 colors[:]=np.asarray(src)*mask+colors*(1-mask)
colors=a.copy()
clean=Image.open(cleanfile).convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
bgr=np.float32(clean)
# Choose the orientation matching unedited exposed arms/legs.
skin=((y<.40)&(y>.09)|(abs(x)>.22)&(y>.56)&(y<.90))&valid&(r>1.15*b)&(r>102)
def err(im):return np.median(np.mean(np.abs(a[skin]-im[skin]),axis=-1))
if err(bgr[::-1])<err(bgr):bgr=bgr[::-1].copy()
assert err(bgr)<25,'Clean texture does not match original UV map'
mix(colors,bgr,smooth(1.105,1.133,y))
r0,g0,b0=np.moveaxis(colors.copy(),-1,0)
lum=.24*r0+.55*g0+.21*b0
hair=smooth(1.18,1.28,y)*(1-smooth(7,28,r0-b0))*(1-smooth(68,115,lum))
# Brown-black through chestnut; eyes and eyebrows remain their original shade.
hair*=1-smooth(.045,.13,z)*(1-smooth(1.286,1.32,y))*smooth(-.145,-.085,x)*(1-smooth(.085,.145,x))
brown=np.stack((lum*1.15+22,lum*.84+12,lum*.68+7),axis=-1)
mix(colors,brown,hair)
# The source male paint under the fisher moustache is almost blank; retain a small closed mouth.
mouthx=(x-.006)/.031
lipline=1.177+.004*np.clip(mouthx*mouthx,0,1)+.0008*mouthx
mouth=(1-smooth(.54,1.0,np.abs(mouthx)))*(1-smooth(.001,.004,np.abs(y-lipline)))*smooth(.101,.128,z)
mix(colors,colors*np.array([.77,.66,.62],dtype='f'),mouth*.73)
shirt=bell(.63,.70,1.13,1.16,y)*smooth(4,17,b-r)*smooth(21,45,b)
# Maintain weave, shading and design lines while dropping navy.
dye=np.stack((r*1.04+32,g*.96+19,b*.57+8),axis=-1)
mix(colors,dye,shirt)
# Warm brown belt and rolled trousers, retaining folds.
belt=bell(.55,.64,.74,.80,y)*smooth(7,25,r-b)*smooth(8,20,g-b)*(1-smooth(126,164,r))
mix(colors,np.stack((r*.87+9,g*.72+14,b*.68+10),axis=-1),belt*.83)
pants=bell(.33,.41,.66,.70,y)*(1-smooth(13,34,abs(b-g)))*(1-smooth(107,148,r))
mix(colors,np.stack((r*1.06+6,g*.89+4,b*.76+2),axis=-1),pants)
# Tenugui follows the neck in world space, not a flat stripe in the atlas.
# Its first asymmetric end drops further down the right side of the front collar.
front=smooth(.008,.066,z)
side=np.where(x>=0,1.,-1.)
drop=smooth(.84,1.105,y)
centre=.089-.057*drop+np.where(x>0,.005,0)
width=.021+.004*(1-drop)
across=np.abs(x)-centre
lower=np.where(x>0,.846,.875)+.010*across/.025
upper=1.115-.017*front+.012*drop
extent=smooth(lower,lower+.006,y)*(1-smooth(upper-.007,upper,y))
ends=(1-smooth(width-.004,width+.003,abs(across)))*extent
back=(1-front)*smooth(1.045,1.064,y)*(1-smooth(1.123,1.136,y))*(1-smooth(.123,.144,abs(x)))
collar=np.maximum(ends*front,back)
edge=1-smooth(width-.009,width-.004,abs(across))
weave=.8*np.sin(x*356)+1.2*np.sin((y+.4*x)*232)
fold=11*np.exp(-((across+.008)/.010)**2)-6*np.exp(-((across-.010)/.007)**2)
hem=-9*np.exp(-((y-lower-.012)/.003)**2)
shade=np.clip((r+g+b)/35+fold+hem+weave-11+6*edge,-24,14)
linen=np.stack((219+shade,207+shade,174+shade*.86),axis=-1)
# Under the cream hem, a narrow ambient shadow anchors it to the work coat.
shadow=front*(1-smooth(width-.001,width+.009,abs(across)))*smooth(lower-.015,lower,y)*(1-smooth(upper-.005,upper+.004,y))
mix(colors,colors*.79,shadow*.75)
mix(colors,linen,collar)
# Wrap edits onto the UV-island padding; don't recolor unrelated atlas space.
mask=distance<=5
result=np.where(mask[...,None],colors,a).clip(0,255).astype('u1')
Image.fromarray(result).save(out,'WEBP',quality=91,method=6)
print('UV coverage %.1f%%; clean match %.2f; source %s; output %s'%(100*valid.mean(),err(bgr),img.size,Path(out).stat().st_size))
if preview:
 # Preview both clothing variants using actual indexed runtime mesh at the same scale.
 contact=Image.new('RGB',(1000,940),'#e9dfc9')
 def view(angle,scale,centre,paint):
  dim=500,430;cx,cy=dim[0]*.5,dim[1]*.5
  c,s=np.cos(angle),np.sin(angle); xx=v[:,0]*c+v[:,2]*s;zz=-v[:,0]*s+v[:,2]*c
  pos=np.column_stack((cx+scale*xx,cy-scale*(v[:,1]-centre-.10*zz)))
  frame=raster(pos,uv,dim,zz)
  m=np.isfinite(frame[:,:,0]); f=np.zeros((dim[1],dim[0],3),dtype='u1'); f[:]=[233,223,201]
  tex=np.rint(frame[m]*[w-1,h-1]).astype('int'); tx=np.clip(tex[:,0],0,w-1);ty=np.clip(tex[:,1],0,h-1)
  f[m]=paint[ty,tx]
  return Image.fromarray(f)
 contact.paste(view(.52,247,.80,a.astype('u1')),(0,38))
 contact.paste(view(.52,247,.80,result),(500,38))
 contact.paste(view(0,725,1.31,a.astype('u1')),(0,497))
 contact.paste(view(0,725,1.31,result),(500,497))
 dr=ImageDraw.Draw(contact);dr.text((18,12),'FISHERMAN / EXISTING',fill='#392d25');dr.text((520,12),'MILL KEEPER / DERIVATIVE',fill='#392d25')
 contact.save(preview[0],quality=94)
