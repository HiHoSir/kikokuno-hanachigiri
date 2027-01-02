"""Derive a single packed UV atlas from user-approved orthographic concept.
Retains authored cream heart, forehead curls, breast marks and moss wing colors.
No external sources, no new concept; source pixel projections + anatomical UVs.
Usage: python paint_owl_v3.py (requires numpy/scipy/Pillow)
"""
import numpy as np,json,math
from pathlib import Path
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
from scipy.interpolate import PchipInterpolator
from PIL import Image
P=Path(__file__).parent; A=np.array(Image.open(P/'approved-concept.png').convert('RGB')).astype(np.float32)
D=json.loads((P/'owl_v3_landmarks.json').read_text());prof=np.array(D['profile']);G=D['sourceGeometry']; s=G['scale']
def erase(im,rects):
    b=im.copy()
    for x0,y0,x1,y1 in rects:
        crop=b[y0:y1,x0:x1].copy();Y,X=np.mgrid[:crop.shape[0],:crop.shape[1]]
        # The artist's dark brown on cream is the only part removed.
        m=(crop[:,:,0]<142)&(crop[:,:,1]<118)&(crop[:,:,2]<100)
        from scipy.ndimage import binary_dilation
        m=binary_dilation(m,iterations=5)
        if m.any():
            ix=distance_transform_edt(m,return_distances=False,return_indices=True)
            near=crop[ix[0],ix[1]]
            sm=gaussian_filter(near,(4,4,0))
            crop[m]=sm[m]
            b[y0:y1,x0:x1]=crop
    return b
F=erase(A,[(261,160,344,237),(378,160,460,237),(332,213,392,280)])
S=erase(A,[(1015,154,1065,237),(1050,205,1100,271)])
atlas=np.zeros((1024,1024,3),np.float32)
Y,X=np.mgrid[0:512,0:1024];theta=(X+.5)/1024*2*np.pi-np.pi;py=51+(Y+.5)/512*(602-51)
rx=PchipInterpolator(prof[:,0],prof[:,1])(py);back=PchipInterpolator(prof[:,0],prof[:,2])(py);fr=PchipInterpolator(prof[:,0],prof[:,3])(py)
x=G['centerFrontX']+6*np.clip((320-py)/100,0,1)+rx*np.sin(theta);side=(fr+back)*.5+(fr-back)*.5*np.cos(theta)
def sample(im,X,Y):
    return np.stack([map_coordinates(im[:,:,i],[Y,X],order=1,mode='nearest') for i in range(3)],axis=-1)
f=sample(F,x,py);sidePix=sample(S,side,py)
# At the extreme silhouette a 1-3 pixel registration difference can otherwise
# bake the blank concept page into the outline. Replace it with nearby fur.
def clean(v,im,x,y,cx):
    bad=(v[:,:,0]>224)&(v[:,:,1]>208)&(v[:,:,2]>183)
    if bad.any():
        alt=sample(im,x*.93+cx*.07,y)
        v=np.where(bad[:,:,None],alt,v)
    return v
f=clean(f,F,x,py,G['centerFrontX']);sidePix=clean(sidePix,S,side,py,(fr+back)*.5)
# Front face stays exact through the visible front hemisphere. On the rear,
# olive-brown dorsal paint from the side concept replaces page/wing pixels.
a=np.abs(theta);w=np.clip((a-.54)/.90,0,1);w=w*w*(3-2*w)
rear=np.clip((a-1.70)/.8,0,1);rear=rear*rear*(3-2*rear)
# Side concept upper crown is moss olive, rear lower body is warm brown.
noise=(np.sin(X*.065+np.sin(Y*.12))*1.8+np.sin(Y*.052+np.cos(X*.045))*1.5)
dorsal=np.zeros_like(f);mix=np.clip((py-150)/230,0,1)
dorsal[:]=np.stack([115+mix*22,103-mix*10,56+mix*22],axis=-1)+noise[:,:,None]
sidePix=sidePix*(1-rear[:,:,None])+dorsal*rear[:,:,None]
atlas[:512]=f*(1-w[:,:,None])+sidePix*w[:,:,None]
# Separate wing tile, copied from the approved side view. All geometry UVs
# stay within this crop; relief is 3D, not a rectangular image billboard.
def extendWing(crop,size):
 im=np.array(Image.fromarray(np.uint8(A)).crop(crop)).astype(np.float32)
 # Page pixels outside the traced shape must never be projected onto feather
 # surfaces when the 3D wing closes or opens. Extend nearest painted colors.
 bad=(im[:,:,0]>223)&(im[:,:,1]>201)&(im[:,:,2]>174)
 from scipy.ndimage import binary_dilation
 bad=binary_dilation(bad,iterations=2)
 ix=distance_transform_edt(bad,return_distances=False,return_indices=True)
 im[bad]=im[ix[0][bad],ix[1][bad]]
 return np.array(Image.fromarray(np.uint8(im)).resize(size,Image.Resampling.LANCZOS))
crop=(660,210,1002,640);atlas[512:,0:512]=extendWing(crop,(512,512))
# True front projection for curved wing edges.
wingFrontCrop=(112,220,241,575)
atlas[512:1024,512:768]=extendWing(wingFrontCrop,(256,512))
atlas[512:,768:]=[137,93,55]
regions={'eye':(270,165,338,233),'beak':(339,217,383,277),'toe':(270,592,315,628),'claw':(273,635,297,650),'tail':(700,580,755,613)}
tiles={'eye':(778,522,898,642),'beak':(902,522,1018,642),'toe':(778,646,898,766),'claw':(902,646,1018,766),'tail':(778,770,898,890)}
for k,region in regions.items():
 a,b,c,d=tiles[k];im=Image.fromarray(np.uint8(A)).crop(region).resize((c-a,d-b),Image.Resampling.LANCZOS)
 atlas[b:d,a:c]=np.array(im)
for k,base,box in [('cream',(200,157,112),(902,770,1018,890)),('brown',(119,78,55),(778,894,836,1018)),('dark',(101,76,57),(840,894,898,1018)),('olive',(120,119,57),(902,894,1018,1018))]:
 a,b,c,d=box; YY,XX=np.mgrid[0:d-b,0:c-a];nn=np.sin(XX*.10+np.sin(YY*.2))*.035+np.cos(YY*.16+np.sin(XX*.07))*.022
 shade=(1+nn[:,:,None]);
 if k=='dark':shade=shade*(.88+.25*np.sin(np.pi*XX/max(1,c-a-1))[:,:,None])
 atlas[b:d,a:c]=np.array(base)[None,None,:]*shade;tiles[k]=box
Image.fromarray(np.uint8(np.clip(atlas,0,255))).save(P/'forestOwl-v3-paint.png')
(P/'owl_v3_atlas.json').write_text(json.dumps({'body':[0,0,1024,512],'wing':[0,512,512,1024],'wingCrop':crop,'wingFront':[512,512,768,1024],'wingFrontCrop':wingFrontCrop,'tiles':tiles,'regions':regions},indent=2))
