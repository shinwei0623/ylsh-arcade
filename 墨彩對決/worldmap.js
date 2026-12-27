// 世界地圖選角：陸地輪廓＋人物位置，鏡頭可飛行縮放
const WorldMap=(()=>{
const box=document.getElementById('map'),svgEl=document.getElementById('svg'),pins=document.getElementById('pins'),info=document.getElementById('info');
const X=lo=>(lo+180)*10,Y=la=>900-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*1800/Math.PI;
const line=a=>'M'+a.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('L');
const YR=[[96,35],[100.3,36],[101.8,36.1],[103.8,36.1],[106.2,38],[107,40.4],[110,40.6],[111.2,39.5],[110.5,36],[110.3,34.6],[113.6,34.9],[116.5,36.3],[119,37.7]],CJ=[[99,28],[100.2,26.9],[102.5,26.2],[104.6,28.8],[106.6,29.6],[109.5,31],[111.3,30.7],[113.1,29.5],[114.3,30.6],[116,29.8],[118.7,32.1],[121.5,31.4]];
svgEl.innerHTML=`<g id="land"><path d="${LAND}" fill="#e9d9ae" stroke="#7b5a34" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${line(YR)}" fill="none" stroke="#c98b3a" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${line(CJ)}" fill="none" stroke="#3f86ae" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></g><g id="lead"></g>`;
const land=svgEl.querySelector('#land'),lead=svgEl.querySelector('#lead');
// 視野：[西,南,東,北]
const VIEW={世界:[-22,-8,152,64],東亞:[101.5,21.5,142,39.5],中原江南:[103.5,27.6,122,37],臺灣:[117.4,21.6,123.4,25.6]};
let cam=null,mode='世界',raf=0,cur=null,pick=()=>{};
const fit=([w,s,e,n])=>{const W=box.clientWidth,Hh=Math.max(60,box.clientHeight-info.offsetHeight-44),x0=X(w),x1=X(e),y0=Y(n),y1=Y(s),k=Math.min(W/(x1-x0),Hh/(y1-y0));return{k,x:(x0+x1)/2-W/2/k,y:(y0+y1)/2-(44+Hh/2)/k}};
const ids=Object.keys(HERO);
pins.innerHTML=ids.map(i=>`<button class="pin" data-id="${i}" aria-label="${HERO[i].name}，${HERO[i].place}" style="--c:${HERO[i].tone};background-image:url(&quot;${FIG[i]}&quot;)"></button>`).join('');
const el=Object.fromEntries([...pins.children].map(b=>[b.dataset.id,b]));
function draw(){const W=box.clientWidth,Hh=box.clientHeight;if(!W||!cam)return;land.setAttribute('transform',`scale(${cam.k}) translate(${-cam.x} ${-cam.y})`);
 const R=mode==='世界'?15:innerWidth>=760?23:19,bot=Hh-info.offsetHeight-R-6,ns=[];
 for(const i of ids){const[a,b]=HERO[i].at,x=(X(a)-cam.x)*cam.k,y=(Y(b)-cam.y)*cam.k,off=x<-5||x>W+5||y<0||y>Hh-info.offsetHeight;el[i].hidden=off;if(!off)ns.push({i,x,y,px:x+(ids.indexOf(i)%3-1),py:y-R*.9})}
 // 位置太近時把頭像推開，用引線連回真正的位置
 for(let t=0;t<170;t++){for(let a=0;a<ns.length;a++)for(let b=a+1;b<ns.length;b++){const p=ns[a],q=ns[b],dx=q.px-p.px||.1,dy=q.py-p.py||.1,d=Math.hypot(dx,dy),m=R*2+5;if(d<m){const f=(m-d)/2/d;p.px-=dx*f;p.py-=dy*f;q.px+=dx*f;q.py+=dy*f}}
  for(const p of ns){p.px+=(p.x-p.px)*.008;p.py+=(p.y-R-p.py)*.008;p.px=Math.max(R+4,Math.min(W-R-4,p.px));p.py=Math.max(R+50,Math.min(bot,p.py))}}
 lead.innerHTML=ns.map(p=>`<path d="M${p.x} ${p.y}L${p.px} ${p.py}" stroke="#1c1a22" stroke-width="2"/><circle cx="${p.x}" cy="${p.y}" r="5" fill="#d8402c" stroke="#fff" stroke-width="2"/>`).join('');
 for(const p of ns){el[p.i].style.left=p.px+'px';el[p.i].style.top=p.py+'px'}}
function fly(v){mode=v;pins.classList.toggle('sm',v==='世界');document.querySelectorAll('#zoom button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===v));cancelAnimationFrame(raf);if(!box.clientWidth)return;const to=fit(VIEW[v]);if(!cam||matchMedia('(prefers-reduced-motion:reduce)').matches){cam=to;draw();return}
 const c0={...cam},t0=performance.now(),W=box.clientWidth/2,Hh=box.clientHeight/2,mid=c=>[c.x+W/c.k,c.y+Hh/c.k],[ax,ay]=mid(c0),[bx,by]=mid(to);
 const step=t=>{if(!box.clientWidth)return;let p=Math.min(1,(t-t0)/520);p=p*p*(3-2*p);const k=c0.k*(to.k/c0.k)**p,q=Math.abs(to.k-c0.k)<1e-6?p:(1/c0.k-1/k)/(1/c0.k-1/to.k),x=ax+(bx-ax)*q,y=ay+(by-ay)*q;cam={k,x:x-W/k,y:y-Hh/k};if(p<1)raf=requestAnimationFrame(step);else cam=to;draw()};raf=requestAnimationFrame(step)}
document.getElementById('zoom').innerHTML=Object.keys(VIEW).map(v=>`<button>${v}</button>`).join('');
document.getElementById('zoom').onclick=e=>{if(VIEW[e.target.textContent])fly(e.target.textContent)};
pins.onclick=e=>{const b=e.target.closest('.pin');if(b)pick(b.dataset.id)};
function focus(id){cur=id;const h=HERO[id];for(const i of ids)el[i].classList.toggle('on',i===id);info.innerHTML=`<b>${h.name}</b> <span class="role ${h.role}">${h.role}</span> ${h.era}（${h.years}）<br>${h.place}｜${[...new Set(h.works.map(w=>w.title))].join('')}<br>羈絆：${h.tags.join('、')}`;
 const[a,b]=h.at,[w,s,e,n]=VIEW[mode];if(fly.go&&(a<w||a>e||b<s||b>n||mode==='世界'))fly(a<60?'世界':a>130?'東亞':b<26?'臺灣':'中原江南');else draw()}
const mark=(me,foe)=>{for(const i of ids){el[i].classList.toggle('me',me.includes(i));el[i].classList.toggle('foe',foe.includes(i))}};
pins.classList.add('sm');setTimeout(()=>{fly.go=1;if(cur)focus(cur)},1300);
new ResizeObserver(()=>{if(box.clientWidth){cancelAnimationFrame(raf);cam=fit(VIEW[mode]);draw()}}).observe(box);
return{focus,mark,fly,onPick:f=>{pick=f}}
})();
