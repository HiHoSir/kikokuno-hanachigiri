"""Surface-only revision of sea fauna GLBs. Retains all original POSITION,
node, animation data verbatim. Facial patch normals and winding corrected. New UVs point at a painted
species-specific atlas. No runtime shader/behavior edits.
Usage: python sea_fauna_painterly_v2.py ORIGINAL_DIRECTORY NEW_DIRECTORY
Requires Pillow, numpy, scipy. Original files must never equal output paths.
"""
import sys, json, struct, io, math, hashlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

SRC, OUT = map(Path, sys.argv[1:3])
assert SRC.resolve()!=OUT.resolve()
OUT.mkdir(parents=True,exist_ok=True)
T=256; PAD=5
def noise(rng, width, height=None):
    height=height or width
    i=Image.fromarray(rng.integers(0,256,(height,width),dtype=np.uint8))
    return np.asarray(i.resize((T,T),Image.Resampling.BICUBIC),float)/255-.5

def tile(seed, rgb, kind):
    rng=np.random.default_rng(seed)
    vv,uu=np.mgrid[0:1:complex(T),0:1:complex(T)]
    n=noise(rng,7)+.56*noise(rng,19)+.26*noise(rng,57,39)
    strokes=noise(rng,12,52)
    fine=noise(rng,105,115)
    top=1-vv
    # Flat color blocks are retained as boundaries. Within those blocks are
    # pigments, layer strokes and close-range decorative anatomy.
    shade=.08*n+.03*strokes+.025*fine
    cool=np.zeros_like(shade)
    if kind=='fishscale':
        # Rows of rounded overlapping scales, deliberately broken and quiet.
        row=np.floor(vv*10)
        dx=((uu*17+.5*(row%2))%1-.5)*2
        fy=(vv*10)%1
        arc=.74-.54*np.sqrt(np.maximum(0,1-dx*dx))
        line=np.exp(-((fy-arc)/.065)**2)
        edge=np.exp(-((fy-arc-.095)/.10)**2)
        shade+=.38*top-.20-.24*line*(.75+.45*n)+.10*edge+.10*n
        cool+=.065*line
    elif kind=='fin':
        # Long parallel rays follow the swept membrane (not painted black lines).
        phase=(vv+.035*np.sin(uu*4.2))*10
        rays=np.exp(-((phase%1-.54)/.09)**2)
        shade+=.26*uu-.14+.08*np.sin(uu*np.pi)-.19*rays*(.40+.60*np.sin(np.pi*np.clip(uu,0,1)))+.07*n
        cool+=.04*rays
    elif kind=='bell':
        # Broad layered pigment and fine radial/ripple traces. Curving vertical
        # streaks suggest the translucent bell even in an opaque game material.
        phase=(uu+.035*np.sin(vv*3.4))*22
        radial=np.exp(-((phase%1-.5)/.13)**2)
        scallop=np.sin(uu*np.pi*8)*.027
        tide=np.exp(-((vv-.72-scallop)/.07)**2)
        shade+=.26*np.exp(-((uu-.33)/.34)**2)-.16*vv-.12*radial+.08*tide+.07*n
        cool+=.03*radial
    elif kind=='tendril':
        shade+=.13*(1-vv)-.07+.10*noise(rng,16,6)+.10*n-.045*np.sin(uu*24*np.pi)
    elif kind=='snakescale':
        row=np.floor(uu*35)
        dx=((vv*7+.5*(row%2))%1-.5)*2
        fy=(uu*35)%1
        arc=.72-.53*np.sqrt(np.maximum(0,1-dx*dx))
        line=np.exp(-((fy-arc)/.075)**2)
        edge=np.exp(-((fy-arc-.115)/.12)**2)
        shade+=.27*(1-vv)-.12-.25*line+.08*edge+.06*n
        cool+=.04*line
    elif kind=='bellyplate':
        line=np.exp(-(((uu*29)%1-.52)/.075)**2)
        shade+=.16*(1-vv)-.055-.22*line+.05*n
    elif kind=='leaf':
        ray=np.exp(-(((vv+.20*np.sin(uu*3.3))*12%1-.5)/.10)**2)
        shade+=.16*uu-.075-.07*ray+.15*n
        cool+=.035*ray
    elif kind=='octskin':
        # Chromatophore-like mottling and faint speckles, scaled down to fit SD.
        mott=noise(rng,23,24); pore=noise(rng,73,75)
        spots=np.maximum(0,pore+.06)*1.35
        shade+=.37*(1-vv)-.21+.12*n+.23*mott-.12*spots
        cool+=.065*spots
    elif kind=='rope':
        shade+=.09*np.sin((uu+vv)*33*np.pi)+.07*n
    elif kind=='shell':
        shade+=.08*np.cos(uu*22*np.pi)+.12*(1-vv)-.04
    elif kind=='cream':
        shade+=.09*top-.045+.09*n
    else:
        shade+=.05*top-.025
    rgb=np.asarray(rgb,dtype=float)
    # small hue shift in the shadows and warm highlight pigment
    warmth=np.maximum(shade,0)[...,None]*np.array([14,4,-12])
    col=rgb*(1+shade[...,None])+warmth-cool[...,None]*np.array([22,4,-13])
    return np.uint8(np.clip(col,0,255))

def catmull(points,steps=8):
    p=np.array(points);r=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for k in range(steps):
            t=k/steps;r.append(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(r+[p[-1]])
P=catmull([(.63,.62,.22),(.72,.35,.12),(.44,.10,.14),(.02,.13,.17),(-.43,.05,.20),(-.52,-.21,.29),(-.23,-.30,.39),(0,-.28,.58),(.03,-.12,.82),(0,-.12,1.02),(0,-.31,1.19)])
arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];arc/=arc[-1]

def style(name, mesh, c):
    if name=='flyingFish':
        if ('wing' in mesh or 'tail' in mesh) and c in [0,1,2,3,4]:return 'fin'
        if c in [0,1,2]:return 'fishscale'
        if c in [7,8]:return 'rope'
        if c==3:return 'cream'
    if name=='seaJelly':
        if 'tent' in mesh: return 'tendril'
        if c in [0,1,2,3,4]:return 'bell'
        if c in [5,8]:return 'shell'
    if name=='tideSnake':
        if c in [5,6,7]:return 'leaf'
        if c in [0,1,2]:return 'snakescale'
        if c in [3,4]:return 'bellyplate' if 'body' in mesh else 'cream'
    if name=='waveOctopus':
        if c in [0,1,2,3]:return 'octskin'
        if c in [6,7]:return 'rope'
        if c in [4,5]:return 'shell'
    return 'plain'

def uvcoords(name,kind,mesh,pos):
    # Blender authoring coords: x,y,z; glTF: x,z,-y.
    x,y,z=pos[:,0],-pos[:,2],pos[:,1]
    if kind=='fishscale':
        u=(y+.66+.10*np.abs(x))/1.91;v=1-(z-.23)/.87
    elif kind=='fin':
        if 'wing' in mesh:
            u=np.clip((np.abs(x)-.20)/1.0,0,1)
            yc=np.interp(u,[0,.33,.70,1],[-.17,-.12,.10,.28])
            zc=np.interp(u,[0,.33,.70,1],[.61,.77,1.02,1.20])
            width=np.interp(u,[0,.33,.70,1],[.09,.21,.23,.07])
            v=.5+(.74*(y-yc)+.56*(z-zc))/(2*width)
            pelvic=z<.53
            u[pelvic]=np.clip((np.abs(x[pelvic])-.14)/.46,0,1)
            v[pelvic]=.5+(y[pelvic]-(.17+.35*u[pelvic]))/.23
        else:
            u=np.clip((y-.67)/.53,0,1);v=.5+(z-.58)/(.28+.28*u)

    elif kind=='bell':
        u=(x+.29*np.abs(y)+.72)/1.5;v=1-(z-.65)/.69
    elif kind=='tendril':
        u=(x+.67)/1.34;v=1-z/.72
    elif kind in ['snakescale','bellyplate'] and 'body' in mesh:
        q=np.stack([x,y,z],axis=-1)
        d=P[1:]-P[:-1];f=np.clip(np.sum((q[:,None,:]-P[None,:-1,:])*d[None,:,:],axis=2)/np.sum(d*d,axis=1)[None,:],0,1)
        projected=P[None,:-1,:]+f[...,None]*d[None,:,:]
        ids=np.argmin(np.sum((q[:,None,:]-projected)**2,axis=-1),axis=1)
        t=f[np.arange(len(q)),ids];u=arc[ids]*(1-t)+arc[ids+1]*t
        # Project around the curved spine, using local cross-section.
        p=projected[np.arange(len(q)),ids];rel=q-p
        tang=d[ids];tang/=np.maximum(1e-5,np.linalg.norm(tang,axis=1))[:,None]
        b=np.tile([0,-.63,-.78],(len(ids),1));b-=tang*np.sum(tang*b,axis=1)[:,None];b/=np.maximum(1e-5,np.linalg.norm(b,axis=1))[:,None]
        a=np.cross(b,tang);rad=np.sum(rel*b,axis=1);side=np.sum(rel*a,axis=1)
        v=np.arctan2(rad,np.abs(side))/np.pi+.5
    elif kind=='leaf':
        u=np.abs(x)/.97+z*.16;v=(z+.60*y)/1.80
    elif kind=='octskin':
        u=(x+.19*np.abs(y)+1.33)/2.75;v=1-z/1.35
    else:
        u=(x+.70)/1.4;v=1-z/1.7
    return np.stack([np.clip(u,0,1),np.clip(v,0,1)],axis=-1)

def parse(r):
    l=struct.unpack_from('<I',r,12)[0];return json.loads(r[20:20+l]),bytearray(r[28+l:])
def array(d,b,idx):
    a=d['accessors'][idx];v=d['bufferViews'][a['bufferView']]
    assert a['componentType']==5126 and 'byteStride' not in v
    off=v.get('byteOffset',0)+a.get('byteOffset',0);cols={'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(b,dtype='<f4',count=a['count']*cols,offset=off).reshape((-1,cols)),off
# Verified on the archived original hashes. Components have negative
# view-normal due to mirrored winding of the planar painted face patches.
# Other inward/side/back-facing geometry is not modified.
EYE_PATCHES={
 'flyingFish':{'body-continuous':[27,28,57,58,59,*range(60,80),*range(87,91)]},
 'seaJelly':{'jelly-bell':[7,8,14,15,16]},
 'tideSnake':{'Sphere.004':[2,3,19,20,21]},
 'waveOctopus':{'Sphere.006':[2,3,9,10,11]},
}
def fix_eye_winding(name,mesh,d,b,p):
    wanted=EYE_PATCHES[name].get(mesh)
    if not wanted:return
    norm,_=array(d,b,p['attributes']['NORMAL'])
    ac=d['accessors'][p['indices']]; view=d['bufferViews'][ac['bufferView']]
    dt={5123:'<u2',5125:'<u4'}[ac['componentType']]
    ix=np.frombuffer(b,dtype=dt,count=ac['count'],offset=view.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,3)
    j=ix.ravel();k=np.roll(ix,1,axis=1).ravel()
    n,labels=connected_components(coo_matrix((np.ones(len(j)),(j,k)),shape=(len(norm),len(norm))),directed=False)
    v=np.isin(labels,wanted)
    assert np.all(norm[v,2]<-.005), (name,mesh)
    sel=np.all(v[ix],axis=1)
    assert np.sum(sel)>0 and not np.any(np.any(v[ix],axis=1)&~sel)
    norm[v]*=-1
    ix[sel]=ix[sel][:,[0,2,1]]
    print(name,'corrected facial patches',len(wanted),int(np.sum(sel)))

def append_view(d,b,data):
    b.extend(b'\0'*(-len(b)%4));n=len(b);b.extend(data);d['bufferViews'].append({'buffer':0,'byteOffset':n,'byteLength':len(data)});return len(d['bufferViews'])-1

EXPECTED_ORIGINAL_SHA256={'flyingFish': '62139f563975d264991e295111e6ba29f7892bf18ebefad271762c122eae7b8d', 'seaJelly': '28ef1d83da6d4ea4b0baeaabd42af0c0fa003be582ea2d51130961ec49e817bd', 'tideSnake': '3a107523517c1a494197cd24a498a23bc0b4b0bebd29a854f81c7ddedf1d7ed5', 'waveOctopus': '40a492bc881519ae99c2236d0660cca9b0f6c58165879f5ade84befe017974aa'}
for name in ['flyingFish','seaJelly','tideSnake','waveOctopus']:
    path=SRC/(name+'.glb');raw=path.read_bytes()
    assert hashlib.sha256(raw).hexdigest()==EXPECTED_ORIGINAL_SHA256[name], 'Original geometry hash does not match; refusing to use prevalidated facial indices'
    d,b=parse(raw)
    iv=d['bufferViews'][d['images'][0]['bufferView']];start=iv.get('byteOffset',0);pixels=np.asarray(Image.open(io.BytesIO(b[start:start+iv['byteLength']])).convert('RGB'))
    colors=list(dict.fromkeys(map(tuple,pixels[pixels.shape[0]//2])))
    palette=np.array(colors);jobs=[];roles={}
    mesh_nodes={n['mesh']:n for n in d['nodes'] if 'mesh' in n}
    for m,mesh in enumerate(d['meshes']):
        n=mesh_nodes[m];position_offset=np.asarray(n.get('translation',[0,0,0]))
        for primitive in mesh['primitives']:
            fix_eye_winding(name,mesh['name'],d,b,primitive)
            pos,_=array(d,b,primitive['attributes']['POSITION'])
            uv,off=array(d,b,primitive['attributes']['TEXCOORD_0'])
            px=pixels[pixels.shape[0]//2,np.clip(np.floor(uv[:,0]*pixels.shape[1]).astype(int),0,pixels.shape[1]-1)]
            ids=np.argmin(np.sum((px.astype(int)[:,None,:]-palette[None,:,:])**2,axis=2),axis=1)
            uv2=np.zeros_like(uv)
            for c in np.unique(ids):
                kind=style(name,mesh['name'],c);role=(int(c),kind)
                if role not in roles:roles[role]=len(roles)
                mask=ids==c
                jobs.append((uv2,mask,role,uvcoords(name,kind,mesh['name'],pos[mask]+position_offset)))
            uv[:]=uv2 # overwritten below after atlas size known
            del uv,pos
            jobs.append((off,uv2))
    grid=math.ceil(math.sqrt(len(roles)));W=T*grid
    atlas=np.zeros((W,W,3),np.uint8)
    for (c,kind),i in roles.items():
        q=tile(1202+sum(map(ord,name+kind)),colors[c],kind);r,col=divmod(i,grid)
        atlas[r*T:r*T+T,col*T:col*T+T]=q
    for j in jobs:
        if len(j)==4:
            uv,mask,role,coord=j;r,col=divmod(roles[role],grid)
            uv[mask]=(coord*(T-2*PAD-1)+[col*T+PAD+.5,r*T+PAD+.5])/W
    for j in jobs:
        if len(j)==2:
            off,a=j;b[off:off+a.nbytes]=a.tobytes()
    img=Image.fromarray(atlas);s=io.BytesIO();img.save(s,format='JPEG',quality=90,subsampling=0)
    d['images'][0]['bufferView']=append_view(d,b,s.getvalue());d['images'][0]['mimeType']='image/jpeg'
    d['samplers'][0].update({'magFilter':9729,'minFilter':9987})
    b.extend(b'\0'*(-len(b)%4));d['buffers'][0]['byteLength']=len(b)
    doc=json.dumps(d,separators=(',',':')).encode();doc+=b' '*(-len(doc)%4)
    result=struct.pack('<4sII',b'glTF',2,12+8+len(doc)+8+len(b))+struct.pack('<I4s',len(doc),b'JSON')+doc+struct.pack('<I4s',len(b),b'BIN\0')+b
    dest=OUT/(name+'-painterlyV2.glb');dest.write_bytes(result)
    print(name,len(roles),W,path.stat().st_size,len(result))
