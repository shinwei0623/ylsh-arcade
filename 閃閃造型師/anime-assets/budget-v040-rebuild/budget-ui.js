/* 通告預備挑戰。引擎 AtelierBudget 為本專案原創規則；不牽涉真實金錢。 */
const BE=window.AtelierBudget;
const BM={
 match:{name:'寶石三消',sub:'交換相鄰寶石，連成三顆消除',kind:'策略消除',tip:'滑動一顆寶石，或依序點兩顆相鄰寶石。無效交換不扣步。',unit:'顆',icon:'diamond'},
 spin:{name:'星光轉珠',sub:'自由轉動一顆寶石，組合連鎖',kind:'路徑策略',tip:'按住一顆寶石，連續拖過相鄰格；最多 12 次交換，放手結算 Combo。',unit:'組',icon:'spin'},
 blocks:{name:'布料拼圖',sub:'拼出完整一排，清除布片',kind:'空間拼圖',tip:'先選一塊布片，再點棋盤左上落點；整行或整列填滿就消除。',unit:'排',icon:'blocks'},
 merge:{name:'精品合成',sub:'合併同階寶石，打造大鑽石',kind:'數字合成',tip:'滑動整個棋盤或按方向鍵；同數字合併成更大的寶石。',unit:'級',icon:'merge'},
 memory:{name:'配件記憶',sub:'翻牌找出相同的精品服飾',kind:'圖像記憶',tip:'每次翻開兩張，配對即可留下。記住翻過的精品服飾位置。',unit:'對',icon:'memory'},
 chain:{name:'色彩連線',sub:'串連同色寶石，一次清除長鏈',kind:'路徑消除',tip:'拖曳相鄰（含對角）的同色寶石，三顆以上即可消除。也可逐格點選並確認。',unit:'顆',icon:'chain'}
};
let B=null,bPointer=null,bClickUntil=0,bSerial=0;
const bMeta=()=>{if(!S.budget||typeof S.budget!=='object')S.budget={bag:[],last:null,plays:0,earned:0,receipts:[]};const q=S.budget;q.bag=Array.isArray(q.bag)?q.bag:[];q.receipts=Array.isArray(q.receipts)?q.receipts:[];q.plays=Number.isFinite(q.plays)?q.plays:0;q.earned=Number.isFinite(q.earned)?q.earned:0;return q}
function bSeed(){try{return crypto.getRandomValues(new Uint32Array(1))[0]||1}catch(_){return (Date.now()^Math.floor(Math.random()*0xffffffff))>>>0||1}}
const GEMCOL=[['#e65786','#731c4e','#ffdfdd','玫瑰'],['#39ad9d','#0a5265','#cfffee','翡翠'],['#f2c85f','#9e601f','#fff1c1','琥珀'],['#8694f7','#39416f','#e2e8ff','藍晶'],['#b983e1','#6d3e8c','#f7dbff','紫晶']];
const gemShapes=['polygon(50% 0,100% 46%,50% 100%,0 46%)','polygon(22% 0,78% 0,100% 22%,100% 78%,78% 100%,22% 100%,0 78%,0 22%)','polygon(50% 0,98% 28%,98% 73%,50% 100%,2% 73%,2% 28%)','circle(48% at 50% 50%)','polygon(50% 0,91% 20%,100% 61%,72% 100%,28% 100%,0 61%,9% 20%)'];
function jewel(v,small=false){if(v<0)return '';const i=v%GEMCOL.length,c=GEMCOL[i];return '<span class="bjewel'+(small?' small':'')+'" style="--g1:'+c[0]+';--g2:'+c[1]+';--g3:'+c[2]+';--cut:'+gemShapes[i]+'"><i></i><b></b></span>'}
function bStart(job=V.job,extra=false,mode=null){
 if(!BE){toast('遊戲模組載入失敗，請重新整理');return}
 const q=bMeta(),seed=bSeed(),level=Math.max(0,Math.min(4,job?.ch??nextJob()?.ch??4));
 if(!mode){const pick=BE.chooseMode(q.bag,q.last,BE.rng(seed));mode=pick.mode;q.bag=pick.bag;q.last=mode}
 const g=BE.newRound(mode,level,seed),id=Date.now().toString(36)+'-'+seed.toString(36)+'-'+(++bSerial);
 B={id,job,extra,g,mode,paid:false,busy:false,selected:-1,chain:[],hints:0,tip:'',hint:[],effect:null,receipt:0};bPointer=null;
 if(mode==='memory'){const candidates=Object.keys(IT).filter(i=>['head','face','neck','hand','shoes'].includes(IT[i][1]));B.cards=BE.shuffle(candidates,BE.rng(seed^0x81ab2e)).slice(0,g.goal)}
 save();go('budget',{job:job||null,pose:'stand'});sfx('tap')
}
function bRender(){if(V.scr==='budget'&&B)panel(0)}
function bHint(){if(!B||B.busy||BE.outcome(B.g)!=='playing')return;const g=B.g;if(B.hints>=2){B.tip='本局兩次提示已用完，試試自己的策略。';bRender();return}B.hints++;
 if(g.mode==='match'||g.mode==='spin'){B.hint=BE.bestMatch(g.board)||[];B.tip='試著交換閃光的兩顆寶石。'}
 if(g.mode==='chain'){B.hint=BE.chainHint(g.board)||[];B.tip='把亮起的同色寶石依序串起來。'}
 if(g.mode==='blocks'){let h=BE.blockHint(g.board,g.pieces);if(h){B.selected=h[0];B.hint=[h[1]];B.tip='這個位置可以放入已選的布片。'}}
 if(g.mode==='merge'){B.tip='試試向 '+({left:'左',right:'右',up:'上',down:'下'})[BE.mergeHint(g.board)]+' 滑。'}
 if(g.mode==='memory'){let a=g.board.map((v,i)=>({v,i})).filter(o=>!g.matched.includes(o.i));let i=a[0]?.i,j=a.find(o=>o.i!==i&&o.v===a[0].v)?.i;B.hint=[i,j].filter(Number.isInteger);B.tip='提示已標示一組尚未配對的服飾。'}
 bRender()
}
function bCredit(b){
 if(!b||b.paid||BE.outcome(b.g)!=='win')return;
 const q=bMeta();if(!q.receipts.includes(b.id)){
  const earned=BE.reward(b.g);S.coins+=earned;q.earned+=earned;q.plays++;q.receipts.push(b.id);q.receipts=q.receipts.slice(-80);b.receipt=earned;save();
  try{b.persisted=JSON.parse(localStorage.getItem(KEY)||'null')?.budget?.receipts?.includes(b.id)===true}catch(_){b.persisted=false}
 }b.paid=true;
}
function bFinish(){
 if(!B||B.busy||B.finishedUI)return;let g=B.g,res=BE.outcome(g);if(res==='playing')return;
 B.finishedUI=true;if(res==='win'){bCredit(B);sfx('win')}else sfx('soft');bRender()
}
function bResolve(result,metric){
 const b=B,g=b.g;if(!result.valid){b.tip='這一步沒有消除，不扣步。換個方向試試。';b.selected=-1;b.chain=[];bRender();sfx('soft');return}
 g.moves++;g.score+=metric;bCredit(b);b.hint=[];b.selected=-1;b.chain=[];b.tip=result.shuffled?'沒有下一組，寶石已重新排列。':metric>0?('+'+metric+'　'+(result.stages?.length>1?'連鎖 Combo！':'漂亮！')):'沒有組成連線，還有機會！';
 b.effect={removed:result.stages?.[0]?.removed||result.removed||[],combo:result.stages?.length||0};
 if(result.stages?.length){b.busy=true;let k=0;const anim=()=>{if(B!==b||V.scr!=='budget')return;let st=result.stages[k++];if(st){g.board=st.before.slice();b.effect={removed:st.removed,combo:k};bRender();sfx('good');DeckTime.after(()=>{if(B!==b||V.scr!=='budget')return;g.board=st.after.slice();b.effect={drop:st.after.map((v,i)=>v!==st.before[i]?i:-1).filter(i=>i>=0),combo:k};bRender();DeckTime.after(anim,100)},155)}else{g.board=result.board.slice();b.busy=false;b.effect=null;bRender();bFinish()}};anim()}
 else{g.board=result.board.slice();b.effect={drop:result.removed||[],combo:0};bRender();if(metric>0)sfx('good');bFinish()}
}
function bSwap(path){if(!B||B.busy)return;const g=B.g,z=BE.matchTurn(g.board,path,g.r,g.mode==='spin');bResolve(z,g.mode==='spin'?(z.groups||0):(z.total||0))}
function bChain(path){if(!B||B.busy)return;let g=B.g,z=BE.chainTurn(g.board,path,g.r);bResolve(z,z.total||0)}
function bBlock(i){let b=B,g=b.g;if(b.busy||b.selected<0)return;let k=b.selected,z=BE.placeBlock(g.board,g.pieces[k],i);if(!z.valid){b.tip='這裡放不下，換個位置。';bRender();sfx('soft');return}g.moves++;g.score+=z.lines;g.board=z.board;g.pieces[k]=-1;b.selected=-1;b.hint=[];b.tip=z.lines?'清除 '+z.lines+' 排布料！':'布片已放好。';b.effect={removed:z.removed};if(g.pieces.every(k=>k<0))g.pieces=BE.blockPieces(g.board,g.r);if(BE.outcome(g)==='playing'&&!BE.blockHint(g.board,g.pieces)){g.pieces=BE.blockPieces(g.board,g.r);if(g.pieces.length)b.tip='沒有合適布片，已重新補貨。';else g.moves=g.limit}
 bRender();sfx(z.lines?'good':'tap');bFinish()
}
function bMerge(dir){if(!B||B.busy||BE.outcome(B.g)!=='playing')return;let g=B.g,z=BE.mergeSlide(g.board,dir,g.r);if(!z.valid){B.tip='這方向不能移動，不扣步。';bRender();return}g.moves++;g.board=z.board;g.score=Math.max(...g.board);B.tip=z.gain?'合成成功！':'寶石移動了。';B.hint=[];if(!BE.mergeHint(g.board)&&BE.outcome(g)==='playing')g.moves=g.limit;bRender();sfx(z.gain?'good':'tap');bFinish()}
function bMemory(i){let b=B,g=b.g;if(b.busy||g.matched.includes(i)||g.open.includes(i)||BE.outcome(g)!=='playing')return;g.open.push(i);b.hint=[];sfx('tap');if(g.open.length===2){g.moves++;let [a,c]=g.open;if(g.board[a]===g.board[c]){g.score++;g.matched.push(a,c);g.open=[];b.tip='配對成功！';bRender();sfx('good');bFinish()}else{b.busy=true;b.tip='記住位置，下一次就會成功。';bRender();DeckTime.after(()=>{if(B!==b||V.scr!=='budget')return;g.open=[];b.busy=false;bRender();bFinish()},650)}}else bRender()}
function bTap(i){if(!B||B.busy||BE.outcome(B.g)!=='playing')return;let b=B,g=b.g;if(g.mode==='blocks')return bBlock(i);if(g.mode==='memory')return bMemory(i);if(g.mode==='merge')return;
 if(g.mode==='chain'){if(b.chain.length&&i===b.chain.at(-1)&&b.chain.length>=3)return bChain(b.chain);if(!b.chain.length||g.board[i]!==g.board[b.chain[0]]||!BE.adjacent(b.chain.at(-1),i,6,true)||b.chain.includes(i))b.chain=[i];else b.chain.push(i);bRender();return}
 if(b.selected<0||!BE.adjacent(b.selected,i,6)){b.selected=i;bRender()}else bSwap([b.selected,i])
}
function bBoard(){
 const g=B.g,mode=g.mode,h=B.hint||[],n=mode==='merge'?4:mode==='memory'?4:6;
 const cells=g.board.map((v,i)=>{let clazz=['bcell',h.includes(i)?'hinted':'',B.selected===i&&['match','spin'].includes(mode)||B.chain.includes(i)?'picked':'',B.effect?.removed?.includes(i)?'popgem':'',B.effect?.drop?.includes(i)?'fallgem':''].join(' ');
 if(mode==='memory'){let show=g.open.includes(i)||g.matched.includes(i),matched=g.matched.includes(i);return '<button class="bcell bcard '+(matched?'matched ':'')+(show?'revealed ':'')+(h.includes(i)?'hinted':'')+'" data-bcell="'+i+'" aria-label="'+(show?esc(IT[B.cards[v]][0]):'未翻開的牌 '+(i+1))+'" '+(matched?'disabled':'')+'>'+ (show?(wardrobeReady()?thumb(B.cards[v],{}):jewel(v))+ '<small>'+esc(IT[B.cards[v]][0])+'</small>':'<span class="bback">✦</span>')+'</button>'}
 if(mode==='merge'){let level=v?Math.min(GEMCOL.length-1,Math.max(0,Math.log2(v)-1)):0;return '<div class="bcell btile '+(v?'filled':'')+'" data-bcell="'+i+'">'+(v?jewel(level)+'<strong>'+v+'</strong>':'')+'</div>'}
 if(mode==='blocks'){let fits=B.selected>=0&&BE.canPlace(g.board,BE.SHAPES[g.pieces[B.selected]],i);return '<button class="'+clazz+' bcloth '+(v>=0?'filled':'')+(fits?' canplace':'')+'" data-bcell="'+i+'" aria-label="布片格 '+(i+1)+(v>=0?' 已占用':' 空格')+'">'+(v>=0?'<span style="--cloth:'+GEMCOL[v%5][0]+'"></span>':'')+'</button>'}
 return '<button class="'+clazz+'" data-bcell="'+i+'" aria-label="'+GEMCOL[v%5][3]+' '+(i+1)+'">'+jewel(v)+'</button>'}).join('');
 return '<div id="budget-board" class="bboard '+mode+'" style="--n:'+n+'" aria-label="'+BM[mode].name+'棋盤">'+cells+'</div>'
}
function bPieces(){return '<div class="bpieces">'+B.g.pieces.map((k,i)=>{if(k<0)return '<span class="bpiece empty">✓</span>';let a=BE.SHAPES[k],w=1+Math.max(...a.map(p=>p[0])),h=1+Math.max(...a.map(p=>p[1]));return '<button class="bpiece '+(B.selected===i?'chosen':'')+'" data-a="bpiece" data-v="'+i+'" aria-label="選擇布片 '+(i+1)+'"><span class="bpgrid" style="--pw:'+w+';--ph:'+h+'">'+a.map(([x,y])=>'<i style="grid-column:'+(x+1)+';grid-row:'+(y+1)+';--cloth:'+GEMCOL[k%5][0]+'"></i>').join('')+'</span></button>'}).join('')+'</div>'}
function budgetUI(){if(!B)return '<div class="pad"><button class="big" data-a="home">回造型屋</button></div>';
 let g=B.g,m=BM[g.mode],out=BE.outcome(g),finished=out!=='playing'&&!B.busy,ratio=Math.min(100,g.score/g.goal*100),goalText=g.mode==='merge'?g.goal+' 級寶石':g.goal+' '+m.unit;
 const head='<div class="btop"><div class="btop-left"><button class="bghost" data-a="bexit" aria-label="離開挑戰">‹ 離開</button><button class="bghost" data-a="bmenu" aria-label="遊戲目錄">Ⅱ</button></div><span class="btag">SHINING ATELIER / '+m.kind+'</span><span class="bcoin">◆ '+S.coins+'</span></div>';
 if(finished)return '<div class="budget-screen">'+head+'<section class="bresult"><span class="bresult-icon">'+(out==='win'?jewel(2):jewel(4))+'</span><small>'+m.name+'</small><h2>'+(out==='win'?'預算到手！':'差一點，再試一次')+'</h2><p>'+(out==='win'?'已完成挑戰目標，預算已加入你的星光錢包。':'這次沒有達標，不會扣金幣。可以重新挑戰或換一個遊戲。')+'</p>'+(out==='win'&&B.persisted===false?'<p class="bwarn">瀏覽器暫時無法儲存，請不要關頁。</p>':'')+'<div class="bresult-score"><span>完成 '+g.score+' / '+g.goal+'</span><span>'+(out==='win'?'獎勵 +'+B.receipt+' 金幣':'未獲得預算')+'</span></div><button class="big" data-a="'+(out==='win'?'bcontinue':'bretry')+'">'+(out==='win'?'前往衣櫃搭配造型':'再挑戰一次')+'</button><button class="pill bsub" data-a="'+(out==='win'?'bextra':'bnext')+'">'+(out==='win'?'再賺一筆預算':'換一款隨機遊戲')+'</button></section></div>';
 let extra=g.mode==='blocks'?bPieces():g.mode==='merge'?'<div class="bdirections">'+['left','up','down','right'].map((k,i)=>'<button data-a="bmerge" data-v="'+k+'" aria-label="'+['向左','向上','向下','向右'][i]+'">'+['←','↑','↓','→'][i]+'</button>').join('')+'</div>':g.mode==='chain'&&B.chain.length?'<div class="bextra"><button class="pill" data-a="bchainClear">重選</button><button class="pill" data-a="bchainConfirm" '+(B.chain.length<3?'disabled':'')+'>確認 '+B.chain.length+' 顆</button></div>':'';
 return '<div class="budget-screen">'+head+'<div class="bintro"><div><small>'+esc(B.job?.t||'星光工作室・自由接單')+'</small><h2>'+m.name+'</h2></div><span class="btype">預算挑戰</span></div><div class="bgoal"><div><small>目標 '+goalText+'</small><strong>'+g.score+' / '+g.goal+'</strong></div><div><small>剩餘'+(g.mode==='memory'?'次數':'步數')+'</small><strong>'+Math.max(0,g.limit-g.moves)+'</strong></div><div class="bmeter"><i style="width:'+ratio+'%"></i></div></div><p class="btip">'+esc(m.tip)+'</p><div class="bboardwrap">'+bBoard()+extra+'</div><div class="bnotice" role="status">'+esc(B.tip||('成功通關獎勵 '+(55+g.level*9)+'～'+(70+g.level*9)+' 金幣'))+'</div><div class="bfoot"><button class="pill" data-a="bhint">✧ 提示（'+Math.max(0,2-B.hints)+'）</button><button class="pill" data-a="bnext">換一款挑戰</button></div></div>'
}
function bContinue(){if(!B||!B.paid)return;let job=B.job;B=null;bPointer=null;if(job)go('dress',{job,pose:'stand'});else A.closet()}
function bExit(){if(!B)return;const job=B.job,extra=B.extra;B=null;bPointer=null;if(job&&extra)go('dress',{job,pose:'stand'});else if(job)go('brief',{job,pose:'stand'});else A.home()}
// Shared pointer handling. Tap fallback and keyboard are supported, but dragging preserves the tactile game.
document.addEventListener('pointerdown',e=>{if(V.scr!=='budget'||!B||B.busy||BE.outcome(B.g)!=='playing')return;const board=e.target.closest('#budget-board'),c=e.target.closest('[data-bcell]');if(!board||!c||!['match','spin','chain','merge'].includes(B.mode))return;let i=+c.dataset.bcell;bPointer={id:e.pointerId,path:[i],x:e.clientX,y:e.clientY,mode:B.mode,moved:false};try{board.setPointerCapture(e.pointerId)}catch(_){}},{passive:true});
document.addEventListener('pointermove',e=>{let p=bPointer;if(!p||!B||p.id!==e.pointerId||V.scr!=='budget'||B.busy)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.hypot(dx,dy)>12)p.moved=true;if(p.mode==='merge')return;
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bcell]');if(!el)return;let i=+el.dataset.bcell,last=p.path.at(-1);
 if(i===last||!BE.adjacent(i,last,6,p.mode==='chain'))return;
 if(p.mode==='chain'&&(B.g.board[i]!==B.g.board[p.path[0]]||p.path.includes(i)))return;
 if(p.mode==='match'&&p.path.length>=2||p.mode==='spin'&&p.path.length>=13)return;
 p.path.push(i);p.moved=true;el.classList.add('picked');
 if(p.mode==='spin'){let a=document.querySelector('[data-bcell="'+last+'"]');if(a){let t=a.innerHTML;a.innerHTML=el.innerHTML;el.innerHTML=t}}
},{passive:true});
document.addEventListener('pointerup',e=>{let p=bPointer;if(!p||p.id!==e.pointerId)return;bPointer=null;if(!B||V.scr!=='budget'||B.busy)return;if(!p.moved){if(p.mode!=='merge'){bClickUntil=Date.now()+300;bTap(p.path[0])}return}bClickUntil=Date.now()+300;
 if(p.mode==='merge'){let dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))>20)bMerge(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'));return}
 if(p.mode==='chain'){if(p.path.length>=3)bChain(p.path);else{B.tip='至少串連三顆同色寶石。';bRender()}return}
 if(p.path.length>1)bSwap(p.path);else bRender()
});
document.addEventListener('pointercancel',()=>{if(bPointer){bPointer=null;bRender()}});
document.addEventListener('click',e=>{let el=e.target.closest('[data-bcell]');if(V.scr!=='budget'||!el)return;if(Date.now()<bClickUntil)return;bTap(+el.dataset.bcell)});
document.addEventListener('keydown',e=>{if(V.scr==='budget'&&B?.mode==='merge'){let d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(d){e.preventDefault();bMerge(d)}}});

window.__budgetQA={get:()=>B?{...B,g:{...B.g,r:undefined}}:null};

function budgetDeckButton(){for(const el of document.body.children){const button=el.shadowRoot?.querySelector('#return');if(button)return button}}
function syncBudgetDeck(){const button=budgetDeckButton();if(button)button.style.visibility=V.scr==='budget'?'hidden':''}
function budgetPauseMenu(){const button=budgetDeckButton();if(button)button.click();else bExit()}
