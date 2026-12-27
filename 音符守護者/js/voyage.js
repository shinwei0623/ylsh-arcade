window.RPG=(()=>{
const host=document.createElement('div')
host.style='display:none;position:fixed;inset:0;z-index:2147483647;text-align:left;letter-spacing:normal'
document.body.append(host)
const ui=host.attachShadow({mode:'open'})
ui.innerHTML='<link rel="stylesheet" href="voyage.css"><div id="shell"><main><header><button data-c="map">‹ 返回</button><h1>守護者手冊</h1><button data-c="guide">說明</button></header><section id="stat"></section><section id="content"></section><nav></nav><div id="toast"></div></main></div>'
const $=id=>ui.getElementById(id),R=Isles,L=Library50,key='isles-v1',root=$('content')
let rhythm=0,anchor=null,earOnly=false;let s=R.fresh(),tab='map',b=null,mode='',offset=0,sel=0,active=0,phrase=[],index=0,bad=0,ability=-1,stepJob=0,playlist=[],msgTimer,stage,prev=0,page=0,info='',turnLog='',fromBook=false
try{const d=JSON.parse(localStorage.getItem(key));if(d?.ver===1&&d.fr?.length===50)s=Object.assign(s,d)}catch{}
R.normalize(s);sel=s.focus
const A=()=>R.stats(s),name=i=>L[i].name,bar=(v,m,k='')=>`<div class="bar ${k}"><i style="width:${Math.max(0,Math.min(100,v/m*100))}%"></i></div>`
const btn=(id,label,c='',disabled=false)=>`<button data-c="${id}" class="${c}" ${disabled?'disabled':''}>${label}</button>`
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{tell('儲存空間不足')}}
function tell(t){$('toast').textContent=t;DeckTime.clear(msgTimer);msgTimer=DeckTime.after(()=>$('toast').textContent='',2300)}
function sound(m,d=.45,inst=voices[s.gear[0]],v=.55){
 const c=Snd.ctx;if(!c||!Snd.on)return
 if(Snd.weapon(inst,m,v,d))return
 const o=c.createOscillator(),g=c.createGain()
 o.frequency.value=440*2**((m-69)/12);g.gain.value=.06;g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+d)
 o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+d)
}
function stop(){playlist.forEach(DeckTime.clear);playlist=[];root.querySelectorAll('.sheet .on').forEach(e=>e.classList.remove('on'))}
function hear(notes,bpm=88){
 stop();let delay=0
 for(const [i,[m,d]] of notes.entries()){
 playlist.push(DeckTime.after(()=>{sound(m,.93*d*60/bpm);root.querySelector('.sheet .on')?.classList.remove('on');root.querySelectorAll('.sheet span')[i]?.classList.add('on')},delay))
 delay+=60000*d/bpm
 }
 playlist.push(DeckTime.after(stop,delay))
}
const sol=m=>['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'][m%12]+(m>=72?'⁺':'')
let slot=s.trio.indexOf(s.score),filter=-1,chooseFrom=-1
const label=i=>R.types[R.type(i)]
const effect=i=>R.type(i)===2?status(i)[0]+' · '+status(i)[1]:R.type(i)?'回復 '+hearts(i)+' 格':'音擊 × '+hits(i)
function rack(action){
 return '<div class="rack">'+s.trio.map((i,n)=>btn(action+':'+n,'<small>'+['Ⅰ','Ⅱ','Ⅲ'][n]+' · '+label(i)+'</small><span>'+name(i)+'</span><small>'+effect(i)+'</small>','tone'+R.type(i)+((action==='target'?n===slot:i===s.score)?' pick':''))).join('')+'</div>'
}
function swapScreen(){
 stop();stage=null
 const ids=L.map((v,i)=>i).filter(i=>filter<0||R.type(i)===filter)
 if(filter===2)ids.sort((a,b)=>statuses.indexOf(a)-statuses.indexOf(b));const max=Math.ceil(ids.length/10);page=Math.min(max-1,page)
 root.innerHTML='<div class="row"><h2>三重奏 · 換譜</h2>'+btn('backgear',b?'返回本回合':'回紙娃娃','teal')+'</div>'+rack('target')+
 '<p class="hint">選擇上方要替換的欄位，再點一首樂曲。三槽可同類，已裝備的曲子會交換位置。</p>'+
 (chooseFrom>=0?btn('equipScore:'+chooseFrom,'裝入第 '+(slot+1)+' 槽 · '+name(chooseFrom),'gold wide'):'')+
 '<div class="scroll">'+['全部','攻擊','輔助','狀態'].map((n,i)=>btn('filter:'+(i-1),n,filter===i-1?'active':'')).join('')+'</div>'+
 '<div class="row">'+btn('folio:'+Math.max(0,page-1),'上一頁','compact',!page)+(page+1)+' / '+max+btn('folio:'+(page+1),'下一頁','compact',page+1>=max)+'</div>'+
 ids.slice(page*10,page*10+10).map(i=>'<div class="row">'+btn('preview:'+i,'▶','compact')+btn('equipScore:'+i,'<span>'+name(i)+'<small>'+label(i)+' · '+s.fr[i]+'/'+R.req(i)+' 片 · '+effect(i)+'</small></span>'+(s.trio.includes(i)?'槽 '+(1+s.trio.indexOf(i)):'裝入'),'song '+(i===s.trio[slot]?'active':''))+'</div>').join('')
 $('shell').scrollTo(0,0)
}
function gear(){
 if(active===5){swapScreen();return}
 const a=A()
 root.innerHTML=`<div class="row"><h2>小奏的演奏裝</h2>${b?btn('backgear','返回戰鬥','teal'):''}<b>調音粉 ${s.dust}</b></div><div class="card row"><canvas id="doll" width="160" height="162"></canvas><div class="grow">體力 ${a.hp}　樂能 ${a.mp}<p>攻擊 ${a.atk}　防禦 ${a.def}</p><small>戰後經驗加成 ${a.bonus}%<br>${a.lv===30?'滿級':'還差 '+(a.need-s.xp)+' 經驗升級'}</small>${bar(s.xp-20*a.lv*(a.lv-1),40*a.lv)}<p>潤喉糖 × ${s.drinks}</p>${btn('buy','兌換一顆 · 4 粉','compact',s.dust<4)}</div></div>
 <div class="row"><b style="color:#ffdb89">${R.gear[0][weapon()]} · ${styles[weapon()][0]}</b>${btn("sample:"+weapon(),"▶ 試聽","compact")}</div><div class="row"><b>樂譜 · 共鳴 +${a.resonance}</b>${btn('slot:5','換譜 ›','compact')}</div>${rack('target')}
 <small>三槽碎片共同強化技能，每片 +2，每首集滿再 +5。點任一槽可換譜。</small>
 <div class="scroll">${[...R.slots,'樂譜'].map((v,i)=>btn('slot:'+i,v,i===active?'active':'')).join('')}</div>
 <p class="hint">${['試聽同一個 Mi，比較音色。換武器會重置招式計數。','增加治療、狀態技強度和開場能量。','增加生命與防禦。','增加生命、防禦與經驗。','每階提升 3% 戰鬥經驗。'][active]}</p>
 ${R.gear[active].map((v,i)=>{const have=s.bag.includes(active*5+i),on=i===s.gear[active];const next=[...s.gear];next[active]=i;const n=R.stats({...s,gear:next});return (active===0?'<div class="card"><div class="row"><b style="color:'+R.colors[i]+'">'+styles[i][0]+'</b>'+btn('sample:'+i,'▶ '+styles[i][1],'compact')+'</div><p>'+styles[i][2]+'</p>':'')+btn('wear:'+i,v+'<small>'+['攻擊 '+n.atk+' · 撥弦 '+n.p[0],'樂能 '+n.mp+' · 回復 '+n.p[1],'生命 '+n.hp+' · 防禦 '+n.def,'防禦 '+n.def+' · 經驗 +'+n.bonus+'%','經驗 +'+n.bonus+'%'][active]+'　'+(on?'已裝備':have?'換上':'演奏 Lv.'+((i-1)*2+1)+' 起掉落')+'</small>','song '+(on?'active':''),!have)+(active===0?'</div>':'')}).join('')}`
 stage=$('doll');Stage.doll(stage,s,DeckTime.now());if(!active)root.insertAdjacentHTML('beforeend','<p><small>豎琴與過載電吉他 · TimGM6mb · GPL-2 <a style="font-size:13px" href="snd/tim-source.zip" download>取樣來源與授權</a></small></p>')
}
function skills(){
 const a=A()
 root.innerHTML='<h2>技能教室</h2><p class="dim">基本技需要 2～3 片。學習不消耗碎片，每一片都提高六招強度。集滿一曲再額外 +1。每招可強化三次。已含三首曲譜合計共鳴 +'+a.resonance+'。</p>'+R.skills.map(([n,type,need,lv,mp,cd,desc],i)=>{
 const j=R.base[i],known=s.trained.includes(i),can=s.fr[j]>=need&&a.lv>=lv,cost=(1+s.rank[i])*6
 return `<div class="card"><div class="row"><h3>${n}　<b>Lv.${known?s.rank[i]+1:0}</b></h3><span class="tag">${type} · 強度 ${a.p[i]}</span></div><p>${desc}</p><small>${mp*10} 能量 · 冷卻 ${5+cd*2} 秒　${lv?'需 Lv.'+lv:''}</small>${bar(s.fr[j],need)}<p>${name(j)} · ${s.fr[j]}/${need} 片</p>${known?btn('learn:'+i,s.rank[i]>=3?'已精通':'強化至 '+(a.p[i]+10+Math.floor(a.n/5))+' · '+cost+' 粉','gold',s.rank[i]>=3||s.dust<cost):can?btn('learn:'+i,'學習 '+n,'gold'):s.fr[j]<need?btn('track:'+j,'追蹤碎片','teal'):btn('map','提升等級')} ${btn('song:'+j,'看樂譜','compact')}</div>`
 }).join('')
}
function music(){
 const l=L[sel]
 root.innerHTML=`<div class="row"><h2>守護者樂庫</h2><b>${A().sets} / 50</b></div><p class="dim">全曲目可試聽、練習。樂譜補齊後強化所有技能。</p>
 <div class="card"><span class="tag">${label(sel)+' · '+(sel<6?'舊旅程':sel<30?'公版主題 · 簡化選段':'原創練習曲')}　/　${l.bpm} BPM</span><h2>${name(sel)}</h2><small>${l.by} · ${l.source}</small><div class="sheet">${l.notes.map(([m])=>'<span>'+sol(m)+'</span>').join('')}</div>
 <div class="grid">${btn('listen','▶ 試聽','teal')}${btn('stop','■ 停止')}${btn('practice','練習樂句','gold')}${btn('track:'+sel,s.fr[sel]>=R.req(sel)?'已修復':'追蹤 '+s.fr[sel]+'/'+R.req(sel),'',s.fr[sel]>=R.req(sel))}</div>
 ${btn('assign:'+sel,(s.trio.includes(sel)?'調整譜槽':'裝備這份樂譜')+' · '+effect(sel),'wide')}<small>${s.book.includes(sel)?'已完成首次合奏':'第一次完整練習可得本曲一片。'}</small></div>
 <div class="row">${[0,1,2,3,4].map(i=>btn('page:'+i,(i*10+1)+'–'+(i*10+10),'compact '+(i===page?'active':''))).join('')}</div>
 ${L.slice(page*10,page*10+10).map((l,j)=>{const i=page*10+j;return btn('song:'+i,(i+1)+'　'+l.name+'<small>'+s.fr[i]+'/'+R.req(i)+'</small>','song '+(sel===i?'active':''))}).join('')}`
}
function phraseUI(){if(b)$('chords').hidden=true;
 const simple=[...new Set(phrase.map(q=>q[0]))].sort((a,b)=>a-b)
 const low=simple[0],high=simple.at(-1)
 if(simple.length<3)for(const n of [low+2,low+4,high+2]){if(simple.length===3)break;if(!simple.includes(n))simple.push(n)}
 simple.sort((a,b)=>a-b)
 const title=b?name(b.song):name(sel)+' · '+(offset+index)+'/'+L[sel].notes.length
 $('move').innerHTML=`<p class="tag">${title}　${s.ear?'聽出音高':'照順序彈'}</p><div class="sheet">${phrase.map(([m,d],j)=>`<span class="${j<index?'ok':j===index&&!s.ear?'on':''}">${s.ear&&j>=index?'？':sol(m)}${d>=2?'—':''}</span>`).join('')}</div><div class="row">${simple.map((m,i)=>btn('key:'+m,sol(m)+'<small>'+(i+1)+'</small>','key'+(!s.ear&&phrase[index][0]===m?' next':''))).join('')}</div><p class="hint" id="response">${bad?'音高偏了，再試一次。':'跟著示範節奏彈，彈完可取得首演獎勵。'}</p>${btn('demo','再聽','compact')} ${btn('ear',s.ear?'顯示提示':'聽辨挑戰','compact')} ${btn('cancel',b?'換招':'結束練習','compact')}`
}
function newPhrase(){
 index=bad=rhythm=0;anchor=null;earOnly=s.ear
 const l=L[b?b.song:sel]
 phrase=b?Array.from({length:Math.min(5,3+(b.boss?1:0)+(b.z>2?1:0))},(_,j)=>l.notes[(b.cursor+j)%l.notes.length]):l.notes.slice(offset,offset+5)
 phraseUI();hear(phrase,Math.max(100,l.bpm))
}
function strike(m){
 if(!phrase.length||index>=phrase.length)return
 stop();sound(m)
 const expected=phrase[index][0]
 if(m!==expected){bad++;phraseUI();$('response').textContent=(m<expected?'偏低，試試右邊':'偏高，試試左邊')+(bad>=2?' · 目標 '+sol(expected):'');return}
 const at=DeckTime.now()
 if(anchor!==null){
 const gap=phrase[index-1][1]*60000/Math.max(100,L[b?b.song:sel].bpm)
 if(Math.abs(at-anchor-gap)<=Math.max(150,gap*.28))rhythm++
 }
 anchor=at
 if(++index<phrase.length){phraseUI();return}
 {
 offset+=phrase.length
 if(offset<L[sel].notes.length){newPhrase();return}
 const first=!s.book.includes(sel)
 if(first){s.book.push(sel);s.xp+=12;if(s.fr[sel]<R.req(sel)){s.focus=sel;R.grant(s,1)}else s.dust+=2}
 save();open('music');tell(first?'首演完成 · 經驗 +12，獲得碎片或調音粉':'演奏完成！')
 }
}
function command(v){
 if(DeckTime.paused)return
 const [cmd,x]=v.split(':'),i=+x
 if(['map','music','skill','gear','guide'].includes(cmd)){if(!b)open(cmd);return}
 if(cmd==='swap'){active=0;stage=null;gear();$('shell').scrollTo(0,0);return}
 if(cmd==='assign'){chooseFrom=i;active=5;filter=-1;slot=s.trio.indexOf(s.score);swapScreen();return}
 if(cmd==='filter'){page=0;filter=i;swapScreen();return}
 if(cmd==='target'){slot=i;if(active!==5){chooseFrom=-1;active=5;filter=-1;page=Math.floor(s.trio[i]/10)}swapScreen();return}
 if(cmd==='folio'){page=i;swapScreen();return}
 if(cmd==='preview'){hear(L[i].notes,L[i].bpm);return}
 if(cmd==='backgear'){stop();active=0;chooseFrom=-1;if(tab==='music')music();else gear();return}
 if(cmd==='equipScore'){
 stop();R.equip(s,slot,i);chooseFrom=-1;save();tell('裝備《'+name(i)+'》 · 共鳴 +'+A().resonance)
 active=0;open('gear');return}
 if(cmd==='cancel'){open('music');return}
 if(cmd==='demo'){hear(phrase);return}
 if(cmd==='key'){strike(i);return}
 if(cmd==='leave'){b=null;info='已安全撤退，沒有丟失裝備。';open('map');return}
 if(cmd==='ear'){earOnly=false;s.ear=!s.ear;save();phraseUI();return}
 if(cmd==='listen'){hear(L[sel].notes,L[sel].bpm);return}
 if(cmd==='stop'){stop();return}
 if(cmd==='practice'){stop();mode='practice';offset=0;header();root.innerHTML='<h2>分句練習</h2><div class="card" id="move"></div>';newPhrase();$('shell').scrollTo(0,0);return}
 if(cmd==='page'){page=i;sel=i*10;open('music');return}
 if(cmd==='song'){sel=i;page=Math.floor(i/10);open('music');return}
 if(cmd==='track'){s.focus=i;save();tell('優先收集《'+name(i)+'》');header();return}
 if(cmd==='slot'){active=i;if(i===5){filter=-1;chooseFrom=-1;slot=s.trio.indexOf(s.score);page=Math.floor(s.score/10)}gear();return}
 if(cmd==='buy'){if(s.dust>=4){s.dust-=4;s.drinks++}}
 if(cmd==='sample'){listen(i);return}
 if(cmd==='wear'&&s.bag.includes(active*5+i)){
 if(!active){if(i!==weapon())count=previous=0;listen(i)}
 s.gear[active]=i
 }
 if(cmd==='learn'&&R.learn(s,i))tell('學成 '+R.skills[i][0])
 if(cmd==='use'){use(i);return}
 save();header();if(tab==='gear')gear();else if(tab==='skill')open('skill');else open('map')
}
ui.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return
 Snd.wake()
 if(button.dataset.c)command(button.dataset.c)
})
const barUI=document.createElement('div')
document.getElementById('stage').append(barUI)
barUI.style='position:absolute;bottom:6px;left:6px;right:92px;display:none;gap:3px;max-width:440px;z-index:6;pointer-events:none'
const buffs=[
 ['慢板','Adagio · 節拍與敵速降至 55%'],['快板','Allegro · 音擊與琴鍵傷害加倍'],['休止符','全場靜止，觀察音符'],
 ['漸強','攻擊逐秒增強'],['弱音','受到傷害減半'],['延長記號','延長連擊時間'],
 ['斷奏','音擊震退敵人'],['連結線','續接護盾'],['還原記號','解除干擾並免疫陷阱']]
const statuses=[15,10,13,5,24,25,27,33,37,39,41,44,47,48]
const kind=i=>statuses.indexOf(i)%9,status=i=>buffs[kind(i)]
const hits=i=>1+Math.floor(R.voice(s,i)/5),hearts=i=>1+Math.floor(R.voice(s,i)/4)
let opened=false,fx={},cd={},armor=0,extra=0,last='',wait=0
const live=()=>!!G.bt&&!S.teach&&G.m==='play',lock=()=>opened||live()&&fx[2]>0
const ready=()=>live()&&!G.card&&!G.seq&&!G.rest&&!fx[2]&&!wait
const power=()=>live()?(1+Math.min(.8,(A().atk-12)/65))*(fx[1]?2:1)*(fx[3]?1+Math.min(1,(fx.ramp-fx[3])*.15):1):1
function strength(n){if(!live())return n;extra+=n*(power()-1);let q=Math.floor(extra);extra-=q;return n+q}
function damage(n){
 if(!live())return n
 let v=n*(fx[4]?.5:1),blocked=Math.min(armor,v);armor-=blocked
 return v-blocked
}
const voices=['gtr','hrn','harp','drive','org']
const styles=[
 ['精準撥弦','木吉他','合拍命中多推進 1 音，另獲 6 點能量。'],
 ['震退號令','法國號','每 2 次命中擊退附近敵人，首領短暫暈眩。'],
 ['治癒泛音','豎琴','每 3 次命中恢復 1 顆心，滿血時改為護盾 2 秒。'],
 ['過載連奏','過載電吉他','連續命中 3 次，第三擊多推進 2 音。失誤或連擊中斷重算。'],
 ['聖堂共鳴','管風琴','每 2 次命中波及其他未持盾敵人，單體時多推進 1 音。']]
const weapon=()=>s.gear[0]
const inst=()=>live()?voices[weapon()]:null
let count=0,previous=0,audition=null
function listen(i){
 if(audition&&Snd.ctx)audition.gain.setTargetAtTime(0,Snd.ctx.currentTime,.018)
 audition=Snd.weapon(voices[i],64,.85,1.45)
 tell(styles[i][1]+(audition?' · Mi':' · 請開啟聲音並等候取樣載入'))
}
function strike(target,k,beat){
 if(!live())return k
 const w=weapon(),limit=[1,2,3,3,2][w]
 if(w===3&&G.combo!==previous+1)count=0
 previous=G.combo
 const base=strength(k)
 if(w===0&&!beat||++count<limit)return base
 count=0
 const color=R.colors[w]
 ring(hx(),gy-42,color,w===4?420:160)
 say3(styles[w][0],color)
 if(w===0){G.mp=Math.min(200,G.mp+6);return base+1}
 if(w===1)for(const e of foes()){
  if(e.x>W+10)continue
  if(e.k==='boss')e.stun=Math.max(e.stun||0,.85)
  else e.x=Math.min(W+5,e.x+96)
 }
 if(w===2){if(G.hp>=HP)G.shield=Math.max(G.shield,2);else heal(2)}
 if(w===3)return base+2
 if(w===4){
  const others=foes().filter(e=>e!==target&&!e.sh&&e.x<W+10)
  if(!others.length)return base+1
  for(const e of others){burst(e.x,mid(e),color,8);adv(e,1)}
 }
 return base
}
function reset(){count=previous=0;fx={};cd={};wait=extra=0;armor=Math.floor((A().hp-117)/24)+A().def*.25;Snd.tempo=1;Snd.quiet=false;last=''}
function blast(n){
 G.playedAt=G.t
 const hit=e=>G.fx.push({k:'musicHit',weapon:weapon(),x:e.x,y:mid(e),T:.44,t:.44})
 const enemies=G.en.filter(e=>!e.dead&&!e.sh&&!e.done&&e.k!=='boss').sort((a,b)=>a.x-b.x)
 for(const e of enemies){if(n<=0)break;let k=Math.min(n,e.seq.length-e.i);hit(e);adv(e,k);n-=k;if(fx[6])e.x+=85}
 if(n&&G.boss&&!G.boss.fin&&!G.boss.sh){hit(G.boss);bossDmg(G.boss,n*3)}
}
function buff(k,t){
 if(k===2){fx[2]=t;G.down.clear();Snd.quiet=true;return}
 fx[k]=t
 if(k===0)Snd.tempo=.55
 if(k===3)fx.ramp=t
 if(k===7)G.shield+=t
 if(k===8){G.jam=0;G.pure=t}
}
function cast(j){
 if(!ready()||cd[j])return
 const i=s.trio[j],type=R.type(i),k=kind(i)
 if(!type&&!G.en.some(e=>!e.dead&&!e.sh)&&(!G.boss||G.boss.sh)){say3('先找出破盾和弦或等待敵人','#fff');return}
 if(type===1&&G.hp>=HP){say3('生命已滿','#aef');return}
 cd[j]=type===2&&k===2?22:12;wait=.65
 if(!type)blast(hits(i))
 if(type===1)heal(hearts(i))
 if(type===2)buff(k,(k===2?3:6)+R.voice(s,i)*.12)
 if(!fx[2])sound(L[i].notes[0][0])
 say3(name(i)+' · '+effect(i),'#ffe38c')
}
function use(i){
 if(!ready()||cd[i+3])return
 if(i===6){if(!s.drinks||G.hp>=HP)return;s.drinks--;heal(4);save()}
 else{
 const [, , , ,cost,cool]=R.skills[i],p=A().p[i]
 if(!s.trained.includes(i)||G.mp<cost*10)return
 G.mp-=cost*10;cd[i+3]=5+2*cool
 if(i===0||i===3)blast(Math.ceil(p/14))
 if(i===1||i===4)heal(Math.ceil(p/14))
 if(i===1)blast(1)
 if(i===2)buff(4,4+p/12)
 if(i===3)G.shots=[]
 if(i===4)buff(8,4)
 if(i===5){buff(7,2+p/24);buff(1,3+p/18)}
 }
 wait=.65;open('map')
}
function header(){
 $('stat').textContent='演奏 Lv.'+A().lv+'　♫ '+A().n+' 片　追蹤 '+name(s.focus)
 ui.querySelector('nav').innerHTML=['gear','skill','music','guide','map'].map((x,i)=>btn(x,['裝備','技能','樂庫','任務','返回'][i],tab===x?'active':'')).join('')
}
function open(t='gear'){
 stop();phrase=[];stage=null;tab=t;mode='';opened=t!=='map';if(opened)document.body.append(host);host.style.display=opened?'block':'none';Snd.quiet=opened||!!fx[2];last=''
 S.keys={};S.stick=null
 if(!opened)return
 $('shell').scrollTo(0,0);header()
 if(t==='gear'){active=0;gear()}
 if(t==='music'){page=Math.floor(sel/10);music()}
 if(t==='skill'){
 skills()
 if(live())root.insertAdjacentHTML('afterbegin','<h2>戰技 · 能量 '+Math.floor(G.mp)+'</h2><div class="grid">'+[...s.trained,6].map(i=>btn('use:'+i,(i===6?'潤喉糖 × '+s.drinks:R.skills[i][0])+(cd[i+3]?' '+Math.ceil(cd[i+3])+'秒':''),'gold',!ready()||!!cd[i+3]||(i===6?!s.drinks||G.hp>=HP:G.mp<R.skills[i][4]*10))).join('')+'</div>')
 }
 if(t==='guide')root.innerHTML='<h2>失聲的來信</h2><p>靠近地圖上的閃光拿碎片和裝備。追上默靈，在主線戰鬥中彈對音符。回到同一張地圖可以再挑戰。每兩勝後，尋找地圖上的默靈，擊敗守信者可取得來信、潤喉糖和 8 份調音粉。</p>'+R.zones.map((z,i)=>'<div class="card"><b>'+z[1]+' · '+Math.min(3,s.wins[i])+'/3</b><p>'+(s.wins[i]||!i||s.boss.includes(i-1)?z[2]:'尚未收到')+'</p>'+(s.boss.includes(i)?z[3]:'')+'</div>').join('')+'<h2>表情與速度記號</h2><p>進入裝備，點一格樂譜，選狀態。戰鬥中點下方三槽施放。每槽冷卻 12 秒，休止符 22 秒。可隨時換譜，冷卻保留。快板在這裡代表快速連擊，音樂裡指活潑的快速。體力與防禦折算成開場護甲。</p>'+buffs.map(([n,d],i)=>'<p class="card">'+n+' · '+d+'<br>'+name(statuses[i])+'</p>').join('')
}
addEventListener('keydown',e=>{if(!lock())return;e.stopImmediatePropagation();if(opened&&e.key==='Escape')open('map');if(opened&&phrase.length&&/^\d$/.test(e.key))ui.querySelectorAll('.key')[+e.key-1]?.click()},true)
function tick(dt){
 if(opened){if(stage)Stage.doll(stage,s,DeckTime.now());return true}
 const map=G.m==='map'&&!S.busy&&!S.teach
 const show=(map||live())&&!G.card&&!G.seq&&!document.getElementById('sheet').open
 barUI.style.left=map?'50%':'6px'
 barUI.style.transform=map?'translateX(-50%)':''
 barUI.style.right=map?'auto':'92px'
 barUI.style.display=show?'flex':'none'
 if(!live()){Snd.tempo=1;Snd.quiet=false}
 if(!show)return false
 const frozen=fx[2]>0&&!map
 if(!map){
 for(const k of Object.keys(fx))if(k!=='ramp'&&(!frozen||k==='2'))fx[k]=Math.max(0,fx[k]-dt)
 Snd.quiet=!!fx[2];Snd.tempo=fx[0]?.55:1
 if(!frozen){
 for(const k in cd)cd[k]=Math.max(0,cd[k]-dt)
 wait=Math.max(0,wait-dt);if(fx[5]&&G.comboT>0&&!G.rest)G.comboT+=dt*.8
 }}
 const labels=map?['♫ 裝備・技能']:['裝備','戰技',...s.trio.map((i,j)=>(cd[j]?Math.ceil(cd[j])+'s ':['攻','補',''][R.type(i)])+(R.type(i)===2?status(i)[0]:name(i).slice(0,3)))]
 const hint=map?'':styles[weapon()][0]+(weapon()?' '+count+'/'+[1,2,3,3,2][weapon()]:'')+'　'+(buffs.map(([n],k)=>fx[k]?n+' '+Math.ceil(fx[k])+'s':'').filter(Boolean).join(' ')||(armor?'護甲 '+armor.toFixed(1):''))
 const render=labels.join('|')+hint
 if(last!==render){
 last=render
 barUI.innerHTML=labels.map((x,j)=>'<button style="pointer-events:auto;min-width:0;white-space:normal;flex:'+(map?'none':j<2?'.76':'1.4')+';padding:3px 4px;border:1px solid #fff7;border-radius:10px;background:'+(j<2?'#332343ef':['#85333b','#186255','#493485'][R.type(s.trio[j-2])])+';color:white;font:bold 12px/1.2 system-ui;min-height:42px">'+x+'</button>').join('')+'<b style="position:absolute;bottom:100%;left:42%;border-radius:5px;max-width:58%;font:700 12px system-ui;color:white;text-shadow:1px 1px 3px black;background:#221536b8">'+hint+'</b>'
 Array.from(barUI.querySelectorAll('button')).forEach((el,j)=>el.onclick=()=>{if(frozen)return;j<2?open(j?'skill':'gear'):cast(j-2)})
 }
 return frozen
}
function prize(n){
 const text=R.grant(s,n)+' · '+R.equipment(s,Math.min(3,Math.floor((A().lv-1)/2)))
 s.dust+=2;save();return text
}
function reward(xp){
 const j=Math.min(4,s.boss.length)
 s.xp+=Math.round(xp*(1+A().bonus/100));s.wins[j]++
 if(G.bt.hunt===j&&!s.boss.includes(j)){s.boss.push(j);s.drinks++;s.dust+=8}
 return '　'+prize(2)
}
function populate(old){
 const id='echo-'+S.map.id
 if(old){S.ents.push(...old.filter(e=>e.id.startsWith('echo-')&&!e.dead));return}
 const pts=[]
 for(let y=1.6;y<S.map.h-1;y++)for(let x=1.5;x<S.map.w-1;x++){
 const d=Math.hypot(x-S.x,y-S.y)
 if(d>1.6&&free(x,y)&&S.ents.every(e=>Math.hypot(x-e.x,y-e.y)>1.35)&&!(S.map.exits||[]).some(z=>x>z.x-1&&x<z.x+z.w+1&&y>z.y-1&&y<z.y+z.h+1))pts.push({x,y,d,hx:x,hy:y,t:0,w:1,solid:0})
 }
 pts.sort((a,b)=>a.d-b.d)
 const a=pts[0]
 if(!a)return
 if(!s.found.includes(id))S.ents.push({...a,id,kind:'spark',size:[34,34],shine:1,run(e){e.dead=1;s.found.push(id);toast(prize(2),'拾獲樂譜與裝備',4);Snd.fx('heal')}})
 const m=pts.find(q=>q.d>4&&Math.hypot(q.x-a.x,q.y-a.y)>2)
 const hunt=()=>{
 const j=Math.min(s.boss.length,4),elite=s.wins[j]>=2&&!s.boss.includes(j)
 const level=Math.min(4,Math.floor((A().lv-1)/2))
 return battle({name:R.zones[j][elite?5:4],sub:elite?'守信者 · '+R.zones[j][1]:'失聲的來信',hunt:elite?j:-1,xp:elite?65:24,script:[['wave','shade:2'],['clear'],['wave','bat:1','shade:'+(2+level)],['clear'],...(elite?[['wave','golem:'+(2+j)],['clear']]:[])]})
 }
 if(m)S.ents.push({...m,id:id+'-mon',kind:'mon',look:'shade',still:S.map.id==='home'||S.map.w<18,run:hunt})
}
barUI.addEventListener('pointerdown',e=>e.stopPropagation())
return {gear:()=>s.gear,tick,reset,lock,open,reward,populate,power,damage,strength,inst,strike,note:(m,v)=>inst()&&Snd.weapon(inst(),m,v),bonus:()=>Math.min(40,A().mp+Math.floor(A().n/4)+s.gear[0]+A().resonance)}
})()
