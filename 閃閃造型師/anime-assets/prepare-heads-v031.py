from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import json,numpy as np
import os
root=Path(os.environ.get('PORTRAIT_SOURCE_DIR','generated_images'))
out=Path(__file__).resolve().parent
W,H=420,520
# Measured eye centres from the 950px wide previews of authored sheets.
def load(name):return Image.open(root/f'exec-{name}.png').convert('RGBA')
s1=load('3618480e-dd47-4e2c-9357-56319cac1236');s2=load('3487cb86-b29b-411c-a1df-02b1f4aa3eaa');s3=load('bf8884ba-273c-4f10-8ac0-020edc218ae5')
# x-left iris, x-right iris, eye-line y; same scale as preview.
entries=[
 ('bob',s1,(0,0,512,512),(135,197,132)),
 ('long',s1,(512,0,1024,512),(446,503,124)),
 ('wave',s1,(1024,0,1536,521),(760,818,119)),
 ('twin',s1,(0,512,512,1024),(139,199,449)),
 ('pony',s1,(512,512,1024,1024),(450,502,450)),
 ('buns',s1,(1024,521,1536,1024),(764,818,451)),
 ('curl',s2,(0,0,768,512),(243,303,130)),
 ('braid',s2,(768,0,1536,534),(645,703,119)),
 ('short',s2,(0,512,768,1024),(247,309,484)),
 ('bun',s2,(768,534,1536,1024),(646,706,487)),
 ('smile',s3,(0,0,512,512),(133,199,143)),
 ('grin',s3,(512,0,1024,512),(451,518,142)),
 ('wink',s3,(1024,0,1536,512),(766,833,143)),
 ('wow',s3,(0,512,512,1024),(133,199,456)),
 ('cool',s3,(512,512,1024,1024),(452,518,458))
]
def normalize(src,box,eyes):
 x1,x2,y=eyes;ratio=src.width/950; ex=(x1+x2)*.5*ratio-box[0];ey=y*ratio-box[1];scale=72/((x2-x1)*ratio)
 sub=src.crop(box)
 im=sub.transform((W,H),Image.Transform.AFFINE,(1/scale,0,ex-210/scale,0,1/scale,ey-200/scale),Image.Resampling.BICUBIC)
 return im
frames=[normalize(a,b,c) for _,a,b,c in entries]
atlas=Image.new('RGBA',(W*5,H*3))
preview=Image.new('RGB',(W*5//2,H*3//2),'#e4d4db')
for i,im in enumerate(frames):
 atlas.alpha_composite(im,(i%5*W,i//5*H))
 bg=Image.new('RGBA',im.size,'#e4d4db');bg.alpha_composite(im);bg=bg.resize((W//2,H//2));preview.paste(bg.convert('RGB'),(i%5*W//2,i//5*H//2))
 draw=ImageDraw.Draw(preview);draw.text((i%5*W//2+4,i//5*H//2+4),entries[i][0],fill='#65435b')
 draw.line((i%5*W//2,i//5*H//2+100,i%5*W//2+W//2,i//5*H//2+100),fill='#78665c',width=1)
preview.save('/tmp/head-v031-grid.jpg',quality=94)
atlas.save(out/'portrait-atlas-v031.webp',quality=92,method=5,exact=True)
# Pixel-layer masks: use central face/neck geometry and colour separation.
def mask_head(frame):
 rgba=np.asarray(frame);rgb=rgba[:,:,:3].astype(float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2];alpha=rgba[:,:,3].astype(float)/255
 yy,xx=np.indices(alpha.shape);luma=.2126*r+.7152*g+.0722*b
 # Smooth region for skin, subjective expression not touched by hair dye.
 face=Image.new('L',(W,H));d=ImageDraw.Draw(face);d.polygon([(x,y+60) for x,y in [(140,86),(157,62),(210,61),(260,76),(282,108),(288,160),(272,195),(251,219),(249,263),(171,263),(171,221),(148,195),(132,161),(134,111)]],fill=255)
 reg=np.asarray(face.filter(ImageFilter.GaussianBlur(5))).astype(float)/255
 # Light warm pixels are skin; dark material in the face region remains hair only
 # away from the eye/lip/nose zones to prevent recolouring eyelashes.
 warm=np.clip((r-g+2)/12,0,1)*np.clip((g-b+3)/13,0,1)
 bright=np.clip((luma-101)/41,0,1)
 neckZone=(abs(xx-210)<55)&(yy>240)&(yy<346)
 skin=np.maximum(reg,neckZone.astype(float)*.92)*warm*bright*alpha
 # avoid covering irises/eyes and lips with hair dye
 eyearea=((abs(xx-174)<30)|(abs(xx-246)<30))&(abs(yy-200)<19)
 moutharea=(abs(xx-210)<37)&(abs(yy-258)<15)
 central=(xx>148)&(xx<272)&(yy>177)&(yy<286)
 hair=(1-reg*.95)*alpha*np.clip((190-luma)/55,0,1)*np.clip((r-b+3)/13,0,1)
 hair=np.maximum(hair,(1-bright)*reg*alpha*.65*(~central))
 hair[eyearea|moutharea]=0
 # hair bright highlights stay part of selected hair outside skin; don't tint empty background.
 hair=np.maximum(hair,(1-reg)*alpha*.88);hair*=1-np.clip(skin*1.12,0,1)
 iris=np.zeros_like(alpha)
 for cx in (174,246):
  z=((xx-cx)/10.5)**2+((yy-200)/12.5)**2
  cand=np.clip((1.12-z)/.48,0,1)*alpha*np.clip((luma-12)/32,0,1)*np.clip((195-luma)/60,0,1)*np.clip((r-b+4)/25,0,1)
  iris=np.maximum(iris,cand)
 # Preserve sclera, black lashes, and teeth even on the darkest skin option.
 eyeCore=(((xx-174)/23)**2+((yy-200)/12)**2<1)|(((xx-246)/23)**2+((yy-200)/12)**2<1)
 toothCore=((xx-210)/32)**2+((yy-244)/11)**2<1
 chroma=rgb.max(2)-rgb.min(2)
 skin[eyeCore&((luma<110)|((luma>155)&(chroma<38)))]=0
 skin[toothCore&((luma>175)&(chroma<35))]=0
 skin*=1-iris
 sm=Image.fromarray((np.clip(skin,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.78))
 skin=np.asarray(sm).astype(float)/255*alpha
 skin[eyeCore&((luma<90)|((luma>178)&(chroma<28)))]=0
 skin[toothCore&((luma>198)&(chroma<25))]=0
 m=np.zeros((H,W,3),np.uint8);m[:,:,0]=(np.clip(hair,0,1)*255).astype(np.uint8);m[:,:,1]=(np.clip(skin,0,1)*255).astype(np.uint8);m[:,:,2]=(np.clip(iris,0,1)*255).astype(np.uint8)
 return Image.fromarray(m)
mask=Image.new('RGB',atlas.size)
for i,im in enumerate(frames):mask.paste(mask_head(im),(i%5*W,i//5*H))
mask.save(out/'portrait-mask-v031.webp',lossless=True,method=5)
# Dressed headless bodies, same full-frame normalization as v0.2. 4 slots: silk, trousers, sun, party.
bw,bh=520,1024;body=Image.new('RGBA',(bw*4,bh));bm=Image.new('RGB',(bw*4,bh))
bodyFrames=[]
for path in ['dd55719c-fee9-40f1-8307-62443a7926a8','a3639c6d-e63b-4b35-963d-6db2efe668db']:
 im=load(path);w,h=im.size
 for j in range(2):
  sub=im.crop((w*j//2,0,w*(j+1)//2,h));box=sub.getchannel('A').point(lambda x:255 if x>20 else 0).getbbox();sub=sub.crop(box);scale=min(505/sub.width,879/sub.height);sub=sub.resize((round(sub.width*scale),round(sub.height*scale)),Image.Resampling.LANCZOS)
  aa=np.asarray(sub);xs=np.where(aa[:max(10,int(sub.height*.036)),:,3].max(axis=0)>50)[0];cx=(xs[0]+xs[-1])/2 if len(xs) else sub.width*.5
  x=max(4,min(bw-4-sub.width,round(bw*.5-cx)));y=1013-sub.height
  c=Image.new('RGBA',(bw,bh));c.alpha_composite(sub,(x,y));bodyFrames.append(c)
for i,im in enumerate(bodyFrames):
 body.alpha_composite(im,(i*bw,0));a=np.asarray(im);rgb=a[:,:,:3].astype(float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2];alpha=a[:,:,3].astype(float)/255;luma=.2126*r+.7152*g+.0722*b;yy,xx=np.indices(alpha.shape)
 # skin mask covers the neck, hands, and exposed legs; cream cloth is less saturated.
 warmth=np.clip((r-g-14)/16,0,1)*np.clip((g-b-6)/16,0,1)
 skin=warmth*np.clip((luma-80)/70,0,1)*alpha
 # exclude the dress/upper center where warm cloth (sun/pink) is not skin.
 neck=(yy<190)&(abs(xx-260)<75);arms=(yy>168)&(yy<570)&((xx<195)|(xx>325));legs=(yy>670)&(yy<915)&(abs(xx-260)<105)
 if i==2: skin*=((neck|arms|legs)&~((yy>320)&(abs(xx-260)<145)))
 elif i==3:skin*=((neck|arms|legs)&~((yy>340)&(abs(xx-260)<150)))
 else:skin*=neck|((yy>385)&(yy<566)&((xx<150)|(xx>370)))|legs
 top=(yy>165)&(yy<470)&(abs(xx-260)<195);top=np.clip((luma-90)/60,0,1)*np.clip((.49-(rgb.max(axis=2)-rgb.min(axis=2))/(rgb.max(axis=2)+1))/.22,0,1)*top*alpha*(1-skin)
 bottom=np.clip((np.minimum(g,b)-r-2)/12,0,1)*((yy>=305)&(yy<926))*alpha
 if i>=2:top=top*0;bottom=bottom*0
 mm=np.stack((np.clip(top,0,1)*255,np.clip(skin,0,1)*255,np.clip(bottom,0,1)*255),axis=2).astype(np.uint8);bm.paste(Image.fromarray(mm),(i*bw,0))
body.save(out/'body-atlas-v031.webp',quality=91,method=5,exact=True);bm.save(out/'body-mask-v031.webp',lossless=True,method=5)
# compositing preview for all four normal body fits; head uses normalized scale and eye alignment
sheet=Image.new('RGB',(520*2,1024),'#e4d4db')
for i,b in enumerate(bodyFrames):
 c=Image.new('RGBA',(bw,bh),'#e4d4db');c.alpha_composite(b);h=frames[[1,4,0,7][i]].resize((round(W*46/72),round(H*46/72)),Image.Resampling.LANCZOS)
 x=round(260-h.width/2);y=round(98-200*46/72);c.alpha_composite(h,(x,y));c=c.resize((260,512));sheet.paste(c.convert('RGB'),(i*260,0))
sheet.crop((0,0,1040,512)).save('/tmp/head-body-v031.jpg',quality=94)
(out/'portrait-meta-v031.json').write_text(json.dumps({'width':W,'height':H,'cols':5,'rows':3,'headKeys':[i[0] for i in entries],'headBoxes':[list(im.getchannel('A').point(lambda a:255 if a>24 else 0).getbbox()) for im in frames],'eyeCenters':[[174,200],[246,200]],'bodyWidth':bw,'bodyHeight':bh,'bodyKeys':['d_atelier_silk','d_atelier_city','d_sun','d_party']},ensure_ascii=False))
print([(p.name,p.stat().st_size) for p in out.glob('*v031*')])
