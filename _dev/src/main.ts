import {clock} from './clock'
const timer=clock()
import {stamp} from './labels'
import {games,read,write,progress} from './games'
const el=(s:string)=>document.querySelector<HTMLElement>(s)!
const id=document.currentScript?.getAttribute('data-game')
const key=(i:string)=>'deck-'+i
function hub(){
const playable=(g:typeof games[number])=>g.id!=='land'
let mode='all',selected=games.find(g=>playable(g)&&g.id===location.hash.slice(1))||games[0],list=games
const info=(g:typeof selected)=>read(key(g.id))
function draw(){
 list=games.filter(g=>mode==='all'||playable(g)&&(mode==='fav'?info(g).fav:info(g).time))
 if(mode==='recent')list.sort((a,b)=>info(b).time-info(a).time)
 if(list.length&&!list.includes(selected))selected=list[0]
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.id)))
 el('#rack').replaceChildren()
 el('article').hidden=!list.length
 if(!list.length){el('#rack').textContent=mode==='fav'?'選一張卡帶，按 ☆ 收藏。':'玩過的卡帶會出現在這裡。';return}
 for(const g of list){
 const b=document.createElement('button');b.className='cart';b.style.setProperty('--c',g.color)
 b.innerHTML='<span class="paper"><b>NO. 0'+(games.indexOf(g)+1)+'<span>'+(info(g).fav?'★ ':'')+g.genre+'</span></b><em>'+stamp(g.id)+'</em>'+g.name.replace('-','・')+'</span>'
 b.setAttribute('aria-pressed',String(g===selected));b.setAttribute('aria-label',g.name)
 if(!playable(g)){
 b.disabled=true;b.style.cursor='default';b.setAttribute('aria-label',g.name+'（建置中）')
 const tag=document.createElement('small');tag.textContent='（建置中）';tag.style.cssText='display:block;font:900 12px/1.3 system-ui'
 b.querySelector('.paper')!.append(tag)
 }else b.onclick=()=>{selected=g;draw();el('.cart[aria-pressed=true]').focus({preventScroll:true});if(innerHeight<=510||g.id==='wing'||g.id==='servant')el('article').scrollIntoView({block:'nearest'})}
 el('#rack').append(b)
 }
 if(mode==='all'){
 const lucky=document.createElement('button')
 lucky.className='lucky';lucky.textContent='⚄　隨機抽卡'
 lucky.onclick=()=>{const pool=list.filter(game=>playable(game)&&game!==selected);selected=pool[Math.floor(Math.random()*pool.length)];draw();el('article').scrollIntoView({block:'nearest'})}
 el('#rack').append(lucky)
 }
 const g=selected
 el('#plus').hidden=!['eco','ink'].includes(g.id);el('#plus').textContent=g.id==='eco'?'新模式 · 園遊會經營':'新模式 · 詩畫流派'
 history.replaceState(null,'','#'+g.id)
 el('article').style.setProperty('--c',g.color)
 el('label').textContent=g.genre;el('h2').textContent=g.name
 el('p').textContent=g.intro
 el('strong').textContent=progress(g.id)||(info(g).time?'開啟過 '+info(g).count+' 次':'首次遊玩')
 el('#star').textContent=info(g).fav?'★':'☆'
 el('#star').setAttribute('aria-label',info(g).fav?'取消收藏':'收藏')
}
for(const m of ['all','fav','recent'])el('#'+m).onclick=()=>{mode=m;draw()}
el('#star').onclick=()=>{if(!write(key(selected.id),{...info(selected),fav:!info(selected).fav}))alert('瀏覽器無法儲存收藏');draw()}
el('#plus').onclick=()=>location.assign(selected.id==='eco'?'./校園回收十關/fair.html':'./墨彩對決/index.html?poetry=1')
el('#play').onclick=()=>{if(selected.id==='star'){location.assign('./閃閃造型師/anime.html?v=041');return}if(selected.id==='wing'){location.assign('./after-the-fall/play-426.html');return}if(selected.id==='servant'){const a=info(selected);write(key(selected.id),{...a,count:(a.count||0)+1,time:Date.now()});location.assign('./servant-defense/');return}if(playable(selected))location.assign('./'+selected.name+'/')}
addEventListener('keydown',e=>{
 if(!list.length)return
 const n=matchMedia('(max-width:740px)').matches?2:4
 const dir:Record<string,number>={ArrowRight:1,ArrowLeft:-1,ArrowDown:n,ArrowUp:-n}
 if(dir[e.key]){e.preventDefault();do{selected=list[(list.indexOf(selected)+dir[e.key]+list.length)%list.length]}while(!playable(selected));draw();el('.cart[aria-pressed=true]').focus()}
 if(e.key==='Enter'&&(document.activeElement===document.body||document.activeElement?.matches('.cart'))){e.preventDefault();el('#play').click()}
})
let previous=false
function pad(){
 const gamepad=navigator.getGamepads?.()?.find(Boolean)
 if(gamepad){
 const a=gamepad.axes,b=gamepad.buttons
 const key=b[0]?.pressed?'Enter':b[14]?.pressed||a[0]<-.65?'ArrowLeft':b[15]?.pressed||a[0]>.65?'ArrowRight':b[12]?.pressed||a[1]<-.65?'ArrowUp':b[13]?.pressed||a[1]>.65?'ArrowDown':''
 if(key&&!previous&&list.length){if(key==='Enter')el('#play').click();else dispatchEvent(new KeyboardEvent('keydown',{key}))}
 previous=!!key
 }
 requestAnimationFrame(pad)
}
addEventListener('gamepadconnected',()=>requestAnimationFrame(pad),{once:true})
addEventListener('pageshow',draw);draw()
}
function dock(i:string){
const g=games.find(g=>g.id===i);if(!g)return
if(location.pathname.endsWith('/fair.html')){g.name='園遊會經營';g.tip='觀察明天的天氣與人潮。先減少垃圾，再安排沖洗與回收。'}

const k=key(i)
write(k,{...read(k),time:Date.now(),count:(read(k).count||0)+1})
addEventListener('deck-result',e=>write(k,{...read(k),result:String((e as CustomEvent).detail).slice(0,60)}))
const host=document.createElement('div');document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>:host{all:initial}button{cursor:pointer;border:0;border-radius:10px;font:700 15px system-ui;background:#232946;color:white;padding:12px}#return{font-size:13px;position:fixed;right:0;top:36%;min-width:44px;min-height:48px;z-index:2147483647;touch-action:none;opacity:.83;padding:13px 7px;border:1px solid #fff8}dialog{font:16px/1.6 system-ui;background:#1c2038;color:white;border:2px solid ${g.color};border-radius:18px;width:min(78vw,330px);padding:22px}dialog::backdrop{background:#090d20b0}b{font-size:22px;color:${g.color}}#exit{background:${g.color};color:#161b2f}small{display:block;margin:14px 0;color:#d3d8f0}</style><button id="return">Ⅱ<br>目錄</button><dialog><div style="font-size:13px;margin-bottom:6px">已暫停　／　遊戲研發部</div><b>${g.name}</b><p>${g.tip}</p><small></small><button id="cancel">繼續玩</button> <button id="exit">返回合輯</button></dialog>`
const btn=root.querySelector('button')!,dialog=root.querySelector('dialog')!
const pos=read('arcade-pos')
function move(left:boolean,y:number){
 btn.style.top='clamp(8px,'+Math.min(90,Math.max(2,y))+'%,calc(100dvh - 68px))'
 btn.style.left=left?'env(safe-area-inset-left,0px)':'auto'
 btn.style.right=left?'auto':'env(safe-area-inset-right,0px)'
}
move(!!pos.left,pos.y||(location.pathname.endsWith('/fair.html')?10:36))
let x=0,y=0,moved=false
btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;moved=false}
btn.onpointermove=e=>{if(btn.hasPointerCapture(e.pointerId)&&Math.hypot(e.clientX-x,e.clientY-y)>6){moved=true;move(e.clientX<innerWidth/2,e.clientY/innerHeight*100)}}
btn.onpointerup=e=>{if(moved)write('arcade-pos',{left:e.clientX<innerWidth/2,y:e.clientY/innerHeight*100})}
function open(){
 if(dialog.open)return
 timer.pause()
 root.querySelector('small')!.textContent=(document.body.dataset.saveHint||'返回將結束本局，只保留已存檔內容。')
 dialog.showModal()
}
btn.onclick=e=>{if(!moved||!e.detail)open();moved=false}
dialog.onclose=()=>{if(!document.hidden)timer.resume()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)open();else if(timer.paused&&!dialog.open)open()})
window.addEventListener('keydown',e=>{
 if(dialog.open){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();dialog.close()}}
 else if(e.key==='Escape'&&!document.querySelector('dialog[open]')){e.stopImmediatePropagation();e.preventDefault();open()}
},true)
for(const t of ['click','pointerdown','pointerup','touchstart','touchend'])host.addEventListener(t,e=>e.stopPropagation())
root.querySelector<HTMLElement>('#cancel')!.onclick=()=>dialog.close()
root.querySelector<HTMLElement>('#exit')!.onclick=()=>location.replace('../#'+i)
}
if(id){Object.assign(window,{DeckTime:timer});document.addEventListener('DOMContentLoaded',()=>dock(id))}else if(el('#shelf'))hub()
if(!id&&'serviceWorker' in navigator&&window.isSecureContext){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
 el('#cache').textContent='本機離線包已備妥'
 }).catch(()=>{el('#cache').textContent='線上模式'})
}
