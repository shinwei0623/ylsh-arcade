from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
import numpy as np,json,sys
here=Path(__file__).resolve().parent
out=here.parent/'assets'
W,H=520,1024
base=Image.open(out/'model.webp').convert('RGBA')
c=Image.new('RGBA',(W,H));c.alpha_composite(base,(40,0));frames=[c]
for file,count in [('pose-sheet-v02.webp',3),('trousers-sheet-v02.webp',2)]:
 im=Image.open(here/file).convert('RGBA');w,h=im.size
 for j in range(count):
  sub=im.crop((round(w*j/count),0,round(w*(j+1)/count),h));bbox=sub.getchannel('A').point(lambda p:255 if p>20 else 0).getbbox()
  sub=sub.crop(bbox);scale=min(508/sub.width,1004/sub.height);sub=sub.resize((round(sub.width*scale),round(sub.height*scale)),Image.Resampling.LANCZOS)
  arr=np.asarray(sub);row=arr[int(sub.height*.16):int(sub.height*.24),:,3];xs=np.where(row.max(axis=0)>40)[0];cx=(xs[0]+xs[-1])/2 if len(xs) else sub.width/2
  px=max(4,min(516-sub.width,round(260-cx)));py=1013-sub.height
  c=Image.new('RGBA',(W,H));c.alpha_composite(sub,(px,py));frames.append(c)
# Manual upper-garment masks are scoped around actual fabric, preserving hair, face, hands, jewelry and boots.
polys=[
[(x+40,y) for x,y in [(194,155),(246,155),(256,179),(268,203),(293,223),(302,241),(304,268),(301,300),(296,307),(322,306),(332,335),(359,371),(370,399),(362,420),(352,428),(353,453),(328,459),(318,423),(304,395),(288,370),(274,337),(163,337),(151,354),(143,389),(126,425),(111,431),(111,463),(86,460),(88,432),(74,420),(69,407),(83,370),(105,312),(115,268),(115,233),(122,195),(137,183),(159,183),(182,174)]],
[(218,157),(284,162),(320,183),(344,210),(352,268),(350,303),(377,340),(400,387),(416,426),(405,459),(383,474),(374,447),(352,420),(337,370),(323,338),(191,339),(184,369),(178,393),(172,420),(143,421),(128,401),(123,373),(141,333),(153,267),(158,221),(173,189),(201,181)],
[(203,154),(276,163),(306,179),(330,221),(335,275),(320,311),(347,345),(357,378),(369,419),(384,456),(369,476),(350,461),(333,414),(320,374),(306,330),(201,328),(185,324),(154,345),(130,368),(91,352),(62,320),(44,293),(44,270),(70,233),(107,204),(152,181),(178,176)],
[(198,155),(268,161),(299,177),(326,210),(336,256),(328,301),(350,332),(378,358),(410,389),(429,420),(437,444),(422,466),(400,458),(383,432),(354,410),(330,365),(309,336),(171,329),(144,345),(120,366),(88,349),(60,329),(37,302),(33,275),(56,242),(93,205),(138,182),(166,178)],
[(213,153),(259,153),(287,173),(312,186),(333,213),(342,259),(342,305),(351,344),(354,407),(357,467),(330,474),(322,440),(310,380),(303,349),(185,351),(172,380),(163,421),(161,472),(132,472),(135,427),(138,379),(149,327),(151,267),(148,231),(154,191),(184,176),(206,174)],
[(190,153),(247,153),(277,170),(305,182),(337,203),(354,238),(350,284),(337,342),(346,381),(351,415),(353,468),(331,475),(315,454),(305,401),(289,351),(172,351),(150,379),(127,416),(119,443),(93,441),(88,418),(103,378),(114,337),(124,286),(123,244),(130,197),(162,178),(180,172)]]
anchors=[{'hair':[215,65],'chest':[268,199]},{'hair':[230,66],'chest':[260,206]},{'hair':[204,66],'chest':[270,208]},{'hair':[187,65],'chest':[237,202]},{'hair':[209,65],'chest':[250,208]},{'hair':[180,67],'chest':[232,208]}]
atlas=Image.new('RGBA',(W*len(frames),H));maskAtlas=Image.new('RGB',(W*len(frames),H));preview=Image.new('RGB',(W*3//2,H),'#293b32')
for i,(frame,pts) in enumerate(zip(frames,polys)):
 arr=np.asarray(frame);rgb=arr[:,:,:3].astype(float);alpha=arr[:,:,3].astype(float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2];luma=rgb@np.array([.2126,.7152,.0722]);sat=(rgb.max(2)-rgb.min(2))/(rgb.max(2)+1)
 poly=Image.new('L',(W,H));ImageDraw.Draw(poly).polygon(pts,fill=255);top=np.asarray(poly.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
 # The ivory cloth has low chroma; retain darker hair, belt, skin and buttons.
 top*=np.clip((luma-86)/48,0,1)*np.clip((.46-sat)/.16,0,1)*np.clip((39-(r-g))/14,0,1)
 yy,xx=np.indices(alpha.shape);bot=np.clip((np.minimum(g,b)-r-2)/12,0,1)*((yy>=305)&(yy<(936 if i>=4 else 826)))
 # avoid gold belt hardware based on chroma rather than removing a stripe.
 top*=alpha>5;bot*=alpha>5
 data=np.zeros((H,W,3),dtype=np.uint8);data[:,:,0]=(top*255).astype(np.uint8);data[:,:,2]=(bot*255).astype(np.uint8)
 atlas.alpha_composite(frame,(W*i,0));maskAtlas.paste(Image.fromarray(data),(W*i,0))
 # Preview exact palette blend matching JS.
 pp=rgb.copy()
 for t,wgt,mid in [([197,141,151],top,174),([144,111,91],bot,80 if i>=4 else 76)]:
  nc=np.clip((luma/mid)[:,:,None]*np.array(t),0,255)
  pp=pp*(1-wgt[:,:,None])+nc*wgt[:,:,None]
 v=np.zeros_like(arr);v[:,:,:3]=pp.astype('uint8');v[:,:,3]=arr[:,:,3]
 bg=Image.new('RGBA',(W,H),'#293b32');bg.alpha_composite(Image.fromarray(v,'RGBA'));bg=bg.resize((W//2,H//2));preview.paste(bg.convert('RGB'),((i%3)*W//2,(i//3)*H//2))
atlas.save(out/'pose-atlas-v02.webp',quality=90,method=5,exact=True)
maskAtlas.save(out/'pose-mask-v02.webp',lossless=True,method=5)
(out/'pose-meta-v02.json').write_text(json.dumps({'frameWidth':W,'height':H,'frames':['silk-front','silk-walk','silk-pivot','silk-editorial','city-front','city-walk'],'anchors':anchors},ensure_ascii=False))
preview.save('/tmp/pose-palette-v02.jpg',quality=92)
print('atlas',atlas.size,'bytes',[(p.name,p.stat().st_size) for p in out.glob('*v02*')])
