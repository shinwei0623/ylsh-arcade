from playwright.sync_api import sync_playwright
import sys
CAMP="""async ([pol,spare,kit])=>{const z=window.__zy;z.C=z.newCamp();const out=[];const LV=z.LV;
 for(let lv=0;lv<LV.length;lv++){z.C.lv=lv;if(kit)z.C.loadout=kit;z.start();
  for(let i=0;i<60*220&&!z.G.over;i++){const G=z.G;
   const g=G.gates.find(g=>!g.done&&g.z<6);
   const c=G.carts.find(c=>c.state==='locked'&&c.z<12&&c.z>1);
   const pick=o=>o.k==='ledger'?9:o.k==='burn'?-9:pol==='jar'?(o.jar?2:o.k==='ally'?1:0):(o.jar?-5:o.k==='ally'?2:o.k==='rest'?1:0);
   const close=G.foes.filter(f=>f.z<4.5&&f.z>.3&&!f.innocent&&f.type!=='target'&&f.type!=='watcher');
   const inn=G.foes.filter(f=>(f.innocent&&!(f.type==='carpenter'&&!spare))&&f.z<16);
   const bad=x=>close.filter(f=>Math.abs(f.x-x)<.32).length+3*inn.filter(f=>Math.abs(f.x-x)<.2).length+5*G.obs.filter(o=>o.z<4&&o.z>.2&&Math.abs(o.x-x)<o.w/2+.15).length+5*G.traps.filter(t=>t.z<3&&t.z>.1&&Math.abs(t.x-x)<t.w/2+.1).length+6*G.side.filter(r=>r.jut&&!r.done&&r.z<3.5&&r.z>-.6&&x*Math.sign(r.x)>r.edge-.18).length+4*G.arrows.filter(a=>Math.abs(a.x-x)<.18).length+8*G.atks.filter(a=>!a.done&&((a.k==='thrust'||a.k==='dagger')&&Math.abs(a.x-x)<a.w+.08||a.k==='fire'&&Math.abs(a.x-x)<a.r+.08||a.k==='volley'&&a.xs.some(q=>Math.abs(q-x)<.18))).length+6*G.burns.filter(b=>Math.abs(b.x-x)<b.r).length;
   let tx=G.tx;
   if(g){tx=pick(g.l)>=pick(g.r)?-.5:.5}
   else if(c){tx=c.x}
   else if(G.bounds.find(b=>b.state==='tied'&&b.z<9&&b.z>.2)){tx=G.bounds.find(b=>b.state==='tied'&&b.z<9&&b.z>.2).x}
   else if(G.drops.find(d=>d.z<6)){tx=G.drops.find(d=>d.z<6).x}
   else if(G.boss){tx=G.boss.x}
   else if(G.squad){const f=G.squad.find(f=>f.hp>0);if(f)tx=f.x}
   else{const tg=G.foes.filter(f=>(f.type==='target'||f.type==='disciple'||(f.type==='carpenter'&&!spare))&&f.z>2).sort((a,b)=>a.z-b.z)[0]
        ||G.foes.filter(f=>f.z>5&&f.z<14&&f.type==='patrol').sort((a,b)=>a.z-b.z)[0];if(tg)tx=tg.x}
   if(G.atks.some(a=>!a.done&&a.t<.2&&a.t>.02&&(a.k==='sweep'||(a.k==='thrust'||a.k==='dagger')&&Math.abs(a.x-G.px)<a.w||a.k==='fire'&&Math.abs(a.x-G.px)<a.r||a.k==='volley'&&a.xs.some(q=>Math.abs(q-G.px)<.13)))&&G.dashCd<=0){z.dash()}
   if(bad(tx)>0&&!g){const opts=[-.8,-.4,0,.4,.8].sort((a,b)=>bad(a)-bad(b)||Math.abs(a-tx)-Math.abs(b-tx));tx=opts[0]}
   G.tx=tx;
   if(pol==='jar'&&i%120==0&&G.foes.filter(f=>f.z<14&&!f.innocent).length>8&&!G.carts.some(c=>c.state==='locked'&&c.z<14)&&!G.foes.some(f=>f.innocent&&f.z<14))z.skill();
   z.step(1/60);}
  const G=z.G;out.push([G.lv.name,Math.round(G.t),G.win,z.C.last&&z.C.last.ok,`hp${Math.round(G.hp)} DG${G.st.DG} PD${G.st.PD} W${G.W} H${G.st.H} free${G.st.freed} loot${G.st.loot} lv${G.rlv} KO${G.st.KO||0} S${G.st.S}/${G.st.N} R${G.st.R} X${G.st.X} J${G.st.J} tgt${G.st.tgt} V${G.st.V}`,JSON.stringify(z.C.L)]);
  if(!G.win){out.push(['FAIL',G.why,G.hp,Math.round(G.res),JSON.stringify(G.dmgSrc)]);break}
  if(G.lv.id==='cellar'){ // tower choices + name
    if(z.C.flags['帶走帳頁'])z.C.flags['交出帳頁']=true; z.C.flags['我想知道']=true; z.C.L.刀-=.5;z.C.L.注目+=5; z.C.L.殘量=80; z.C.flags['陸啟']=true; }
  else if(!G.lv.shadow&&lv<LV.length-1)z.paper(pol==='jar'?'true':'lie');
 }
 const e=z.ending();return {out,end:e[1],flags:z.C.flags,supply:z.C.supply}}"""
KITS={'jar':{'ranged':'feidao','melee':'longdao','tool':'salve','armor':'leather'},'free':{'ranged':'stone','melee':'chi','tool':'smoke','armor':'none'}}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':780})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8767/index.html#test'); pg.wait_for_function("document.getElementById('go').disabled===false",timeout=20000)
    for arg in sys.argv[1:]:
        pol,spare=arg.split(':')
        r=pg.evaluate(CAMP,[pol,spare=='spare',KITS.get(pol)])
        print(arg,'END:',r['end'],r['flags'],'supply',r['supply'])
        for o in r['out']: print('  ',o)
    print(errs); b.close()
