(()=>{
 const $=id=>document.getElementById(id),key='eco-fair-2'
 let alternative=null;let s=Fair.fresh(),plan=0,team=[1,2,2],app,g,ctx,previous
 try{const v=JSON.parse(localStorage.getItem(key));if(v&&v.day<=6&&v.log.length===v.day){s=v;previous=v.previous;delete s.previous}}catch{}
 const names=['不採購','搭雨棚','循環杯','加派車']
 const desc=['保留預算。','永久遮雨，阻止紙類淋濕退收。','從今天起每天減少原始量的四分之一，無條件捨去。','僅限今天，增加 7 件運量。']
 function save(){
 try{localStorage.setItem(key,JSON.stringify({...s,previous}));document.body.dataset.saveHint='會保留到最近一次收攤，當天尚未執行的配置不會儲存。'}
 catch{document.body.dataset.saveHint='無法寫入本機，離開將遺失進度。';$('report').textContent=document.body.dataset.saveHint}
 }
 function draw(){
  const d=Fair.days[s.day],pile=s.clean+s.dirty,rate=s.total?Math.floor(100*(s.reused+s.collected)/s.total):0
  $('day').textContent=d?'第 '+(s.day+1)+' 天 · '+d[0]:'六日結算'
  const next=Fair.days[s.day+1]
  $('forecast').textContent=next?'明日 '+next[1]+' 件 · '+(next[2]?'雨':'晴'):''
  $('stats').innerHTML=['預算 '+s.cash,'減量 '+s.reused,'回收 '+s.collected,'退收 '+s.lost].map(x=>'<div>'+x.split(' ')[0]+'<b>'+x.split(' ')[1]+'</b></div>').join('')
  $('report').textContent=s.log.at(-1)||'拿 6 枚代幣撐過六天。減量與回收合計達 75%，最後積壓不超過 5 件。'
  $('log').replaceChildren(...s.log.map(t=>{const li=document.createElement('li');li.textContent=t;return li}))
  $('plan').hidden=!d;$('finish').hidden=!!d
  $('tag').textContent='待洗 '+s.dirty+'　待運 '+s.clean+(s.cover?'　已搭棚':'')+(s.cups?'　循環杯':'')
  if(!d){
   const win=rate>=75&&pile<=5
   $('finish').innerHTML='<b>'+(win?'守住校園！':'再調度一次')+'</b><p>處理率 '+rate+'% · 最後積壓 '+pile+' 件</p><p>原有 '+s.total+' 件，源頭減量 '+s.reused+' 件，回收 '+s.collected+' 件，退收 '+s.lost+' 件。</p><small>'+(s.lost?'若事先遮雨，就能留住 '+s.lost+' 件乾紙，但仍要預留運量。':pile>5?(s.dirty>s.clean?'還有髒容器沒洗。少派一人宣導，補進沖洗站。':'洗好卻沒有車運。試著加派車或增加收運人手。'):'雨天成功保護紙類。下一局試著用更少預算達標。')+'</small>'
   dispatchEvent(new CustomEvent('deck-result',{detail:'經營 '+rate+'%'}));return
  }
  $('brief').textContent=(d[2]?'雨天，紙類有退收風險':'晴天')+' · 今天預計 '+d[1]+' 件'
  const nav=document.querySelector('nav')
  nav.replaceChildren(...names.map((n,i)=>{
   const b=document.createElement('button');b.textContent=n+' '+Fair.costs[i];b.disabled=Fair.costs[i]>s.cash||i===1&&s.cover||i===2&&s.cups;b.className=i===plan?'on':'';b.onclick=()=>{plan=i;draw()};return b
  }))
  $('effect').textContent=desc[plan]
  const free=5-team.reduce((a,b)=>a+b,0)
  $('left').textContent='尚有 '+free+' 人'
  $('teams').replaceChildren(...['攤前宣導','容器沖洗','分類收運'].map((name,i)=>{
   const r=document.createElement('div');r.className='row'
   r.innerHTML='<span>'+name+'<small>'+['每人減少 2 件','每人洗 5 件','每人運 6 件'][i]+'</small></span><button>−</button><b>'+team[i]+' 人</b><button>＋</button>'
   r.querySelectorAll('button').forEach((b,j)=>{b.disabled=j?!free:!team[i];b.setAttribute('aria-label',name+(j?'增加':'減少'));b.onclick=()=>{team[i]+=j?1:-1;draw()}});return r
  }))
  $('go').disabled=!!free;$('go').textContent=free?'請分配剩餘人力':'開攤 · 第 '+(s.day+1)+' 天'
 }
 $('go').onclick=()=>{previous=s;s=Fair.step(s,plan,team);
 if(alternative){
  const diff=(n)=>n>0?'多 '+n:n<0?'少 '+(-n):'相同'
  s.log[s.log.length-1]+=' 對照原配置，積壓'+diff(s.dirty+s.clean-alternative.dirty-alternative.clean)+'，退收'+diff(s.lost-alternative.lost)+'，餘額'+diff(s.cash-alternative.cash)+'。'
  alternative=null
 }
 plan=0;draw();save();window.scrollTo(0,0)}
 $('reset').onclick=()=>{if(confirm('重新經營六天？會取代這次經營紀錄。')){s=Fair.fresh();previous=null;alternative=null;team=[1,2,2];plan=0;draw();save()}}
 const retry=document.createElement('button');retry.textContent='回到前一天，試另一種配置';retry.onclick=()=>{if(previous){alternative=s;s=previous;previous=null;plan=0;draw();save()}}
 $('finish').after(retry)
 let last=-1
 function paint(t){
  if(t-last<50&&last>=0){DeckTime.frame(paint);return}last=t
  retry.hidden=!previous
  if(g)g.clear()
  const box=(x,y,w,h,c)=>{x=Math.floor(x);y=Math.floor(y);if(g)g.rect(x,y,w,h).fill(c);else{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}}
  const rain=Fair.days[s.day]?.[2],dark='#183f47',cream='#fff0bd'
  box(0,0,520,200,rain?'#70a2ad':'#97dded');box(0,76,520,124,'#7dc781')
  for(let i=0;i<8;i++){let x=(i*91+t/220)%590-65;box(x,20+i%3*11,50,8,cream);box(x+9,13+i%3*11,23,12,cream)}
  for(let x of [14,48,438,478]){box(x,60,10,48,'#985c40');box(x-10,40,34,38,'#28745e');box(x-4,29,22,29,'#50a65a')}
  box(96,45,316,61,cream);box(87,38,334,10,'#ac5842')
  for(let i=0;i<14;i++){box(106+i*21,57,14,17,dark);box(106+i*21,57,11,13,'#5faabb')}
  box(0,146,520,54,'#567177');for(let x=0;x<520;x+=43)box(x,170,22,3,cream)
  for(let j=0;j<3;j++){
   const x=35+j*145,co=['#ffbc42','#4bbbd4','#f0685a'][j]
   box(x,92,98,42,dark);box(x+5,98,88,26,cream)
   for(let k=0;k<7;k++)box(x-4+k*15,84,15,14,k%2?cream:co)
   if(s.cover)box(x-8,78,115,6,dark)
   for(let i=0;i<team[j];i++){const xx=x+5+i*18,y=115+Math.sin(t/240+i)*3;box(xx,y,12,14,dark);box(xx+2,y+3,9,9,'#ffc693');box(xx,y+13,13,14,co);box(xx,y+27,4,5,dark);box(xx+9,y+27,4,5,dark)}
  }
  for(let i=0;i<Math.min(s.clean+s.dirty,24);i++)box(460+i%6*9,134-Math.floor(i/6)*10,8,9,i<s.dirty?'#703d48':'#ffe58e')
  let x=520-(t/12)%610
  box(x,153,70,29,dark);box(x+3,156,18,12,cream);box(x+25,145,52,31,s.lost>0?'#da604f':'#ffcf51');box(x+9,178,12,9,'#122430');box(x+54,178,12,9,'#122430')
  if(rain)for(let i=0;i<60;i++)box(i*67%520,(i*23+t/4)%200,2,9,'#dbf7ff')
  if(g)app.render()
  DeckTime.frame(paint)
 }
 draw();save()
 ;(async()=>{
  try{
   if(!window.PIXI||!PIXI.isWebGLSupported())throw Error()
   app=new PIXI.Application();await app.init({width:520,height:200,preference:'webgl',autoStart:false})
   g=new PIXI.Graphics();app.stage.addChild(g);$('map').append(app.canvas)
  }catch{const c=document.createElement('canvas');c.width=520;c.height=200;$('map').append(c);ctx=c.getContext('2d')}
  DeckTime.frame(paint)
 })()
})()
