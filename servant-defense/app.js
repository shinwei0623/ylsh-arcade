import {UNITS,TYPES,LEVELS,CHAPTERS,MAPS,guideFor,phaseName} from './data.js';
import {Game} from './engine.js?v=13';
import {drawMap} from './render.js?v=13';
import {scene,moment} from './moments.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const soundtrack=new Audio('soundtrack.mp3');soundtrack.loop=true;soundtrack.volume=.24;
let playingMusic=false;
$('music').onclick=async()=>{if(!playingMusic){try{await soundtrack.play();playingMusic=true;$('music').textContent='♫ 已開';$('music').setAttribute('aria-pressed','true');}catch{$('music').textContent='音樂未載入'}}else{soundtrack.pause();playingMusic=false;$('music').textContent='♫ 音樂';$('music').setAttribute('aria-pressed','false')}};
let progress={stars:{},unlocked:1};
try{const p=JSON.parse(localStorage.getItem('servantDefense.v1')||'null');if(p&&p.stars){progress.stars=p.stars;progress.unlocked=Math.min(24,Math.max(1,p.unlocked||1));}}catch{}
let chapter=Math.floor((progress.unlocked-1)/4),practice=false,g=null,slot=-1,choice='welcome',moving=-1,pauseReason='',resultShown=false,dirty=true,lastUI=0,lastTime=0,open=false,currentScreen='home';
function save(){try{localStorage.setItem('servantDefense.v1',JSON.stringify(progress))}catch{}}
function showHome(){
 g=null;currentScreen='home';$('home').classList.remove('hide');$('battle').classList.add('hide');$('campaignBtn').classList.add('hide');renderHome();window.scrollTo(0,0)
}
function renderHome(){
 const cleared=Object.values(progress.stars).filter(x=>x>0).length,stars=Object.values(progress.stars).reduce((a,b)=>a+b,0);
 $('homeProgress').textContent=cleared+' / 24';$('starTotal').textContent='☆ '+stars+' / 72';$('continueBtn').textContent=cleared===24?'再戰百週年':progress.unlocked===1?'開始服事 · 第 1 關':'繼續第 '+progress.unlocked+' 關';$('practiceBtn').textContent=practice?'返回戰役模式':'自由演練';$('practiceTag').textContent=practice?'自由演練 · 不計星等':'逐關解鎖';
 $('chapters').innerHTML=CHAPTERS.map((c,i)=>`<button class="chapter ${chapter===i?'active':''}" style="--cc:${c.color}" data-chapter="${i}"><span class="chicon">${c.icon}</span><strong>${c.name}</strong><small>${c.sub}</small></button>`).join('');
 $('chapters').querySelectorAll('button').forEach(b=>b.onclick=()=>{chapter=+b.dataset.chapter;renderHome()});
 const ch=CHAPTERS[chapter];$('chapterName').textContent=ch.name;$('chapterDesc').textContent=ch.sub;$('chapterCount').textContent=LEVELS.filter(l=>l.chapter===chapter&&progress.stars[l.id]).length+' / 4 完成';
 $('levels').innerHTML=LEVELS.filter(l=>l.chapter===chapter).map(l=>{
 const locked=!practice&&l.id>progress.unlocked,st=progress.stars[l.id]||0;
 return `<button class="level" data-level="${l.id}" ${locked?'disabled':''}><div class="leveltop"><span class="lvnum">${String(l.id).padStart(2,'0')}</span><span class="tag">${l.tag}</span></div><h4>${l.name}</h4><p>${l.desc}</p><div class="levelmeta"><span>約 ${l.attendance} 人</span><span>${l.waves} 波</span><span>${MAPS[l.map].routes.length} 入口</span></div><div class="stars">${locked?'<span class="locked">🔒 未解鎖</span>':'★'.repeat(st)+'☆'.repeat(3-st)}</div></button>`
 }).join('');$('levels').querySelectorAll('button:not(:disabled)').forEach(b=>b.onclick=()=>loadLevel(+b.dataset.level,practice));
}
function loadLevel(id,asPractice=false){
 const level=LEVELS[id-1];if(!level)return;
 practice=asPractice; chapter=level.chapter; g=new Game(level,asPractice);g.lastMsg='選小隊後點地圖 ＋ 部署，點事件名稱查看對策。';slot=-1;choice=guideFor(level)[0]||'welcome';moving=-1;resultShown=false;dirty=true;
 currentScreen='battle';$('home').classList.add('hide');$('battle').classList.remove('hide');$('campaignBtn').classList.remove('hide');
 $('missionChapter').textContent=CHAPTERS[level.chapter].name+(asPractice?' · 自由演練':' · 第 '+id+' 關');
 $('missionTitle').textContent=level.name;$('missionDetail').textContent=g.map.name+' · 模擬 '+level.attendance+' 人 · '+g.map.routes.length+' 個入口 · '+g.limit+' 隊上限';
 $('missionDesc').textContent=level.desc;
 $('unitList').innerHTML=UNITS.map((u,i)=>`<button class="unitcard" style="--uc:${u.color}" data-unit="${u.id}" aria-label="${u.name}，需要 ${u.cost} 資源"><span class="uniticon has-sprite" style="--sx:${i%4*100/3}%;--sy:${Math.floor(i/4)*100}%"><span>${u.icon}</span></span><span><strong>${u.name}</strong><small>◆ ${u.cost}</small></span></button>`).join('');
 $('unitList').querySelectorAll('button').forEach(b=>b.onclick=()=>{choice=b.dataset.unit;moving=-1;const u=UNITS.find(u=>u.id===choice);g.notify('已選擇 '+u.name+'，點地圖的空崗位 ＋ 部署。');slot=-1;dirty=true;refresh()});
 document.querySelector('.board').classList.remove('zoomed');$('zoom').textContent='放大地圖';$('zoom').setAttribute('aria-label','放大地圖');refresh();if(innerWidth<=700)document.querySelector('.missionbar').scrollIntoView();else window.scrollTo(0,0);
}
function maybeBack(){
 if(g&&(['running','paused','between'].includes(g.state)||(g.state==='ready'&&g.units.length))){
 const was=g.state; if(was==='running'){g.state='paused';dirty=true;}
 modal('<h2>返回戰役地圖？</h2><p>本場進度尚未完成，返回後會失去目前配置；已完成的關卡與星等仍保留。</p><div class="modal-actions"><button class="primary" id="confirmBack">回地圖</button><button class="ghost" id="cancelBack">繼續服事</button></div>',()=>{if(g&&was==='running'&&g.state==='paused')g.state='running'});
 $('confirmBack').onclick=()=>{dismiss();showHome()};$('cancelBack').onclick=dismiss;
 }else showHome()
}
let onClose=null;
function modal(html,cb=null){if($('modal').open){$('modal').close()}onClose=cb;$('modalContent').innerHTML=html;$('modal').showModal();open=true;}
function dismiss(){$('modal').close()}
$('modal').addEventListener('close',()=>{open=false;const callback=onClose;onClose=null;callback?.();dirty=true});
$('closeModal').onclick=dismiss;
$('homeLogo').onclick=()=>currentScreen==='battle'?maybeBack():showHome();$('backBtn').onclick=maybeBack;$('campaignBtn').onclick=maybeBack;
$('continueBtn').onclick=()=>loadLevel(progress.unlocked,false);
$('practiceBtn').onclick=()=>{practice=!practice;renderHome();$('chapters').scrollIntoView({behavior:'smooth',block:'center'})};
function help(){
 const was=g?.state;if(was==='running')g.state='paused';
 const cards=UNITS.map(u=>`<div class="guideunit"><strong style="color:${u.color}">${u.icon} ${u.name}</strong><p>${u.roles}</p><p>${u.desc}。擅長：${u.match.map(t=>TYPES[t].name).join('、')}。</p></div>`).join('');
 modal(`<h2>服事大作戰・玩法手冊</h2><p>這是一場不對人作戰的塔防：地圖上的移動圖標是待解決的突發事件，目標是讓聚會安穩運作。</p><p>金框事件每波首次化解多得 12 資源。圈號代表集中湧入的入口。地圖下方是同工的玩笑話，引號內為聖經和合本節錄。</p><ol><li>選一支小隊，點地圖上的 ＋ 配置崗位。適配職務處理事件更快。</li><li>開始一波，隊伍會自動處理範圍內的事件。成功化解可取得資源；未處理的事件會消耗聚會秩序。</li><li>點現有小隊即可升級（最高 Lv.3）、調度或撤回。各關人力上限不同；每波之間可補強，機動支援可減輕疲勞。</li><li>戶外天候會加速鄰近隊伍疲勞；進階場館技術故障會降低附近未受控台支援的小隊效率。全場協調能暫時強化、延緩事件並恢復部分秩序。通關依剩餘秩序獲得 1–3 星。</li><li>戰役模式逐關解鎖；自由演練可直接試玩所有場景，不計入通關紀錄。</li></ol><h3>真實服事分工</h3><p>依照服事項目整理成 7 支核心團隊與 1 支遊戲擴充機動支援。服事表中也包含人力調度、家庭服事頻率、家庭愛宴與臨時異動原則。遊戲的點數、疲勞及輪替是抽象機制，不代表實際排班。</p><div class="guidegrid">${cards}</div><h3>存檔</h3><p>關卡星等及解鎖進度保存在此瀏覽器。未同步其他手機或電腦。</p><button class="primary" id="guideOK">了解</button>`,()=>{if(g&&was==='running'&&g.state==='paused')g.state='running'});$('guideOK').onclick=dismiss;
}
$('help').onclick=help;
$('forecast').onclick=e=>{
 const k=e.target.closest('[data-threat]')?.dataset.threat;
 if(!g||!k)return;
 const teams=UNITS.filter(u=>u.match.includes(k));
 const tip=k==='boss'?'集中火力在路線交會處，善用全場協調。':teams.map(u=>u.name).join('、')+' 可支援。';
 g.notify(TYPES[k].name+'｜'+tip+(k===scene(g)[0]?' 每波首次化解加 12。':''));refresh();
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&g?.state==='running'){g.state='paused';g.notify('已自動暫停，點繼續返回聚會。');refresh()}
});
function pickAt(e){
 if(!g||g.finished()||g.state==='paused')return;
 const c=$('map'),r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*900,y=(e.clientY-r.top)/r.height*560;
 let best=-1,d=Math.max(34,22*900/r.width);g.map.slots.forEach((p,i)=>{let dd=Math.hypot(p[0]-x,p[1]-y);if(dd<d){best=i;d=dd}});
 if(best<0){const en=g.enemies.find(v=>Math.hypot(v.x-x,v.y-y)<23);if(en){g.notify(TYPES[en.type].name+'：'+TYPES[en.type].desc);refresh()}return}
 const t=g.units.find(t=>t.slot===best);
 if(moving>=0){if(best===moving){moving=-1;g.notify('已取消調度。')}else if(!t&&g.relocate(moving,best)){slot=best;moving=-1;}else g.notify('請點空崗位（調度需要 15 資源）。');refresh();return}
 slot=best;
 if(!t&&choice){g.build(slot,choice)}
 refresh();
}
$('map').addEventListener('pointerup',pickAt);$('zoom').onclick=()=>{const b=document.querySelector('.board');const z=b.classList.toggle('zoomed');$('zoom').textContent=z?'縮小地圖':'放大地圖';$('zoom').setAttribute('aria-label',z?'縮小地圖':'放大地圖')};
$('startWave').onclick=()=>{if(g?.start()){slot=-1;moving=-1;}refresh()};
$('pause').onclick=()=>{if(!g)return;if(g.state==='running')g.state='paused';else if(g.state==='paused')g.state='running';refresh()};
$('speed').onclick=()=>{if(g){g.speed=g.speed===1?1.5:g.speed===1.5?2:g.speed===2?3:1;refresh()}};
$('skill').onclick=()=>{g?.skill();refresh()};
$('deploy').onclick=()=>{if(g&&choice&&slot>=0){g.build(slot,choice);refresh()}};
$('upgrade').onclick=()=>{g?.upgrade(slot);refresh()};
$('sell').onclick=()=>{g?.sell(slot);slot=-1;moving=-1;refresh()};
$('move').onclick=()=>{if(!g)return;moving=moving===slot?-1:slot;g.notify(moving>=0?'請點另一個空崗位，調度費 15 資源。':'已取消調度。');refresh()};
window.addEventListener('keydown',e=>{if(!g||open)return;if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();if(g.state==='running'||g.state==='paused')$('pause').click();else $('startWave').click()}if(e.key==='Escape'){slot=-1;moving=-1;refresh()}});
function btn(id,show,disabled,content){const b=$(id);b.classList.toggle('hide',!show);b.disabled=disabled;if(content!==undefined)b.textContent=content}
function refresh(){
 if(!g)return;dirty=false;
 $('money').textContent=g.money;$('health').textContent=g.health+'%';$('healthBar').style.width=g.health+'%';$('healthBar').style.background=g.health<45?'#f68c7b':'#a1d39d';$('wave').textContent=g.wave+' / '+g.level.waves;$('resolved').textContent=g.totalDone;
 const status={ready:'配置階段',between:'整備階段',running:'事件處理中',paused:'已暫停',won:'任務完成',lost:'挑戰失敗'};
 $('boardTag').textContent=status[g.state];$('phase').textContent=phaseName(Math.max(1,g.wave+(g.state==='between'?1:0)),g.level.waves);$('eventPhase').textContent=status[g.state];
 const [quip,verse,ref]=moment(g),focus=scene(g)[0];
 if($('quip').textContent!==quip){
  $('quip').textContent=quip;$('verse').textContent='「'+verse+'」 '+ref;
  const i=Math.max(0,UNITS.findIndex(u=>u.match.includes(g.enemies.at(-1)?.type||focus)));
  const face=document.querySelector('.portrait');face.style.cssText='--sx:'+i%4*100/3+'%;--sy:'+Math.floor(i/4)*100+'%;--uc:'+UNITS[i].color;
 }
 $('toast').textContent=g.lastMsg;
 $('startWave').disabled=!['ready','between'].includes(g.state);$('startWave').textContent=g.state==='ready'?'開始第一波':g.state==='between'?'開始第 '+(g.wave+1)+' 波':g.state==='paused'?'已暫停':g.finished()?'已結束':'處理中';
 $('pause').textContent=g.state==='paused'?'繼續':'暫停';$('pause').disabled=!['paused','running'].includes(g.state);$('speed').textContent='速度 ×'+g.speed;
 $('skill').disabled=g.state!=='running'||g.skillCD>0;$('skill').textContent=g.skillCD>0?'協調 '+Math.ceil(g.skillCD)+'s':'✚ 全場協調';
 $('log').innerHTML=g.log.map(v=>'<div>'+esc(v)+'</div>').join('');
 const active=['running','paused'].includes(g.state);const next=active?[...g.enemies,...g.remaining]:g.finished()?[]:g.wavePreview(g.wave+1);const counts={};next.forEach(e=>counts[e.type]=(counts[e.type]||0)+1);
 const eventTypes=[...new Set(g.wavePreview(active||g.finished()?g.wave:g.wave+1).map(e=>e.type))];
 $('waveLabel').textContent=active?'剩餘 '+next.length:g.finished()?'結束':'第 '+(g.wave+1)+' 波';
 const forecastWave=active||g.finished()?g.wave:g.wave+1;
 const rush=g.wavePreview(forecastWave).find(o=>o.rush);
 $('challenge').textContent=(rush?'第 '+(rush.route+1)+' 入口將連續湧入'+TYPES[focus].name+'。':'本關焦點是'+TYPES[focus].name+'。')+'每波首次化解加 12 資源。';
 const forecast=$('forecast'),key=JSON.stringify([eventTypes,counts,focus,rush?.route]);
 if(forecast.dataset.key!==key){
   forecast.dataset.key=key;
   forecast.innerHTML=eventTypes.map(t=>`<button class="eventchip ${t===focus?"focus":""} ${counts[t]?"":"done"}" data-threat="${t}" style="--ec:${TYPES[t].color}" aria-label="查看${TYPES[t].name}的建議小隊"><i>${t===focus&&rush?["①","②","③","④"][rush.route]:TYPES[t].icon}</i>${TYPES[t].name}<small>×${counts[t]||0}</small></button>`).join('');
 }
 document.querySelector('.mapcol').classList.toggle('inspecting',!!g.units.find(t=>t.slot===slot));
 $('teamCount').textContent=g.units.length+' / '+g.limit+' 隊 · 選隊後點 ＋';$('unitList').querySelectorAll('button').forEach(b=>{const u=UNITS.find(v=>v.id===b.dataset.unit);b.classList.toggle('selected',choice===u.id&&moving<0);b.classList.toggle('low',g.money<u.cost)});
 let t=g.units.find(t=>t.slot===slot),u=t?UNITS.find(u=>u.id===t.type):UNITS.find(u=>u.id===choice);
 $('selectedTitle').textContent=t?u.name:slot>=0?'空崗位 '+(slot+1):'崗位配置';$('selectedTag').textContent=t?'Lv. '+t.lv+' · 疲勞 '+Math.round(t.fatigue)+'%':slot>=0?'可部署':'選擇小隊';
 if(t){$('selectedDetail').innerHTML=`<div class="detailtext">${u.desc}</div><div class="statline"><span>擅長處理</span><strong>${u.match.map(t=>TYPES[t].name).join('、')}</strong></div><div class="statline"><span>疲勞程度</span><strong>${Math.round(t.fatigue)}%</strong></div><div class="bar"><i style="width:${t.fatigue}%;background:#e6a283"></i></div><div class="statline"><span>服事範圍</span><strong>${u.range+(t.lv-1)*20}</strong></div>`;btn('deploy',false,true);btn('upgrade',true,t.lv>=3||g.money<g.price(t)||g.finished()||g.state==='paused',t.lv>=3?'已滿級':'升級 ◆'+g.price(t));btn('move',true,g.money<15||g.finished()||g.state==='paused',moving===slot?'取消調度':'調度 ◆15');btn('sell',true,g.finished()||g.state==='paused','撤回 +'+Math.round(t.spent*.7));}
 else{
 $('selectedDetail').innerHTML=u?`<div class="detailtext"><strong style="color:${u.color}">${u.icon} ${u.name}</strong> · ${u.desc}</div><div class="statline"><span>適配事件</span><strong>${u.match.map(t=>TYPES[t].name).join('、')}</strong></div><div class="detailtext">${slot>=0?'此處可配置小隊。':'點擊地圖 ＋ 即可部署。'}</div>`:'選擇地圖上的空崗位或小隊。';
 btn('deploy',slot>=0&&!!u,g.money<(u?.cost||0)||g.finished()||g.state==='paused','部署 ◆'+(u?.cost||0));btn('upgrade',false,true);btn('move',false,true);btn('sell',false,true)
 }
 if(g.finished()&&!resultShown){resultShown=true;showResult()}
}
function showResult(){
 const win=g.state==='won',stars=win?g.stars():0,l=g.level;let newly=false;
 if(win&&!g.practice){progress.stars[l.id]=Math.max(progress.stars[l.id]||0,stars);const old=progress.unlocked;progress.unlocked=Math.min(24,Math.max(progress.unlocked,l.id+1));newly=progress.unlocked>old;save()}
 modal(`<div style="text-align:center"><div class="kicker">${l.name}</div><h2 style="margin:12px 0">${win?'服事圓滿完成！':'再調整一次吧'}</h2><div class="resultstars">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div><p>${win?(g.practice?'自由演練完成，不計戰役進度。':newly?'已解鎖下一關。':'已保存最佳星等。'):'未處理的突發事件讓秩序歸零。下次優先選擇適配隊伍、強化路線交會處。'}</p><div class="resultstat"><div><strong>${g.totalDone}</strong><span>化解事件</span></div><div><strong>${g.totalMiss}</strong><span>漏失事件</span></div><div><strong>${g.health}%</strong><span>聚會秩序</span></div></div><div class="modal-actions" style="justify-content:center">${win&&l.id<24?'<button id="nextLevel" class="primary">下一關</button>':''}<button id="retry" class="ghost">重新演練</button><button id="resultHome" class="ghost">戰役地圖</button></div></div>`);
 $('retry').onclick=()=>{dismiss();loadLevel(l.id,g.practice)};$('resultHome').onclick=()=>{dismiss();chapter=Math.floor((Math.min(l.id+(win?1:0),24)-1)/4);showHome()};if($('nextLevel'))$('nextLevel').onclick=()=>{dismiss();loadLevel(l.id+1,g.practice)};
}
function handleMobile(){
 const panel=document.querySelector('.selectedpanel'),side=document.querySelector('.side'),roster=document.querySelector('.roster'),mapcol=document.querySelector('.mapcol');
 if(window.innerWidth<=700){if(roster.parentElement!==mapcol)mapcol.append(roster);if(panel.parentElement!==mapcol)roster.before(panel);panel.style.marginTop='9px'}else{if(roster.parentElement!==side)side.prepend(roster);if(panel.parentElement!==side)roster.after(panel);panel.style.marginTop=''}
}
window.addEventListener('resize',handleMobile);handleMobile();
let illustration=new Game(LEVELS[12],true);illustration.money=9999;
 illustration.build(0,'welcome');illustration.build(2,'kids');illustration.build(5,'tech');illustration.build(8,'worship');illustration.build(11,'support');illustration.spawnEnemy({type:'crowd',route:0});illustration.spawnEnemy({type:'tech',route:1});illustration.spawnEnemy({type:'coordination',route:2});illustration.enemies[0].x=110;illustration.enemies[0].y=475;illustration.enemies[1].x=250;illustration.enemies[1].y=210;illustration.enemies[2].x=450;illustration.enemies[2].y=485;
 drawMap($('preview'),illustration,5,null);
function loop(ts){
 const dt=Math.min(.05,(ts-lastTime)/1000||0);lastTime=ts;
 if(g){g.tick(dt);drawMap($('map'),g,slot,UNITS.find(u=>u.id===choice),ts);if(dirty||ts-lastUI>180){refresh();lastUI=ts}}
 requestAnimationFrame(loop);
}
renderHome();requestAnimationFrame(loop);
