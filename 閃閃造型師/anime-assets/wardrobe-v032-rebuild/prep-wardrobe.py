from PIL import Image
import numpy as np, json
from scipy import ndimage as ndi
from pathlib import Path
P=Path(__file__).parent; src=P/'source'; out=P/'art';out.mkdir(exist_ok=True)
groups=json.loads((P/'sheets.json').read_text())
config=[('dress-sheet',4,3,groups[0]['items']),('separates-sheet',4,5,groups[1]['items']+groups[2]['items']),('outer-sheet',4,5,groups[3]['items']+groups[4]['items']),('heads-sheet',4,4,groups[5]['items']),('accessories-sheet',4,5,groups[6]['items']+groups[7]['items']),('premium-sheet',5,1,['base-old','d_atelier_silk','d_atelier_city','d_sun','d_party']),('base',1,1,['base'])]
meta={}
def isolate(im,id):
    rgb=np.array(im.convert('RGB'));mi=rgb.min(2);ma=rgb.max(2);ch=ma-mi
    fg=(mi<229)|(ch>14)
    lab,n=ndi.label(fg);counts=np.bincount(lab.ravel());counts[0]=0
    # Preserve multiple disconnected products: paired shoes, decals, and delicate strings.
    keep=counts>=max(5,fg.size//100000)
    if id not in ['g_paint','w_angel','w_fly','n_pearl','a_ball'] and not id.startswith(('f_','s_')):
        # A neighboring cell can produce a thin sliver; the intended article is the dominant contiguous object.
        maxlabel=counts.argmax()
        keep=np.zeros_like(keep);keep[maxlabel]=True
    else:
        keep=counts>=max(5, int(counts.max()*.012))
        keep[0]=False
    fg=keep[lab]
    # preserve internal pale highlights in garments, but not clear lens/helmet/necklace opening
    fill=ndi.binary_fill_holes(fg)
    if id in ['g_round','h_space','n_pearl','h_cat']:fill=fg
    # other garment gaps are connected to border and thus remain transparent
    alpha=ndi.gaussian_filter(fill.astype(np.float32),.62)
    alpha=np.where(fill, np.maximum(alpha,.88), np.where(mi>=243,0,alpha))
    alpha=(alpha*255).clip(0,255).astype('uint8')
    rgba=np.dstack([rgb,alpha]); im=Image.fromarray(rgba,'RGBA')
    bbox=im.getbbox()
    if not bbox:raise Exception(id)
    im=im.crop(bbox)
    if id.startswith('o_') and id!='o_cape':
      # Isolate open front: interior backing is not the wearer. Keep the trench belt.
      from PIL import ImageDraw,ImageFilter
      w,h=im.size; mask=Image.new('L',(w,h),255);d=ImageDraw.Draw(mask)
      holes={
        'o_denim':[(.38,.06),(.60,.06),(.59,.70),(.63,.72),(.38,.72),(.40,.46)],
        'o_trench':[(.40,.04),(.60,.04),(.58,.43),(.42,.43)],
        'o_fur':[(.38,.09),(.62,.09),(.60,.99),(.41,.99)],
        'o_lab':[(.40,.06),(.60,.06),(.59,.99),(.43,.99)],
        'o_rider':[(.40,.06),(.61,.06),(.58,.70),(.43,.70)],
        'o_rain':[(.40,.07),(.59,.07),(.58,.99),(.42,.99)],
        'o_blazer':[(.42,.04),(.59,.04),(.56,.91),(.44,.91)]}
      pts=holes[id];d.polygon([(int(x*w),int(y*h)) for x,y in pts],fill=0)
      if id=='o_trench':d.polygon([(int(x*w),int(y*h)) for x,y in [(.43,.51),(.57,.51),(.59,.99),(.43,.99)]],fill=0)
      im.putalpha(Image.fromarray(np.minimum(np.array(im.getchannel('A')),np.array(mask.filter(ImageFilter.GaussianBlur(.55))))))
    if id=='base':im.thumbnail((430,1250),Image.Resampling.LANCZOS)
    else:im.thumbnail((650,850),Image.Resampling.LANCZOS)
    im.save(out/(id+'.webp'),quality=91,method=6)
    return {'size':list(im.size),'sourceBbox':list(bbox)}
for name,cols,rows,ids in config:
    f=src/(name+'.png');im=Image.open(f if f.exists() else src/(name+'.webp'))
    w,h=im.size
    for i,id in enumerate(ids):
      c,r=i%cols,i//cols
      box=(round(c*w/cols),round(r*h/rows),round((c+1)*w/cols),round((r+1)*h/rows))
      meta[id]=isolate(im.crop(box),id)
del meta['base-old']
(out/'base-old.webp').unlink()
catalog=json.loads((P/'catalog.json').read_text());assert set(meta)=={x['id'] for x in catalog}|{'base'}
(P/'art-meta.json').write_text(json.dumps(meta,indent=2))
print('prepared',len(meta)-1,'wardrobe assets + base')
