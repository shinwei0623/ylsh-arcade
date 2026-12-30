from pathlib import Path
s=Path('base.html').read_text()
s=s.replace('v0.3.2 全衣櫃光影</title>','v0.4.0 星光預算挑戰</title>')
s=s.replace('</head><body>','<link rel="stylesheet" href="anime-assets/budget.css?v=040"></head><body>',1)
# external original pure engine executes before main inline script within block
s=s.replace('</script><script>{','</script><script src="anime-assets/budget-engine.js?v=040"></script><script>{',1)
s=s.replace('const SCR={',Path('budget-ui.js').read_text()+'\nconst SCR={\nbudget:budgetUI,',1)
s=s.replace('data-a="dressjob">去搭配造型','data-a="dressjob">接受挑戰・賺取通告預算')
s=s.replace("dressjob(){go('dress',{pose:'stand'})},","dressjob(){bStart(V.job)},\n bmenu(){budgetPauseMenu()},bpiece(v){if(B?.mode==='blocks'&&!B.busy&&B.g.pieces[+v]>=0){B.selected=+v;B.hint=[];bRender()}},bmerge(v){bMerge(v)},bhint(){bHint()},bexit(){bExit()},bcontinue(){bContinue()},bretry(){if(B)bStart(B.job,B.extra,B.mode)},bnext(){if(B)bStart(B.job,B.extra)},bextra(){if(B)bStart(B.job,true)},budgetExtra(){bStart(V.job,true)},budgetWork(){bStart(null,true)},bchainClear(){if(B){B.chain=[];bRender()}},bchainConfirm(){if(B?.chain.length>=3)bChain(B.chain)},")
# Add free earning module to home
s=s.replace('<div class="menu"><button data-a="jobs">','<div class="menu"><button data-a="budgetWork"><span style="font-size:24px">✦</span><b>星光工作室</b><small>隨機挑戰賺預算</small></button><button data-a="jobs">',1)
# visible affordability shortcut in job dress view
s=s.replace('const head=j?`<div class="top">${meters(j)}${stars(rate(j),24)}</div>`', 'const head=j?`<div class="top">${meters(j)}${stars(rate(j),24)}<div class="budget-mini"><button class="pill" data-a="budgetExtra">✦ 再賺通告預算</button></div></div>`',1)
# Stronger creative economy: cash mainly from pre-game, modest performance tips after.
s=s.replace('const coins=(first?45:20)+n*15+Math.round(perf*20),fans=', 'const coins=(first?10:5)+n*5+Math.round(perf*10),fans=',1)
s=s.replace("$('#app').dataset.scr=scr;if(","$('#app').dataset.scr=scr;syncBudgetDeck();if(",1)
s=s.replace("if(['play','result','view'].includes(V.scr))return;","if(['play','result','view','budget'].includes(V.scr))return;")
s=s.replace("if(!['play','result'].includes(V.scr))", "if(!['play','result','budget'].includes(V.scr))")
# Keep main game and save data; new optional metadata stays within existing record
# User can still enter the closet freely. Before-room game has no spend or external permissions.
s=s.replace("doll,thumb,cover,fresh};","doll,thumb,cover,fresh};")
Path('anime.html').write_text(s)
