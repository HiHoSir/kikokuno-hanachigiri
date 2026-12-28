"""Topology-safe lake rowing based on the archived C2 katana stance."""
import numpy as np, struct
from pathlib import Path
from scipy.spatial.transform import Rotation as R, Slerp
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
root=Path('authoring/hizuki-c2/2026-12-17')
a=(root/'field/hizuki-c2-mesh.bin').read_bytes(); n,k=struct.unpack_from('<II',a,4)
assert n==12454 and a[:4]==b'ELD1'
p=np.frombuffer(a,'<f4',n*3,12).reshape(n,3).astype(float)
tri=np.frombuffer(a,'<u2',k,12+18*n).reshape(-1,3)
b=(root/'combat/katana-combat.bin').read_bytes(); assert b[:4]==b'C2B1' and struct.unpack_from('<I',b,4)[0]==n
base=np.frombuffer(b,'<i2',offset=12).reshape(-1,n,3)[0]/8192
base[:,1]-=base[:,1].min()
# Main body component (0:7395) shares seam vertices. Weld for graph distance
# only: the archived mesh/vertex identity is unchanged.
u,rev=np.unique(np.round(p[:7395],5),axis=0,return_inverse=True); rev=rev.reshape(-1)
tr=tri[np.all(tri<7395,axis=1)]
e=np.unique(np.sort(np.concatenate([rev[tr[:,[0,1]]],rev[tr[:,[1,2]]],rev[tr[:,[2,0]]]],axis=0),axis=1),axis=0)
d=np.linalg.norm(u[e[:,0]]-u[e[:,1]],axis=1)
G=coo_matrix((np.r_[d,d],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(u),len(u))).tocsr()
i=np.arange(n); yy=p[:,1]
def sm(x):
 x=np.clip(x,0,1); return x*x*(3-2*x)
def unit(v):return v/np.linalg.norm(v)
def align(a,b):
 a,b=unit(a),unit(b); c=np.cross(a,b); d=np.dot(a,b)
 return R.from_rotvec(unit(c)*np.arctan2(np.linalg.norm(c),d)) if np.linalg.norm(c)>1e-8 else R.identity()
def fit(ids):
 x=p[ids]; y=base[ids]; cx=x.mean(0); cy=y.mean(0)
 U,S,V=np.linalg.svd((x-cx).T@(y-cy)); r=V.T@U.T
 if np.linalg.det(r)<0: V[-1]*=-1; r=V.T@U.T
 t=cy-cx@r.T; return lambda v:np.asarray(v)@r.T+t
def armData(sign):
 seed=(sign*u[:,0]>.208)&(u[:,1]<.55)&(u[:,1]>.46)
 dist=dijkstra(G,indices=np.where(seed)[0],min_only=True,directed=False)[rev]
 # Geodesic distance separates the adjacent hip and hand in rest pose.
 arm=np.zeros(n); arm[:7395]=sm((.435-dist)/.14)
 sh=np.array([sign*.128,.946,.035]); el=np.array([sign*.189,.752,.018]); wr=np.array([sign*.209,.572,.042]); hc=np.array([sign*.228,.507,.060])
 Fu,Ff,Fh=[fit(np.where(mask)[0]) for mask in [(yy[:7395]>.795)&(yy[:7395]<.89)&(dist<.35),(yy[:7395]>.625)&(yy[:7395]<.704)&(dist<.19),(yy[:7395]<.54)&(dist<.06)]]
 return arm,Fu(sh),(Fu(el)+Ff(el))*.5,(Ff(wr)+Fh(wr))*.5,Fh(hc)
armdata={s:armData(s) for s in [-1,1]}
def pose(t):
 theta=t*2*np.pi; inner=np.array([.115,.87,.24+.07*np.cos(theta)])
 d=unit(np.array([-.91,-(.65+.30*np.sin(theta)),.23*np.cos(theta)])); outer=inner+d*.36
 result=base.copy(); influence=np.zeros(n)
 for sign,grip in [(1,inner),(-1,outer)]:
  arm,sh,el,wr,handcenter=armdata[sign]; arm=arm.copy()
  hv=unit(np.array([sign*.04,-.6,.8]))*np.linalg.norm(handcenter-wr)
  w=grip-hv; delta=w-sh; reach=np.linalg.norm(delta); a,b=np.linalg.norm(el-sh),np.linalg.norm(wr-el)
  if reach>a+b-.002: w=sh+unit(delta)*(a+b-.002); delta=w-sh; reach=np.linalg.norm(delta)
  axis=unit(delta); pole0=np.array([sign*.8,-.8,-.05]); pole=unit(pole0-axis*np.dot(pole0,axis))
  length=(a*a+reach*reach-b*b)/(2*reach); e=sh+axis*length+pole*np.sqrt(max(1e-8,a*a-length*length))
  ru,rf,rh=align(el-sh,e-sh),align(wr-el,w-e),align(handcenter-wr,hv)
  y=yy; q=ru.apply(base-sh)+sh
  # Quaternion transitions about shared joints avoid collapsing elbow/wrist.
  idx=(y<.80)&(y>.704); q[idx]=Slerp([0,1],R.concatenate([rf,ru]))(sm((y[idx]-.704)/.096)).apply(base[idx]-el)+e
  idx=y<=.704; q[idx]=rf.apply(base[idx]-el)+e
  idx=(y<.609)&(y>.54); q[idx]=Slerp([0,1],R.concatenate([rh,rf]))(sm((y[idx]-.54)/.069)).apply(base[idx]-wr)+w
  idx=y<=.54; q[idx]=rh.apply(base[idx]-wr)+w
  # Separately exported cuff and sleeve belong to forearm and upper arm.
  cuff=(i>=8392)&(i<8608)&(sign==-1); sleeve=(i>=8006)&(i<8392)&(sign==1)
  q[cuff]=rf.apply(base[cuff]-el)+e; q[sleeve]=ru.apply(base[sleeve]-sh)+sh
  arm=np.maximum(arm,np.maximum(cuff,sleeve)*1.)
  result+=(q-base)*arm[:,None]; influence=np.maximum(influence,arm)
 a0=inner-d*.13; a1=inner+d*1.45
 rot=R.from_euler('xyz',[-.065*np.cos(theta),.12*np.sin(theta),-.025*np.sin(theta)]).as_matrix(); pivot=np.array([0,.69,0]); upper=np.maximum(sm((yy-.57)/.18),influence)
 result+=((result-pivot)@rot.T+pivot-result)*upper[:,None]
 ends=np.array([(a0-pivot)@rot.T+pivot,(a1-pivot)@rot.T+pivot])
 return result,ends
E=np.unique(np.sort(np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]),axis=1),axis=0)
old=np.linalg.norm(p[E[:,0]]-p[E[:,1]],axis=1); frames=[]; maxEdge=0
for frame in range(24):
 result,ends=pose(frame/24); arr=np.concatenate([result.ravel(),ends.ravel()]); assert np.isfinite(arr).all() and np.max(np.abs(arr))<4
 cur=np.linalg.norm(result[E[:,0]]-result[E[:,1]],axis=1)
 assert not np.any((cur>.08)&(cur>3*np.maximum(.001,old))),f'edge spike frame {frame}'
 maxEdge=max(maxEdge,cur.max())
 assert np.max(np.abs(result[yy<.30]-base[yy<.30]))<.0002
 frames.append(np.round(arr*8192).astype('<i2'))
print('24 poses, max edge',maxEdge)
Path('game/assets/hizuki-c2-row.bin').write_bytes(struct.pack('<4sIHH',b'HZR1',n,len(frames),13)+np.array(frames).tobytes())
