from pathlib import Path
p=Path('release');p.mkdir(exist_ok=True)
old=Path('anime-v031.source.txt').read_text();frag=Path('wardrobe-fragment.js').read_text()
old=old.replace('v0.3.1</title>','v0.3.2 全衣櫃光影</title>')
start=old.index('function doll(ch,look,dye,opt={}){')
i=old.index('/* ===== 小圖示 ===== */')
old=old[:start]+frag+'\nfunction doll(ch,look,dye,opt={}){return paintedDoll(ch,look,dye,opt)}\nconst thumb=wardrobeThumb;\n'+old[i:]
old=old.replace("loadAtelierArt();loadPortraitArt();","Promise.all([loadPortraitArt(),loadWardrobeArt()]).then(redrawWardrobe);")
old=old.replace("'portrait-svg':'精品人像＋自由服裝・明星之路'","'portrait-svg':'精品人像＋自由服裝・明星之路','wardrobe-painted':'光影衣櫃・明星之路','wardrobe-loading':'精品素材載入中'")
old=old.replace("const exact=compatibleArt(S.ch,S.look,S.dye,{pose:'stand',expr:S.ch.expr})>=0,premium=exact||modularEligible(S.ch,S.look,S.dye,{pose:'stand'})>=0,ps=premium?", "const exact=false,premium=false,ps=premium?")
old=old.replace("exact=compatibleArt(S.ch,S.look,S.dye,{pose:'stand',expr:S.ch.expr})>=0,premium=exact||modularEligible(S.ch,S.look,S.dye,{pose:'stand'})>=0", "exact=false,premium=false")
old=old.replace("async function savePng(a){try{", "async function savePng(a){if(!wardrobeReady()){toast('請等光影素材載入完成');return}try{")
old=old.replace('✦ 換上精品原畫','✦ 光影經典套裝').replace('poses:Object.keys(POSE),hair:Object.keys(HAIR),doll,thumb,fresh','poses:Object.keys(POSE),hair:Object.keys(HAIR),doll,thumb,cover,fresh')
(p/'anime.html').write_text(old)
