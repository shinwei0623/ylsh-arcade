export const games=[
['eco','校園回收十關','益智策略','把午餐後的回收角整理乾淨，再調度全校人力迎戰園遊會。','先點一桶，再點空桶或同類。第 2 關起，髒瓶要先沖洗。','#77e4ab','♻'],
['ink','墨彩對決','方塊競技','讓詩人和畫家組隊。排滿一行，替你的隊伍攢下反擊的靈感。','選三位作者出戰。滑動方塊、消行集氣，對方出招時留意破招題。','#ff906f','墨'],
['note','音符守護者','音樂冒險','拾取碎片，裝備三首樂譜。用慢板拖住默靈，趁休止符看清下一個音。','拖曳探索，接近村民再交談。若畫面不順，可在選項換回點陣地圖。','#83caff','♫'],
['land','噶瑪蘭尼亞','歷史桌遊','四群人，共用一片蘭陽平原。下次在渡口相遇，你會伸手還是握拳？','單人與三名電腦對戰。先試 8 回合，選走得較近的骰子，留下行動力。','#ffc75f','山'],
['thread','線的另一端','互動故事','房間裡的東西怎麼也搬不完。牆上的傳聲筒，剛才是不是動了？','直式遊玩。甩開雜物，留意發亮的物件。全程不會使用麥克風。','#ffa4c5','蝶'],
['river','抓住-雅博渡口','聖經敘事','河邊的夜還很長。直到破曉，你能抓住最後一絲力氣嗎？','跟著提示抓握與閃避。後段要輪流讓雙手休息，看見警告再一起抓。','#b5a0ff','月'],
['star','閃閃造型師','創意換裝','先挑戰六款隨機小遊戲賺取預算，再採買精品服飾、搭配造型，完成星光通告。','通告前輪流挑戰三消、轉珠等六種小遊戲。賺取金幣後搭配服飾，爭取三星評價。','#f6e67d','★'],
["servant","服事大作戰","策略塔防","主日快開始了，音控卻出包！調度九組同工，從迎賓一路守到百週年。","點＋部署同工，升到三級挑選技能。","#77e5e0","✚"],
["wing","折翼之後","水墨武俠","從雨巷走進命運的裂縫。配置行囊、閃避與做出抉擇，讓每場任務改變結局。","直式遊玩，左右拖曳移動；關卡前配置裝備，戰鬥時點影步或器具。","#c4b6a0","羽"]
].map(([id,name,genre,intro,tip,color,mark])=>({id,name,genre,intro,tip,color,mark}))
export function read(k:string){try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return {}}}
export function write(k:string,v:unknown){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
export function progress(id:string){
const r=read('deck-'+id)
switch(id){
case 'servant':{const stars=Object.values<number>(read('servantDefense.v1').stars||{}).filter(v=>v>0);return stars.length+'/24 關 · '+stars.reduce((a,b)=>a+b,0)+' 星'}
case 'eco':{const fair=read('eco-fair-2');const stars=Object.values<number>(read('recycle10-v1').stars||{});return [stars.length?stars.length+'/10 關 · '+stars.reduce((a,b)=>a+b,0)+' 星':'',fair.day?'園遊會 '+fair.day+'/6 天':''].filter(Boolean).join('　')}
case 'star':{const v=read('starstylist-shoujo-v03'),s=v.v===1?v:read('starstylist-v1');return s.made?Object.keys(s.done||{}).length+' 份通告 · '+(s.album?.length||0)+' 張封面':''}
case 'note':{const s=read('guardian-1');const v=read('isles-v1');return [s.map?'旅程等級 '+s.lv:'',v.fr?'樂譜 '+v.fr.reduce((a:number,b:number)=>a+b,0)+' 片':''].filter(Boolean).join(' · ')}
case 'land':{const s=read('kavalania-3').s;return s?'第 '+(s.act+1)+' 幕存檔':r.result||''}
default:return r.result||''
}}
