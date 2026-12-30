(function(root){
'use strict';
function build(D){
 const d=(t)=>'museum.html?view=teacher&id='+encodeURIComponent(t.id);
 const img=(id,extra={})=>Object.assign({kind:'photo',asset:id,year:D.assets[id].year,title:D.assets[id].title,desc:'原始畢冊照片。',source:D.assets[id].source},extra);
 const common=[
 img('now1',{title:'老師，早。',desc:'走到校門口，這聲招呼還是和從前一樣。',year:2026}),
 ...D.pairs.slice(0,2).map(p=>({kind:'pair',pair:p.id,asset:p.now,year:p.oldTerm+1912,title:p.name,desc:p.note,source:'校園共用史料・不同視角'})),
 img('trees',{title:'下課了，走樹蔭這邊。',desc:'去的時候趕著上課，回來才有空慢慢走。',year:2026}),
 ...D.pairs.slice(2).map(p=>({kind:'pair',pair:p.id,asset:p.now,year:p.oldTerm+1912,title:p.name,desc:p.note,source:'校園共用史料・不同視角'})),
 img('window',{title:'還記得你坐哪一排嗎？',desc:'靠窗的同學一轉頭，就看得見這片天。',year:2026}),
 {kind:'finish',year:2027,title:'老師，換我們點名了。',desc:'翻翻名錄，找找當年喊你名字的老師。',source:'宜中八十五週年・共用篇'}];
 function personal(t){
  const records=[];
  for(const cId of t.cohorts){const c=D.byClass[cId];if(!c)continue;
   if(c.assets?.length){let primary=c.assets[0];records.push(img(primary,{year:c.year,title:c.title,desc:c.body,source:c.roleSource||D.assets[primary].source,detailUrl:'museum.html?view=class&id='+encodeURIComponent(c.id),additional:c.assets.slice(1),cohort:c.id}));
    for(const a of c.assets.slice(1)){const x=D.assets[a];if(x.kind==='班級合照'||x.kind==='班級活動')records.push(img(a,{year:c.year,title:x.title,desc:'與前一張照片來自同一屆 '+c.no+' 班。',source:x.source,cohort:c.id,detailUrl:'museum.html?view=class&id='+encodeURIComponent(c.id)}))}
   }else records.push({kind:'record',year:c.year,title:c.title,record:c.no+' 班導師',desc:'目前核對到該屆導師記錄，未找到確認的班級合照。',source:(c.roleSource||D.assets[c.evidence?.[0]]?.source||'原畢冊導師記錄'),detailUrl:'museum.html?view=class&id='+encodeURIComponent(c.id)});
  }
  for(const f of t.facts||[])records.push({kind:'record',year:f.year,title:f.role,record:f.role,desc:'目前館藏核對到的教師資料。',source:f.source});
  for(const wId of t.works||[]){const w=D.works[wId];records.push(img(w.id,{year:w.year,title:w.title,desc:w.desc,source:D.assets[w.id].source,detailUrl:w.url}))}
  records.sort((a,b)=>a.year-b.year);
  return [...records,{kind:'finish',year:2027,title:'謝謝您，'+t.name+'老師。',record:'宜中八十五',desc:'校慶那天，想請您再和我們拍張照。這回，換我們來排椅子。',source:'校慶創作邀請・非真實校友留言',detailUrl:d(t)}];
 }
 return {common,personal,teachers:D.firstTen.map(id=>D.byTeacher[id]),museumUrl:d}
}
if(typeof module==='object'&&module.exports)module.exports=build;else root.WALKWAY=build(root.MUSEUM);
})(typeof globalThis==='object'?globalThis:this);
