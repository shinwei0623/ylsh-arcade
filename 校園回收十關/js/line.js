// ===== 回收流水線（加碼關）：規則與畫面 =====
const SORTS={紙類分流:'news',玻璃分流:'glass',電池分流:'bat'};
function runLine(level,ms){let vol=0;const out=level.items.map(it=>{const o={k:it.k,full:!!it.full,dirty:!!it.dirty,flat:false,log:[],ok:null,why:''};
    const fail=w=>{if(o.ok===null){o.ok=false;o.why=w}};
    for(let i=0;i<ms.length&&o.ok===null;i++){const m=ms[i];if(!m)continue;o.at=i;
      if(SORTS[m]){if(SORTS[m]===o.k){if(o.full||o.dirty)fail('還沒清乾淨就被分走了');else{o.ok=true;o.why='單獨分流'}}continue}
      if(m==='倒空')o.full=false;
      if(m==='沖洗'){if(o.k==='news')fail('報紙被沖濕，做不成再生紙');else if(o.k==='bat')fail('電池碰水，有短路和漏液風險');else if(!o.full&&!o.flat)o.dirty=false}
      if(m==='壓扁'){if(o.k==='bat')fail('電池被壓破，可能起火');else if(o.k==='glass')fail('玻璃被壓碎，會割傷人');else if(o.full)fail('沒倒空就壓，飲料噴出來');else o.flat=true}}
    if(o.ok===null){if(o.k==='news')fail('報紙混進瓶罐堆');else if(o.k==='bat')fail('電池混進瓶罐堆');else if(o.k==='glass')fail('玻璃罐沒有單獨分開');
      else if(o.full||o.dirty)fail(o.full?'裡面還有飲料':o.flat?'壓扁後就沖不到內部了':'還沒沖洗');
      else{const v=o.flat?1:2;if(vol+v>level.cap)fail('籃子滿了，放不下');else{vol+=v;o.ok=true;o.why='進瓶罐籃，占 '+v+' 格'}}}
    return o});return {out,vol,good:out.filter(o=>o.ok).length}}
const LINE=[
 {name:'午餐後的一批',slots:4,cap:3,need:4,ms:['紙類分流','倒空','沖洗','壓扁'],items:[{k:'news'},{k:'pet',full:1,dirty:1},{k:'can',dirty:1},{k:'pet',full:1,dirty:1}]},
 {name:'大掃除的一批',slots:5,cap:4,need:5,ms:['紙類分流','玻璃分流','電池分流','倒空','沖洗','壓扁'],items:[{k:'glass',dirty:1},{k:'bat'},{k:'news'},{k:'pet',full:1,dirty:1},{k:'can',dirty:1}]}];
const Line=(()=>{const NM={news:'報紙',pet:'寶特瓶',can:'鋁罐',glass:'玻璃罐',bat:'電池'};let L,l,D,R=null,show=0,tm;
 function say(t,c=''){$('l-msg').textContent=t;$('l-msg').className='msg '+c}
 function draw(){const b=D.b;$('l-cap').textContent=`瓶罐籃 ${L.cap} 格，目標 ${L.need} 件全對`;
  $('l-items').style.setProperty('--n',L.items.length>4?3:4);$('l-ms').style.setProperty('--b',L.ms.length>4?'28%':'40%');$('l-items').innerHTML=L.items.map((it,i)=>{const o=R&&i<show&&R.out[i];return `<div class="it${o?o.ok?' ok':' no':''}">${icon(it.k,it.dirty&&!(o&&o.ok)?'dirty':'')}<b>${NM[it.k]}</b><br>${o?o.why:it.full?'還有飲料':it.dirty?'沒沖洗':'乾淨'}</div>`}).join('');
  $('l-belt').innerHTML=Array.from({length:L.slots},(_,i)=>`<button data-n="${i}" class="${b[i]?'':'e'}" aria-label="第 ${i+1} 格：${b[i]||'空'}">${b[i]||'空'}</button>`).join('');
  $('l-ms').innerHTML=L.ms.map(m=>`<button data-m="${m}" ${b.includes(m)||b.length>=L.slots?'disabled':''}>${m}</button>`).join('');$('l-run').disabled=!b.length}
 const edit=f=>{DeckTime.clear(tm);R=null;f();draw();say('壓扁的占 1 格，沒壓的占 2 格。有些東西不能碰某些機器。')};
 $('l-ms').onclick=e=>{const m=e.target.dataset.m;if(m)edit(()=>D.b.push(m))};$('l-belt').onclick=e=>{const i=e.target.dataset.n;if(i!==undefined&&D.b[i])edit(()=>D.b.splice(+i,1))};$('l-clr').onclick=()=>edit(()=>D.b=[]);
 $('l-run').onclick=()=>{DeckTime.clear(tm);R=runLine(L,D.b);show=0;D.try++;const go=()=>{show++;draw();const o=R.out[show-1];tone(o.ok?700:160,.1,o.ok?'triangle':'sawtooth',.05);if(show<R.out.length)tm=DeckTime.after(go,calm?0:420);else if(R.good>=L.need){say('全部送對！','win');tm=DeckTime.after(()=>App.result({stars:3,title:'流水線順利運轉！',text:`試了 ${D.try} 次就找到順序。`}),900)}else say(`送對 ${R.good} 件，看看每件東西發生了什麼事。`,'bad')};say('輸送帶運轉中…');go()};
 return{open(x,old){l=x;L=LINE[x.n];D=old||{b:[],try:0};R=null;$('l-t').textContent=x.t;draw();say('壓扁的占 1 格，沒壓的占 2 格。有些東西不能碰某些機器。')},save:()=>D,close(){DeckTime.clear(tm)}}})();
