"""Prepare transparent directional fallback art from the approved model renders.
Usage: python tools/art/sea_fauna_fallback.py RENDER_DIR OUTPUT_DIR
The render directory is produced by sea_fauna_review.py.
"""
import sys
from pathlib import Path
from PIL import Image
src,out=map(Path,sys.argv[1:3]);out.mkdir(parents=True,exist_ok=True)
for kind in ('flyingFish','seaJelly','tideSnake','waveOctopus'):
    for view,suffix in [('front',''),('side','-left'),('opposite','-right'),('back','-back')]:
        im=Image.open(src/f'{kind}-{view}.png').convert('RGBA')
        l,t,r,b=im.getchannel('A').getbbox();pad=max(4,round((b-t)*.02))
        im=im.crop((max(l-pad,0),max(t-pad,0),min(r+pad,im.width),min(b+pad,im.height)))
        im.save(out/f'{kind}{suffix}.webp',quality=88,method=6)
