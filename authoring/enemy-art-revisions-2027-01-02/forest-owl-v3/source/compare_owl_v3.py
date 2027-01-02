from PIL import Image,ImageDraw,ImageFont
import numpy as np,json
from scipy.ndimage import label as connected_label,binary_fill_holes,binary_erosion,binary_dilation
from pathlib import Path
P=Path(__file__).parent.parent;R=P/'review'
A=Image.open(P/'source/approved-concept.png').convert('RGB')
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc';f=ImageFont.truetype(font,27,index=0);fs=ImageFont.truetype(font,17,index=0);ft=ImageFont.truetype(font,34,index=0)
bg=(241,235,223)
def mask(im):
 a=np.array(im,dtype=float);bgcol=np.median(a[:15],axis=(0,1));d=np.linalg.norm(a-bgcol,axis=-1);m=d>37
 q,num=connected_label(m);sizes=np.bincount(q.ravel());sizes[0]=0;m=q==sizes.argmax();m=binary_fill_holes(m);return m
def cut(im):
 m=mask(im);ys,xs=np.where(m);bbox=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);return im.crop(bbox),Image.fromarray(m.astype('uint8')*255).crop(bbox)
def normalized(im,outsize=(470,580),height=505):
 c,m=cut(im);scale=height/c.height;sz=(round(c.width*scale),height);c=c.resize(sz,Image.Resampling.LANCZOS);m=m.resize(sz,Image.Resampling.NEAREST)
 out=Image.new('RGB',outsize,bg);mm=Image.new('L',outsize,0);xy=((out.width-c.width)//2,30);out.paste(c,xy,m);mm.paste(m,xy);return out,np.array(mm)>127
reference={'front':A.crop((95,25,610,655)),'side':A.crop((650,25,1110,655)),'wings':A.crop((1150,25,2130,660))}
measured={}
im=Image.new('RGB',(1410,1250),bg);d=ImageDraw.Draw(im);d.text((20,10),'森梟　承認原画と3Dの輪郭照合',font=ft,fill='#273b31');d.text((20,57),'同じ高さで合わせ、幅は変形していない／青＝原画・赤＝3D輪郭',font=fs,fill='#45544a')
for j,(tag,name) in enumerate([('front','正面'),('side','側面')]):
 old,om=normalized(reference[tag]);new,nm=normalized(Image.open(R/(tag+'.png')).convert('RGB'))
 iou=float((om&nm).sum()/(om|nm).sum());ob=np.where(om)[1];nb=np.where(nm)[1];ratio=(float(nb.max()-nb.min()+1)/float(ob.max()-ob.min()+1))
 measured[tag]={'silhouette_iou':iou,'width_ratio':ratio}
 both=Image.fromarray(((np.asarray(old,dtype=float)*.50+np.asarray(new,dtype=float)*.50)).astype(np.uint8))
 ar=np.array(both);outO=binary_dilation(om,iterations=2)^binary_erosion(om,iterations=2);outN=binary_dilation(nm,iterations=2)^binary_erosion(nm,iterations=2)
 ar[outO]=[47,103,181];ar[outN]=[191,77,58];ar[outN&outO]=[69,57,90];both=Image.fromarray(ar)
 y=85+j*580
 for i,(obj,label) in enumerate([(old,'承認原画'),(new,'3D実描画'),(both,f'輪郭重ね合わせ　{100*iou:.1f}%')]):
  im.paste(obj,(i*470,y));d.text((i*470+12,y+8),name+'　'+label,font=f,fill='#283b31')
im.save(R/'owl-v3-overlay.jpg',quality=94)
# Comparison sheet uses actual game render and exact original crop, with plenty
# of room around spread wings. No scale/depth inference from the open 3/4 pose.
sheet=Image.new('RGB',(1480,1050),bg);d=ImageDraw.Draw(sheet);d.text((20,9),'森梟　承認原画 → 新しい3Dモデル',font=ft,fill='#273b31')
for j,(tag,model,lab) in enumerate([('front','front','正面'),('side','side','側面'),('wings','wing-front','翼を広げる攻撃姿勢')]):
 for row,img in enumerate([reference[tag],Image.open(R/(model+'.png')).convert('RGB')]):
  c,m=cut(img);c.thumbnail((470,420),Image.Resampling.LANCZOS);m=m.resize(c.size,Image.Resampling.NEAREST);x=j*490+(490-c.width)//2;y=83+row*477;sheet.paste(c,(x,y),m);d.text((j*490+12,y-28),('原画 ' if row==0 else '3D ')+lab,font=f,fill='#283b31')
sheet.save(R/'owl-v3-poses.jpg',quality=94)
line=Image.new('RGB',(1350,580),bg);d=ImageDraw.Draw(line);d.text((15,10),'森林の妖　実ゲームの同一照明・同一描画処理',font=ft,fill='#273b31');d.text((15,55),'見比べやすいよう個別に画角調整（実寸比ではありません）',font=fs,fill='#45544a')
for i,(tag,name) in enumerate([('beetle','鎧甲虫'),('angle','森梟 V3'),('snake','青蛇')]):
 c,m=cut(Image.open(R/(tag+'.png')).convert('RGB'));c.thumbnail((430,410),Image.Resampling.LANCZOS);m=m.resize(c.size,Image.Resampling.NEAREST)
 x=i*450+(450-c.width)//2;y=92+(411-c.height)//2;line.paste(c,(x,y),m);d.text((i*450+225,530),name,font=f,fill='#283b31',anchor='mt')
line.save(R/'owl-v3-roster.jpg',quality=94)
(R/'silhouette-metrics.json').write_text(json.dumps(measured,indent=2));print(measured)
