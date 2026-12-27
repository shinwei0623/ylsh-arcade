import {rpc} from './metrics.js';
import {summarize} from './stats.js';
import {UNITS,LEVELS} from './data.js?v=23';
import {pools,catalog} from './talents.js?v=26';
import {gifts} from './ministry.js';
const $=id=>document.getElementById(id),fmt=n=>n==null?'—':(100*n).toFixed(1)+'%',delta=n=>n==null?'—':(n>0?'+':'')+(n*100).toFixed(1)+' 個百分點';
let code='',data,visible=[],seq=0;
for(const u of UNITS)$('team').add(new Option(u.name,u.id));
for(const l of LEVELS)$('level').add(new Option(l.id+' '+l.name,l.id));
function render(){
 if(!data)return;
 const rows=data.rows.filter(r=>!+$('level').value||r.lvl===+$('level').value);
 visible=UNITS.filter(u=>!$('team').value||u.id===$('team').value).flatMap(u=>(pools[u.id]||Object.keys(gifts)).map(k=>({team:u.name,name:(catalog[k]||gifts[k])[0],...summarize(rows,k)})));
 const score=x=>({cold:!x.shown?5:(x.decisions<30?2:0)+(x.decisions?x.chosen/x.decisions:1),popular:-(x.share??-1),effect:-(x.effect??-2),trigger:x.rate??2})[$('sort').value];
 visible.sort((x,y)=>score(x)-score(y)||y.shown-x.shown);
 $('note').textContent=!rows.length?'此範圍尚無實戰樣本。':visible.filter(x=>x.flag==='零人次選用').length+' 項達零選用門檻，'+visible.filter(x=>x.flag==='低選用').length+' 項低選用。';
 $('cards').innerHTML=visible.map(x=>`<article><em class="${x.decisions>=30&&x.chosen/x.decisions<.15?'low':''}">${x.flag}</em><small>${x.team}</small><h2>${x.name}</h2><div class="metrics"><div>選取<b>${fmt(x.share)}</b></div><div>觸發<b>${fmt(x.rate)}</b></div><div>通關<b>${fmt(x.win)}</b></div></div><div class="bar"><i style="width:${100*x.share}%"></i></div>出現 ${x.shown} · 已決定 ${x.decisions} · 選用 ${x.chosen}<br>結算 ${x.completed} · 曾觸發 ${x.activated} · 通關 ${x.wins}<br><b>同關通關差　${delta(x.effect)}</b><small>選用 ${x.a} 筆 ／ 改選 ${x.b} 筆　${Math.min(x.a,x.b)<20?'樣本不足':''}<br>觸發共 ${x.times} 次 · 發動後通關 ${x.activewins} 場</small></article>`).join('')
}
async function update(){
 const n=++seq;$('msg').textContent='讀取中…';data=null;visible=[];$('cards').replaceChildren();$('note').textContent='';$('totals').replaceChildren();
 try{
 const d=await rpc('servant_report',{code,days:+$('days').value,mode:$('mode').value});
 if(n!==seq)return;data=d;$('login').hidden=true;$('report').hidden=false;
 $('msg').textContent='最近曝光　'+(d.last?new Date(d.last).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}):'尚無資料');
 $('totals').innerHTML=`<div>有選單場次<b>${d.runs}</b></div><div>已結算場次<b>${d.done}</b></div><div>三選一<b>${d.draws}</b></div>`;render()
 }catch(e){if(n===seq)$('msg').textContent='無法取回資料，請確認網路及查閱碼。'}
}
$('login').onsubmit=e=>{e.preventDefault();code=$('code').value.trim();$('code').value='';update()};
$('mode').onchange=$('days').onchange=$('refresh').onclick=update;
$('level').onchange=$('sort').onchange=$('team').onchange=render;
$('exit').onclick=()=>{seq++;code='';location.reload()};
$('csv').onclick=()=>{
 if(!visible.length)return;
 const lines=['小隊,技能,出現,已決定,選用,被選率,結算,曾觸發,觸發率,發動次數,通關,通關率,選用樣本,改選樣本,同關通關差,狀態',...visible.map(x=>[x.team,x.name,x.shown,x.decisions,x.chosen,fmt(x.share),x.completed,x.activated,fmt(x.rate),x.times,x.wins,fmt(x.win),x.a,x.b,delta(x.effect),x.flag].join(','))];
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download=['服事技能',$('mode').value,$('days').value,$('level').value].join('-')+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
