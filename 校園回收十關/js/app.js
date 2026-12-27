// ===== 外殼：關卡地圖、進度、說明、結算、圖鑑 =====
const LV=[
 {id:1,g:'stack',t:'教室回收角',c:'同一類放一起',how:['點一桶拿起最上面的，再點要放的桶。','只能放進空桶，或疊在同類上面。','每桶收滿四個同類就完成。'],learn:'紙類、瓶、罐要分開收，混在一起就難再利用。',ic:['news','pet','can']},
 {id:2,g:'stack',t:'洗手台旁',c:'先清再收',how:['沾了髒污的，要先進沖洗槽。','沖洗槽一次只放一件，洗好要拿走才能洗下一件。'],learn:'倒空、略洗過的容器才好回收，也不會弄髒整桶。',ic:['pet','can','news']},
 {id:3,g:'stack',t:'午餐過後',c:'紙餐盒不是紙類',how:['新夥伴紙餐盒要自己一桶，不能跟報紙疊。','空桶只有一個，想清楚先清哪一疊。'],learn:'紙餐盒有一層防水塑膠膜，處理方式和報紙不同，要分開收。',ic:['box','news','box']},
 {id:4,g:'td',t:'走廊保衛戰',c:'順序要對',how:['點空地蓋站，沖洗站要排在分類桶前面。','點地面可以指揮環保股長。','回收率要有六成，全部硬夾成垃圾不算過關。'],learn:'先洗再收，動線排對了，人少也做得完。',ic:['pet','box','can']},
 {id:5,g:'td',t:'便當山大王',c:'紙怕水、電池單獨收',how:['新的站：拆解桌和電風扇。','水花會淋濕紙，沖洗站別貼著紙類桶。','只有環保股長能撿廢電池。'],learn:'紙濕透就只能當垃圾。電池碰水或被壓壞都有危險，要單獨回收。',ic:['boss','bat','sack']},
 {id:6,g:'stack',t:'回收室開工',c:'先拆再收',how:['貼膠帶的紙箱要先上拆解台。','拆好的紙箱和報紙同一類。','沖洗槽和拆解台都能暫時放一件。'],learn:'膠帶、線圈、釘書針不是紙，拆掉再收，紙才做得成新的紙。',ic:['carton','news','box']},
 {id:7,g:'stack',t:'混進來的東西',c:'這些不能回收',how:['衛生紙、塑膠叉、沾湯汁的塑膠袋，丟一般垃圾桶。','電池放電池盒。','認錯了會多算一步。'],learn:'能不能回收，看材質也看髒污。電池有專門的回收處。',ic:['tissue','fork','dbag']},
 {id:8,g:'stack',t:'校慶隔天',c:'全部一起來',how:['黑布蓋住的，輪到最上面才看得見。','五類東西加上垃圾和電池，先清出一個空桶最重要。'],learn:'東西越混越難分。丟的時候就分好，後面最省力。',ic:['glass','carton','bat']},
 {id:9,g:'zone',t:'掃區總動員',c:'人力和時機',how:['點一支隊伍，再點相鄰的掃區，排好就開始這一節。','同一區先洗、再收，同一節就能完成。','下雨那節，露天的紙會全部濕掉。'],learn:'看預告先安排人力，比哪裡滿了才去救有效。',ic:['news','pet','tissue']},
 {id:10,g:'zone',t:'園遊會大作戰',c:'源頭減量',how:['多了宣導隊：待過的掃區，新垃圾減半。','第 6、7 節是園遊會，垃圾會暴增。','會下兩場雨，露天的紙要趕快收。'],learn:'垃圾一開始就變少，比事後分類更有用。',ic:['cup','box','dbag']}];
const BONUS={a:{id:'a',after:3,g:'line',n:0,t:'加碼：回收流水線',c:'倒空、沖洗、壓扁',how:['東西由左到右經過每台機器。','點機器放上輸送帶，排好就啟動。'],learn:'紙要先分走，其他的先倒空、再沖洗、最後壓扁。',ic:['news','pet','can']},
 b:{id:'b',after:8,g:'line',n:1,t:'加碼：流水線魔王',c:'放棄哪一台',how:['機器有六台，輸送帶只有五格。','上一次的答案這次行不通。'],learn:'壓扁能省空間，但碰到玻璃和電池就危險。',ic:['glass','bat','news']}};
const GAME={stack:{n:'疊疊回收桶',col:'#ffcf0d'},td:{n:'回收塔防',col:'#ff9a5c'},zone:{n:'掃區大作戰',col:'#9adcf0'},line:{n:'回收流水線',col:'#d9c2f5'}};
const DEX=[['news','報紙、紙張','紙類','保持乾燥，去掉膠膜、膠帶和釘書針。'],['carton','紙箱','紙類','撕掉膠帶，壓平。'],['box','紙餐盒','紙餐盒','倒掉廚餘、擦掉油污、疊好，不要混進紙類。'],['cup','紙飲料杯','紙餐盒','倒空、略洗。和紙餐盒一樣有防水膜。'],['pet','寶特瓶','瓶罐','倒空、略洗。'],['can','鋁罐','瓶罐','倒空、略洗、壓扁。'],['glass','玻璃罐','玻璃','去蓋、倒空、略洗。破掉的要用報紙包好並標示。'],['bat','廢電池','電池回收','單獨交給回收點，不要弄濕或壓壞。'],['tissue','用過衛生紙','一般垃圾','不能回收。'],['fork','塑膠叉、筷子','一般垃圾','塑膠刀叉不在回收項目裡。'],['dbag','沾湯汁的塑膠袋','一般垃圾','髒的不能回收，乾淨的塑膠袋可以。']];
const App=(()=>{const KEY='recycle10-v1';let S={stars:{},bonus:{},open:false,snd:true},cur=null,ac=null;
 try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
 const total=()=>Object.values(S.stars).reduce((a,b)=>a+b,0),help=()=>total()+3*Object.keys(S.bonus).length;
 const isOpen=l=>S.open||(typeof l.id==='string'?S.stars[l.after]>0:l.id===1||S.stars[l.id-1]>0);
 const star=(o,w=22)=>`<svg viewBox="0 0 64 64" width="${w}" height="${w}" aria-hidden="true"><path d="M32 5l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 25l20-2z" fill="${o?'#ffcf0d':'#fff'}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></svg>`;
 const X=[96,214,306,200,92,176,300,316,190,96],Y=i=>96+i*112;
 const ZONES=[['教室',0],['走廊',3],['回收室',5],['全校',8]];
 function hub(){const h=Y(9)+190,pt=X.map((x,i)=>[x,Y(i)]);let d='M'+pt[0].join(' ');for(let i=1;i<10;i++){const[a,b]=[pt[i-1],pt[i]],m=(a[1]+b[1])/2;d+=`C${a[0]} ${m} ${b[0]} ${m} ${b[0]} ${b[1]}`}
  $('h-stars').innerHTML=star(1)+`<b>${total()}</b>／30`;$('h-open').setAttribute('aria-pressed',S.open);$('h-snd').textContent=S.snd?'音效開':'音效關';$('h-snd').setAttribute('aria-pressed',S.snd);
  {const n=LV.find(l=>!S.stars[l.id]&&isOpen(l))||LV.filter(l=>(S.stars[l.id]||0)<3).sort((a,b)=>(S.stars[a.id]||0)-(S.stars[b.id]||0))[0],b=$('h-go');b.parentNode.hidden=!n;if(n){b.innerHTML=`<small>${S.stars[n.id]?'拿滿三顆星':total()?'繼續':'從這裡開始'}</small>第 ${n.id} 關　${n.t}`;b.onclick=()=>intro(n)}}
  const tr=[[330,60,1],[24,170,1],[366,190,1],[70,250,0],[180,290,0],[370,330,1],[40,370,1],[320,430,1],[24,520,1],[250,560,0],[380,560,1],[60,650,1],[190,740,1],[30,800,0],[60,900,1],[250,850,0],[370,960,1],[300,1040,1],[200,1130,0],[24,1050,1]];
  $('road').style.height=h+'px';
  $('road').innerHTML=`<svg viewBox="0 0 400 ${h}" preserveAspectRatio="none" aria-hidden="true"><g fill="#c3e586" opacity=".6"><ellipse cx="290" cy="150" rx="90" ry="30"/><ellipse cx="90" cy="450" rx="110" ry="40"/><ellipse cx="280" cy="760" rx="110" ry="40"/><ellipse cx="100" cy="1010" rx="100" ry="40"/></g><g fill="none" stroke-linecap="round"><path d="${d}" stroke="#5f8f43" stroke-width="46" transform="translate(3 6)"/><path d="${d}" stroke="#a5673c" stroke-width="42"/><path d="${d}" stroke="#f2d9a6" stroke-width="34"/><path d="${d}" stroke="#dfbe83" stroke-width="34" stroke-dasharray="2 18"/><path d="M${X[2]} ${Y(2)}L104 ${Y(2)+34}M${X[7]} ${Y(7)}L128 ${Y(7)-18}" stroke="#a5673c" stroke-width="20"/><path d="M${X[2]} ${Y(2)}L104 ${Y(2)+34}M${X[7]} ${Y(7)}L128 ${Y(7)-18}" stroke="#f2d9a6" stroke-width="14"/><path d="${d}" stroke="none"/></g>${tr.map(([x,y,t])=>`<use href="#${t?'tree':'bush'}" x="${x}" y="${y}"/>`).join('')}</svg>`
   +LV.map((l,i)=>node(l,X[i],Y(i))).join('')+node(BONUS.a,104,Y(2)+34)+node(BONUS.b,128,Y(7)-18);
  $('road').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const l=LV.find(l=>l.id==b.dataset.l)||BONUS[b.dataset.l];if(!isOpen(l))return note(typeof l.id==='string'?`先過第 ${l.after} 關`:`先過第 ${l.id-1} 關，或開啟老師模式`);intro(l)})}
 function node(l,x,y){const o=isOpen(l),b=typeof l.id==='string',s=S.stars[l.id]||0,now=o&&!b&&!s&&!S.open,done=b&&S.bonus[l.id];return `<button data-l="${l.id}" class="node ${b?'bon':''} ${o?'':'lock'} ${now?'now':''}" style="left:${x/4}%;top:${y}px;--c:${GAME[l.g].col}" aria-label="${b?'':'第 '+l.id+' 關 '}${l.t}，${GAME[l.g].n}${o?'':'，未開放'}，${b?done?'已完成':'':s+' 顆星'}"><span class="disc">${icon(l.ic[0],l.id===6||l.id==='x'?'tape':'')}<b>${b?'＋':l.id}</b></span><span class="lab">${l.t.replace('加碼：','')}${b?(done?' 完成':''):`<i>${[1,2,3].map(n=>star(n<=s,15)).join('')}</i>`}</span></button>`}
 let nt;function note(t){$('note').textContent=t;$('note').hidden=false;DeckTime.clear(nt);nt=DeckTime.after(()=>$('note').hidden=true,2600)}
 const strip=(ic,extra='')=>`<div class="strip">${ic.map(k=>icon(k)).join('')}${extra}</div>`;
 function dlg(h){$('dlg').innerHTML=`<div>${h}</div>`;$('ov').hidden=false;$('dlg').scrollTop=0;const b=$('dlg').querySelector('.go');if(b)b.focus({preventScroll:true})}
 const shut=()=>$('ov').hidden=true;
 function intro(l){const b=l.g==='td'&&help()?`<p class="help">前面累積的支援：開場多 ${help()*3} 元</p>`:l.g==='zone'&&help()>5?`<p class="help">前面累積的支援：整潔度多 ${help()/6|0} 點</p>`:'';
  dlg(strip(l.ic,wrap(HERO))+`<div class="b"><p class="tag" style="background:${GAME[l.g].col}">${GAME[l.g].n}</p><h2>${typeof l.id==='number'?'第 '+l.id+' 關　':''}${l.t}</h2><p><b>這關的重點：${l.c}</b></p><ul>${l.how.map(h=>`<li>${h}</li>`).join('')}</ul>${b}<div class="row"><button class="go f" id="d-go">開始</button><button id="d-no">回地圖</button></div></div>`);$('d-go').onclick=()=>start(l);$('d-no').onclick=()=>{shut();if(cur)home()}}
 function start(l,old){settled=false;shut();$('note').hidden=true;wake();if(cur)MOD[cur.g].close();cur=l;$('hub').hidden=true;for(const g in MOD)$('v-'+g).hidden=g!==l.g;scrollTo(0,0);
  if(l.g==='td')TD.open(l.id,help()*3,old);else if(l.g==='zone')Zone.open(l.id,help()/6|0,old);else if(l.g==='stack')Stack.open(l,old);else Line.open(l,old)}
 function home(){if(cur)MOD[cur.g].close();cur=null;for(const g in MOD)$('v-'+g).hidden=true;$('hub').hidden=false;hub();const n=$('road').querySelector('.now');if(n)n.scrollIntoView({block:'center'})}
 function result(r){settled=true;try{if(JSON.parse(localStorage.getItem('eco-live'))?.l===cur.id){localStorage.removeItem('eco-live');document.getElementById('resume-eco')?.remove()}}catch{};const l=cur,b=typeof l.id==='string',win=r.stars>0;if(win){if(b)S.bonus[l.id]=1;else S.stars[l.id]=Math.max(S.stars[l.id]||0,r.stars);keep()}
  const nx=b?LV.find(x=>x.id===l.after+1):l.id===3&&!S.bonus.a?BONUS.a:l.id===8&&!S.bonus.b?BONUS.b:LV.find(x=>x.id===l.id+1),fin=win&&l.id===10,sk=win&&nx&&typeof nx.id==='string'?LV.find(x=>x.id===nx.after+1):null;
  dlg(`<div class="st">${b?wrap(TW.wash,72)+wrap(TW.paper,72)+wrap(TW.bottle,72):[1,2,3].map(n=>star(n<=r.stars,74)).join('')}</div><div class="b"><h2>${r.title||(fin?'十關全破！':r.stars===3?'漂亮！':'過關！')}</h2><p>${r.text}</p>${r.list&&r.list.length?`<ul>${r.list.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${win?`<p class="help"><b>學到了：</b>${l.learn}</p>`:''}${fin?`<p>目前共 ${total()} 顆星，滿分 30。</p>`:''}<div class="acts">${win&&nx?`<button class="go" id="d-nx">${typeof nx.id==='string'?'挑戰加碼關':`下一關：${nx.t.replace('加碼：','')}`}</button>`:!win?'<button class="go" id="d-re">再試一次</button>':''}<div class="row">${sk?`<button class="f" id="d-sk">第 ${sk.id} 關</button>`:''}${win?`<button class="f" id="d-re">${!b&&r.stars<3?'拿三星':'再玩一次'}</button>`:''}<button class="f" id="d-map">地圖</button></div></div></div>`);
  if($('d-nx'))$('d-nx').onclick=()=>intro(nx);if($('d-sk'))$('d-sk').onclick=()=>intro(sk);$('d-re').onclick=()=>start(l);$('d-map').onclick=()=>{shut();home()};
  (win?[523,659,784]:[330,262]).forEach((f,i)=>DeckTime.after(()=>tone(f,.3,'triangle',.07),i*130))}
 function dex(){dlg(`<div class="b"><h2>回收圖鑑</h2><div class="dex">${DEX.map(d=>`<div>${icon(d[0])}<p><b>${d[1]}</b><br><span class="tag">${d[2]}</span> ${d[3]}</p></div>`).join('')}</div><p class="small">主要依<a href="https://data.gov.tw/dataset/42247">宜蘭縣環保局資源回收物分類指引</a>（政府資料開放授權條款第 1 版）整理。紙餐盒獨立一類，是採<a href="https://recycle.ntpc.gov.tw/Article/Content/693e35f0bcb3478ba91f7be28f6045dc">「清、分、疊」</a>的做法；宜蘭縣指引寫紙製免洗餐具可併入廢紙，實際請依學校回收廠商的規定。</p><p class="small">遊戲設計參考開源專案 <a href="https://github.com/HKUDS/Game-Anything">Game-Anything</a>（MIT）的關卡設計原則。步數、時間、範圍等數字是遊戲設定。</p><button class="go" id="d-x">關閉</button></div>`);$('d-x').onclick=shut}
 function wake(){try{ac=ac||DeckTime.audio();ac.resume()}catch(e){}}
 function tone(f,d=.08,ty='triangle',v=.05,to){if(!S.snd||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
 const MOD={stack:{close(){},save:()=>Stack.save()},td:{close:()=>TD.close(),save:()=>TD.save()},zone:{close:()=>Zone.close(),save:()=>Zone.save()},line:{close(){Line.close()},save:()=>Line.save()}};
 let settled=false
 addEventListener('deck-menu',()=>{
  delete document.body.dataset.saveHint
  if(!cur||settled)return
  try{
   const d=App.snap()
   if(!d.s||d.s.over||(cur.g==='stack'&&sWon(d.s.mv.reduce(sApply,sParse(STACK[cur.id])))))return
   localStorage.setItem('eco-live',JSON.stringify(d))
   document.body.dataset.saveHint='已暫存「'+cur.t+'」。下次進入可接續。掃區只記錄已結算的節次。'
  }catch{document.body.dataset.saveHint='暫存失敗，請留在本局。'}
 })
 function boot(d){
  if(!d)try{
   const v=JSON.parse(localStorage.getItem('eco-live'))
   const level=v&&(LV.find(l=>l.id===v.l)||BONUS[v.l])
   if(level&&v.s){const b=document.createElement('button');b.id='resume-eco';b.className='go';b.textContent='接續上次 · '+level.t;b.onclick=()=>{b.remove();start(level,v.s)};document.querySelector('#hub .top').prepend(b)}
  }catch{}
 $('h-dex').onclick=dex;$('h-open').onclick=()=>{S.open=!S.open;keep();hub();note(S.open?'老師模式：全部關卡開放':'改回依序解鎖')};$('h-snd').onclick=()=>{S.snd=!S.snd;keep();wake();hub()};
  document.querySelectorAll('[data-home]').forEach(b=>b.onclick=home);document.querySelectorAll('[data-help]').forEach(b=>b.onclick=()=>{if(cur.g==='td')TD.hold(true);const l=cur;dlg(`<div class="b"><h2>${l.t}</h2><ul>${l.how.map(h=>`<li>${h}</li>`).join('')}</ul><button class="go" id="d-x">繼續玩</button></div>`);$('d-x').onclick=()=>{shut();if(l.g==='td')TD.hold(false)}});
  const l=d&&d.l&&(LV.find(x=>x.id===d.l)||BONUS[d.l]);if(l&&d.s)start(l,d.s);else home()}
 return{star,result,tone,boot,note,home,start,intro,get S(){return S},snap:()=>cur?{l:cur.id,s:MOD[cur.g].save()}:{}}})();
const tone=App.tone;
