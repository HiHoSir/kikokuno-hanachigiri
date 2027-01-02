"""Reproducible painterly texture for Shizukumori's forest snake. Run python paint_snake.py."""
from PIL import Image
import numpy as np
from pathlib import Path
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t): return np.asarray(a)*(1-t[...,None])+np.asarray(b)*t[...,None]
def make(W,H,head=False):
    u,v=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H)
    q=np.minimum(u,1-u)*2
    waves=.48*np.sin(2*np.pi*(v*6+.25*np.cos(u*2*np.pi)))+.25*np.sin(v*27+u*16)+.12*np.cos(v*67+u*57)
    side=smooth(.06,.62,q)
    belly=smooth(.72,.88,q)
    basal=mix([53,100,78],[92,137,105],side)
    basal=mix(basal,[183,177,110],belly)
    marker=smooth(.12,.46,waves+.17*np.sin(2*np.pi*(u*4-v*9)))*smooth(.82,.12,q)
    basal=mix(basal,[40,71,63],marker*.91)
    pale=smooth(-.23,-.6,waves+.17*np.sin(2*np.pi*(v*7+u*5)))*smooth(.72,.10,q)
    basal=mix(basal,[112,148,113],pale*.57)
    # Handpainted imbricated scales: staggering, restrained edges, warm tips.
    cols=14 if not head else 9
    rows=39 if not head else 9
    vv=v*rows + .21*np.sin(u*np.pi*2)+.14*np.sin(2*np.pi*(u*3+v*4))
    row=np.floor(vv)
    yy=(vv-row)
    xx=((u*cols+row*.5+.11*np.sin(row*1.16))%1)-.5
    # each scale feather-shaped, no harsh black grid; alternate size values
    e=np.abs(xx)/(.50-.21*yy+1e-6)
    lip=smooth(.74,1.08,e)*smooth(.07,.24,yy)
    rim=smooth(.76,.99,yy)*smooth(.02,.55,1.-e)
    lum=.94+.11*(1-np.abs(xx)*1.4)*np.sin(yy*np.pi)+.07*np.sin(row*7.31+np.floor(u*cols+row*.5)*3.27)
    lum-=lip*.17+rim*.10
    scute=(.92+.10*np.sin(vv*np.pi*2)+.05*np.sin(vv*np.pi*4))
    lum=lum*(1-belly)+scute*belly
    # broad drybrush strokes and softened irregular streaks
    brush=.024*np.sin(u*325+np.sin(v*69)*1.7)+.030*np.sin(v*323+np.sin(u*32)*5)+.018*np.cos((u+v)*480)
    lum+=brush+.022*np.cos(u*41-v*33)
    return np.uint8(np.clip(basal*lum[...,None],0,255))
# Blender UV atlas is bottom-up; body spans top 768 px; head and patches below.
im=Image.new('RGB',(1024,1024),(74,112,90))
im.paste(Image.fromarray(make(1024,768)),(0,0))
im.paste(Image.fromarray(make(768,256,True)),(0,768))
# painted accent regions (flat centroid or full spherical UV)
pal=[(198,183,115),(52,83,68),(39,55,47),(232,185,65),(24,33,26),(249,237,172),(68,102,74),(133,117,70)]
for i,col in enumerate(pal):
    x=768+(i%2)*128;y=768+(i//2)*64
    yy,xx=np.mgrid[:64,:128]
    val=.91+.15*np.sin(xx*np.pi/128)*np.sin(yy*np.pi/64)+.035*np.sin(xx*.51+yy*.26)
    im.paste(Image.fromarray(np.uint8(np.clip(np.asarray(col)[None,None,:]*val[:,:,None],0,255))),(x,y))
im.save(Path(__file__).with_name('forestSnake-paint.png'),optimize=True)
