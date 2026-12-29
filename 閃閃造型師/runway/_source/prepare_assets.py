from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from pathlib import Path
import colorsys
here=Path(__file__).resolve().parent
src=Image.open(here/'character-sheet.webp').convert('RGBA')
base=src.crop((130,0,570,1024))
out=here.parent/'assets'; out.mkdir(exist_ok=True)
a=np.array(base);rgb=a[:,:,:3].astype(float); alpha=a[:,:,3].astype(float)
def save(img,p):img.save(out/p,format='WEBP',quality=88,method=6,exact=True)
save(base,'model.webp')
# Explicit garment region masks. Transparent garment layers preserve original highlights and folds.
poly=Image.new('L',base.size);d=ImageDraw.Draw(poly)
d.polygon([(194,155),(246,155),(256,179),(268,203),(293,223),(302,241),(304,268),(301,300),(296,307),(322,306),(332,335),(359,371),(370,399),(362,420),(352,428),(353,453),(328,459),(318,423),(304,395),(288,370),(274,337),(163,337),(151,354),(143,389),(126,425),(111,431),(111,463),(86,460),(88,432),(74,420),(69,407),(83,370),(105,312),(115,268),(115,233),(122,195),(137,183),(159,183),(182,174)],fill=255)
# Reduce mask in darker hair at occluded shoulder, preserve blouse edge shading.
luma=rgb@np.array([.2126,.7152,.0722])
sat=(rgb.max(axis=2)-rgb.min(axis=2))/(rgb.max(axis=2)+1)
top=np.asarray(poly.filter(ImageFilter.GaussianBlur(.8))).astype(float)/255
top*=np.clip((luma-80)/50,0,1)*np.clip((.48-sat)/.19,0,1)
# Skirt's blue-green hues sharply distinct from skin, gold and blouse.
yy,xx=np.indices(alpha.shape)
r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
sk=np.clip((np.minimum(g,b)-r-2)/12,0,1)*((yy>=314)&(yy<818))
# remove belt region, preserve teal waist while retaining gold belt hardware
sk*=np.where((yy>=326)&(yy<=342),0,1)
def recolor(mask,target,mid,name):
    t=np.array(target,dtype=float)
    # texture from original luminance; protect deepest shadows and white highlights
    new=np.clip((luma/mid)[:,:,None]*t,0,255)
    outa=np.zeros_like(a);outa[:,:,:3]=new.astype('uint8');outa[:,:,3]=np.clip(alpha*mask,0,255).astype('uint8')
    save(Image.fromarray(outa,'RGBA'),name)
recolor(top,[197,141,151],174,'top-rose.webp')
recolor(top,[143,158,139],174,'top-sage.webp')
recolor(sk,[144,111,91],76,'skirt-taupe.webp')
recolor(sk,[103,43,65],76,'skirt-wine.webp')
# Blink composited from matching soft skin tone and fine eyelid strokes.
blink=Image.new('RGBA',base.size); p=ImageDraw.Draw(blink)
# Fine eye strips drawn at the original eye coordinates, no large face obstruction.
p.ellipse((185,88,211,104),fill=(223,171,139,255));p.ellipse((230,86,258,101),fill=(226,174,143,255))
p.arc((185,86,213,103),13,165,fill=(77,47,40,255),width=2);p.arc((229,84,259,101),14,165,fill=(77,47,40,255),width=2)
save(blink,'blink.webp')
print('saved',[(x.name,x.stat().st_size) for x in out.glob('*.webp')])
# QA previews
preview=base.copy()
for name in ['top-rose.webp','skirt-taupe.webp']:preview.alpha_composite(Image.open(out/name))
preview.thumbnail((330,768)); bg=Image.new('RGBA',preview.size,'#233832');bg.alpha_composite(preview);bg.convert('RGB').save('/tmp/fashion-palette.jpg',quality=90)
