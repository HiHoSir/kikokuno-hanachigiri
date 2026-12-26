"""Bake a two-hand paddle cycle onto the exact approved ELD1 vertex identity."""
import numpy as np,struct
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as R
from pathlib import Path
src=Path('source/hizuki_skin.npz')
asset=Path('authoring/hizuki-c2/2026-12-17/field')
data=(asset/'hizuki-c2-mesh.bin').read_bytes();n,k=struct.unpack_from('<II',data,4)
p=np.frombuffer(data,'<f4',n*3,12).reshape(n,3).astype(np.float64)
a=np.load(src);v=a['coords']; s=1.58/(v[:,2].max()-v[:,2].min())
def transform(v):
 return np.asarray(v)[:,[0,2,1]]*np.array([s,s,-s]) + [0,-a['coords'][:,2].min()*s,0]
v=transform(v); names=list(a['names']); heads=transform(a['heads']); tails=transform(a['tails'])
dist,index=cKDTree(v).query(p,k=5)
coef=1/np.maximum(dist,.00015)**2;coef/=coef.sum(1)[:,None]
weights=(a['weights'][index]*coef[:,:,None]).sum(1);weights/=np.maximum(weights.sum(1)[:,None],1e-8)
def unit(v):return v/np.linalg.norm(v)
def align(a,b):
 a,b=unit(a),unit(b);c=np.cross(a,b);d=np.dot(a,b)
 if np.linalg.norm(c)<1e-9:return np.eye(3)
 return R.from_rotvec(unit(c)*np.arctan2(np.linalg.norm(c),d)).as_matrix()
def solve(side,grip):
 ids=[names.index(x+'.'+side) for x in ('upper_arm','forearm','hand')]
 i,j,k=ids;shoulder=heads[i];elbow=heads[j];wr=heads[k];end=tails[k]
 handvec=unit(np.array([0,-.78,.62]))*np.linalg.norm(end-wr)
 wrist=grip-handvec*.53; delta=wrist-shoulder; reach=np.linalg.norm(delta)
 a,b=np.linalg.norm(elbow-shoulder),np.linalg.norm(wr-elbow)
 if reach>a+b-.003: wrist=shoulder+unit(delta)*(a+b-.003);delta=wrist-shoulder;reach=np.linalg.norm(delta)
 axis=unit(delta)
 pole=np.array([.7 if side=='L' else -.7,-.6,-.06]);pole=unit(pole-axis*np.dot(pole,axis))
 base=(a*a+reach*reach-b*b)/(2*reach)
 e=shoulder+axis*base+pole*np.sqrt(max(1e-8,a*a-base*base))
 ru=align(elbow-shoulder,e-shoulder); rf=align(wr-elbow,wrist-e);rh=align(end-wr,handvec)
 return [(i,ru,shoulder),(j,rf,e),(k,rh,wrist)],np.linalg.norm(wrist+handvec*.53-grip)
frames=[];errors=[]
for frame in range(24):
 t=frame/24; theta=t*2*np.pi
 inner=np.array([.115,.87,.12+.095*np.cos(theta)])
 d=unit(np.array([-.91,-(.65+.30*np.sin(theta)),.30*np.cos(theta)]))
 outer=inner+d*.36
 result=p.copy()
 for side,grip in [('L',inner),('R',outer)]:
  bones,err=solve(side,grip);errors.append(err)
  for i,m,center in bones:
   target=(p-heads[i])@m.T+center
   result+=(target-p)*weights[:,i,None]
 a0=inner-d*.13;a1=inner+d*1.45
 upper=np.clip((p[:,1]-.57)/.18,0,1);upper=upper*upper*(3-2*upper)
 arm_ids=[names.index(b+'.'+side) for b in ('upper_arm','forearm','hand') for side in ('L','R')]
 upper=np.maximum(upper,np.clip(weights[:,arm_ids].sum(1),0,1))
 rotation=R.from_euler('xyz',[-.065*np.cos(theta),.12*np.sin(theta),-.025*np.sin(theta)]).as_matrix()
 pivot=np.array([0,.69,0]);change=(result-pivot)@rotation.T+pivot
 result+=(change-result)*upper[:,None]
 a0=(a0-pivot)@rotation.T+pivot;a1=(a1-pivot)@rotation.T+pivot
 arr=np.concatenate([result.ravel(),a0,a1])
 frames.append(np.round(arr*8192).astype('<i2'))
 assert np.isfinite(arr).all() and np.max(np.abs(arr))<4
print('surface distances',np.quantile(dist[:,0],[.5,.9,.99]),'grip error max',max(errors),'mesh',n)
Path('game/assets/hizuki-c2-row.bin').write_bytes(struct.pack('<4sIHH',b'HZR1',n,len(frames),13)+np.array(frames).tobytes())
