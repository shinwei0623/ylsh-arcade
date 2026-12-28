from playwright.sync_api import sync_playwright
import base64,io,sys,json
from PIL import Image
P=[
 ('house','building',{'w':4.2,'d':3,'h':2.6,'wall':'plaster'}),
 ('house2','building',{'w':3.6,'d':3,'h':2.4,'wall':'stone','win':[-.9],'doorX':.8,'barrels':True}),
 ('inn','building',{'w':5,'d':3.4,'h':2.8,'wall':'wood','floors':2,'sign':'客棧','lanterns':True,'porch':True}),
 ('wine','building',{'w':4,'d':3,'h':2.6,'wall':'plaster','open':True,'flag':'酒','lanterns':True}),
 ('medicine','building',{'w':4,'d':3,'h':2.6,'wall':'wood','hsign':'藥','win':[-1.2,1.2]}),
 ('thatch','building',{'w':3.8,'d':3,'h':2.2,'wall':'mud','net':True,'curve':.05,'rh':1.3,'thatch':True}),
 ('station','building',{'w':5.2,'d':3.6,'h':3.0,'wall':'wood','hsign':'驛','porch':True,'lanterns':True}),
 ('shrine','shrine',{}),('stall','stall',{}),('cart','cart',{'yaw':0.4}),('jars','jar',{'n':4}),
 ('bamboo','bamboo',{}),('pine','pine',{}),('deadtree','deadtree',{}),
]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://localhost:8765/bake2.html');pg.wait_for_function('window.ready===true',timeout=120000)
    for name,kind,opt in P:
        if opt.get('thatch'):
            pg.evaluate("()=>{}")
        u=pg.evaluate('([k,o])=>window.bakeProp(k,o)',[kind,opt])
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
        bb=im.getbbox(); im=im.crop(bb) if bb else im
        im.thumbnail((256,256),Image.LANCZOS); im.save(f'props/{name}.webp','WEBP',quality=88,method=6)
        print(name,im.size)
    u=pg.evaluate('()=>window.bakeHorse(8,"front")')
    im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
    im=im.resize((im.width//2,im.height//2),Image.LANCZOS);im.save('props/horsecart.webp','WEBP',quality=86,method=6);print('horse',im.size)
    print(errs[:5]);b.close()
