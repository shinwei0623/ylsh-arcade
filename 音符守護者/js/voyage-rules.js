const Isles=(()=>{
const zones=[
 ['弦月港','潮汐','小奏在空琴箱裡找到一封信。「別把安靜當成消失。請替我收回海上的聲音。」落款只有一道休止符。','港口的低音鐘響了。船夫說，寫信的人曾把自己的聲音分成五份。','潮音蟹','斷弦鯨','#548a76','#27556e','oak0','cot'],
 ['銅管林','呼吸','林中所有號角都在喊同一個音。號手的日記寫著，越害怕被忘記，越不敢停下來換氣。','你讓號手先聽完風聲，林間才終於有了第二個聲部。','銅鈴蜂','逆風號角','#898c4b','#385756','lime0','brk'],
 ['白鍵雪原','間隔','只有腳印，沒有腳步聲。孩子把音符刻在冰上，希望春天永遠不要來。','冰裂的聲音成了節拍。孩子決定把冰上的旋律教給別人，留住它。','霜拍兔','冰晶定音鼓','#b7cfdf','#587b9c','pine1','alp'],
 ['逆拍工坊','自由','工匠照著鐘擺複製了每個人，卻複製不了猶豫。你在齒輪中找到一小段沒有對齊的手稿。','你留下那個切分音。工匠打開暗門，裡面藏著一支沒有指揮的樂團。','齒輪鼴','節拍機甲','#ad765f','#55425e','pink0','tim'],
 ['星譜天台','合奏','原來，署名休止符的是樂團裡那位總在數空拍的打擊手。今晚他終於要敲第一下。','最後一拍，你沒有搶先。打擊手敲響了星鐘。五座島輪流回答，連停頓也成了音樂。你把五封信放回琴箱，繼續尋找失落的樂譜。','星塵鴞','無聲指揮家','#635d95','#30325d','grey0','hall']
]
const gear=[
 ['木弦琴','銅管號','冰晶豎琴','逆拍電吉他','星海管風琴'],
 ['譜號髮帶','號角冠','冰鈴耳罩','齒輪節拍帽','星音耳機'],
 ['五線披肩','共鳴銅甲','弦絲斗篷','鼓皮背心','交響禮服'],
 ['軟木舞鞋','響板靴','雪鈴靴','踏板鞋','旋律舞靴'],
 ['調音叉','袖珍節拍器','松香盒','錄音筒','指揮棒']]
const slots=['樂器武器','頭飾','護甲','步履','工具'],colors=['#ffc760','#fb976f','#85ebed','#fc91c2','#d4b2ff']
const base=[6,16,15,19,21,27]
const skills=[
 ['撥弦斬','攻擊',2,0,1,0,'以琴弦割開雜音'],
 ['搖籃歌','回復',2,0,1,1,'補充生命，同時奏出反擊'],
 ['弱音符','狀態',3,0,1,2,'短時間內受到的傷害減半'],
 ['山王重拍','攻擊',4,3,3,2,'砸下重音，清除場上飛行物'],
 ['晨光和聲','回復',4,5,2,2,'淨化雜音並回復生命'],
 ['輪唱結界','狀態',4,7,2,3,'吸收傷害，並短時間內提高攻擊力']]
const req=i=>[2,2,3,4,4,4][base.indexOf(i)]||4
const fresh=()=>({ver:1,fr:Array(50).fill(0),gear:[0,0,0,0,0],bag:[0,5,10,15,20],wins:[0,0,0,0,0],boss:[],xp:0,dust:0,drinks:2,focus:6,score:6,trio:[6,16,15],trained:[],rank:[0,0,0,0,0,0],zone:0,pos:[1,7],found:[],dead:[],seen:[],ear:false,book:[],muted:false})
const types=['攻擊','輔助','狀態']
const groups=[[1,2,6,7,9,11,18,20,22,26,28,30,32,35,38,42,46],[0,3,4,8,12,14,16,17,19,21,23,29,31,34,36,40,43,45,49]]
const type=i=>groups[0].includes(i)?0:groups[1].includes(i)?1:2
function normalize(s){
 const valid=i=>Number.isInteger(i)&&i>=0&&i<50
 const order=Array.isArray(s.trio)&&s.trio.includes(s.score)?s.trio:[s.score,6,16,15]
 s.trio=[...new Set([...order,6,16,15].filter(valid))].slice(0,3)
 if(!s.trio.includes(s.score))s.score=s.trio[0];return s
}
function equip(s,pos,i){
 if(!Number.isInteger(pos)||pos<0||pos>2||!Number.isInteger(i)||i<0||i>=50)return false
 const was=s.trio.indexOf(i)
 if(was!==-1)s.trio[was]=s.trio[pos]
 s.trio[pos]=i;s.score=i;return true
}
const synergy=(s,i)=>2*s.fr[i]+(s.fr[i]===req(i)?5:0)
const voice=(s,i)=>[5,4,3][type(i)]+synergy(s,i)+Math.floor(s.fr.reduce((a,b)=>a+b,0)/12)
function stats(s){
 const n=s.fr.reduce((a,b)=>a+b,0),lv=Math.min(30,1+Math.floor((Math.sqrt(1+s.xp/5)-1)/2)),[w,h,c,k,t]=s.gear
 const sets=s.fr.filter((x,i)=>x>=req(i)).length
 const hp=105+lv*12+c*21+k*6,atk=10+lv*2+w*5+Math.floor(n/6)
 const resonance=s.trio.reduce((n,i)=>n+synergy(s,i),0)
 const p=skills.map((_,i)=>[16,24,12,44,54,38][i]+n+resonance+lv*2+Math.floor(n/5)*s.rank[i]+s.rank[i]*10+([0,3].includes(i)?w:h)*4+sets)
 return {n,resonance,lv,hp,atk,p,sets,def:2*c+k,mp:5+Math.floor(h/2)+Math.floor(lv/8),bonus:t*3+k*2,need:20*lv*(lv+1)}
}
function grant(s,n){
 const loot={}
 for(let j=0;j<n;j++){
 let k=[s.focus,...base,...s.fr.map((_,i)=>i)].find(i=>s.fr[i]<req(i))
 if(k===undefined){s.dust+=2;continue}
 s.fr[k]++;loot[k]=(loot[k]||0)+1
 if(s.fr[k]===req(k))s.focus=[...base,...s.fr.map((_,i)=>i)].find(i=>s.fr[i]<req(i))??k
 }
 return Object.entries(loot).map(([i,n])=>Library50[i].name+' +'+n+'（'+s.fr[i]+'/'+req(+i)+'）').join('、')||'全曲修復 · 獲得調音粉'
}
function learn(s,i){
 if(!skills[i]||s.fr[base[i]]<skills[i][2]||stats(s).lv<skills[i][3])return false
 if(!s.trained.includes(i)){s.trained.push(i);return true}
 const cost=(s.rank[i]+1)*6
 if(s.rank[i]>=3||s.dust<cost)return false
 s.dust-=cost;s.rank[i]++;return true
}
function equipment(s,z){
 const choices=gear.flatMap((r,i)=>r.map((_,j)=>i*5+j)).filter(i=>i%5<=Math.min(4,z+1)&&!s.bag.includes(i))
 if(!choices.length){s.dust+=4;return '重複裝備分解 · 調音粉 +4'}
 const id=choices[Math.floor(Math.random()*choices.length)];s.bag.push(id);return gear[Math.floor(id/5)][id%5]
}
return {type,types,normalize,equip,voice,synergy,zones,gear,slots,colors,base,skills,req,fresh,stats,grant,learn,equipment}
})()
