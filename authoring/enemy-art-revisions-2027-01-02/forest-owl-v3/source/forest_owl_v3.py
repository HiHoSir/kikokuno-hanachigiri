"""Rebuild approved 2027-01-02 stylized owl from artwork landmarks and UV atlas.
Usage: blender -b --factory-startup --python forest_owl_v3.py -- OUTPUT_DIR.
The source artwork, measured profile/wing curves, atlas map and atlas generator
are all kept alongside this editable script. Three rigid pieces, one packed
material, same idle/attack cadence and no change to in-game stats or scale.
"""
import bpy, sys, json, math, os, numpy as np
from pathlib import Path
from mathutils import Vector, Matrix
from math import pi,sin,cos,sqrt
P=Path(__file__).parent;out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
D=json.loads((P/'owl_v3_landmarks.json').read_text());T=json.loads((P/'owl_v3_atlas.json').read_text());G=D['sourceGeometry'];S=G['scale'];cx=G['centerFrontX'];cs=G['centerSideX'];gy=G['groundY']
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
img=bpy.data.images.load(str(P/'forestOwl-v3-paint.png'));img.pack()
mat=bpy.data.materials.new('Approved owl concept: painted cel');mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.88
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear';mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
parts={}
def uvTile(tile,u,v):
 x0,y0,x1,y1=tile;return ((x0+2+u*(x1-x0-4))/1024,1-(y0+2+v*(y1-y0-4))/1024)
def tile(name,u=.5,v=.5):return uvTile(T['tiles'][name],u,v)
def uvWing(px,py):
 x0,y0,x1,y1=T['wingCrop'];return uvTile(T['wing'],(px-x0)/(x1-x0),(py-y0)/(y1-y0))
def mesh(name,v,f,uvs,g='body',perFace=None):
 bpy.ops.object.select_all(action='DESELECT')
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.select_set(True);bpy.context.view_layer.objects.active=o
 m.materials.append(mat);uv=m.uv_layers.new()
 for p in m.polygons:
  p.use_smooth=True
  for li in p.loop_indices:uv.data[li].uv=(perFace(p.index,m.loops[li].vertex_index) if perFace else uvs[m.loops[li].vertex_index])
 # ensure outward normals on all closed surfaces
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 parts.setdefault(g,[]).append(o);return o
def oval(name,p,scale,color,g='body',rot=(0,0,0),seg=18,rings=12):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=p);o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler=rot
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(mat);uv=o.data.uv_layers.active
 for f in o.data.polygons:
  f.use_smooth=True
  for li in f.loop_indices:
   u,v=uv.data[li].uv;uv.data[li].uv=tile(color,u,1-v)
 parts.setdefault(g,[]).append(o);return o
# Monotone cubic interpolation (same landmarks as texture generator).
pr=np.array(D['profile'],dtype=float)
def pchip(x,ys,p):
 h=np.diff(x);d=np.diff(ys)/h;m=np.zeros(len(x));m[0]=d[0];m[-1]=d[-1]
 for i in range(1,len(x)-1):
  if d[i-1]*d[i]>0:
   w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
 j=max(0,min(len(x)-2,np.searchsorted(x,p)-1));t=(p-x[j])/h[j]
 return (2*t**3-3*t*t+1)*ys[j]+(t**3-2*t*t+t)*h[j]*m[j]+(-2*t**3+3*t*t)*ys[j+1]+(t**3-t*t)*h[j]*m[j+1]
def profile(py):
 r,b,f=[pchip(pr[:,0],pr[:,i],py) for i in [1,2,3]];return r*S,(-(f+b)/2+cs)*S,(f-b)*.5*S
def facialSweep(a,py):
 # Side reference places the eye farther behind the beak. Smoothly wrap
 # the front facial disk around the head without moving the symmetric
 # front-projected eye coordinates or changing the exterior head profile.
 if cos(a)<=0:return 0
 q=sin(a)**2
 return .078*(q/(q+.02))*(1-q)*math.exp(-((py-198)/62)**2)
def surface(x,z):
 py=gy-z/S;r,cy,ry=profile(py);a=math.asin(max(-1,min(1,x/max(.0005,r))))
 return cy-ry*cos(a)+facialSweep(a,py)
# One continuous owl silhouette, cross-sections derived from both views.
# No separate head ball, no neck seam, no separate belly ball.
N=56;R=60;V=[];F=[];U=[]
for i in range(R):
 py=51+(602-51)*i/(R-1);r,cy,ry=profile(py);z=(gy-py)*S
 for j in range(N+1):
  a=-pi+2*pi*j/N;V.append((r*sin(a),cy-ry*cos(a)+facialSweep(a,py),z));U.append(uvTile(T['body'],j/N,i/(R-1)))
for i in range(R-1):
 for j in range(N):
  a=i*(N+1)+j;b=a+N+1;F.append((a,b,b+1,a+1))
# Tiny ends cap at artwork extrema; duplicate seam is intentional for UV.
F.extend([tuple(reversed(range(N))),tuple((R-1)*(N+1)+j for j in range(N))])
body=mesh('one-body-front-side-profile',V,F,U)
# Dark eyes: exact expressive shape from approved artwork, subtly convex
# relief on the continuous face. Mirrored coordinates about the head axis.
outline=[(277,184),(279,176),(288,173),(303,173),(316,180),(326,190),(332,202),(331,214),(321,222),(306,226),(293,224),(282,217),(277,207),(276,196)]
# Eye shape is not a giant dark sphere or glued eyebrow; max relief 0.025m.
for q in [-1,1]:
 center=(305,198);vs=[];uv=[];fs=[]
 for k in range(4):
  f=(k+1)/4
  for px,py in outline:
   X=center[0]+(px-center[0])*f;Y=center[1]+(py-center[1])*f
   x=q*(361-X)*S;z=(gy-Y)*S;y=surface(x,z)-(.005+.022*(1-f*f))
   vs.append((x,y,z));uv.append(uvTile(T['tiles']['eye'],(X-270)/68,(Y-165)/68))
 for k in range(3):
  for j in range(len(outline)):
   a=k*len(outline)+j;b=(k+1)*len(outline)+j;c=(k+1)*len(outline)+(j+1)%len(outline);d=k*len(outline)+(j+1)%len(outline);fs.append((a,b,c,d))
 # cap central patch
 fs.append(tuple(range(len(outline))))
 mesh(('left' if q<0 else 'right')+'-shallow-symmetric-eye',vs,fs,uv)
# Small rounded dark beak with real volume, tip downward, unobtrusive.
# Front silhouette based on image beak x344..380, y222..273.
beak_outline=[(359,222),(369,231),(379,243),(376,254),(366,268),(361,272),(354,265),(345,253),(343,243),(349,232)]
vs=[];uv=[];fs=[]
for k,frac in enumerate([.23,.56,1.0]):
 for px,py in beak_outline:
  X=361+(px-361)*frac;Y=247+(py-247)*frac;x=(X-361)*S;z=(gy-Y)*S;y=surface(x,z)-(.013+.063*(1-frac*frac))
  vs.append((x,y,z));uv.append(uvTile(T['tiles']['beak'],(X-339)/44,(Y-217)/60))
for r in range(2):
 for j in range(len(beak_outline)):
  a=r*len(beak_outline)+j;b=a+len(beak_outline);fs.append((a,b,(r+1)*len(beak_outline)+(j+1)%len(beak_outline),r*len(beak_outline)+(j+1)%len(beak_outline)))
fs.append(tuple(range(len(beak_outline))))
mesh('rounded-small-beak',vs,fs,uv)
# Wings: side-view traced closed-wing silhouette, solid curved shell wrapping
# each flank. Additional feather relief follows actual side-view feather lines.
wr=np.array(D['wingOuterX'],float)
def wingX(px,py):
 xx=np.interp(py,wr[:,0],wr[:,1])*S
 # Front/back edges taper toward the body; maximum thickness in middle.
 taper=min(1,max(0,(px-670)/70),max(0,(1002-px)/48))
 return xx-.075*(1-taper)
def uvWingFront(x,z):
 px=354-abs(x)/S;py=gy-z/S;x0,y0,x1,y1=T['wingFrontCrop'];return uvTile(T['wingFront'],max(0,min(1,(px-x0)/(x1-x0))),max(0,min(1,(py-y0)/(y1-y0))))
def roundPolygon(points):
 p=np.array(points,dtype=float);out=[]
 for j in range(len(p)):
  a,b,c,d=p[(j-1)%len(p)],p[j],p[(j+1)%len(p)],p[(j+2)%len(p)]
  for t in [0,.5]:out.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)))
 return out
def wingShape(name,outline,q,g,offset=0,thickness=.10,curve=.036,color=None,inner=None):
 outline=roundPolygon(outline);ctr=np.mean(outline,axis=0);N=len(outline);vs=[];uv=[];faces=[]
 rings=[.12,.50,.83,1.0];K=len(rings)
 for side in [0,1]:
  for f in rings:
   for px,py in outline:
    X=ctr[0]+(px-ctr[0])*f;Y=ctr[1]+(py-ctr[1])*f
    roundness=sqrt(max(.0008,1-f*f));mid=wingX(X,Y)+offset-thickness*.34
    if "continuous" in name:mid+=.080*max(0,min(1,(330-Y)/105))
    x=q*(mid+roundness*(curve+(thickness*.50 if not side else -thickness*.50))-.035*max(0,min(1,(X-880)/80))-.057);y=(cs-X)*S;z=(gy-Y)*S
    vs.append((x,y,z));uv.append(tile(color,.5,.5) if color else uvWing(max(661,min(1001,X)),max(211,min(639,Y))))
 for side in [0,1]:
  start=side*K*N;faces.append(tuple(start+i for i in range(N)))
  for k in range(K-1):
   for j in range(N):
    a=start+k*N+j;b=a+N;faces.append((a,b,start+(k+1)*N+(j+1)%N,start+k*N+(j+1)%N))
 for j in range(N):faces.append(((K-1)*N+j,(2*K-1)*N+j,(2*K-1)*N+(j+1)%N,(K-1)*N+(j+1)%N))
 directions=[]
 for face in faces:
  vv=[Vector(vs[j]) for j in face];normal=(vv[1]-vv[0]).cross(vv[2]-vv[0]).normalized();center=sum(vv,Vector((0,0,0)))/len(vv)
  directions.append(center.y<-.02 and abs(normal.y)>.54 and abs(normal.y)>abs(normal.x)*.60)
 def faceuv(i,j):return uvWingFront(vs[j][0],vs[j][2]) if directions[i] else uv[j]
 mesh(name,vs,faces,uv,g,faceuv)
# Feather outlines traced as rounded leaf clusters; slight relief only, so
# the wings remain cohesive volumes rather than pasted-on balls.
upper=[[(746,274),(775,252),(811,239),(840,233),(828,263),(801,288),(768,304),(743,308)],
 [(800,250),(842,230),(881,226),(905,233),(890,262),(855,285),(822,294)],
 [(866,237),(910,235),(946,246),(968,268),(962,287),(928,285),(899,273)]]
mid=[[(716,338),(751,298),(785,277),(804,300),(791,335),(762,375),(731,403),(707,419),(695,409)],
 [(761,330),(807,285),(839,279),(850,300),(835,341),(806,385),(766,415),(732,430),(714,420)],
 [(815,319),(854,282),(893,278),(907,300),(891,337),(854,384),(818,415),(786,430),(766,419)],
 [(874,308),(910,281),(945,290),(963,322),(948,351),(921,375),(889,393),(850,407),(829,398)]]
prim=[[(710,408),(745,373),(771,375),(782,405),(756,460),(725,505),(698,542),(680,546),(675,529),(684,482)],
 [(754,422),(798,378),(823,388),(834,420),(807,467),(776,508),(739,554),(709,578),(681,581),(674,567),(706,512)],
 [(810,414),(856,369),(883,375),(893,409),(865,455),(830,500),(786,552),(745,589),(710,609),(685,619),(680,607),(731,555)],
 [(862,398),(908,355),(944,351),(961,379),(943,419),(908,466),(867,507),(827,542),(786,575),(754,582),(745,570),(783,523)]]
for q in [-1,1]:
 g='left' if q<0 else 'right'
 wingShape(g+' continuous closed wing',D['wingOutline'],q,g,offset=-.024,thickness=.34,curve=.042,inner='brown')
 for i,O in enumerate(prim):wingShape(g+'-rounded-primary-'+str(i),O,q,g,offset=.028+i*.001,thickness=.08,curve=.015,inner='brown')
 for i,O in enumerate(mid):wingShape(g+'-cream tipped covert-'+str(i),O,q,g,offset=.048+i*.001,thickness=.08,curve=.015,inner='brown')
 for i,O in enumerate(upper):wingShape(g+'-moss shoulder covert-'+str(i),O,q,g,offset=.07,thickness=.09,curve=.016,inner='olive')
# Rounded tucked tail and curved pointed claws.
for q in [-1,1]:
 oval('tail-feather',(q*.08,.30,.15),(.14,.16,.057),'brown',rot=(.32,0,q*.12),seg=18,rings=10)
def taper(name,points,radii,color,sides=14,g='body'):
 v=[];f=[];uv=[]
 for i,(p,r) in enumerate(zip(points,radii)):
  Vp=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
  a=t.cross(Vector((0,0,1)))
  if a.length<.01:a=t.cross(Vector((0,1,0)))
  a.normalize();b=t.cross(a).normalized()
  for j in range(sides):
   th=j/sides*2*pi;pt=Vp+r*(cos(th)*a+sin(th)*b);v.append(tuple(pt));uv.append(tile(color,j/sides,i/(len(points)-1)))
  if i:
   for j in range(sides):f.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j))
 f.extend([tuple(reversed(range(sides))),tuple(range((len(points)-1)*sides,len(points)*sides))])
 return mesh(name,v,f,uv,g)
for q in [-1,1]:
 x=q*.176
 oval('tucked foot body',(x,-.10,.100),(.103,.103,.088),'cream',seg=20,rings=12)
 for j in [-1,0,1]:
  xx=x+j*.077;Fwd=.027*abs(j);fan=j*.017;tipz=.010+.009*abs(j)
  taper('rounded articulated toe',[(x+j*.040,-.15,.088),(x+j*.067,-.205+Fwd,.077),(xx+fan*.45,-.261+Fwd,.060),(xx+fan,-.301+Fwd,.050)],[.051,.049,.040,.032],'cream',sides=14)
  taper('curved tapered talon',[(xx+fan*.65,-.286+Fwd,.066),(xx+fan,-.315+Fwd,.073),(xx+fan*1.4,-.342+Fwd,.057),(xx+fan*1.6,-.355+Fwd,.033),(xx+fan*1.7,-.352+Fwd,tipz)],[.035,.031,.025,.016,.003],'dark',sides=14)
# Merge into three rigid groups and keep old clip names/lengths, group roots.
root=bpy.data.objects.new('forestOwl-v3-root',None);bpy.context.collection.objects.link(root)
nodes={}
for g,objs in parts.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name='forestOwl-'+g
 bpy.context.scene.cursor.location={'left':(-.36,-.04,1.04),'right':(.36,-.04,1.04)}.get(g,(0,0,0));bpy.ops.object.origin_set(type='ORIGIN_CURSOR');o.parent=root;nodes[g]=o
# Same 36f idle / 28f attack cadence; outward opening corrected for this
# traced folded-wing form, rather than rotating a wing through the torso.
def fanPose(q):
 a=math.radians(21);ex=Vector((0,-q,0));ez=Vector((-q*sin(a),0,cos(a)));ey=ez.cross(ex)
 B=Matrix((ex,ey,ez)).transposed()
 return tuple((Matrix.Rotation(q*.08,3,'Z')@Matrix.Rotation(.10,3,'X')@B).to_euler('XYZ'))
poses={'idle':[(1,{}),(19,{'body':(0,0,.015),'left':(0,.025,0),'right':(0,-.025,0)}),(36,{})],
       'attack':[(1,{}),(9,{'left':fanPose(-1),'right':fanPose(1),'body':(.065,0,0)}),(16,{'left':(0,-.12,0),'right':(0,.12,0),'body':(-.10,0,0)}),(28,{})]}
for label,frames in poses.items():
 for g,o in nodes.items():
  o.rotation_euler=(0,0,0)
  for frame,rots in frames:o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
  action=o.animation_data.action;action.name=label+'-'+g;tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
bpy.context.scene.render.fps=24
bpy.ops.wm.save_as_mainfile(filepath=str(out/'forestOwl-v3.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'forestOwl-v3.glb'),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
