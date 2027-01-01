"""Editable procedural meshes for the four approved coastal sea yokai.
Blender background: blender -b -t 2 --python tools/art/sea_fauna.py -- OUTDIR
All visible parts share one packed palette atlas; no effects baked into meshes.
"""
import bpy, math, sys, os
from mathutils import Vector
from math import sin, cos, pi
out=sys.argv[sys.argv.index('--')+1]
os.makedirs(out,exist_ok=True)

def start(name, colors):
 bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
 global mat,parts,palette
 palette=colors;parts={}
 img=bpy.data.images.new(name+'-palette',width=128,height=16,alpha=False)
 img.pixels=[c for y in range(16) for x in range(128) for c in (*colors[min(len(colors)-1,x*len(colors)//128)],1)]
 img.pack()
 mat=bpy.data.materials.new(name+'-paint');mat.use_nodes=True
 bs=mat.node_tree.nodes.get('Principled BSDF')
 tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Closest'
 mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.8

def part(o,col,group):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.clear();o.data.materials.append(mat)
 uv=o.data.uv_layers.active or o.data.uv_layers.new()
 for p in o.data.polygons:
  p.use_smooth=True
  for idx in p.loop_indices: uv.data[idx].uv=((col+.5)/len(palette),.5)
 parts.setdefault(group,[]).append(o);return o

def oval(p,scale,color,g='body',rot=(0,0,0)):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=p)
 o=bpy.context.object;o.scale=scale;o.rotation_euler=rot;return part(o,color,g)

def tube(points,radii,col,g='body',sides=10):
 verts=[];faces=[]
 for i,(p,r) in enumerate(zip(points,radii)):
  v=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized()
  a=t.cross(Vector((0,0,1)))
  if a.length<.01:a=t.cross(Vector((0,1,0)))
  a.normalize();b=t.cross(a).normalized()
  for j in range(sides):
   q=v+r*(cos(2*pi*j/sides)*a+sin(2*pi*j/sides)*b);verts.append(tuple(q))
  if i:
   for j in range(sides):faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j))
 faces += [tuple(reversed(range(sides))),tuple(range((len(points)-1)*sides,len(points)*sides))]
 mesh=bpy.data.meshes.new(g+'-sweep');mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new(g+'-root',mesh);bpy.context.collection.objects.link(o);return part(o,col,g)

def finish(name,pivots,poses):
 # Merge each rigid component but preserve separate joint origins and UVs.
 root=bpy.data.objects.new(name+'-root',None);bpy.context.collection.objects.link(root)
 nodes={}
 for g,objs in parts.items():
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name=name+'-'+g
  bpy.context.scene.cursor.location=pivots.get(g,(0,0,0));bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
  o.parent=root;nodes[g]=o
 for label,frames in poses.items():
  for g,o in nodes.items():
   if not o.animation_data:o.animation_data_create()
   o.rotation_euler=(0,0,0)
   for frame,rots in frames:
    o.rotation_euler=rots.get(g,(0,0,0));o.keyframe_insert(data_path='rotation_euler',frame=frame)
   action=o.animation_data.action;action.name=label+'-'+g
   tr=o.animation_data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,action);o.animation_data.action=None
 bpy.context.scene.render.fps=24
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,name+'.blend'))
 bpy.ops.export_scene.gltf(filepath=os.path.join(out,name+'.glb'),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)

# Precision parametric shapes. Front is -Y, up is +Z. Palette faces are
# assigned by the actual surface, preserving the cream underbelly in profile.
def rgb(*hexes):
 return [tuple(int(h[i:i+2],16)/255 for i in (0,2,4)) for h in hexes]
def meshpart(name,verts,faces,colors,g):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);part(o,0,g)
 for poly,col in zip(o.data.polygons,colors):
  for j in poly.loop_indices:o.data.uv_layers.active.data[j].uv=((col+.5)/len(palette),.5)
 return o

def sweep(points,radii,selector,g='body',sides=20,aspect=1,belly=False):
 vertices=[];face=[];cols=[];n=len(points)
 for i,(p,r) in enumerate(zip(points,radii)):
  v=Vector(p);t=(Vector(points[min(i+1,n-1)])-Vector(points[max(0,i-1)])).normalized()
  if belly:
   b=Vector((0,-.63,-.78));b-=t*b.dot(t);b.normalize();a=b.cross(t).normalized()
  else:
   a=Vector((1,0,0));a-=t*a.dot(t)
   if a.length<.05:a=Vector((0,1,0));a-=t*a.dot(t)
   a.normalize();b=t.cross(a).normalized()
  for j in range(sides):
   angle=2*pi*j/sides;vertices.append(tuple(v+r*(a*cos(angle)+b*sin(angle)*aspect)))
  if i:
   for j in range(sides):
    face.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j));cols.append(selector(i,(j+.5)*2*pi/sides))
 face.extend([tuple(reversed(range(sides))),tuple(range((n-1)*sides,n*sides))]);cols.extend([selector(0,0),selector(n-1,0)])
 return meshpart(g+'-continuous',vertices,face,cols,g)

def cr(points,steps=7):
 p=[Vector(q) for q in points];result=[]
 for i in range(len(p)-1):
  a,b,c,d=[p[max(0,min(len(p)-1,j))] for j in (i-1,i,i+1,i+2)]
  for k in range(steps):
   t=k/steps;result.append(tuple(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)))
 return result+[tuple(p[-1])]

def leaf(points,widths,color,edge,g,axis=(0,1,0),thickness=.035):
 # A thick, curved fin with a smooth tapered perimeter rather than a
 # planar triangle. The rib runs on the actual curved midline.
 P=cr(points,6);R=[]
 for i in range(len(P)):
  t=i/(len(P)-1)*(len(widths)-1);j=min(len(widths)-2,int(t));a=t-j;R.append(widths[j]*(1-a)+widths[j+1]*a)
 verts=[];faces=[];cols=[];sides=10
 for i,(p,w) in enumerate(zip(P,R)):
  t=(Vector(P[min(i+1,len(P)-1)])-Vector(P[max(i-1,0)])).normalized()
  across=Vector(axis);across-=t*across.dot(t)
  if across.length<.02:across=Vector((0,0,1));across-=t*across.dot(t)
  across.normalize();n=t.cross(across).normalized();v=Vector(p)
  for j in range(sides):
   a=2*pi*j/sides;verts.append(tuple(v+across*w*cos(a)+n*min(thickness,w*.5)*sin(a)))
  if i:
   for j in range(sides):
    faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j));cols.append(edge if j in [0,4,5,9] else color)
 faces+=[tuple(reversed(range(sides))),tuple(range((len(P)-1)*sides,len(P)*sides))];cols += [edge,edge]
 meshpart(g+'-leaf',verts,faces,cols,g)

def eye(x,y,z,sx,sz,sign,iris,pupil,cream,brow,g='body',rot=.38):
 # Front-facing tilted eye sockets; separate fine pupils and upper lid.
 oval((x,y,z),(sx,.038,sz),brow,g,rot=(0,sign*rot,0))
 oval((x,y-.019,z-.006),(sx*.83,.026,sz*.77),cream,g,rot=(0,sign*rot,0))
 oval((x-sign*sx*.13,y-.041,z-.005),(sx*.39,.015,sz*.65),iris,g,rot=(0,sign*rot,0))
 oval((x-sign*sx*.14,y-.053,z-.004),(sx*.23,.012,sz*.55),pupil,g,rot=(0,sign*rot,0))
 oval((x-sign*sx*.24,y-.062,z+sz*.18),(sx*.105,.007,sz*.16),cream,g)
 tube(cr([(x-sign*sx*.84,y-.035,z+sz*.24),(x,y-.05,z+sz*.72),(x+sign*sx*.81,y-.024,z+sz*.65)],5),[.015]*11,brow,g,sides=8)

# Paint eyes as shallow projected surface patches, not protruding eyeballs.
def ellipse_surface(c,sc):
 def at(x,z):
  t=1-((x-c[0])/sc[0])**2-((z-c[2])/sc[2])**2
  return c[1]-sc[1]*math.sqrt(max(.015,t))
 return at

def patch(points,center,surface,col,g,offset=.006):
 verts=[];faces=[];cols=[];n=len(points);cx,cz=center
 for i in range(6):
  t=i/5
  for x,z in points:
   xx=cx+(x-cx)*t;zz=cz+(z-cz)*t
   verts.append((xx,surface(xx,zz)-offset,zz))
  if i:
   for j in range(n):
    faces.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j));cols.append(col)
 meshpart(g+'-painted',verts,faces,cols,g)
def face_eye(x,z,sign,sx,sz,surf,iris,pupil,cream,brow,g='body'):
 # outer corner higher; angular top lid, graceful lower curve
 shape=[(-1,-.04),(-.85,.36),(-.45,.61),(0,.72),(.56,.67),(1,.35),(.78,-.23),(.38,-.66),(-.05,-.82),(-.50,-.66),(-.83,-.40)]
 def eyept(u,v): return (x+sign*sx*u,z+sz*(v+.43*u))
 pts=[eyept(u,v) for u,v in shape];patch(pts,(x,z),surf,brow,g,.004)
 inner=[eyept(u*.86,v*.81-.04) for u,v in shape];patch(inner,(x,z),surf,cream,g,.008)
 for a,b,c,o in [(.39,.66,iris,.013),(.23,.55,pupil,.018)]:
  q=[eyept(-.18+a*cos(2*pi*i/24),-.11+b*sin(2*pi*i/24)) for i in range(24)]
  patch(q,eyept(-.18,-.11),surf,c,g,o)
 q=[eyept(-.28+.09*cos(2*pi*i/16),.15+.12*sin(2*pi*i/16)) for i in range(16)]
 patch(q,eyept(-.28,.15),surf,cream,g,.023)

def wave_on_front(center,rad,col,g='body',side=1):
 x,y,z=center; P=[]
 for i in range(16):
  t=i/15;a=pi*(.05+.94*t)
  P.append((x+side*rad*cos(a),y+.06*sin(a),z+rad*.50*sin(a)))
 tube(P,[.018+.012*sin(pi*i/15) for i in range(16)],col,g,sides=8)

# 01 flying fish. The dorsal/navy side and cream belly form one body.
start('flyingFish',rgb('303e62','52678e','8596b1','f1e4c9','829db0','35333b','dfb66b','7c3529','cc6045','f2be99','1c2639'))
P=cr([(0,-.68,.58),(0,-.57,.58),(0,-.35,.58),(0,-.06,.58),(0,.28,.58),(0,.58,.58),(0,.81,.58)],8)
r=[.022+.32*(sin(pi*i/(len(P)-1))**.58)*(1.30-.72*i/(len(P)-1)) for i in range(len(P))]
sweep(P,r,lambda i,a:3 if sin(a)>.35 else 1 if i<38 else 0,aspect=.94)
# project onto the actual fusiform cross-section nearest the nose
def fish_surface(x,z):
 for p,R in zip(P,r):
  if x*x+((z-p[2])/.94)**2<=R*R:return p[1]-.01
 return P[9][1]
# Scale markings hug the fusiform geometry, not squares.
for q in [-1,1]:
 for k in range(16,37,4):
  cy=P[k][1];cz=P[k][2];R=r[k]
  for a in [-.38,.20]:
   points=[]
   for j in range(13):
    t=j/12;y=cy+.043*sin(pi*t);z=cz+.94*R*a+(.05*(t-.5));u=max(.001,R*R-((z-cz)/.94)**2);x=q*(math.sqrt(u)+.006);points.append((x,y,z))
   tube(points,[.006]*len(points),0,sides=7)
# brow marking and dorsal fin
for q in [-1,1]:
 face_eye(q*.121,.626,q,.118,.108,fish_surface,6,10,3,5)
 motif=[(q*(.025+.17*t/20),.75+.033*sin(pi*t/20)) for t in range(21)]
 for k in range(20):
  x,z=motif[k];X,Z=motif[k+1]
  c=((x+X)/2,(z+Z)/2)
  patch([(x,z-.012),(X,Z-.013),(X,Z+.013),(x,z+.012)],c,fish_surface,3,'body',.016)
 # swept wings with cream-tinted outline, gentle fin rays
 g='wingL' if q<0 else 'wingR'
 leaf([(q*.20,-.17,.61),(q*.53,-.12,.77),(q*.90,.10,1.02),(q*1.20,.28,1.20)],[.07,.20,.22,.008],4,3,g,axis=(-q*.48,.70,.53),thickness=.028)
 for t in [.20,.52,.83]:
  P2=cr([(q*.28,-.17,.66),(q*.56,-.11+t*.13,.79+t*.02),(q*(.78+.32*t),.08+.18*t,1.0+.12*t)],5)
  tube(P2,[.010]*len(P2),2,g,sides=7)
 leaf([(q*.14,.17,.47),(q*.38,.32,.33),(q*.58,.52,.29)],[.04,.11,.004],2,0,g,axis=(0,1,0))
 leaf([(0,.67,.58),(0,.94,.58+q*.16),(0,1.18,.58+q*.33)],[.036,.13,.006],1,0,'tail',axis=(0,1,0),thickness=.019)
 # rope bow and tassels
 bow=cr([(0,-.46,.35),(q*.13,-.46,.39),(q*.19,-.47,.32),(q*.05,-.48,.29),(0,-.46,.35)],6)
 tube(bow,[.038]*len(bow),7,sides=10)
 tail=cr([(q*.028,-.46,.32),(q*.10,-.48,.22),(q*.12,-.49,.13)],5)
 tube(tail,[.027]*len(tail),8,sides=10)
 oval((q*.13,-.49,.095),(.051,.041,.080),8,rot=(0,q*.25,0))
leaf([(0,-.28,.75),(0,-.06,1.02),(0,.30,.90)],[.04,.15,.008],1,0,'body',axis=(0,1,0),thickness=.028)
oval((0,-.47,.35),(.056,.043,.052),8)
mouth=[(-.073,.483),(-.035,.50),(0,.504),(.035,.50),(.073,.483)]
for i in range(len(mouth)-1):
 x,z=mouth[i];X,Z=mouth[i+1];patch([(x,z-.006),(X,Z-.006),(X,Z+.006),(x,z+.006)],((x+X)/2,(z+Z)/2),fish_surface,5,'body',.012)
finish('flyingFish',{'wingL':(-.23,-.14,.61),'wingR':(.23,-.14,.61),'tail':(0,.66,.55)},{'idle':[(1,{}),(10,{'wingL':(0,-.25,0),'wingR':(0,.25,0),'tail':(0,0,.14)}),(20,{})],'attack':[(1,{}),(8,{'wingL':(0,-.65,.12),'wingR':(0,.65,-.12),'body':(.14,0,0)}),(15,{'wingL':(0,.28,-.10),'wingR':(0,-.28,.10),'body':(-.12,0,0),'tail':(0,0,-.23)}),(30,{})]})

# 02 Jellyfish. Continuous fluted bell with under-rim face and six tendrils.
start('seaJelly',rgb('527a72','779d91','a6bca7','d7dbc0','f0dfb8','e6c881','2f4c48','4b5f50','e0b670','202b2a','fcf1d6'))
verts=[];faces=[];cols=[];sides=48
for i in range(23):
 t=i/22;angle=t*pi/2;z=.82+.51*cos(angle);r=.64*sin(angle)**.92
 for j in range(sides):
  a=j*2*pi/sides;flute=.035*cos(8*a)*t**6
  verts.append((r*cos(a)*(1+flute),r*.85*sin(a)*(1+flute),z+flute))
 if i:
  for j in range(sides):faces.append(((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides,i*sides+j));cols.append(1 if t<.72 else 2 if t<.91 else 4)
# underside inverted fluted skirt
for i in range(1,7):
 t=i/6;r=.64*(1-.14*t);z=.82-.17*t
 for j in range(sides):
  a=j*2*pi/sides;verts.append((r*cos(a),r*.85*sin(a),z+.036*cos(8*a)))
 n=22+i
 for j in range(sides):faces.append(((n-1)*sides+j,(n-1)*sides+(j+1)%sides,n*sides+(j+1)%sides,n*sides+j));cols.append(0 if t<.6 else 4 if t>.85 else 2)
meshpart('jelly-bell',verts,faces,cols,'body');oval((0,-.29,.81),(.36,.25,.18),6)
jelly_face=ellipse_surface((0,-.29,.81),(.36,.25,.18))
for q in [-1,1]:face_eye(q*.14,.79,q,.112,.073,jelly_face,8,9,10,7)
# Three gold seigaiha wave emblems follow the surface, analytically sampled.
for x0,z0,r0 in [(0,1.17,.16),(-.25,1.01,.12),(.25,1.01,.12)]:
 for k in range(3):
  R=r0*(1-k*.24);P=[]
  for i in range(19):
   a=pi*(.08+.84*i/18);x=x0+R*cos(a);z=z0-.06+R*.62*sin(a);v=(z-.82)/.51;rx=.64*max(.001,1-v*v)**.46
   y=-.85*math.sqrt(max(.001,rx*rx-x*x))-.012;P.append((x,y,z))
  tube(P,[.006]*len(P),5,sides=8)
for i in range(6):
 dx=(i-2.5)/2.5;dy=.25*math.sin(i*1.4);a=2*pi*i/6;root=(dx*.45,dy,.67)
 P=cr([root,(root[0]+.025*dx,root[1]+.02*dy,.48),(root[0]+.17*dx,root[1]+.18*dy,.26),(root[0]+.14*dx+.04,root[1]+.10*dy,.12),(root[0]+.20*dx,root[1]+.21*dy,.015)],7)
 R=[.066*(1-i/(len(P)-1))**.42+.005 for i in range(len(P))]
 sweep(P,R,lambda k,a:0 if k<8 else 1 if k<17 else 2 if k<22 else 4,'tent'+str(i),sides=14,aspect=.85)
piv={'tent'+str(i):((i-2.5)/2.5*.45,.25*math.sin(i*1.4),.67) for i in range(6)}
finish('seaJelly',piv,{'idle':[(1,{}),(18,{**{'tent'+str(i):(.12*sin(i),.12*cos(i),.10*sin(i)) for i in range(6)},'body':(.015,0,0)}),(37,{})],'attack':[(1,{}),(9,{'tent'+str(i):(.38*sin(i),.38*cos(i),0) for i in range(6)}),(17,{'tent'+str(i):(-.29*sin(i),-.27*cos(i),0) for i in range(6)}),(34,{})]})

# 03 coiled sea snake, one continuous cream-fronted S body.
start('tideSnake',rgb('225767','347d89','4b99a0','ead6ad','f3e2c1','536736','859447','b0b96a','bd8544','28272a','efd5a0','22505b'))
P=cr([(.63,.62,.22),(.72,.35,.12),(.44,.10,.14),(.02,.13,.17),(-.43,.05,.20),(-.52,-.21,.29),(-.23,-.30,.39),(0,-.28,.58),(.03,-.12,.82),(0,-.12,1.02),(0,-.31,1.19)],8)
R=[.027+.15*sin(min(1,i/(len(P)*.39))*pi/2) for i in range(len(P))]
sweep(P,R,lambda k,a:3 if sin(a)>.44 else 1,aspect=.85,belly=True)
# head meets top neck rather than a sphere balancing on it
oval((0,-.335,1.19),(.218,.275,.143),1,'head')
snake_face=ellipse_surface((0,-.335,1.19),(.218,.275,.143))
oval((0,-.455,1.095),(.135,.164,.064),4,'head',rot=(-.14,0,0))
for q in [-1,1]:
 face_eye(q*.111,1.216,q,.102,.064,snake_face,8,9,4,11,'head')
 wave_on_front((q*.108,-.48,1.292),.055,10,'head',q)
 for j in range(3):
  z0=1.22+.055*j
  leaf([(q*(.09+.025*j),-.21,z0),(q*(.23+.025*j),-.19,z0+.11),(q*(.34+.04*j),-.02,z0+.06),(q*(.46+.04*j),.10,z0+.11)],[.036,.073,.056,.005],6,5,'head',axis=(0,.25,1))
leaf([(0,-.30,1.33),(0,-.14,1.52),(0,.10,1.62)],[.049,.079,.004],6,5,'head',axis=(1,0,0))
for j in range(4):
 k=12+j*12;P0=P[k]
 leaf([P0,(P0[0]+.05,P0[1]+.09,P0[2]+.17),(P0[0]+.10,P0[1]+.23,P0[2]+.22)],[.025,.077,.005],6,5,'body',axis=(1,0,0))
for q in [-1,1]:
 leaf([(.63,.62,.22),(.67+q*.11,.77,.38),(.68+q*.20,.87,.65)],[.025,.085,.004],7,5,'tail',axis=(1,0,0))
finish('tideSnake',{'head':(0,-.12,1.03),'tail':(.63,.62,.22)},{'idle':[(1,{}),(20,{'head':(.02,0,.12),'tail':(.08,0,-.18)}),(41,{})],'attack':[(1,{}),(10,{'head':(.15,0,-.13),'body':(.04,0,0)}),(17,{'head':(-.20,0,.06),'body':(-.08,0,0),'tail':(.06,0,.14)}),(33,{})]})

# 04 eight-armed octopus. Four paired animation groups preserve the
# existing eight-rigid-part model-loader limit. Each cup is a real surface.
start('waveOctopus',rgb('a34433','c95c43','d87858','e6a377','f2d4a3','bb8159','6a5330','998150','2c292b','edbb80','f6e7cc'))
oval((0,.04,.83),(.48,.41,.48),1)
oct_face=ellipse_surface((0,.04,.83),(.48,.41,.48))
oval((0,-.01,.45),(.37,.34,.30),0)
# front rounded mantle face, eyes beneath a restrained sloping upper brow
for q in [-1,1]:face_eye(q*.170,.69,q,.170,.127,oct_face,9,8,10,0)
for x0,z0,R in [( .18,1.07,.16),(.28,1.19,.09)]:
 P=[]
 for i in range(18):
  a=pi*(.08+.84*i/17);x=x0+R*cos(a);z=z0+R*.6*sin(a)
  y=.04-.41*math.sqrt(max(.02,1-(x/.48)**2-((z-.83)/.48)**2))-.012;P.append((x,y,z))
 tube(P,[.020+.010*sin(pi*i/17) for i in range(18)],4,sides=9)
# twisted sea rope at the neck; shell ornament is a ribbed pale fan
rope=[(.31*cos(a),.28*sin(a),.42) for a in [2*pi*i/40 for i in range(41)]]
tube(rope,[.035]*len(rope),6,sides=10)
for q in [-1,1]:
 P2=cr([(0,-.32,.40),(q*.12,-.34,.43),(q*.17,-.35,.36),(q*.06,-.33,.34),(0,-.32,.40)],6);tube(P2,[.037]*len(P2),7,sides=10)
oval((0,-.36,.39),(.060,.046,.055),7)
oval((0,-.45,.252),(.101,.037,.10),4)
for i in range(7):
 a=(i-3)*.17;P2=[(0,-.42,.33),(sin(a)*.11,-.49,.215),(sin(a)*.16,-.50,.19+abs(i-3)*.013)]
 tube(P2,[.022,.025,.008],4,sides=10)
for i in range(8):
 a=2*pi*i/8+pi/8;u,v=cos(a),sin(a);w=(-v,u)
 P2=cr([(.27*u,.26*v,.40),(.45*u,.43*v,.29),(.82*u,.80*v,.14),(1.07*u+.05*w[0],1.02*v+.05*w[1],.22+.13*(i%2)),(1.17*u+.18*w[0],1.12*v+.18*w[1],.51+.14*(i%3==0)),(.98*u+.30*w[0],.92*v+.30*w[1],.40+.12*(i%2)+.13*max(0,v)),(.82*u+.34*w[0],.78*v+.34*w[1],.33+.06*(i%2)+.10*max(0,v))],7)
 R=[.119*(1-k/(len(P2)-1))**.66+.012 for k in range(len(P2))]
 g='arms'+str(i//2)
 sweep(P2,R,lambda k,a:1 if sin(a)>.0 else 0,g,sides=16,aspect=.86)
 for k in range(4,len(P2)-4,4):
  x,y,z=P2[k];r=R[k]
  # underside cups smoothly taper with the tentacle; each follows its
  # tangent, cream raised ring and darker shallow center.
  q=Vector(P2[k+1])-Vector(P2[k-1]);yaw=math.atan2(q.y,q.x)
  oval((x,y-r*.62,z-r*.28),(.068*(r/.12),.023,.056*(r/.12)),4,g,rot=(0,0,0))
  oval((x,y-r*.76,z-r*.30),(.032*(r/.12),.010,.026*(r/.12)),5,g,rot=(0,0,0))
finish('waveOctopus',{'arms'+str(i):(0,0,.36) for i in range(4)},{'idle':[(1,{}),(18,{'arms0':(.035,.08,0),'arms1':(-.05,.03,0),'arms2':(.06,-.03,0),'arms3':(-.03,-.07,0)}),(36,{})],'attack':[(1,{}),(9,{'arms0':(.16,.22,-.07),'arms1':(.22,-.15,0),'arms2':(-.14,.12,.05),'body':(.08,0,0)}),(16,{'arms0':(-.18,-.08,.06),'arms1':(-.12,.12,0),'arms2':(.14,-.10,.03),'body':(-.07,0,0)}),(32,{})]})
