// ===== 疊疊回收桶：關卡與畫面 =====
const STACK={
 1:{cols:'ppnc,nccc,ppnn,',best:9},2:{cols:'nnpc,nCpp,CPcn,',best:15,sink:1},3:{cols:'pBnc,pbbn,Pccn,bCPn,',best:20,sink:1},
 6:{cols:'Bnpc,BbCp,Pxxc,pcnb,',best:24,sink:1,cut:1},7:{cols:'dCzc,ncbn,cppB,BBxt,fppx,',best:25,sink:1,cut:1,junk:1},
 8:{cols:'bfPp,ndgC,PxbP,zcgc,Gxtg,nbBc,',best:30,sink:1,cut:1,junk:1,veil:['0,0','0,1','1,1','2,0','2,1','3,0','4,1','5,0','5,1']}};
const Stack=(()=>{const NM={n:'報紙',m:'壓平紙箱',b:'紙餐盒',p:'寶特瓶',c:'鋁罐',g:'玻璃罐',x:'貼膠帶紙箱',t:'衛生紙',f:'塑膠叉',d:'沾湯汁塑膠袋',z:'電池'},IC={n:'news',m:'flat',b:'box',p:'pet',c:'can',g:'glass',x:'carton',t:'tissue',f:'fork',d:'dbag',z:'bat'};
 const nm=x=>(sState(x)==='dirty'?'沒清的':'')+NM[x.toLowerCase()],pic=x=>icon(IC[x.toLowerCase()],sState(x)==='dirty'?'dirty':sState(x)==='tape'?'tape':'');
 let L,D,sel=null,S,busy=false,over=false;
 const at=i=>i==='s'?S.sink:i==='k'?S.cut:sTop(S.cols[i]);
 const calc=()=>D.mv.reduce(sApply,sParse(L)),steps=()=>D.mv.length+D.miss;
 function say(t,c=''){$('s-msg').textContent=t;$('s-msg').className='msg '+c}
 function draw(){S=calc();S.cols.forEach((c,i)=>D.min[i]=Math.min(D.min[i],c.length));
  {const n=steps(),c=D.used?Math.min(2,n<=L.best+9?2:1):n<=L.best+3?3:n<=L.best+9?2:1,lim=L.best+(c===3?3:9);$('s-n').className='meter s'+c;$('s-n').innerHTML=`<b>${n}</b> 步<i><u style="width:${c===1?100:Math.max(0,1-n/lim)*100}%"></u></i><span aria-label="目前可拿 ${c} 顆星">${[1,2,3].map(k=>App.star(k<=c,22)).join('')}</span><small>${c===1?'慢慢來':`${c===3?"三星":"二星"}尚餘 ${lim-n} 步`}</small>`}$('s-cols').parentNode.style.setProperty('--sr',(L.sink||L.cut?1:0)+(L.junk?1:0));$('s-cols').style.setProperty('--n',S.cols.length);
  $('s-cols').innerHTML=S.cols.map((c,i)=>{const done=sDone(c);return `<button class="col${sel===i?' on':''}${done?' done':''}" data-i="${i}" aria-label="第 ${i+1} 桶，由下到上：${c.map((x,r)=>veil(i,r)?'蓋住的東西':nm(x)).join('、')||'空的'}">${c.map((x,r)=>veil(i,r)?'<span class="t veil">？</span>':`<span class="t">${pic(x)}</span>`).join('')}</button>`}).join('');
  const slot=(k,n,x,svg)=>`<button class="slot${sel===k?' on':''}" data-i="${k}"><span class="t">${x?pic(x):svg}</span><span>${x?NM[x]+'好了':n}</span></button>`;
  $('s-slots').innerHTML=(L.sink?slot('s','沖洗槽',S.sink,wrap(TW.wash,72)):'')+(L.cut?slot('k','拆解台',S.cut,wrap(TW.cut,72)):'')+(L.junk?slot('j','一般垃圾','',wrap(TW.grab,72))+slot('z','電池盒','',icon('bat')):'');
  $('s-undo').disabled=!D.mv.length;$('s-hint').textContent=`提示 ${D.hint}`;$('s-hint').disabled=!D.hint}
 const veil=(i,r)=>L.veil&&L.veil.includes(i+','+r)&&r<D.min[i]-1;
 const box=i=>{const e=document.querySelector(`#v-stack [data-i="${i}"]`);const t=e.querySelectorAll('.t'),q=(typeof i==='number'?t[t.length-1]:t[0])||e;return q.getBoundingClientRect()};
 function fly(a,b,x,then){if(calm)return then();const p=box(a),c=document.querySelector(`#v-stack [data-i="${b}"]`).getBoundingClientRect(),n=typeof b==='number'?S.cols[b].length:0,h=c.height/4,tx=typeof b==='number'?c.left+c.width/2:c.left+26,ty=typeof b==='number'?c.bottom-h*(n+.5):c.top+c.height/2;
  const g=document.createElement('div');g.className='flyer';g.innerHTML=pic(x);g.style.cssText=`left:${p.left+p.width/2-24}px;top:${p.top+p.height/2-24}px`;document.body.append(g);const src=document.querySelector(`#v-stack [data-i="${a}"]`).querySelectorAll('.t');const s0=src[typeof a==='number'?src.length-1:0];if(s0)s0.style.visibility='hidden';busy=true;
  const an=g.animate([{transform:'none'},{transform:`translate(${(tx-p.left-p.width/2)/2}px,${Math.min(0,ty-p.top)-46}px) scale(1.12)`,offset:.5},{transform:`translate(${tx-p.left-p.width/2}px,${ty-p.top-p.height/2}px)`}],{duration:230,easing:'ease-in-out'});const end=()=>{if(!g.isConnected)return;g.remove();busy=false;then()};an.onfinish=end;DeckTime.after(end,400)}
 function tap(i){if(busy||over)return;
  if(sel===null){const x='jz'.includes(i)?'':at(i);if(!x)return say(i==='j'||i==='z'?'先選一桶，再點這裡。':'這裡是空的，先選有東西的。');if(typeof i==='number'&&sDone(S.cols[i]))return say('這桶完成了。');sel=i;draw();tone(440,.06);
   const t=sState(x);return say(`${nm(x)}，`+(t==='dirty'?'要先進沖洗槽。':t==='tape'?'要先上拆解台。':L.junk&&(t==='junk'||t==='bat')?'該放哪裡？':'要放哪裡？'))}
  const a=sel;sel=null;if(a===i){draw();return say('放回去了。')}const x=at(a),err=sLegal(S,a,i);
  if(err){if((i==='j'||i==='z')){D.miss++}draw();tone(150,.15,'sawtooth',.03);return say(err+((i==='j'||i==='z')?'，多算一步。':'。'),'bad')}
  fly(a,i,x,()=>{D.mv.push([a,i]);const was=typeof i==='number';draw();tone(i==='s'?700:i==='k'?520:600,.09,'triangle',.05,i==='s'?1100:800);
   if(sWon(S)){over=true;say('全部分好了！','win');const n=steps(),s=D.used?Math.min(2,n<=L.best+9?2:1):n<=L.best+3?3:n<=L.best+9?2:1;DeckTime.after(()=>App.result({stars:s,text:`用了 ${n} 步，最少可以 ${L.best} 步。`+(D.used&&n<=L.best+3?'這次用了提示，最多兩顆星。':s<3?`${L.best+3} 步內可以拿三顆星。`:'')}),650);return}
   if(was&&sDone(S.cols[i])){tone(880,.2,'triangle',.06,1320);say(`${sGrp(S.cols[i][0])==='n'?'紙類':NM[sGrp(S.cols[i][0])]}收滿一桶！`,'win')}
   else if(i==='s')say('洗乾淨了，點沖洗槽拿起來。');else if(i==='k')say('膠帶拆掉了，現在和報紙同一類。');else if(i==='j')say(`對，${nm(x)}不能回收。`,'win');else if(i==='z')say('對，電池要單獨收。','win');
   else if(!sMoves(S).length)say('沒有地方可以放了，退幾步試試。','bad');else say('')})}
 $('v-stack').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){const i=b.dataset.i;tap(isNaN(i)?i:+i)}});
 $('s-undo').onclick=()=>{if(busy||over)return;D.mv.pop();sel=null;draw();say('退了一步。')};$('s-re').onclick=()=>{if(busy)return;D.mv=[];D.miss=0;over=false;sel=null;draw();say('重新開始。')};
 $('s-hint').onclick=()=>{if(busy||over)return;sel=null;const p=sSolve(S,1.6,60000);draw();if(p===null)return say('這個局面已經解不開，退幾步再試。這次不扣提示。','bad');if(!p)return say('這個局面太複雜，先退幾步再問。');if(!D.used&&!confirm('要看下一步嗎？本局使用提示後最高兩星。'))return;D.hint--;D.used=1;draw();const[a,b]=p[0],w=x=>({s:'沖洗槽',k:'拆解台',j:'一般垃圾桶',z:'電池盒'})[x]||`第 ${x+1} 桶`;say(`還有一條 ${p.length} 步的解法。試試把${w(a)}的東西移到${w(b)}。`)};
 return{open(l,old){L=STACK[l.id];D=old||{mv:[],miss:0,hint:3,used:0,min:sParse(L).cols.map(c=>c.length)};sel=null;over=busy=false;$('s-t').textContent=`第 ${l.id} 關　${l.t}`;draw();say('選一桶，拿起最上面的東西。')},save:()=>D}})();
