const el=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const pairs={
1:['校門',97,'校徽留在高處，校門外的路，還記得怎麼走嗎？','50% 36%','33% 45%'],
4:['拱形立面',97,'看看那道弧線。舊照裡，水池就在它前面。','46% 33%','50% 47%'],
52:['全校一家',98,'四個紅字，當年收在一張小小的相片裡。','50% 50%','50% 52%'],
43:['藍牆白柱',103,'陽光落在白柱旁。換一個角度，又是一個下午。','45% 48%','56% 45%']}
const scenes=[
['now1','114 學年度　／　宜中校門','老師，早。','這一次，換我們在校門口等您。','walk',1.35,'34% 37%'],
[1],['now13','114 學年度　／　樹下','再往裡走一點','樹葉在頭頂響。走慢一點，讓腳步聲追上來。','',1.32,'39% 51%'],
['84','1996　／　第 49 屆','先從右邊讀起','這一冊的照片下方，從右往左念，是康立曄老師。','paper',1.14,'50% 33%'],
['c96','2008　／　第 61 屆','穿過樹蔭','下課的路很短。多年以後，卻還記得那一片光。','walk',1.27,'54% 58%'],
[4],['roll305','2007　／　305 班・第 68 頁','老師手上的那張紙','畢冊裡，您正低頭讀著。那一堂課，讀到哪裡了？','chalk',1.58,'44% 57%'],
['trip305','2007　／　305 班・掃描 040','再靠近一點','有人站著，有人蹲著，還有人乾脆躺在最前面。','paper',1.62,'45% 82%'],
['day305','2007　／　305 班・掃描 039','那一天，陽光很亮','有些日子，連天氣都留在照片裡了。','',1.25,'42% 58%'],
[52],['roll306','2010　／　306 班・第 88 頁','「班導兼英文老師」','三〇六班把這幾個字寫在您的照片上方。','chalk',1.5,'45% 16%'],
['field306','2010　／　306 班・第 88 頁','坐在草地上的那一排','那一刻，誰還在喊大家看鏡頭？','',1.46,'62% 50%'],
['class306','2010　／　306 班・第 88 頁','老師，您還記得幾個名字？','先不翻頁。讓我們多看一會兒。','paper',1.42,'40% 50%'],
[43],['now55','114 學年度　／　窗外','鐘聲以後','把時間再往回撥。兩張照片下面，寫著同一個班號。','walk',1.35,'50% 50%'],
['96','2008　／　96 學年度','一〇八班導師','康立曄老師。','',1.08,'50% 48%'],
['102','2014　／　102 學年度','又一次，一〇八班導師','相隔六年，另一班學生，也這樣叫您。','',1.08,'50% 48%'],
['dusk','2014　／　第 67 屆','老師，今天換我們點名。','康立曄老師，謝謝您。','',1.18,'44% 65%']]
const bed=el('bed'), cues={},sheet=el('sheet')
let index=-1,running=false,elapsed=0,clock=0,anim=null,sound=false,ctx,fx,unlock=0
function audioUI(){el('sound').textContent=sound?'環境音・開':'環境音・關';el('sound').setAttribute('aria-pressed',sound)}
function hush(){sound=false;unlock++;bed.pause();fx?.stop();fx=null;audioUI()}
function cue(){
 if(!sound||!ctx||!running)return
 const key=scenes[index]?.[4]
 if(!cues[key])return
 fx?.stop();fx=ctx.createBufferSource();fx.buffer=cues[key];fx.connect(ctx.destination);fx.start()
}
function enable(){
 const request=++unlock;sound=true;audioUI();el('notice').textContent=''
 bed.play().catch(()=>{if(request===unlock){hush();el('notice').textContent='音訊未啟動，請再點「環境音」。'}})
 try{
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)()
 for(const key of ['walk','chalk','paper'])fetch(key+'.m4a').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{cues[key]=b;if(key==='walk'&&index===0&&elapsed<1800)cue()}).catch(()=>{})}
 ctx.resume().catch(()=>{})
 }catch{}
}
el('sound').onclick=()=>sound?hush():enable()
function setCut(v){el('window').style.setProperty('--cut',v+'%');el('slider').value=v}
const pairAt=()=>pairs[scenes[index]?.[0]]
function sync(){el('toggle').textContent=running?'Ⅱ 暫停':'▶ 播放';el('next').textContent=index===scenes.length-1?'拆信 →':'下一幕 →'}
function pause(){running=false;cancelAnimationFrame(clock);anim?.pause();fx?.stop();fx=null;sync()}
function play(){
 if(running||index<0)return
 running=true;if(sound&&bed.paused)enable();sync();anim?.play();if(!elapsed)cue()
 let last=performance.now()
 function tick(t){
 if(!running)return
 elapsed+=Math.min(160,t-last);last=t
 const q=elapsed/lengthOfShot()
 if(pairAt()&&!reduced){let u=Math.min(1,Math.max(0,(q-.16)/.65));setCut(94-88*u*u*(3-2*u))}
 if(q>=1){advance();return}
 clock=requestAnimationFrame(tick)}
 clock=requestAnimationFrame(tick)
}
function lengthOfShot(){return pairAt()?8800:index===12?11000:7600}
function scene(n,auto=false){
 pause();anim?.cancel();anim=null;index=n;elapsed=0
 el('hall').classList.remove('cover');el('opening').hidden=true
 for(const id of ['shot','controls','caption'])el(id).hidden=false
 const [src,source,title,desc,,scale,origin]=scenes[n],pair=pairAt()
 el('photo').hidden=!!pair;el('duet').hidden=el('switches').hidden=!pair
 el('desc').hidden=!!pair;el('prev').disabled=n===0
 el('idx').textContent=String(n+1).padStart(2,'0')+' / '+scenes.length
 el('controls').style.setProperty('--progress',100*(n+1)/scenes.length+'%')
 el('air').style.backgroundImage='url('+(pair?'now'+src:src)+'.jpg)'
 if(pair){
 const [place,y,words,a,b]=pair
 el('before').src='past'+src+'.jpg';el('now').src='now'+src+'.jpg'
 el('before').alt=y+' 學年度・'+place;el('now').alt='114 學年度・'+place
 el('before').style.objectPosition=a;el('now').style.objectPosition=b
 el('window').classList.toggle('tall',src===1)
 el('source').textContent=place+'　／　滑動比較・不同視角'
 el('title').textContent=words;el('then').textContent=y+' 學年度'
 setCut(auto&&!reduced?94:50)
 for(const b of el('switches').children)b.classList.toggle('active',+b.dataset.n===n)
 }else{
 el('source').textContent=source;el('title').textContent=title;el('desc').textContent=desc
 const im=el('image');im.src=src+'.jpg';im.alt=title;im.style.transformOrigin=origin
 if(!reduced&&im.animate){
 anim=im.animate(auto?[{opacity:.22,transform:'scale('+scale+')'},{opacity:1,offset:.14},{transform:'scale(1)',offset:.82},{transform:'scale(1)'}]:[{opacity:.2},{opacity:1}],{duration:auto?lengthOfShot():520,fill:'both',easing:'ease-in-out'})
 }
 }
 if(!reduced)document.querySelectorAll('#distance i').forEach((p,j)=>p.animate?.([{transform:'translateZ('+(-180*j-110)+'px)'},{transform:'translateZ('+(-180*j)+'px)'}],{duration:1500,easing:'ease-out'}))
 const next=scenes[n+1]?.[0];if(next)for(const s of pairs[next]?['past'+next,'now'+next]:[next]){const i=new Image;i.src=s+'.jpg'}
 sync();if(auto)play()
}
function advance(){if(index<scenes.length-1)scene(index+1,running);else {elapsed=0;letter()}}
function modal(html){pause();el('page').innerHTML=html;sheet.showModal();sheet.scrollTop=0}
function letter(){
 modal('<h2>老師，這封信寫給您。</h2><p>康立曄老師：</p><p>翻到一〇八班，我們停了兩次。</p><div class="row"><img src="96.jpg" alt="2008 年畢冊"><img src="102.jpg" alt="2014 年畢冊"></div><div class="row"><small>2008・108 導師</small><small>2014・108 導師</small></div><p>隔了六年，班牌上的三個數字沒變。教室裡換了一批孩子，您又要從第一個名字開始記。</p><p>我們各自帶走一本畢冊，裡面有自己的三年。今天，把二十本排在一起，才看見您一次又一次，陪大家從開學走到畢業。</p><p>老師，謝謝您。校慶這一天，歡迎您回到照片裡，和大家再站一次。</p><p>宜中八十五週年　敬上</p><button id="again" class="gold">再走一遍</button> <a href="archive.html">翻開二十冊</a>')
 el('again').onclick=()=>{sheet.close();scene(0,true)}
}
el('slider').oninput=e=>{pause();setCut(+e.target.value)}
el('slider').onpointerdown=pause
el('swap').onclick=()=>{const n=scenes[index][0],p=pairAt();modal('<h2>'+p[0]+'・不同視角</h2><p>'+p[1]+' 學年度畢冊局部</p><img style="width:100%;max-height:48vh" src="past'+n+'.jpg" alt="當年"><p>114 學年度校景</p><img style="width:100%" src="now'+n+'.jpg" alt="近照">')}
el('close').onclick=()=>sheet.close()
el('credits').onclick=()=>modal('<h2>這條長廊的來處</h2><p>宜中圖書館 84 至 103 學年度畢冊。肖像年分以畢業年標示，部分年度沿用同一張照片。</p><p>校門與拱形立面取自 97 學年度掃描 010，「全校一家」取自 98 學年度掃描 011，白柱取自 103 學年度檔序 021。近照選自 114 學年度畢冊廠商校景 1、4、13、43、52、55。滑桿對照不同視角，局部裁切並未改造建築。</p><p>305、306 班照片來自該班畢冊專頁。信件及字幕為校慶創作。鳥聲、風聲、腳步、粉筆與翻頁聲為合成環境音，非校園現場錄音。</p><small>宜中八十五・公開試映 v0.4</small>')
el('enter').onclick=()=>{if(!sound)enable();scene(0,true)}
el('quiet').onclick=()=>{hush();scene(0,true)}
el('home').onclick=()=>{pause();hush();location.reload()}
el('prev').onclick=()=>scene(Math.max(0,index-1),false)
el('next').onclick=advance;el('toggle').onclick=()=>{if(running){pause();bed.pause()}else{play()}}
el('toLetter').onclick=letter;el('openPair').onclick=()=>scene(1)
scenes.forEach(([s],i)=>{if(pairs[s]){const b=document.createElement('button');b.dataset.n=i;b.textContent=pairs[s][0];b.onclick=()=>scene(i);el('switches').append(b)}})
if(!reduced)for(let j=0;j<25;j++){let i=document.createElement('i');i.style.cssText='left:'+j*37%100+'%;top:'+(16+j*17%80)+'%;animation-delay:-'+j*.83+'s';el('dust').append(i)}
let x,y;el('photo').ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
el('photo').ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>52&&Math.abs(d)>1.5*Math.abs(e.changedTouches[0].clientY-y)){if(d<0)advance();else el('prev').click()}}
document.onkeydown=e=>{if(sheet.open||index<0||e.target===el('slider'))return;if(e.key==='ArrowRight')advance();if(e.key==='ArrowLeft')el('prev').click()}
document.onvisibilitychange=()=>{if(document.hidden){pause();hush()}}
window.addEventListener('pagehide',()=>{pause();hush()})
