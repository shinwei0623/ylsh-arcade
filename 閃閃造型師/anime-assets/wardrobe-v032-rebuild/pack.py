from pathlib import Path
from PIL import Image
import json
P=Path(__file__).parent;out=P/'release';out.mkdir(exist_ok=True);m=json.load(open(P/'art-meta.json'))
catalog=json.load(open(P/'catalog.json'))
groups=[['dress'],['top','bottom'],['outer','shoes','socks'],['head','face'],['neck','hand','back']]
idx={}
for i,grp in enumerate(groups):
 ids=[x['id'] for x in catalog if x['slot'] in grp]
 tw,th=420,730 if i==0 else 380
 if i==0:tw=420
 cols=4;rows=(len(ids)+cols-1)//cols
 atlas=Image.new('RGBA',(cols*tw,rows*th))
 for j,id in enumerate(ids):
  a=Image.open(P/'art'/(id+'.webp')).convert("RGBA");a.thumbnail((tw-8,th-8),Image.Resampling.LANCZOS);x=(j%cols)*tw+4;y=j//cols*th+4
  atlas.paste(a,(x,y))
  idx[id]={'sheet':i,'rect':[x,y,a.width,a.height]}
 atlas.save(out/f'wardrobe-{i}.webp',quality=92,method=6)
b=Image.open(P/'art/base.webp');b.save(out/'wardrobe-base.webp',quality=94,method=6)
(out/'wardrobe-index.json').write_text(json.dumps(idx,ensure_ascii=False,indent=1));print(len(idx),'images')
