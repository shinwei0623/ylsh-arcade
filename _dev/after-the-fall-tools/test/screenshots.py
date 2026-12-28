from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':390,'height':780},device_scale_factor=2)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8767/index.html#test'); pg.wait_for_function("document.getElementById('go').disabled===false",timeout=20000)
    pg.evaluate("()=>{const z=window.__zy;z.C=z.newCamp();z.C.lv=6;z.C.loadout=null;z.showLoadout()}");pg.wait_for_timeout(800)
    pg.screenshot(path='/tmp/v5/doll.png',full_page=True)
    pg.click('[data-s=melee]');pg.wait_for_timeout(200);pg.click('#pick [data-id=longdao]');pg.click('[data-s=armor]');pg.wait_for_timeout(200);pg.click('#pick [data-id=iron]');pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/v5/doll2.png',full_page=True)
    # 戰鬥畫面：手動放幾個預告攻擊
    pg.evaluate("""()=>{const z=window.__zy;z.C=z.newCamp();z.C.lv=8;z.C.loadout={ranged:'feidao',melee:'dao',tool:'salve',armor:'leather'};z.start();z.stop();const G=z.G;
      for(let i=0;i<60*12;i++){if(G.hp<50)G.hp=120;z.step(1/60)}
      G.atks=[];G.foes.push({type:'spear',x:-.6,z:7.5,hp:3,max:3,sp:.9,h:60,ph:0,guard:true,label:'槍',spr:'patrol_walk'});
      G.atks.push({k:'thrust',t:.4,t0:.85,x:-.6,w:.2,dmg:12,z:7.5});
      G.atks.push({k:'fire',t:.6,t0:1.15,x:.45,r:.27,dmg:10,z:.2});
      G.atks.push({k:'volley',t:.8,t0:1.5,xs:[-.8,-.4,.4,.8],dmg:12,z:11});
      G.st.DG=7;z.draw()}""");pg.wait_for_timeout(400);pg.locator('canvas').first.screenshot(path='/tmp/v5/atk.png')
    pg.evaluate("""()=>{const z=window.__zy;z.C=z.newCamp();z.C.lv=4;z.C.loadout={ranged:'feidao',melee:'dao',tool:'salve',armor:'none'};z.start();z.stop();const G=z.G;
      for(let i=0;i<60*52;i++){if(G.hp<50)G.hp=100;G.atks=G.atks.filter(a=>a.k!=='sweep');z.step(1/60)}
      const L=G.foes.find(f=>f.duel);if(L){L.z=2.4;L.x=0}
      G.atks=[{k:'sweep',t:.18,t0:.72,dmg:18,from:L,z:2.4}];G.focus=1.5;z.draw()}""");pg.wait_for_timeout(400);pg.locator('canvas').first.screenshot(path='/tmp/v5/duel.png')
    print(errs);b.close()
