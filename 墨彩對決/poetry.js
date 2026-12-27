const Poetry=(()=>{
 const paths=[
 ['奔流','李白〈將進酒〉','黃河之水天上來，奔流到海不復回','堆出水勢，再一次傾瀉。','同時消兩行以上，追加 6 傷害。'],
 ['疊字','李清照〈聲聲慢〉','尋尋覓覓，冷冷清清，淒淒慘慘戚戚','像疊字一樣，兩次用相同的節奏收尾。','兩次消行數相同，加 35 靈感。中間可以堆疊。'],
 ['旋渦','梵谷《星夜》','夜空的筆觸捲成一圈圈旋渦。','讓方塊轉動，呼應畫中的流動感。','以轉過方向的方塊消行，獲得 4 秒減傷。']
 ]
 function trigger(id,n,last,turned){return n>0&&[n>=2,n===last,turned][id]}
 function choose(){
  return new Promise(resolve=>{
   const el=document.getElementById('ov')
   el.hidden=false;el.scrollTop=0
   el.innerHTML='<div class="box"><h2>詩畫流派 · 選一種打法</h2><p>這一局，讓作品決定你怎麼排方塊。</p>'+paths.map(([name,who,line,why,how],i)=>`<button data-path="${i}" style="width:100%;text-align:left;padding:12px;margin:5px 0;border-left:6px solid ${['#3981bc','#b54460','#cc9823'][i]};background:#fff9e9;color:#302736;border-radius:8px;white-space:normal;line-height:1.55;height:auto"><b>${name}　${who}</b><br>${line}<br><small>${why}</small><br><b>${how}</b></button>`).join('')+'<button id="normal">使用一般規則</button></div>'
   el.querySelectorAll('button').forEach(b=>b.onclick=()=>{el.hidden=true;resolve(b.id?-1:Number(b.dataset.path))})
  })
 }
 return {paths,trigger,choose}
})()
