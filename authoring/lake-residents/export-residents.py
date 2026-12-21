"""Blender 4.3: blender -b <wardrobe.blend> -P export-residents.py -- PROFILE OUTPUT.bin
Profiles use the dressed and rigged male/female Meshy-based wardrobe .blend at frame 1.
Only render meshes are evaluated. Baked practice rigs & packed wardrobe archives are unchanged.
"""
import bpy, math, sys, struct, array
from mathutils import Vector
from statistics import median
from math import sin,cos,pi
profile,out=sys.argv[sys.argv.index('--')+1:]
woman=profile=='tea-dyer'
fisher=profile=='fisherman'
assert profile in ['fisherman','tea-dyer','mill-hand']
bpy.context.scene.frame_set(1)
bpy.context.view_layer.update()
# Keep the wardrobe's fitted outer shells; the tiny inner duplicate from
# Solidify cannot be seen in play and causes intersecting folds after decimation.
for garment in bpy.context.scene.objects:
 for modifier in garment.modifiers:
  if modifier.type=='SOLIDIFY':modifier.show_viewport=False
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
verts=[]; inds=[]
def rgb(hx):
 return ((hx>>16)&255,(hx>>8)&255,hx&255)
def srgb(x):
 return (12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055)*255
def clamp(x):return max(0,min(255,round(x)))
def tint(h,m):return tuple(clamp(v*m) for v in rgb(h))
male_colors=dict(zip(['藍染め木綿','深藍の見返し','生成りの巻き袖','墨茶の野袴','煤竹の紐','裏布','藍の繕い布','襟裏の生成り'],
 [0x3a5571,0x293f57,0xc2a67c,0x443d3b,0x816346,0x4e5160,0x64778e,0xcbba97] if fisher else [0x88704a,0x62513d,0xc8b893,0x586052,0x7e663f,0x7a6b51,0x8d7e5a,0xc4b79a]))
female_colors=dict(zip(['煎茶の小袖','濃い茶緑の掛衿','生成りの半衿','煤梅の巻き裾','錆朱の帯','衣装の裏布','麻の前掛け','結び紐・折り返し'],
 [0x9a594a,0x754840,0xcebf9d,0x5b5548,0x654d52,0x6d5045,0xc0ab83,0xa38e6d]))
colors=female_colors if woman else male_colors
image=bpy.data.images['Meshy Base Color']
iw,ih=image.size
pixels=array.array('f',[0])*(iw*ih*4)
image.pixels.foreach_get(pixels)
def texture(uv):
 x=min(iw-1,int(uv.x%1*iw));y=min(ih-1,int(uv.y%1*ih))
 p=(y*iw+x)*4
 sample=pixels[p:p+3]
 return [clamp(255*c) for c in sample]
body=next(o for o in bpy.context.scene.objects if '素体' in o.name and o.type=='MESH')
outfit=[o for o in bpy.context.scene.objects if o.type=='MESH' and o!=body and '検査用' not in o.name]
def decimate(o,ratio):
 e=o.evaluated_get(dg)
 data=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=dg)
 temp=bpy.data.objects.new('Export temporary',data)
 bpy.context.scene.collection.objects.link(temp)
 mod=temp.modifiers.new('Preserve silhouette','DECIMATE')
 mod.ratio=ratio
 bpy.context.view_layer.update()
 final=bpy.data.meshes.new_from_object(temp.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
 bpy.data.objects.remove(temp,do_unlink=True);bpy.data.meshes.remove(data)
 return final
def stylize(x,y,z):
 # Lower outstretched practice-pose elbows without disconnecting cuffs/lining.
 s=max(0,min(1,(abs(x)-.195)/(.196 if woman else .24)))
 m=s*s*(3-2*s)
 x=math.copysign(abs(x)*(1-(.16 if woman else .23)*m),x)
 z+=m*(.025 if fisher else -.034)
 y-=m*(.078 if woman else .045 if fisher else .055)*(-1 if x<0 and not fisher else 1)
 # Alter jaw width / lower face proportions while preserving the original topological detail.
 if z>1.34:
  rim=max(0,1-abs(z-(1.435 if woman else 1.49))/.13)
  if fisher:x*=1+.08*rim
  if not fisher and not woman:x*=1-.10*rim
 # Very slight stockier working build, or longer mill worker stance.
 return x*(1.035 if fisher else .98 if not woman else 1),y,z
for o in [body,*outfit]:
 n=len(o.data.vertices)
 ratio=.22 if o==body else min(1,max(.058,175/n)) if n>400 else min(1,.48+94/n)
 me=decimate(o,ratio)
 me.calc_loop_triangles()
 uv=me.uv_layers.active
 index={}
 for tri in me.loop_triangles:
  mat=me.polygons[tri.polygon_index].material_index
  for v,l in zip(tri.vertices,tri.loops):
   k=(v,mat)
   if k not in index:
    p=o.matrix_world@me.vertices[v].co
    x,y,z=stylize(*p)
    if o==body and uv:
     c=texture(uv.data[l].uv)
     # Retain eyes, nose and mouth from Meshy texture; only tune flesh shades.
     if c[0]>c[2]*1.20 and c[0]>80:
      mult=(.86,.78,.70) if fisher else (.98,.92,.83) if not woman else (1,.96,.93)
      c=tuple(clamp(a*b) for a,b in zip(c,mult))
     # Dark, grounded jikatabi for the mill hand; woven sandals elsewhere.
     if z<.095 and not fisher and not woman:
      c=tint(0x43433b if z>.018 else 0x594b39,.91+.15*sin(53*y)**2)
     elif z<.092:
      width=abs(x)-.133
      if z<.021:c=tint(0x90714d,.85+.22*cos(88*y)**2)
      elif y<-.046 and (abs(y+.101+abs(width)*.8)<.012 or abs(width)<.009 and y<-.094):
       c=tint(0x594436 if fisher else 0x815951,.94+.12*sin(x*160)**2)
     # The original practice top is knitted grey; if visible at the neck,
     # turn it into the undercollar instead of a very bright stray sliver.
     if (1.238 if woman else 1.305)<z<(1.348 if woman else 1.423) and max(c)-min(c)<33:
      c=tint(0xaa9065 if fisher else 0xb8a685,.96+.08*sin(71*x)**2)
    else:
     hue=colors.get(me.materials[mat].name,0xa1836e) if mat<len(me.materials) else 0xa1836e
     grain=1+.026*sin(79*x+44*z)+.021*cos(62*y-31*z)
     c=tint(hue,grain)
    index[k]=len(verts);verts.append((x,y,z,*c))
   inds.append(index[k])
 bpy.data.meshes.remove(me)
# A low fitted work cloth with a knot and short ends, plus a separately shaped
# cap for each hairstyle. Small face and wardrobe details reuse existing shape.
def add(pts,faces,shade):
 off=len(verts)
 for i,p in enumerate(pts):verts.append((*p,*shade(i,p)))
 for face in faces:inds.extend(off+t for t in face)
def rows(points,color,closed=True,reverse=False):
 n=len(points[0]);pts=[p for row in points for p in row];fs=[]
 for k in range(len(points)-1):
  for i in range(n if closed else n-1):
   j=(i+1)%n;a=k*n+i;b=k*n+j;c=a+n;d=b+n
   fs.extend(((a,b,d),(a,d,c)))
 add(pts,[tuple(reversed(f)) for f in fs] if reverse else fs,color)
def oval(loc,radii,shade,n=14,levels=7):
 cx,cy,cz=loc;rx,ry,rz=radii
 rows([[(cx+rx*sin(pi*k/levels)*cos(a),cy+ry*sin(pi*k/levels)*sin(a),cz-rz*cos(pi*k/levels)) for a in [2*pi*i/n for i in range(n)]] for k in range(levels+1)],shade)
def ribbons(points,widths,hue):
 out=[]
 for i,(x,y,z) in enumerate(points):
  w=widths[i]/2
  out.append([(x-w,y,z),(x,y-.007,z+.004),(x+w,y,z)])
 rows(out,lambda i,p:tint(hue, .92+(i%3)*.055),False)
headtop=max(p[2] for p in verts if abs(p[0])<.12)
headpoly=[(p[0],p[1],p[2]) for p in verts if abs(p[2]-(headtop-.11))<.012 and abs(p[0])<.2]
xmin=min(p[0] for p in headpoly);xmax=max(p[0] for p in headpoly)
ymin=min(p[1] for p in headpoly);ymax=max(p[1] for p in headpoly)
cx=(xmin+xmax)/2; cy=(ymin+ymax)/2+.005
rx=(xmax-xmin)/2;ry=(ymax-ymin)/2
N=32
angs=[2*pi*i/N for i in range(N)]
def angle(a):return (a+pi*.5+pi)%(2*pi)-pi
def haircap():
 # Sculpted rim: temple steps, exposed ears, lower nape; different waviness by role.
 def cutoff(a):
  front=max(0,-sin(a))**2;side=abs(cos(a))**7
  if woman:return 1.84-.60*front-.24*side+.35*max(0,cos(2*angle(a)))*front+.06*sin(3*a)
  if fisher:return 1.77-.48*front-.20*side+.07*sin(4*a)
  return 1.74-.60*front-.19*side+.13*sin(5*a)+.11*cos(3*a)
 data=[]
 for k in range(10):
  row=[]
  for a in angs:
   t=.02+(cutoff(a)-.02)*(k/9)
   bump=.009+.009*sin(7*a+.48*t)**2+.008*cos(4*a+t)**2
   x=cx+(rx+.007+bump)*sin(t)*cos(a)
   y=cy+(ry+bump)*sin(t)*sin(a)
   z=headtop-.113+(.119+(.012 if not fisher else .004))*cos(t)
   if woman:
    x+=.025*(1-k/9)
   if not woman and not fisher:
    x+=.032*(1-k/9)
    z+=.014*sin(a+1.2)*(1-k/9)
   row.append((x,y,z))
  data.append(row)
 base=0x33251f if woman else 0x282a29 if fisher else 0x3c3028
 rows(data,lambda i,p:tint(base,.88+.30*sin((i%N)*.76+(i//N)*.08)**2),reverse=True)
haircap()
if fisher:
 # Band follows the head, slopes down behind the ear, and wraps into a small knot.
 data=[]
 for k in range(4):
  row=[]
  for a in angs:
   side=max(0,abs(cos(a))-.6)
   height=headtop-.104+.013*(-sin(a))+.013*cos(a)+.006*cos(3*a)
   grow=(.002,.012,.010,.002)[k]
   x=cx+(rx+.014+grow)*cos(a)
   y=cy+(ry+.016+grow)*sin(a)
   row.append((x,y,height+(-.027,-.018,.014,.02)[k]-.005*side))
  data.append(row)
 rows(data,lambda i,p:tint(0x343f46,(.87,1.04,1.13,.93)[i//N]+.05*sin(i*.6)))
 knot=(cx+.057,cy+ry+.023,headtop-.110)
 oval(knot,(.036,.028,.021),lambda i,p:tint(0x333d44,.89+.23*sin(i*.71)**2))
 ribbons([knot,(knot[0]+.035,knot[1]+.014,knot[2]-.023),(knot[0]+.021,knot[1]+.018,knot[2]-.091),(knot[0]-.019,knot[1]+.002,knot[2]-.119)],[.03,.037,.044,.029],0x3c4850)
 ribbons([knot,(knot[0]-.037,knot[1]+.017,knot[2]-.023),(knot[0]-.056,knot[1]+.019,knot[2]-.075)],[.03,.04,.018],0x343e44)
elif woman:
 # Lower asymmetrical tied roll, amber binding and two short face-framing locks.
 oval((cx-.049,cy+ry*.94,headtop-.069),(.073,.079,.047),lambda i,p:tint(0x3c2a24,.88+.37*sin(i*.75)**2))
 oval((cx-.042,cy+ry*.83,headtop-.104),(.063,.060,.012),lambda i,p:tint(0xa77855, .91+.15*sin(i*.84)**2))
 for sign,drop in [(-1,.102),(1,.064)]:
  ribbons([(cx+sign*.072,cy-ry*.77,headtop-.028),(cx+sign*.100,cy-ry*.79,headtop-.072),
  (cx+sign*.100,cy-ry*.63,headtop-.106-drop*.34),(cx+sign*.097,cy-ry*.46,headtop-.106-drop*.75)],
  [.029,.037,.026,.005],0x392823)
else:
 # Mill-hand: high swept, deliberately broken silhouette and tapering temple locks.
 for i in range(5):
  sx=cx-.102+i*.042
  ribbons([(sx+.01,cy-ry*.55,headtop-.131),(sx,cy-ry*.82,headtop-.066),
   (sx+.025,cy-ry*.55,headtop+.002),(sx+.050,cy-ry*.06,headtop+.016+.011*sin(i))],
   [.007,.041,.051,.009],0x3b3027)
lo=min(v[2] for v in verts);hi=max(v[2] for v in verts)
sf=(1.60 if fisher else 1.53 if woman else 1.64)/(hi-lo)
with open(out,'wb') as f:
 f.write(struct.pack('<4sII',b'LNC1',len(verts),len(inds)))
 for x,y,z,*c in verts:f.write(struct.pack('<fffBBBx',x*sf,(z-lo)*sf,-(y-.04)*sf,*c))
 f.write(struct.pack('<'+'H'*len(inds),*inds))
print('export',profile,len(verts),len(inds)//3,len(verts)*16+len(inds)*2+12,'raw head',headtop, (rx,ry,cy))
