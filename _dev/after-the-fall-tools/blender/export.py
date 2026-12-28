from playwright.sync_api import sync_playwright
import base64,json,sys
sys.path.insert(0,'/home/claude/bake')
src=open('/home/claude/bake/bakeprops.py').read();P=eval(src[src.index('P=[')+2:src.index(']\nwith')+1])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/bake2.html');pg.wait_for_function('window.ready===true',timeout=120000)
    meta={}
    for name,kind,opt in P:
        r=pg.evaluate('([k,o])=>window.exportProp(k,o)',[kind,opt])
        open(f'/tmp/ink/glb/{name}.glb','wb').write(base64.b64decode(r['glb']));meta[name]=r['cam'];print(name)
    json.dump(meta,open('/tmp/ink/glb/cams.json','w'));print(errs);b.close()
