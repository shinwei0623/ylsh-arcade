// ===== 回收塔防：畫面與操作 =====
{
const IF={},IT={};for(const k in FOE)IF[k]=img(FOE[k]);for(const k in TW)IT[k]=img(TW[k],72);const IH=img(HERO);
const MUD=img(MUD_S);
const TAPE=img(TAPE_S);
// ---- 狀態 ----
let G=null,on=false,nextBtn=0,sel=null,pick=null,aim=false,foe=null,spd=1,pause=true,started=true,fx=[],shake=0,rainT=0,T=0,scale=1,seen={},lastBin={};
const cv=$('cv'),c=cv.getContext('2d');
let toastT=0;const toast=(t,s=3)=>{$('toast').innerHTML='<b></b>';$('toast').firstChild.textContent=t;toastT=s};
function size(){const s=$('stage'),st=getComputedStyle(s),w=s.clientWidth-parseFloat(st.paddingLeft)-8,h=s.clientHeight-parseFloat(st.paddingBottom)-8;scale=Math.min(w/W,h/H);const m=$('map');m.style.width=W*scale+'px';m.style.height=H*scale+'px';const d=Math.min(3,devicePixelRatio||1);cv.width=W*scale*d;cv.height=H*scale*d;c.setTransform(scale*d,0,0,scale*d,0,0);
 [...$('spots').children].forEach((b,i)=>{b.style.left=SPOTS[i][0]*scale+'px';b.style.top=SPOTS[i][1]*scale+'px'})}
const ro=new ResizeObserver(size);ro.observe($('stage'));
// ---- 面板 ----
const tw=s=>G.tw.find(t=>t.s===s),el=(id,h)=>{$(id).innerHTML=h};
const spotNote=s=>s===TAP?'洗手台旁：沖洗站力道多四成。':s===STAGE?'司令台：射程多四分之一。':'';
function panel(){const p=$('panel');[...$('spots').children].forEach((b,i)=>{const t=tw(i);b.setAttribute('aria-label',`${i+1} 號空地${t?'，'+TOWERS[t.k].name+t.lv+' 級':'，空的'}`);b.className=!G.tw.length&&i===(TD_ID===4?2:1)&&sel===null?'pulse':''});
 if(sel!==null&&!tw(sel)){p.innerHTML=`<div class="cards">${Object.entries(TOWERS).filter(([k])=>TD_KIT.includes(k)).map(([k,t])=>`<button data-b="${k}" class="${pick===k?'on':''}"><img alt="" src="${uri(TW[k],72)}"><span>${t.name}<small>${t.cost} 元</small></span></button>`).join('')}<button data-x="1" style="display:block;text-align:center">關閉</button></div><div class="line" style="margin-top:6px"><p class="note f">${pick?TOWERS[pick].does:'選一種站，先看它的範圍。'} ${spotNote(sel)}</p>${pick?`<button class="go" data-ok="1">蓋 ${TOWERS[pick].cost} 元</button>`:''}</div>`}
 else if(sel!==null){const t=tw(sel),d=TOWERS[t.k],u=upCost(t);p.innerHTML=`<div class="line"><b class="f">${d.name}${t.br?'・'+d[t.br][0]:'　'+t.lv+' 級'}</b><button data-sell="1">賣 ${sellOf(t)}</button><button data-x="1">關閉</button></div>`+(t.lv===1?`<div class="line" style="margin-top:6px"><p class="note f">${d.does}</p><button class="go" data-up="">升級 ${u} 元</button></div>`:t.lv===2?`<div class="two">${['A','B'].map(b=>`<button class="go" data-up="${b}">${d[b][0]}　${u} 元<small>${d[b][1]}</small></button>`).join('')}</div>`:`<p class="note" style="margin-top:6px">${d[t.br][1]}</p>`)+(t.k==='grab'&&t.br!=='B'?`<button data-all="1" aria-pressed="${t.all}" style="margin-top:6px;width:100%;font-size:14px">${t.all?'現在什麼都夾（會浪費可回收物）':'現在只夾一般垃圾'}</button>`:'')}
 else{const n=G.wave,w=WAVES[n];if(!w){p.innerHTML='<h3>最後一波！守到清空為止。</h3>'+(TD_ID===5?tips():'<p class="note" style="margin-top:6px">錢可以拿去升級，三級能選路線。</p>');return}
  const m={};w.g.forEach(([k,q])=>m[k]=(m[k]||0)+q);const ks=Object.keys(m),nw=ks.filter(k=>!WAVES.slice(0,n).some(v=>v.g.some(g=>g[0]===k)));if(!foe||!m[foe])foe=nw[0]||ks[0];
  p.innerHTML=`<div class="line"><h3 class="f">第 ${n+1} 波　${w.t}</h3><button class="go" data-w="1" ${G.spawn.length?'disabled':''}>${!n?'開始第一波':G.en.length?'提早出發':'下一波'}</button></div><div class="foes">${ks.map(k=>`<button data-f="${k}" class="${foe===k?'on':''}" aria-label="${KINDS[k].name} ${m[k]} 個"><img alt="" src="${uri(FOE[k])}">×${m[k]}${nw.includes(k)?' 新':''}</button>`).join('')}</div><p class="note"><b>${KINDS[foe].name}：</b>${KINDS[foe].tip}${w.n?' <b>'+w.n+'。</b>':''}</p>`}
 afford()}
const tips=()=>`<p class="note" style="margin-top:6px"><b>便當山大王：</b>${KINDS.boss.tip}</p>`;
function afford(){const p=$('panel');p.querySelectorAll('[data-b]').forEach(b=>b.style.opacity=G.coin<TOWERS[b.dataset.b].cost?.5:1);const o=p.querySelector('[data-ok]');if(o)o.disabled=G.coin<TOWERS[pick].cost;if(sel!==null&&tw(sel))p.querySelectorAll('[data-up]').forEach(b=>b.disabled=G.coin<upCost(tw(sel)))}
$('panel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.w)next();else if(d.f){foe=d.f;panel()}else if(d.x){sel=pick=null;panel()}
 else if(d.b){if(pick===d.b)put();else{pick=d.b;panel()}}else if(d.ok)put();
 else if('up'in d){if(upgrade(G,sel,d.up)){tone(520,.15,'triangle',.06,880);panel()}}
 else if(d.sell){sell(G,sel);sel=null;panel()}else if(d.all){const t=tw(sel);t.all=!t.all;panel()}};
function put(){if(build(G,sel,pick)){tone(300,.12,'square',.03,500);const s=sel;pick=null;sel=null;panel();if(G.tw.length===1)toast('很好！錢夠就再蓋，或直接開始第一波')}else toast('環保基金不夠')}
function next(){if(startWave(G)){foe=null;sel=pick=null;pause=false;hud();panel()}}
$('spots').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=+b.dataset.s;if(aim)return cast(...SPOTS[s]);sel=sel===s?null:s;pick=null;panel()};
cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/scale,y=(e.clientY-r.top)/scale;if(aim)return cast(x,y);if(sel!==null){sel=pick=null;panel();return}G.hero.tx=x;G.hero.ty=Math.max(50,y);fx.push({k:'mark',x,y,t:0,l:.5})};
function cast(x,y){aim=false;skill(G,'call',x,y);skills()}
$('skills').innerHTML=Object.entries(SKILL).map(([k,s])=>`<button data-k="${k}"><i></i>${s.name}</button>`).join('');
$('skills').onclick=e=>{const b=e.target.closest('button');if(!b||pause&&started&&!G.on)return;const k=b.dataset.k;if(G.sk[k]>0||!G.en.length)return toast(G.en.length?'還在準備':'等東西出現再用');if(k==='call'){aim=!aim;toast(aim?'點地圖上要支援的位置':'取消了',2)}else{skill(G,k);if(k==='rain'){rainT=1.8;toast('大雨沖掉髒污，但紙也會淋濕')}else toast('所有站加快 7 秒')}skills()};
function skills(){[...$('skills').children].forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',k==='call'&&aim);b.firstChild.style.transform=`scaleX(${G.sk[k]/SKILL[k].cd})`})}
function hud(){$('h-life').textContent=G.life;$('h-coin').textContent=G.coin;{const r=tdRate(G);$('h-rate').textContent=`回收 ${Math.round(r*100)}%`;$('h-rate').title='過關要 60%';$('h-rate').className=r<.6?'bad':'';$('h-life').parentNode.classList.toggle('low',G.life<=6)}$('b-pause').textContent=pause?'繼續':'暫停';$('b-spd').textContent=spd+' 倍'}
$('b-pause').onclick=()=>{pause=!pause;hud()};$('b-spd').onclick=()=>{spd=spd%3+1;hud()};
addEventListener('keydown',e=>{if(!on)return;if(e.target.closest('button')&&(e.key===' '||e.key==='Enter'))return;if(e.key==='p')$('b-pause').click();if(e.key==='n')next();if(e.key==='Escape'){sel=pick=null;aim=false;panel()}});
function finish(){if(!on)return;const s=tdStars(G),r=Math.round(tdRate(G)*100),win=G.over==='win',bad={};for(const k in KINDS){const n=(G.waste[k]||0)+(G.leak[k]||0);if(n)bad[k]=n}
 const top=Object.entries(bad).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>`${KINDS[k].name}：${KINDS[k].tip}`);
 App.result({stars:s,title:!win?'走廊失守了':!s?'守住了，但不算過關':'',text:`${win?`守完 ${WAVES.length} 波`:`守到第 ${G.wave} 波`}，整潔度 ${G.life}，回收率 ${r}%。`+(win&&!s?'可回收物被硬夾成垃圾太多，至少要六成。':win&&s<3?'回收率九成而且整潔度 15 以上，可以拿三顆星。':''),list:top})}
// ---- 事件轉特效 ----
const F=(k,x,y,l,o)=>{if(fx.length<160)fx.push({k,x,y,t:0,l,...o})};
const bits=(x,y,col,n=7)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=25+Math.random()*50;F('bit',x,y,.5,{vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,col})}};
const CC={paper:'#3e86cf',bottle:'#f2b705',box:'#2fa866',trash:'#77857f',bat:'#ff8a1f'};
const once=(k,t)=>{if(!seen[k]){seen[k]=1;toast(t,4.5)}};
function events(){for(const e of G.ev){const[k,x,y,a,b,d]=e;
 if(k==='shot'){const[,s,tk,ex,ey,sp,br]=e;const t=tw(s);if(t)t.kick=1;if(COL[tk])lastBin[tk]=s;F('shot',ex,ey,.22,{s,tk,sp,br});if(tk==='wash')F('ring',ex,ey,.35,{r:sp||10,col:'#5cc4ea'});}
 else if(k==='got'){F('txt',x,y-14,.8,{s:'+'+a,col:'#fff'});const s=lastBin[b];if(s!==undefined&&tw(s))F('fly',x,y,.32,{to:SPOTS[s],im:d});bits(x,y,CC[b],5);tone(620+Math.min(G.chain,16)*22,.07)}
 else if(k==='combo'){F('txt',x,y-30,1.3,{s:`連續 ${a} 件送對 +15`,col:'#ffcf0d'});tone(880,.2,'triangle',.06,1320)}
 else if(k==='waste'){F('txt',x,y-14,1,{s:'浪費了',col:'#ffb3a6'});once('waste','可回收物被當垃圾夾走了，回收率下降');tone(160,.15,'sawtooth',.03)}
 else if(k==='wet'){F('txt',x,y-14,1,{s:'紙濕透了',col:'#cfeefb'});once('wet','紙沾到太多水就不能回收，沖洗站別太靠近紙類');tone(220,.2,'sine',.05,110)}
 else if(k==='boom'){F('ring',x,y,.6,{r:80,col:'#ff8a1f'});bits(x,y,'#ff8a1f',16);bits(x,y,'#57635e',10);if(!calm)shake=.4;once('boom','電池碰到水或被壓壞會冒煙，附近的站暫時停擺');tone(90,.4,'sawtooth',.08,40)}
 else if(k==='open'){bits(x,y,'#fff0a8',9);tone(420,.08,'square',.025)}else if(k==='clean'){F('spark',x,y,.5,{});tone(980,.08,'sine',.035)}
 else if(k==='spill')F('ring',x,y,.6,{r:44,col:'#9b6238'});else if(k==='stink'){F('stink',x,y,.9,{s:a});once('stink','臭氣讓一座站停擺 3 秒')}
 else if(k==='gust')F('ring',x,y,.6,{r:85,col:'#fff'});else if(k==='hero')F('ring',x,y,.2,{r:12,col:'#fff'});
 else if(k==='leak'){if(!calm)shake=.25;F('txt',EX,470,1.1,{s:'整潔度 -'+x,col:'#ffb3a6'});tone(130,.25,'sawtooth',.05,70)}
 else if(k==='wave'){const w=WAVES[x-1];toast(w.n||`第 ${x} 波　${w.t}`);tone(392,.2,'triangle',.06,523);if(w.g.some(g=>g[0]==='bat')&&!seen.batt){seen.batt=1;DeckTime.after(()=>toast('廢電池要來了，點地面派環保股長去撿',5),3200)}}
 else if(k==='clear'){toast(`清空！獎勵 ${x} 元`);if(sel===null)panel()}else if(k==='early')toast(`提早出發，獎勵 ${x} 元`);
 else if(k==='boss'){if(!calm)shake=.5;tone(80,.8,'sawtooth',.08,50)}
 else if(k==='skill'&&x==='call'){F('ring',y,a,.7,{r:72,col:'#ffcf0d'});bits(y,a,'#ffcf0d',12)}
 else if(k==='over')DeckTime.after(finish,700)}G.ev.length=0}
// ---- 繪圖 ----
const circ=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,6.3)};
const txt=(s,x,y,z,col)=>{c.font=`900 ${z}px "Noto Sans TC","PingFang TC",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle=K;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
function bar(x,y,w,f,col){c.fillStyle=K;c.fillRect(x-w/2-1,y-1,w+2,5);c.fillStyle=col;c.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,f)),3)}
function drawSpot(i){const[x,y]=SPOTS[i],t=tw(i);if(sel===i){const k=pick||t?.k;if(k){const s=stat(t||{k,lv:1,br:'',s:i});circ(x,y,s.range);c.fillStyle='#ffffff40';c.fill();c.lineWidth=2;c.setLineDash([7,5]);c.strokeStyle='#fff';c.stroke();c.setLineDash([])}}
 c.fillStyle='#1d2b2740';c.beginPath();c.ellipse(x+2,y+6,22,13,0,0,6.3);c.fill();c.fillStyle=sel===i?'#ffcf0d':'#c9a876';c.strokeStyle=K;c.lineWidth=2;c.beginPath();c.ellipse(x,y+3,21,12.5,0,0,6.3);c.fill();c.stroke();
 if(!t){if(sel===i&&pick){c.globalAlpha=.65;c.drawImage(IT[pick],x-20,y-34,40,45);c.globalAlpha=1;return}c.fillStyle='#8a5b3a';c.fillRect(x-1.5,y-8,3,12);c.fillStyle='#fff3cf';c.beginPath();c.roundRect(x-11,y-19,22,13,3);c.fill();c.stroke();c.fillStyle=K;c.fillRect(x-5,y-13.5,10,2);c.fillRect(x-1,y-17.5,2,10);return}
 t.kick=Math.max(0,(t.kick||0)-.09);const q=t.kick*3,z=t.lv>1?1.1:1;c.drawImage(IT[t.k],x-(20+q)*z,y+11-(45-q)*z,(40+2*q)*z,(45-q)*z);
 if(t.k==='fan'){c.save();c.translate(x,y+11-46*.64*z);c.rotate(t.off>0?0:T*14);c.fillStyle=t.br==='A'?'#d8341f':'#3f9fd0';for(let j=0;j<3;j++){c.rotate(2.094);c.beginPath();c.ellipse(0,-6,3.6,6.4,.4,0,6.3);c.fill()}c.restore();circ(x,y+11-46*.64*z,2);c.fillStyle=K;c.fill()}
 for(let j=0;j<t.lv;j++){circ(x-(t.lv-1)*4+j*8,y+14,3);c.fillStyle='#ffcf0d';c.fill();c.lineWidth=1.3;c.strokeStyle=K;c.stroke()}
 if(t.br){c.strokeStyle=K;c.lineWidth=2;c.beginPath();c.moveTo(x+17,y-10);c.lineTo(x+17,y-34);c.stroke();c.fillStyle=t.br==='A'?'#d8341f':'#8a4fc4';c.beginPath();c.moveTo(x+17,y-34);c.lineTo(x+29,y-29+Math.sin(T*5));c.lineTo(x+17,y-24);c.fill();c.stroke()}
 if(t.off>0){txt('停擺',x,y-30,12,'#ffb3a6');for(let j=0;j<3;j++){circ(x-8+j*8,y-16-((T*18+j*9)%20),5);c.fillStyle='#57635ea0';c.fill()}}}
function drawFoe(e){const[x,y]=pos(e),B=e.k==='boss',fly=KINDS[e.k].fly,z=B?78:e.k==='sack'?42:e.k==='glass'||e.k==='carton'?37:32,go=e.stop>0?0:1,w=Math.sin(e.a*(B?4:10)*go+e.id),yy=y-(fly?22+Math.sin(e.a*3)*4:0),dir=at(e.p,e.d+6)[0]<x-1?-1:1;
 c.fillStyle='#1d2b2745';c.beginPath();c.ellipse(x,y+z*.32,z*.36,z*.13,0,0,6.3);c.fill();
 if(!fly){c.strokeStyle=K;c.lineWidth=B?6:3.4;c.lineCap='round';c.beginPath();c.moveTo(x-z*.15,y+z*.2);c.lineTo(x-z*.15+w*3,y+z*.36);c.moveTo(x+z*.15,y+z*.2);c.lineTo(x+z*.15-w*3,y+z*.36);c.stroke()}
 c.save();c.translate(x,yy-z*.1-Math.abs(w)*2);c.rotate(w*.07+(e.k==='can'?dir*.2:0));if(e.wind<1||e.slow>0)c.globalAlpha=.88;c.drawImage(IF[e.soggy?'soggy':e.k],-z/2,-z/2,z,z);
 if(e.grime>0){c.globalAlpha=.35+.6*Math.min(1,e.grime/e.mg);c.drawImage(MUD,-z/2,-z/2,z,z)}c.globalAlpha=1;if(e.tape>0&&e.k!=='sack')c.drawImage(TAPE,-z/2,-z/2,z,z);c.restore();
 let by=yy-z*.62-4;const bw=B?64:24;if(e.tape>0&&e.tape<e.mt){bar(x,by,bw,e.tape/e.mt,'#fff0a8')}else if(e.grime>0&&(B||e.grime<e.mg)){bar(x,by,bw,e.grime/e.mg,'#c9803a')}else if(e.hp<e.mh||B)bar(x,by,bw,e.hp/e.mh,'#7be08c');
 if(e.wet>0&&!e.soggy)for(let i=0;i<e.wet;i++){circ(x-5+i*8,by-3,2.6);c.fillStyle='#4fb3d9';c.fill()}if(e.stop>0)txt('!',x,by-3,14,'#ffcf0d')}
function drawFx(f){const p=f.t/f.l,q=1-p;c.globalAlpha=1;
 if(f.k==='shot'){const[sx,sy]=SPOTS[f.s];const oy=sy-20;c.lineCap='round';if(f.tk==='wash'){c.strokeStyle='#5cc4ea';c.lineWidth=(f.br==='A'?8:5)*q+1;c.beginPath();c.moveTo(sx,oy-8);c.quadraticCurveTo((sx+f.x)/2,Math.min(oy,f.y)-24,f.x,f.y);c.stroke();c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke()}
  else if(f.tk==='cut'){const x=sx+(f.x-sx)*p,y=oy+(f.y-oy)*p;c.save();c.translate(x,y);c.rotate(p*9);c.strokeStyle=K;c.lineWidth=5;c.beginPath();c.moveTo(-7,-7);c.lineTo(7,7);c.moveTo(7,-7);c.lineTo(-7,7);c.stroke();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.restore()}
  else{c.strokeStyle=K;c.lineWidth=5;c.beginPath();c.moveTo(sx,oy);c.lineTo(f.x,f.y);c.stroke();c.strokeStyle=CC[f.tk]||'#dfe7e4';c.lineWidth=2.6;c.stroke();circ(f.x,f.y,6*q+2);c.fillStyle='#fff';c.fill()}}
 else if(f.k==='ring'){c.globalAlpha=q;c.strokeStyle=f.col;c.lineWidth=4*q+1;circ(f.x,f.y,f.r*(.3+.7*p));c.stroke()}
 else if(f.k==='bit'){c.globalAlpha=q;c.fillStyle=f.col;c.fillRect(f.x+f.vx*f.t-2.5,f.y+f.vy*f.t+90*f.t*f.t-2.5,5,5)}
 else if(f.k==='txt'){c.globalAlpha=Math.min(1,q*2);txt(f.s,Math.max(50,Math.min(350,f.x)),f.y-20*p,14,f.col)}
 else if(f.k==='fly'){const s=30*(1-.65*p);c.drawImage(IF[f.im],f.x+(f.to[0]-f.x)*p-s/2,f.y+(f.to[1]-26-f.y)*p-30*Math.sin(p*3.14)-s/2,s,s)}
 else if(f.k==='spark'){c.globalAlpha=q;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();for(let i=0;i<6;i++){const a=i*1.047,r=9+p*11;c.moveTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);c.lineTo(f.x+Math.cos(a)*(r+5),f.y+Math.sin(a)*(r+5))}c.stroke()}
 else if(f.k==='stink'){const[tx,ty]=SPOTS[f.s];c.globalAlpha=.75;c.fillStyle='#9aa832';for(let i=0;i<4;i++){const r=Math.max(0,Math.min(1,p*1.3-i*.09));circ(f.x+(tx-f.x)*r,f.y+(ty-f.y)*r+Math.sin(T*8+i)*5,8-i);c.fill()}}
 else if(f.k==='mark'){c.globalAlpha=q;c.strokeStyle='#fff';c.lineWidth=3;circ(f.x,f.y,5+11*p);c.stroke()}
 c.globalAlpha=1}
function draw(){c.save();c.clearRect(0,0,W,H);if(shake>0)c.translate(Math.sin(T*70)*shake*8,Math.cos(T*60)*shake*6);
 // 側門與垃圾車
 const open=G.wave>=4;c.strokeStyle=K;c.lineWidth=2;if(TDMAP[TD_ID].gate){c.fillStyle='#c4553a';for(const y of[326,378]){c.fillRect(386,y,12,18);c.strokeRect(386,y,12,18)}if(!open){for(let i=0;i<5;i++){c.fillStyle=i%2?'#fff':'#d8341f';c.fillRect(389,344+i*7,6,7)}c.strokeRect(389,344,6,35)}}
 c.save();c.translate(EX-62,0); c.fillStyle='#1d2b2745';c.beginPath();c.ellipse(66,533,46,9,0,0,6.3);c.fill();c.fillStyle='#ffcf0d';c.beginPath();c.roundRect(24,490,62,40,5);c.fill();c.stroke();c.fillStyle='#57635e';c.beginPath();c.roundRect(40,484,44,16,4);c.fill();c.stroke();c.fillStyle='#ffcf0d';c.beginPath();c.roundRect(86,502,22,28,5);c.fill();c.stroke();c.fillStyle='#bfe3e6';c.fillRect(93,506,12,10);c.strokeRect(93,506,12,10);for(const x of[40,72,96]){circ(x,531,6.5);c.fillStyle=K;c.fill();circ(x,531,2.5);c.fillStyle='#fff';c.fill()}txt('垃圾車',54,520,13,'#fff');c.restore();
 const L=[...SPOTS.map((s,i)=>[s[1],()=>drawSpot(i)]),...G.en.filter(e=>!KINDS[e.k].fly).map(e=>[pos(e)[1],()=>drawFoe(e)]),[G.hero.y+6,()=>{const h=G.hero,w=h.mv?Math.sin(T*14):0;c.fillStyle='#1d2b2745';c.beginPath();c.ellipse(h.x,h.y+14,13,5,0,0,6.3);c.fill();c.strokeStyle='#ffcf0d';c.lineWidth=2;c.beginPath();c.ellipse(h.x,h.y+14,16,7,0,0,6.3);c.stroke();c.save();c.translate(h.x,h.y-7-Math.abs(w)*3);c.scale(h.f||1,1);c.rotate(w*.08);c.drawImage(IH,-21,-21,42,42);c.restore()}]];
 if(sel!==null){const i=sel;drawSpot(i)}L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());G.en.filter(e=>KINDS[e.k].fly).forEach(drawFoe);fx.forEach(drawFx);
 if(G.cheer>0){c.strokeStyle='#ffcf0d';c.lineWidth=6;c.strokeRect(3,3,W-6,H-6)}
 if(rainT>0){c.fillStyle='#2b5f8055';c.fillRect(0,0,W,H);c.strokeStyle='#dff5ff';c.lineWidth=1.6;c.beginPath();for(let i=0;i<60;i++){const x=(i*73+T*90)%440-20,y=(i*131+T*(calm?0:900))%560-10;c.moveTo(x,y);c.lineTo(x-5,y+17)}c.stroke()}
 const b=G.en.find(e=>e.k==='boss');if(b){const f=b.grime>0?b.grime/b.mg:b.hp/b.mh;c.fillStyle=K;c.beginPath();c.roundRect(70,14,260,15,7);c.fill();c.fillStyle=b.grime>0?'#c9803a':'#7be08c';c.beginPath();c.roundRect(73,17,Math.max(6,254*Math.max(0,f)),9,4);c.fill();txt(b.grime>0?'便當山大王：油污':'便當山大王：可以收了',200,26,12,'#fff')}
 c.restore()}
let EX=62,last=0,acc=0,hz=0,was='';
function loop(n){if(!on)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;if(!pause&&!G.over){acc+=dt*spd;while(acc>=.025){step(G,.025);acc-=.025;events()}}else if(G.ev.length)events();
 const fd=pause&&started&&!G.over?0:dt;T+=fd;for(const f of fx)f.t+=dt*Math.max(1,spd*.7);fx=fx.filter(f=>f.t<f.l);shake=Math.max(0,shake-dt);rainT=Math.max(0,rainT-dt);if(toastT>0&&(toastT-=dt)<=0)$('toast').innerHTML='';
 draw();if((hz+=dt)>.12){hz=0;hud();skills();afford();const k=G.spawn.length+'/'+(G.en.length>0);if(k.split('/')[0]==='0'&&was!==k&&sel===null)panel();was=k}DeckTime.frame(loop)}
// ---- 地圖底圖 ----
const TREES={4:[[24,60,1],[378,70,1],[352,150,1],[384,190,0],[24,178,1],[24,262,1],[60,300,1],[378,290,1],[384,350,0],[30,360,1],[40,420,0],[26,490,1],[90,505,0],[130,500,0],[372,470,1],[340,130,0]],
 5:[[22,134,1],[372,190,1],[352,250,1],[384,288,1],[26,344,1],[380,110,1],[18,470,1],[54,118,0],[312,126,0],[24,200,0],[50,376,0],[170,520,0],[366,418,0],[24,400,0]]};
function ground(){const n=TD_ID,d=ROUTES.filter((_,i)=>i!==FLY).map(r=>'M'+r.map((p,i)=>[p[0],i===r.length-1?540:p[1]].join(' ')).join('L')).join(''),win=[14,50,86,122,252,288,324,360].map(x=>`M${x} 14h26v14h-26z`).join(''),tap=SPOTS[TAP],stg=SPOTS[STAGE];
 const lay=(c,w,x='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" ${x}/>`;
 return `<defs><linearGradient id="gr" x2="0" y2="1"><stop stop-color="#b5dc74"/><stop offset="1" stop-color="#8cc25c"/></linearGradient></defs><path fill="url(#gr)" d="M0 0h400v540H0z"/><g fill="#c3e586" opacity=".6"><ellipse cx="200" cy="172" rx="110" ry="18"/><ellipse cx="210" cy="292" rx="100" ry="18"/><ellipse cx="30" cy="300" rx="40" ry="70"/></g>
 ${n===5?'<path d="M250 452h150v88H250z" fill="#c9683f"/><path d="M258 460h142M258 460v80M330 540a34 34 0 0 1 70-14" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="296" cy="506" r="8" fill="#ef8d32" stroke="#1d2b27" stroke-width="1.5"/><path d="M288 506h16M296 498v16" stroke="#1d2b27"/>':''}
 <path d="M0 0h400v36H0z" fill="#f7ead0"/><path d="M0 0h400v9H0z" fill="#c4553a"/><path d="M0 36h400v6H0z" fill="#5f8f43" opacity=".6"/><path d="${win}" fill="#78b7d4" stroke="#8a5b3a" stroke-width="2"/>
 <g fill="none" stroke-linejoin="round"><g transform="translate(3 5)">${lay('#5f8f43',50)}</g>${lay('#a5673c',46)}${lay('#f2d9a6',38)}${lay('#dfbe83',38,'stroke-dasharray="2 18"')}${lay('#dfbe83',2)}</g>
 <path d="M162 0h76v38h-76z" fill="#c4553a"/><path d="M180 14h40v24h-40z" fill="#5a3322"/><circle cx="200" cy="7" r="5" fill="#fff"/><path d="M200 4v3h2" stroke="#1d2b27"/>
 <g transform="translate(${tap[0]-150} ${tap[1]-242})"><path d="M98 214h34v12H98z" fill="#d7dfe0" stroke="#1d2b27" stroke-width="2"/><path d="M101 226h28v8h-28z" fill="#9fb2b5" stroke="#1d2b27" stroke-width="2"/><path d="M106 214v-7h6M122 214v-7h-6" stroke="#1d2b27" stroke-width="3" fill="none"/><path d="M103 218h24" stroke="#4fb3d9" stroke-width="4"/></g>
 <g transform="translate(${stg[0]-180} ${stg[1]-360})"><path d="M144 333h72v44h-72z" fill="#d9dedb" stroke="#1d2b27" stroke-width="2"/><path d="M150 377h60v7h-60z" fill="#b2bab7" stroke="#1d2b27" stroke-width="2"/></g>
 ${TREES[n].map(([x,y,t])=>`<use href="#${t?'tree':'bush'}" x="${x}" y="${y}"/>`).join('')}`}
// ---- 對外介面 ----
window.TD={open(id,bonus,old){loadMap(id);G=old||newGame(bonus);G.ev=[];const r=ROUTES[0];EX=r[r.length-1][0];$('ground').innerHTML=ground();$('spots').innerHTML=SPOTS.map((_,i)=>`<button data-s="${i}"></button>`).join('');
  fx=[];sel=pick=foe=null;aim=false;seen={};lastBin={};rainT=shake=acc=0;pause=!!old;spd=1;on=true;last=DeckTime.now();toast('先點發亮的空地，蓋一座紙類桶',5);size();hud();panel();skills();DeckTime.frame(loop)},
 close(){on=false},hold(v){pause=v;hud()},save:()=>G,get G(){return G},set spd(v){spd=v}};
}
