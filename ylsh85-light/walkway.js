'use strict';
const $=id=>document.getElementById(id),D=window.MUSEUM,W=window.WALKWAY,red=matchMedia('(prefers-reduced-motion: reduce)').matches,bed=$('bed'),sheet=$('sheet'),light=$('lightbox');
let mode='home',teacher=null,scenes=[],index=-1,running=false,sound=false,timer=0,animation=null,request=0,progressTime=0,frame=0,shownAt=0;
const all=$('hall'),params=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(view,id)=>'?view='+view+(id?'&id='+encodeURIComponent(id):'');
function set(el,value){$(el).textContent=value}
function soundUI(){$('sound').textContent='環境音・'+(sound?'開':'關');$('sound').setAttribute('aria-pressed',String(sound))}
function stopAudio(){request++;sound=false;bed.pause();soundUI()}
function startAudio(){const n=++request;sound=true;soundUI();bed.volume=.53;bed.play().catch(()=>{if(n===request){stopAudio();set('notice','音訊未啟動，可再點環境音。')}})}
function clearClock(){clearTimeout(timer);cancelAnimationFrame(frame);timer=0;frame=0}
function pause(){running=false;clearClock();animation?.pause();set('toggle','▶ 播放')}
function showCover(state,t=null){pause();animation?.cancel();mode=state;teacher=t;index=-1;scenes=[];all.classList.add('cover');all.dataset.mode=state;all.scrollTop=0;
 for(const id of ['shot','caption','controls'])$(id).hidden=true;$('directory').hidden=state!=='directory';$('selectionInfo').hidden=state!=='directory';$('opening').hidden=state==='directory';
 $('air').style.backgroundImage='url(now13.jpg)';$('selectTeacher').hidden=state==='teacher';$('coverPhoto').hidden=true;$('classic').hidden=true;
 if(state==='teacher'){
  set('openingKicker','光陰長廊　／　師長篇');$('openingTitle').innerHTML='又見那一年<span class="teacher-title">'+esc(t.name)+' 老師</span>';
  $('openingLead').innerHTML='翻開屬於您的畢冊。<br>讓我們陪您再走一段路。';set('idx','師長專屬・校慶試閱');
  const a=D.assets[t.cover];if(a){$('coverPhoto').hidden=false;$('coverImage').src=a.file;$('coverImage').alt=a.title;set('coverCaption',a.title)}$('classic').hidden=t.id!=='T-YLSH-0001';
 }else if(state==='home'){set('openingKicker','宜中八十五　／　2027');set('openingTitle','光陰長廊');$('openingLead').innerHTML='從校門到教室，要走多久？<br>今天，讓我們陪您再走一次。';set('idx','一份校慶的禮物')}
 else if(state==='campus'){set('openingKicker','宜中八十五　／　共用校園篇');set('openingTitle','那年的校園');$('openingLead').innerHTML='循著老照片，一起走回校門、廊柱與樹下。';set('idx','校園今昔・共用素材')}
 else{renderDirectory();set('idx','十位師長・校慶試閱')}
}
function navigate(state,t=null,push=true){if(push)history.pushState({},'',url(state==='directory'?'teachers':state,t?.id));showCover(state,t)}
function fromLocation(){let p=new URLSearchParams(location.search),v=p.get('view'),t=D.byTeacher[p.get('id')];if(v==='teachers')showCover('directory');else if(v==='teacher'&&t?.real)showCover('teacher',t);else if(v==='campus'||v==='walk')showCover('campus');else showCover('home')}
function renderDirectory(){const q=$('teacherSearch').value.trim();const ts=W.teachers.filter(t=>!q||t.name.includes(q)||(/^[0-9]{4}$/.test(q)&&([t.arrivalYear,...W.personal(t).map(s=>s.year)].includes(Number(q)))));
 $('teacherNames').innerHTML=ts.length?ts.map(t=>'<a href="'+url('teacher',t.id)+'" data-teacher="'+t.id+'"><span>'+esc(t.name)+'<small> 老師</small></span><small>'+t.arrivalYear+'</small></a>').join(''):'<p>尚無符合的師長故事。</p>';
}
function openDirectory(){if(sound)stopAudio();navigate('directory')}
$('teacherNames').onclick=e=>{const a=e.target.closest('a[data-teacher]');if(a){e.preventDefault();navigate('teacher',D.byTeacher[a.dataset.teacher])}};
$('teacherSearch').oninput=renderDirectory;
$('choose').onclick=openDirectory;$('selectTeacher').onclick=openDirectory;$('common').onclick=()=>navigate('campus');$('sound').onclick=()=>sound?stopAudio():startAudio();
function start(withSound){if(withSound)startAudio();else stopAudio();scenes=mode==='teacher'&&teacher?W.personal(teacher):W.common;index=-1;present(0,true)}
$('enter').onclick=()=>start(true);$('quiet').onclick=()=>start(false);
function cut(n){n=Math.min(100,Math.max(0,n));$('window').style.setProperty('--cut',n+'%');$('slider').value=n}
function current(){return scenes[index]}
function chapterDuration(){return current()?.kind==='pair'?10000:current()?.kind==='record'?6000:current()?.kind==='finish'?9000:8500}
function side(id,scene){const e=$(id);const a=D.assets[scene?.asset];e.style.backgroundImage=a?'url("'+a.file+'")':'none';e.style.opacity=a?'':'0'}
function present(n,auto=false,direction=1){pause();animation?.cancel();animation=null;index=Math.max(0,Math.min(scenes.length-1,n));const s=current();if(!s)return;all.classList.remove('cover');all.dataset.mode=mode;all.scrollTop=0;$('opening').hidden=$('directory').hidden=$('coverPhoto').hidden=true;for(const id of ['shot','caption','controls'])$(id).hidden=false;
 $('air').style.backgroundImage='url(now13.jpg)';$('photo').hidden=s.kind!=='photo';$('duet').hidden=s.kind!=='pair';$('textShot').hidden=!['record','finish'].includes(s.kind);
 set('source',s.kind==='pair'?'校園今昔　／　'+s.year+'・2026':s.year+'　／　'+(s.kind==='finish'?'宜中八十五':s.kind==='record'?'館藏紀錄':mode==='teacher'?'師長記憶':'校園共用篇'));
 set('title',s.title);set('desc',s.desc);set('idx',String(index+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0'));
 $('prev').disabled=index===0;set('next',index===scenes.length-1?(teacher?'拆開信':'選擇老師'):'下一幕');$('controls').style.setProperty('--progress',100*(index+1)/scenes.length+'%');
 if(s.kind==='photo'){const a=D.assets[s.asset];$('image').src=a.file;$('image').alt=a.title;$('openPhoto').setAttribute('aria-label','放大照片：'+a.title);
  if(!red)$('image').animate?.([{opacity:.16,transform:'translateX('+direction*24+'px) scale(.92)'},{opacity:1,transform:'translateX(0) scale(1)'}],{duration:850,easing:'cubic-bezier(.18,.8,.25,1)'});
 }else if(s.kind==='pair'){const p=D.pairs.find(x=>x.id===s.pair),a=D.assets[p.old],b=D.assets[p.now];$('before').src=a.file;$('before').alt=a.title;$('now').src=b.file;$('now').alt=b.title;set('then',p.oldTerm+' 學年度');$('window').classList.toggle('tall',p.id==='gate');cut(50)}
 else{set('textYear',s.year===2027?'85':s.year);set('textRecord',s.record||'宜中八十五')}
 side('sideLeft',scenes[index-1]);side('sideRight',scenes[index+1]);
 if(!red){document.querySelectorAll('#distance i').forEach((p,j)=>p.animate?.([{transform:'translateZ('+(-180*j-100*direction)+'px)'},{transform:'translateZ('+(-180*j)+'px)'}],{duration:1100,easing:'ease-out'}));if(s.kind==='photo')animation=$('image').animate?.([{transform:'scale(1)'},{transform:'scale(1.025)'}],{duration:chapterDuration(),fill:'forwards',easing:'ease-in-out'});animation?.pause()}
 const nxt=scenes[index+1];if(nxt?.asset){let im=new Image;im.src=D.assets[nxt.asset].file}
 $('detail').hidden=s.kind==='finish'&&!s.detailUrl;set('detail',s.kind==='pair'?'查看比較來源':'查看原始史料');shownAt=performance.now();progressTime=0;if(auto)play();
}
function play(){if(index<0||running||sheet.open||light.open)return;running=true;set('toggle','Ⅱ 暫停');if(sound&&bed.paused)startAudio();animation?.play();const last=performance.now(),remaining=Math.max(300,chapterDuration()-progressTime);
 timer=setTimeout(()=>{progressTime=0;if(index===scenes.length-1){pause();bed.pause();return}present(index+1,true)},remaining);
 function tick(now){if(!running)return;if(current().kind==='pair'&&!red){let f=Math.min(1,(now-last+progressTime)/chapterDuration());cut(90-80*Math.min(1,Math.max(0,(f-.15)/.7)))}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick);shownAt=last
}
function manualPause(){if(running)progressTime=Math.min(chapterDuration(),progressTime+performance.now()-shownAt);pause();bed.pause()}
function advance(dir){if(index<0)return;if(index===scenes.length-1&&dir>0){teacher?letter():openDirectory();return}if(index===0&&dir<0)return;manualPause();present(index+dir,false,dir)}
$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);$('toggle').onclick=()=>running?manualPause():play();
$('slider').onpointerdown=manualPause;$('slider').oninput=e=>{manualPause();cut(+e.target.value)};
function modal(html){manualPause();$('page').innerHTML=html;sheet.showModal();sheet.scrollTop=0}
$('close').onclick=()=>sheet.close();
$('selectionInfo').onclick=()=>modal('<h2>首批師長選取依據</h2><p>'+esc(D.selectionNote)+'</p><p>到校日取自歷史聘期資料並與115-1課表核對。尚非正式完整年資名單；未核實不推定。</p>');
$('chapterPicker').onclick=()=>modal('<h2>沿著年代往前走</h2><div class="chapter-menu">'+scenes.map((s,i)=>'<button data-step="'+i+'"><b>'+s.year+'</b>'+esc(s.title)+'</button>').join('')+'</div>');
$('page').onclick=e=>{const b=e.target.closest('[data-step]');if(b){sheet.close();present(+b.dataset.step,false)}};
function letter(){const t=teacher;if(!t)return;const ss=scenes.filter(s=>s.kind!=='finish'),years=[...new Set(ss.map(s=>s.year))],classes=new Set([...t.cohorts,...(t.facts||[]).filter(f=>/班導師/.test(f.role)).map(f=>f.year+'-'+f.role)]),photo=ss.find(s=>s.kind==='photo'),a=photo&&D.assets[photo.asset];
modal('<h2>'+esc(t.name)+'老師，這封信寫給您。</h2><p>翻到 '+years[0]+' 年那一頁，我們又看見了您的名字。</p>'+(a?'<img alt="'+esc(a.title)+'" class="source-photo" src="'+a.file+'">':'')+(classes.size?'<p>畢冊裡，您的名字旁邊寫著「導師」。隔了這麼多年，再見到您，我們大概還是會像在走廊上那樣，喊一聲「老師好」。</p>':'<p>當年的文章還在。要是今天再讀一遍，您會想起哪一個學生呢？</p>')+'<p>宜中八十五歲了。老師，校慶那天，能不能請您再和我們拍一張照？</p><p><small>宜中八十五週年・校慶邀請創作文案，非已募集校友留言。</small></p><button id="letterBack">回師長名錄</button>');
$('letterBack').onclick=()=>{sheet.close();openDirectory()}}
function sourceLink(s){return s.detailUrl?'<a href="'+esc(s.detailUrl)+'" '+(s.detailUrl.startsWith('https:')?'target="_blank" rel="noopener"':'')+'>查閱完整來源</a>':''}
$('detail').onclick=()=>{const s=current();if(!s)return;if(s.kind==='pair'){const p=D.pairs.find(q=>q.id===s.pair);modal('<h2>'+esc(p.name)+'</h2><p>'+esc(D.assets[p.old].source)+'</p><p>'+esc(D.assets[p.now].source)+'</p><p>照片拍攝角度可能不同，未重新生成建築。</p>');return}
 const a=s.asset&&D.assets[s.asset];modal('<h2>'+esc(s.title)+'</h2><p>'+esc(s.source)+'</p><p>'+esc(s.desc)+'</p>'+(a?'<p>'+esc(a.source)+'</p>':'')+(s.additional?.length?'<p>另有同屆班級原頁可供核對。</p>':'')+sourceLink(s)+'<p>班級照片以畢冊資料確認班級，不依外貌推定個人身分。</p>')};
$('swap').onclick=()=>{const p=D.pairs.find(x=>x.id===current().pair);modal('<h2>'+esc(p.name)+'・不同視角</h2><p>'+esc(D.assets[p.old].source)+'</p><img class="source-photo" src="'+D.assets[p.old].file+'" alt="當年"><p>'+esc(D.assets[p.now].source)+'</p><img class="source-photo" src="'+D.assets[p.now].file+'" alt="近年">')};
$('credits').onclick=()=>modal('<h2>這條長廊的來處</h2><p>宜中圖書館歷屆畢冊、114學年度畢冊校景。共用校園與個人史料分開存放，原始照片保留來源。環境音為合成重建，非宜中現場錄音；未使用他校或生成的人物照片。</p><p>本次展出十位師長的故事。請勿轉載個人照片。結語為校慶創作，不是校友實際投稿。</p><p><a href="museum.html?view=home">數位典藏館</a>　<a href="journey.html">康立曄老師・原始 v0.4 十八幕</a>　<a href="summer-return.html">回到那年夏天・120 秒</a>　<a href="summer.html">青春特輯・90 秒</a></p><p>v0.12・電影長廊</p>');
let down=null;const shot=$('shot');shot.addEventListener('pointerdown',e=>{if(e.target.closest('#slider,#swap'))return;down={x:e.clientX,y:e.clientY,id:e.pointerId};});shot.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;let x=e.clientX-down.x,y=e.clientY-down.y;down=null;if(Math.max(Math.abs(x),Math.abs(y))>48){e.preventDefault();suppressTap=performance.now()+650;advance((Math.abs(x)>Math.abs(y)?x:y)<0?1:-1)}});shot.addEventListener('pointercancel',()=>down=null);
let wheelAt=0;shot.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<16&&Math.abs(e.deltaX)<16)return;e.preventDefault();if(performance.now()-wheelAt<750)return;wheelAt=performance.now();advance((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)>0?1:-1)},{passive:false});
document.addEventListener('keydown',e=>{if(sheet.open||light.open||index<0||e.target.matches('input'))return;if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();advance(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)}});
window.addEventListener('popstate',()=>{stopAudio();fromLocation()});document.addEventListener('visibilitychange',()=>{if(document.hidden){manualPause();stopAudio()}});window.addEventListener('pagehide',()=>{manualPause();stopAudio()});
let suppressTap=0,zoomScale=1,panX=0,panY=0,pts=new Map(),lastDistance=0;
function applyZoom(){const vp=$('zoomViewport'),im=$('zoomImage');const mx=Math.max(0,(im.clientWidth*zoomScale-vp.clientWidth)/2),my=Math.max(0,(im.clientHeight*zoomScale-vp.clientHeight)/2);panX=Math.min(mx,Math.max(-mx,panX));panY=Math.min(my,Math.max(-my,panY));im.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoomScale+')';$('zoom').value=zoomScale}
function zoomTo(v){zoomScale=Math.min(4,Math.max(1,v));if(zoomScale===1)panX=panY=0;applyZoom()}
$('openPhoto').onclick=()=>{if(performance.now()<suppressTap)return;const s=current(),a=D.assets[s.asset];if(!a)return;manualPause();$('zoomImage').src=a.file;$('zoomImage').alt=a.title;set('zoomCaption',a.title+'・'+a.source);light.showModal();zoomTo(1)};
$('zoom').oninput=e=>zoomTo(+e.target.value);$('zoomReset').onclick=()=>zoomTo(1);$('lightClose').onclick=()=>light.close();$('zoomImage').onload=applyZoom;light.addEventListener('close',()=>{pts.clear();zoomTo(1)});
const viewport=$('zoomViewport');viewport.addEventListener('dblclick',()=>zoomTo(zoomScale>1?1:2));
function distance(){const a=[...pts.values()];return a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}
viewport.addEventListener('pointerdown',e=>{viewport.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});lastDistance=distance()});
viewport.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const a=pts.get(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size>1){let n=distance();if(lastDistance>0)zoomTo(zoomScale*n/lastDistance);lastDistance=n}else if(zoomScale>1){panX+=e.clientX-a.x;panY+=e.clientY-a.y;applyZoom()}});
for(const event of ['pointerup','pointercancel'])viewport.addEventListener(event,e=>{pts.delete(e.pointerId);lastDistance=distance()});
if(!red)for(let j=0;j<20;j++){let i=document.createElement('i');i.style.cssText='left:'+j*37%100+'%;top:'+(16+j*17%80)+'%;animation-delay:-'+j*.83+'s';$('dust').append(i)}
fromLocation();
