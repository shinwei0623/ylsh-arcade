import {offer,pick,settle,retry,consent,enabled} from './metrics.js';
retry();window.addEventListener('online',retry);setInterval(retry,60000);
import {art,pools} from './talents.js?v=26';
import {gifts} from './ministry.js';
import {combo,handbook} from './bonds.js?v=23';
import {guide,carePanel,status} from './care.js?v=17';
import {venue} from './routes.js';
import {UNITS,TYPES,LEVELS,CHAPTERS,MAPS,guideFor,phaseName} from './data.js?v=23';
import {actor} from './actors.js?v=25';
import {Game,multiplier,skills,fee,thirdRate} from './engine.js?v=26';
import {drawMap} from './render.js?v=26';
import {scene,moment} from './moments.js?v=26';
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
 if(g)settle(g,"left");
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
 return `<button class="level" data-level="${l.id}" ${locked?'disabled':''}><div class="leveltop"><span class="lvnum">${String(l.id).padStart(2,'0')}</span><span class="tag">${l.tag}</span></div><h4>${l.name}</h4><p>${l.desc}</p><div class="levelmeta"><span>約 ${l.attendance} 人</span><span>${l.waves} 波</span><span>${venue(l,MAPS[l.map]).routes.length} 入口</span></div><div class="stars">${locked?'<span class="locked">🔒 未解鎖</span>':'★'.repeat(st)+'☆'.repeat(3-st)}</div></button>`
 }).join('');$('levels').querySelectorAll('button:not(:disabled)').forEach(b=>b.onclick=()=>loadLevel(+b.dataset.level,practice));
}
function loadLevel(id,asPractice=false){
 const level=LEVELS[id-1];if(!level)return;
 practice=asPractice; chapter=level.chapter; g=new Game(level,asPractice);g.lastMsg=g.map.network?'點入口數字追蹤路線，點 ＋ 部署同工。':'點地圖 ＋ 選同工，點上場同工可升級。';slot=-1;choice=null;moving=-1;resultShown=false;dirty=true;
 currentScreen='battle';$('home').classList.add('hide');$('battle').classList.remove('hide');$('campaignBtn').classList.remove('hide');
 $('missionChapter').textContent=CHAPTERS[level.chapter].name+(asPractice?' · 自由演練':' · 第 '+id+' 關');
 $('missionTitle').textContent=level.name;$('missionDetail').textContent=g.map.name+' · 模擬 '+level.attendance+' 人 · '+g.map.routes.length+' 個入口 · '+g.limit+' 隊上限';
 $('missionDesc').textContent=level.desc;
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
 modal(`<h2>服事大作戰・玩法手冊</h2><button class="ghost" id="jumpCare">疲勞與輪班說明 ↓</button> <button class="ghost" id="jumpBond">搭配圖鑑 ↓</button> <button class="ghost" id="jumpSkill">滿級技能 ↓</button> <button class="ghost" id="jumpTeam">同工技能 ↓</button><p><b>牧師 · 同心禱告</b>　部署 ◆105，占一個名額。每波首次有牧師在崗且場上達 5 件事件或出現綜合突發時，自動禱告 4 秒。全路線含新進事件減速 40%，綜合突發減速 20%。多位牧師共用一次，其他減速取較強效果。禱告發動後仍可正常服事。先部署本關的主力小隊，再用牧師支援多條路線。可等金框倒數結束再按全場協調。</p><p>這是一場不對人作戰的塔防：地圖上的移動圖標是待解決的突發事件，目標是讓聚會安穩運作。</p><p>第 5 關起，點地圖入口數字可追蹤路線，再點一次取消。所有出口共用聚會秩序。</p><p>金框事件每波首次化解多得 12 資源。圈號代表集中湧入的入口。地圖下方是同工的玩笑話，引號內為聖經和合本節錄。</p><ol><li>點地圖 ＋ 再選同工，選人時暫停計時。主力事件 ×1.9、副專長 ×1.6、綜合突發 ×0.77，其餘事件前四關 ×0.55、之後 ×0.36。</li><li>開始一波，隊伍會自動處理範圍內的事件。成功化解可取得資源；未處理的事件會消耗聚會秩序。</li><li>點現有小隊即可升級（最高 Lv.3）、調度或撤回。各關人力上限不同；每波之間可補強，機動支援可減輕疲勞。</li><li>戶外天候會加速鄰近隊伍疲勞；進階場館技術故障會降低附近未受控台支援的小隊效率。全場協調能暫時強化、延緩事件並恢復部分秩序。通關依剩餘秩序獲得 1–3 星。</li><li>戰役模式逐關解鎖；自由演練可直接試玩所有場景，不計入通關紀錄。</li></ol><section id="skillGuide"><h3>Lv.3 · 指揮技能「一鍵搭配」</h3><p>一升二維持部署費的 95%，二升三為部署費的 ${thirdRate}%，四捨五入。例：招待組部署 ◆65，一升二 ◆62，二升三 ◆${Math.round(65*thirdRate/100)}。滿級前先預留其他職務的人力和輪班費。</p><p>本場第一隊升至三級，全隊自動學會「一鍵搭配」，無須額外付費，不占三選一。即使撤回也能用到本關結束。點 ＋ 後，點搭檔按鈕即部署並配對，點人物則單獨部署。搭檔須在 210 內且未配對，休息或過載時等回崗生效。新隊仍從一級開始。</p><h3>戰鬥中 · 救火調度</h3><p>解鎖一鍵搭配後，在波次進行中點空位 ＋ → 救火調度 → 選附近未配對的在崗搭檔 → 點人出動。每關共用一次，換波不補充。成功才扣款，取消不扣。普通部署、調度與配對不消耗此機會。</p><p>借調 ◆15：調來一隊未配對的在崗同工，保留技能、等級和疲勞。原位暫空且保留，本波後歸位。新增 ◆45：派出一支 Lv.1 臨時隊，不計人力上限，滿編可用，不能升級或輪班，本波後離場。兩者均自動配對，出動後不能再移動或撤回，不退費。</p><p><b>該借人、增援，還是先等？</b> 借調前先看原位射程內還有幾件事。若另一條路線也忙，移走主力可能讓原線失守。數字只計目前事件，不含下一批。新增適合滿編又缺專長時，記得預留輪班資源。若下一波才是難關，可以保留這次機會。</p><p>百週年有多個入口，增援只能補一個崗位。先看入口預告和本波剩餘事件，再決定是否出動。★ 表示搭配加成適用於本波仍在場或待出現的事件。</p><h3>牧師三級 · 五種恩賜</h3><p>升到三級時隨機提供三種不同恩賜，花 ◆25 選一種。可稍後再選，不重抽。牧師須在崗才會自動觸發。同名效果全隊每波一次，恩典時刻則全隊每關一次，撤回再部署也不重置。禱告開始後才學會的禱告類恩賜從下波生效。</p>${Object.values(gifts).map(([n,d])=>`<p><b>${n}</b>　${d}</p>`).join('')}<section id="teamGuide"><h3>八組同工 · 40 種專屬技能</h3><p>三級從本組五項隨機抽三項，免費選一項。可稍後再選，不重抽。輪班保留，每波同名技能全隊共用一次，須在崗才可發動。牧師依上方恩賜規則。</p><p><a href="./balance.html" target="_blank" rel="noopener" style="color:#ffdc8a">查看 40 項技能逐關測試統計 ↗</a></p><p>事件集中時可選範圍保護，分多路進場時可選路線保護。若第一件漏接事件沒被標記，範圍技能仍可先擋 3 點。跨線保護與本線次數分開計算。秩序 ≤75 且場上與待進場名單都沒有指定事件時，這兩類技能可由任意一次出手發動。</p><p>出口備援會優先擋下符合條件的第一件事件，用過就不能再保留到波尾。路線與範圍保護發動後持續至本波結束，抵銷的損失最低為零。抵銷後仍算漏接，出口補救成功才算化解，無額外資源。先結算標記與路線保護，再按部署順序處理出口技能。</p>${UNITS.filter(u=>pools[u.id]).map(u=>`<details><summary>${u.name} · 5 種技能</summary>${pools[u.id].map(k=>`<p><b>${skills[k][0]}</b><br>${skills[k][1]}<br><small>${art[k][2]}「${art[k][3]}」${art[k][4]}</small></p>`).join('')}</details>`).join('')}</section>${guide}${handbook()}<h3>真實服事分工</h3><p>依照服事項目整理成 7 支核心團隊，另設機動支援與牧師。服事表中也包含人力調度、家庭服事頻率、家庭愛宴與臨時異動原則。遊戲的點數、疲勞及輪替是抽象機制，不代表實際排班。</p><div class="guidegrid">${cards}</div><h3>匿名技能統計</h3><p>用於調整遊戲平衡。記錄隨機場次代碼、關卡、模式、三選一、選擇、觸發次數及結果，不送出姓名或帳號。服務由 Supabase 提供。停用會清除本機待送資料，不影響遊戲進度。</p><label><input type="checkbox" id="statsChoice" ${enabled()?'checked':''}> 允許匿名統計</label><h3>存檔</h3><p>關卡星等及解鎖進度保存在此瀏覽器。未同步其他手機或電腦。</p><button class="primary" id="guideOK">了解</button>`,()=>{if(g&&was==='running'&&g.state==='paused')g.state='running'});$('statsChoice').onchange=e=>consent(e.target.checked);$('guideOK').onclick=dismiss;$('jumpTeam').onclick=()=>$('teamGuide').scrollIntoView();$('jumpSkill').onclick=()=>$('skillGuide').scrollIntoView();$('jumpBond').onclick=()=>$('bondBook').scrollIntoView();$('jumpCare').onclick=()=>document.querySelector('.careguide').scrollIntoView();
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
 if(open||!g||g.finished())return;
 const c=$('map'),r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*900,y=(e.clientY-r.top)/r.height*560;
 if(g.map.network){
 const gate=g.map.routes.findIndex(([[a,b]])=>Math.hypot((x-Math.max(25,a))*r.width/900,(y-Math.max(24,Math.min(536,b)))*r.height/560)<22);
 if(gate>=0){
 g.trace=g.trace===gate?null:gate;
 const path=g.map.routes[gate];
 g.notify(g.trace==null?'顯示全部路線。':'入口 '+(gate+1)+' → '+(path.at(-1)[1]<200?'上方':'下方')+'出口 · 再點一次取消追蹤');
 refresh();return
 }
 }
 if(g.state==='paused')return;
 let best=-1,d=Math.max(22,34*r.width/900);g.map.slots.forEach((p,i)=>{let dx=(p[0]-x)*r.width/900,dy=(p[1]-y)*r.height/560;let dd=Math.hypot(dx,dy);if(g.units.some(u=>u.slot===i))dd=Math.min(dd,Math.hypot(dx,dy-15));if(dd<d){best=i;d=dd}});
 if(best<0){const en=g.enemies.find(v=>Math.hypot(v.x-x,v.y-y)<23);if(en){g.notify(TYPES[en.type].name+'：'+TYPES[en.type].desc);refresh()}return}
 const t=g.units.find(t=>t.slot===best);
 if(moving>=0){if(best===moving){moving=-1;g.notify('已取消調度。')}else if(!t&&g.relocate(moving,best)){slot=best;moving=-1;}else g.notify('請點空崗位（調度需要 15 資源）。');refresh();return}
 slot=best;
 if(!t){if(g.rescue?.home===best){g.notify('借調原位保留至本波結束。');refresh();return}openRoster(best);return}
 refresh();
}
$('map').addEventListener('pointerup',pickAt);$('zoom').onclick=()=>{const b=document.querySelector('.board');const z=b.classList.toggle('zoomed');$('zoom').textContent=z?'縮小地圖':'放大地圖';$('zoom').setAttribute('aria-label',z?'縮小地圖':'放大地圖')};
$('startWave').onclick=()=>{if(g?.start()){slot=-1;moving=-1;}refresh()};
$('pause').onclick=()=>{if(!g)return;if(g.state==='running')g.state='paused';else if(g.state==='paused')g.state='running';refresh()};
$('speed').onclick=()=>{if(g){g.speed=g.speed===1?1.5:g.speed===1.5?2:g.speed===2?3:1;refresh()}};
$('skill').onclick=()=>{g?.skill();refresh()};
$('deploy').onclick=()=>{if(g&&choice&&slot>=0){g.build(slot,choice);refresh()}};
function selected(){return g.units.find(t=>t.slot===slot)}
$('rest').onclick=()=>{g.rest(selected());refresh()};
$('rotate').onclick=()=>{g.rotate(selected());refresh()};
function careMenu(pairing){
 const a=selected(),game=g,was=g.state;
 if(pairing&&game.pairs.has(a)){game.pair(a,null);refresh();return}
 if(was==='running')game.state='paused';
 const pool=game.units.filter(t=>pairing?t!==a&&!game.pairs.has(t)&&game.near(a,t,210):!game.active(t)||t.bench);
 const cards=pool.map((t,i)=>`<button class="carecard" data-care="${i}"><strong>${t.slot+1} 號 · ${game.unitInfo(t).name}　${status(t)} ${Math.floor(t.fatigue)}%</strong><small>${pairing?combo(a,t).name+' ｜ '+combo(a,t).label+(game.active(a)&&game.active(t)?'':'（回崗生效）'):(t.bench?'候補疲勞 '+Math.floor(t.bench.fatigue)+'% · '+(t.bench.off?'過載 '+Math.ceil(t.bench.off)+' 秒':'可接班'):'')+' 查看崗位'}</small></button>`).join('');
 modal(`<h2>${pairing?'選擇搭檔':'休息區'}</h2><p>${pairing?'雙方在崗時互相分擔 30% 新增疲勞。選一隊取得下列額外效果。':'休息每秒減 14，候補減 10，過載減 12。查看期間時間暫停。'}</p>${cards||'<p>'+(pairing?'210 範圍內沒有可搭配的同工。請先在附近部署另一隊。':'目前沒有人休息。波次中點選疲累的同工，選「休息」或「輪班」。')+'</p>'}<button class="ghost" id="leaveCare">返回地圖</button>`,()=>{if(game===g&&was==='running')game.state='running';refresh()});
 $('leaveCare').onclick=dismiss;
 document.querySelectorAll('[data-care]').forEach(el=>el.onclick=()=>{
 const b=pool[+el.dataset.care];game.state=was;moving=-1;
 if(pairing){game.pair(a,b);slot=-1}else slot=b.slot;
 dismiss();refresh()
 if(pairing&&innerWidth<=700)requestAnimationFrame(()=>document.querySelector('.board').scrollIntoView({block:'nearest',behavior:'instant'}))
 })
}
$('pair').onclick=()=>careMenu(true);
$('lounge').onclick=()=>careMenu(false);
function skillMenu(t){
 const game=g,was=g.state,u=g.unitInfo(t),price=t.type==="pastor"?25:fee,left=g.money-price;
 if(was==='running')game.state='paused';
 const options=t.offers.map(k=>[k,skills[k]]).map(([k,[name,desc]])=>`<button class="carecard" data-train="${k}" ${left<0?'disabled':''}><canvas aria-hidden="true" width="128" height="128" data-motion="${(pools[u.id]||Object.keys(gifts)).indexOf(k)+5}" data-actor="${UNITS.indexOf(u)}"></canvas><strong>${name} · ${price?'◆'+price:'免費'}</strong><small>${desc}</small></button>`).join('');
 modal(`<h2>${u.name} · Lv.3${t.type==='pastor'?' 專屬恩賜':' 專屬技能'}</h2><p><b>指揮技能 · 一鍵搭配已啟用</b><br>點 ＋ 選搭檔即可配對，不占下方名額。</p><p>主力 ${TYPES[u.match[0]].name} · 副專長 ${TYPES[u.match[1]].name}<br>現有 ◆${g.money}</p>${t.skill?'<p>'+skills[t.skill].join(' · ')+'</p>':'<p>隨機三選一，稍後再選不重抽。選定後不能更換。'+(!price?'技能費已含在升級費內。':left<0?'還差 ◆'+(-left):'學完剩 ◆'+left+(left<65?'，不足以部署新隊。':'。'))+'</p>'+options}<button class="ghost" id="keepStyle">${t.skill?'返回':'保持均衡，稍後再選'}</button>`,()=>{if(was==='running')game.state=was;refresh()});
 offer(game,t);
 $('keepStyle').onclick=dismiss;
 document.querySelectorAll('[data-train]').forEach(el=>el.onclick=()=>{game.state=was;if(game.train(t,el.dataset.train))pick(game,t);dismiss()})
}
$('upgrade').onclick=()=>{const t=selected();if(!t)return;if(t.lv===3)return skillMenu(t);if(g.upgrade(slot)&&t.lv===3)skillMenu(t);refresh()};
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
  const i=Math.max(0,UNITS.findIndex(u=>g.storyUntil>g.elapsed?u.id===g.speaker:u.match.includes(g.enemies.at(-1)?.type||focus)));
  const face=document.querySelector('.portrait');face.replaceChildren();face.style.cssText='--sx:'+i%4*100/3+'%;--sy:'+Math.floor(i/4)*100+'%;--uc:'+UNITS[i].color;
  if(i===8){const pic=document.createElement('canvas');pic.width=pic.height=128;pic.style.width='100%';face.style.background='#394064';face.append(pic);actor(pic.getContext('2d'),8,1,4,64,116,128)}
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
 document.querySelector('.selectedpanel').hidden=!g.units.some(t=>t.slot===slot);
 let t=g.units.find(t=>t.slot===slot),u=t?UNITS.find(u=>u.id===t.type):UNITS.find(u=>u.id===choice);
 $('lounge').textContent='休息區 '+g.units.reduce((n,v)=>n+Number(!g.active(v))+Number(!!v.bench),0);
 if(t){
 const bond=combo(t,g.pairs.get(t));
 $('careInfo').textContent=carePanel(g,t)+(t.skill?' · '+skills[t.skill][0]:'');
 if(g.rescue?.unit===t)$('careInfo').textContent+=t.temp?'　臨時增援 · 本波後離場':'　借調 · 本波後歸位';
 if(t.type==='pastor')$('careInfo').textContent+='　同心禱告 · '+(g.prayer>0?Math.ceil(g.prayer)+' 秒':g.state!=='running'&&g.state!=='paused'?'每波一次':g.prayed?'本波已用':'待命');
 if(t.type==='pastor'&&t.skill)$('careInfo').textContent+=' · '+(t.skill==='grace'?(g.saved?'本關已用':'本關待命'):g.given?.has(t.skill)?'本波已用':'每波一次');
 if(t.skill&&t.type!=='pastor')$('careInfo').textContent+=g.given?.has(t.skill)&&g.state==='running'?' · 本波已用':' · 每波一次';
 if(t.lv===2&&!g.direct)$('careInfo').textContent+='　升三級解鎖一鍵搭配';
 if(bond)$('careInfo').textContent+='　'+bond.name+(g.care(t).linked?' · ':'（暫停）')+bond.label;
 const run=g.state==='running';
 btn('rest',true,!run||!!t.off||!t.fatigue,t.resting?'回崗':t.off?'過載 '+Math.ceil(t.off)+'秒':'休息');
 btn('rotate',!t.temp,!run||!t.fatigue||!!t.bench?.off||(!t.bench&&g.money<25),t.bench?'換班':'輪班 ◆25');
 btn('pair',true,g.state==='paused'||g.finished(),g.pairs.has(t)?'解除搭配':'搭配');
 }
 $('selectedTitle').textContent=t?u.name:slot>=0?'空崗位 '+(slot+1):'崗位配置';$('selectedTag').textContent=t?'Lv. '+t.lv+' · 疲勞 '+Math.floor(t.fatigue)+'%':slot>=0?'可部署':'選擇小隊';
 if(t){$('selectedDetail').innerHTML=`<div class="detailtext">${u.desc}</div><div class="statline"><span>擅長處理</span><strong>${u.match.map(t=>TYPES[t].name).join('、')}</strong></div><div class="statline"><span>疲勞程度</span><strong>${Math.floor(t.fatigue)}%</strong></div><div class="bar"><i style="width:${t.fatigue}%;background:#e6a283"></i></div><div class="statline"><span>服事範圍</span><strong>${u.range+(t.lv-1)*20}</strong></div>`;btn('deploy',false,true);btn('upgrade',!t.temp,(t.lv<3&&g.money<g.price(t))||g.finished()||g.state==='paused',t.lv>=3?'技能':'升級 ◆'+g.price(t));btn('move',g.rescue?.unit!==t,g.money<15||g.finished()||g.state==='paused',moving===slot?'取消調度':'調度 ◆15');btn('sell',g.rescue?.unit!==t,g.finished()||g.state==='paused','撤回 +'+Math.round(t.spent*.7));}
 else{
 $('selectedDetail').innerHTML=u?`<div class="detailtext"><strong style="color:${u.color}">${u.icon} ${u.name}</strong> · ${u.desc}</div><div class="statline"><span>適配事件</span><strong>${u.match.map(t=>TYPES[t].name).join('、')}</strong></div><div class="detailtext">${slot>=0?'此處可配置小隊。':'點擊地圖 ＋ 即可部署。'}</div>`:'選擇地圖上的空崗位或小隊。';
 btn('deploy',slot>=0&&!!u,g.money<(u?.cost||0)||g.finished()||g.state==='paused','部署 ◆'+(u?.cost||0));btn('upgrade',false,true);btn('move',false,true);btn('sell',false,true)
 }
 if(g.finished()&&!resultShown){resultShown=true;showResult()}
}
function showResult(){
 settle(g,g.state);
 const win=g.state==='won',stars=win?g.stars():0,l=g.level;let newly=false;
 if(win&&!g.practice){progress.stars[l.id]=Math.max(progress.stars[l.id]||0,stars);const old=progress.unlocked;progress.unlocked=Math.min(24,Math.max(progress.unlocked,l.id+1));newly=progress.unlocked>old;save()}
 modal(`<div style="text-align:center"><div class="kicker">${l.name}</div><h2 style="margin:12px 0">${win?'服事圓滿完成！':'再調整一次吧'}</h2><div class="resultstars">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div><p>${win?(g.practice?'自由演練完成，不計戰役進度。':newly?'已解鎖下一關。':'已保存最佳星等。'):'未處理的突發事件讓秩序歸零。下次優先選擇適配隊伍、強化路線交會處。'}</p><div class="resultstat"><div><strong>${g.totalDone}</strong><span>化解事件</span></div><div><strong>${g.totalMiss}</strong><span>漏失事件</span></div><div><strong>${g.health}%</strong><span>聚會秩序</span></div></div><div class="modal-actions" style="justify-content:center">${win&&l.id<24?'<button id="nextLevel" class="primary">下一關</button>':''}<button id="retry" class="ghost">重新演練</button><button id="resultHome" class="ghost">戰役地圖</button></div></div>`);
 $('retry').onclick=()=>{dismiss();loadLevel(l.id,g.practice)};$('resultHome').onclick=()=>{dismiss();chapter=Math.floor((Math.min(l.id+(win?1:0),24)-1)/4);showHome()};if($('nextLevel'))$('nextLevel').onclick=()=>{dismiss();loadLevel(l.id+1,g.practice)};
}

$('unpick').onclick=()=>{slot=moving=-1;refresh()};
function handleMobile(){
 const panel=document.querySelector('.selectedpanel');
 if(innerWidth<=700)$('gospel').before(panel);else document.querySelector('.side').prepend(panel)
}
window.addEventListener('resize',handleMobile);handleMobile();
const motions=['待機','服事','升級','疲勞'];
let pose=0;
function openRoster(pos){
 const gallery=pos===null,game=gallery?null:g,was=game?.state;
 if(was==='running')game.state='paused';
 pose=0;
 const threats=game?[...new Set((was==='running'?[...game.enemies,...game.remaining]:game.wavePreview()).map(o=>o.type))]:[];
 const nearby=game?game.units.filter(t=>game.near({slot:pos},t,210)):[];
 const free=nearby.filter(t=>!game.pairs.has(t));
 const busy=nearby.length-free.length;
 const direct=game?.direct&&free.length;
 const emergency=game?.direct&&was==='running';
 const peers=free.filter(t=>game.active(t));
 const loan=game?game.units.filter(t=>game.active(t)&&!game.pairs.has(t)):[];
 const options=emergency&&!game.rescueUsed?peers.map(p=>{
 const card=(u,t)=>{const cost=t?15:45,b=combo({type:u.id},p);
 const budget=game.money>=cost?'出動後剩 ◆'+(game.money-cost):'尚缺 ◆'+(cost-game.money);
 let risk='額外名額 · 本波後離場';
 if(t){
  const [x,y]=game.map.slots[t.slot];
  const count=game.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<=u.range+20*(t.lv-1)).length;
  risk='原位範圍 '+count+' 件 · 疲勞 '+Math.floor(t.fatigue)+'%';
 }
 return `<button class="carecard" data-rescue="${p.slot}" data-from="${t?t.slot:-1}" data-role="${u.id}" ${game.money<cost?'disabled':''}><strong>${t?'借調 '+(t.slot+1)+'號 Lv.'+t.lv:'新增 Lv.1'} ${u.name} ◆${cost}</strong><small>${b.events.some(k=>threats.includes(k))?'★ ':''}${b.name} · ${b.label}</small><small>${risk}<br>${budget}</small></button>`};
 return `<details><summary>與 ${p.slot+1}號 ${game.unitInfo(p).name} 搭配</summary>${loan.filter(t=>t!==p).map(t=>card(game.unitInfo(t),t)).join('')}${UNITS.map(u=>card(u)).join('')}</details>`
 }).join(''):'';
 const rescueUI=!emergency?'':game.rescueUsed?'<p>救火調度 · 本關已使用</p>':`<details class="fire21"><summary>救火調度 · 本關僅一次 ▾</summary><p>借調 ◆15，原位暫空。新增 ◆45，滿編也可用。場上 ${game.enemies.length} 件，待出現 ${game.remaining.length} 件。限本波，點人立即付費並配對。</p>${options||'附近需要一位在崗且未配對的搭檔。'}</details>`;
 const note=gallery?'':(direct?'一鍵搭配已啟用。點右側搭檔直接配對，點左側人物單獨部署。':free.length?'可搭配 '+free.length+' 隊，部署後點人物選「搭配」。':busy?'附近同工都已有搭檔。':'附近 210 範圍內尚無同工。')+(busy&&free.length?' 另有 '+busy+' 隊已配對。':'');
 const cards=UNITS.map((u,i)=>{
 const good=threats.includes(u.match[0]),off=!gallery&&(u.cost>game.money||game.regular>=game.limit);
 const [main,other]=u.match.map(k=>TYPES[k].name);
 const perks=free.map(t=>({t,b:combo({type:u.id},t),ready:game.active(t)})).map(x=>({...x,fit:x.b.events.some(k=>threats.includes(k))})).sort((a,b)=>b.ready-a.ready||b.fit-a.fit||a.t.slot-b.t.slot);
 const preview=perks.map(({t,b,ready,fit})=>`<span class="perk"><strong>${t.slot+1}號 ${game.unitInfo(t).name}${ready?'':' · 回崗生效'}</strong><small>${b.name} · ${fit?'★ ':''}${b.label}</small></span>`).join('');
 if(direct){
 const choices=perks.map(({t,b,ready,fit})=>`<button class="partner19" data-unit="${i}" data-peer="${t.slot}" ${off?'disabled':''}><strong>＋ ${t.slot+1}號 ${game.unitInfo(t).name}</strong><small>${ready?'':'回崗生效 · '}${fit?'★ ':''}${b.name} · ${b.label}</small></button>`).join('');
 return `<div class="pick19 ${good?'fit19':''}"><button class="candidate" data-index="${i}" ${off?'disabled':''}><canvas width="128" height="128" aria-hidden="true"></canvas><strong>${u.name} ◆${u.cost}</strong><small>力 ${u.power} · ${u.interval} 秒<br>${main}／${other}</small><b>單獨部署</b></button><div>${choices}</div></div>`
 }
 return `<button class="candidate ${good?'fit':''}" data-index="${i}" style="--team:${u.color}" ${off?'disabled':''}><canvas width="128" height="128" aria-hidden="true"></canvas><span><strong>${u.name}</strong><b>◆${u.cost}</b>${u.id==='pastor'?'<small>全場減速 4 秒</small>':''}<small>力 ${u.power} · ${u.interval} 秒</small><small>${main}／${other}</small></span>${preview?'<span class="perks">'+preview+'</span>':''}</button>`
 }).join('');
 modal(`<div class="casting"><h2>${gallery?'同工圖鑑':'崗位 '+(pos+1)+' · 選擇同工'}</h2>
 ${gallery?'<div class="poses">'+motions.map((m,i)=>'<button data-pose="'+i+'" aria-pressed="'+(i===0)+'">'+m+'</button>').join('')+'</div>':'<p>資源 ◆'+game.money+'　人力 '+game.regular+'/'+game.limit+' 隊　'+(was==='running'?'已暫停':'')+'</p>'}
 ${rescueUI}${note?'<div class="nearNote">'+note+(free.length?' <b>★ 對應本波事件</b>':'')+'</div>':''}
 <div class="castgrid ${free.length?'previewGrid':''}">${cards}</div>
 <p id="castInfo">${gallery?'點人物查看射程與專長處理力。':game.regular>=game.limit?'常規隊已滿，救火增援不占名額。':game.money<65?'常規部署需至少 ◆65。':'點人物立即部署。金框代表本波有主力事件。'}</p><p class="rates">左側專長 ×1.9　右側專長 ×1.6</p>
 <button class="ghost" id="cancelPick">${gallery?'返回':'取消部署'}</button></div>`,()=>{
 if(game&&game===g){if(was==='running'&&game.state==='paused')game.state='running';slot=-1;refresh()}
 });
 $('cancelPick').onclick=dismiss;
 document.querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>{
 pose=+b.dataset.pose;
 document.querySelectorAll('[data-pose]').forEach(p=>p.setAttribute('aria-pressed',String(p===b)))});
 document.querySelectorAll('[data-rescue]').forEach(el=>el.onclick=()=>{
  if(!open||game!==g||!$('modal').open)return;
  game.state=was;
  const src=+el.dataset.from<0?el.dataset.role:loan.find(t=>t.slot===+el.dataset.from);
  if(game.dispatch(pos,src,peers.find(t=>t.slot===+el.dataset.rescue))){slot=-1;dismiss();refresh();if(innerWidth<=700)requestAnimationFrame(()=>document.querySelector('.board').scrollIntoView({block:'nearest',behavior:'instant'}))}
  else game.state='paused'
 });
 document.querySelectorAll('[data-peer]').forEach(el=>el.onclick=()=>{
 if(!open||game!==g||!$('modal').open)return;
 const peer=free.find(t=>t.slot===+el.dataset.peer);
 game.state=was;
 if(peer&&game.deploy(pos,UNITS[+el.dataset.unit].id,peer)){slot=-1;dismiss();refresh();if(innerWidth<=700)requestAnimationFrame(()=>document.querySelector('.board').scrollIntoView({block:'nearest',behavior:'instant'}))}
 else{if(was==='running')game.state='paused';$('castInfo').textContent='搭檔已不可用，請重新選擇。'}
 });
 document.querySelectorAll('.candidate').forEach(b=>b.onclick=()=>{
 const u=UNITS[+b.dataset.index];
 if(gallery){
 $('castInfo').textContent=u.name+' · '+u.desc+'。射程 '+u.range+'，'+u.match.map(k=>TYPES[k].name+' '+(u.power*multiplier(u,k,1)).toFixed(1)).join('、');return}
 if(open&&game===g&&$('modal').open){game.state=was;game.deploy(pos,u.id);slot=-1;dismiss();refresh()}
 });
 $('modal').scrollTop=0;
}
$('gallery').onclick=()=>openRoster(null);
let lastCast=0;
function drawCast(ts){
 if(!open||ts-lastCast<65)return;
 lastCast=ts;
 document.querySelectorAll('canvas[data-motion]').forEach(pic=>{
  const ctx=pic.getContext('2d');ctx.clearRect(0,0,128,128);
  actor(ctx,+pic.dataset.actor,+pic.dataset.motion,matchMedia('(prefers-reduced-motion: reduce)').matches?4:Math.floor(ts/175)%8,64,116,128)
 });
 document.querySelectorAll('.candidate canvas').forEach((canvas,i)=>{
 const c=canvas.getContext('2d');c.clearRect(0,0,128,128);
 const frame=matchMedia('(prefers-reduced-motion: reduce)').matches?4:Math.floor(ts/[180,104,139,160][pose]+(pose?0:i))%8;
 actor(c,i,pose,frame,64,116,128)
 })
}
let illustration=new Game(LEVELS[12],true);illustration.money=9999;
 illustration.build(0,'welcome');illustration.build(2,'kids');illustration.build(5,'tech');illustration.build(8,'worship');illustration.build(11,'support');illustration.spawnEnemy({type:'crowd',route:0});illustration.spawnEnemy({type:'tech',route:1});illustration.spawnEnemy({type:'coordination',route:2});illustration.enemies[0].x=110;illustration.enemies[0].y=475;illustration.enemies[1].x=250;illustration.enemies[1].y=210;illustration.enemies[2].x=450;illustration.enemies[2].y=485;
 drawMap($('preview'),illustration,5,null);
function loop(ts){
 drawCast(ts);
 const dt=Math.min(.05,(ts-lastTime)/1000||0);lastTime=ts;
 if(g){g.tick(dt);drawMap($('map'),g,slot,UNITS.find(u=>u.id===choice),ts);if(dirty||ts-lastUI>180){refresh();lastUI=ts}}
 requestAnimationFrame(loop);
}
renderHome();requestAnimationFrame(loop);
