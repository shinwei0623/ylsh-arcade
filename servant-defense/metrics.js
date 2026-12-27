const api='https://uaszbgrmozxdubudsyha.supabase.co/rest/v1/rpc/',apikey='sb_publishable_OilxrCPykjUmHaM-Dw-_EA_LpVTPDLB';
export async function rpc(name,data){
 const r=await fetch(api+name,{method:'POST',cache:'no-store',referrerPolicy:'no-referrer',keepalive:name==='servant_track',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!r.ok)throw Error(r.status===403||r.status===401?'查閱碼錯誤或沒有權限':'服務暫時無法使用 '+r.status);
 if(name==='servant_report')return r.json()
}
const games=new WeakMap(),queue=new Map(),busy=new Set(),prefix='sd.skill.v1.',pref='sd.noStats';
export function enabled(){try{return localStorage.getItem(pref)!=='1'&&!!crypto.randomUUID}catch{return false}}
export function consent(on){
 try{localStorage.setItem(pref,on?'0':'1');if(!on){queue.clear();for(const k of Object.keys(localStorage))if(k.startsWith(prefix))localStorage.removeItem(k)}}catch{}
}
async function send(id){
 if(busy.has(id)||!enabled())return;
 const row=queue.get(id);if(!row)return;
 busy.add(id);
 try{
  await rpc('servant_track',row);
  if(queue.get(id)===row){
   queue.delete(id);
   try{if(localStorage.getItem(prefix+id)===JSON.stringify(row))localStorage.removeItem(prefix+id)}catch{}
  }
 }catch{}finally{busy.delete(id);if(queue.has(id)&&queue.get(id)!==row)send(id)}
}
function save(g,t,s='open'){
 const entry=games.get(g)?.draws.get(t);if(!entry||!enabled())return;
 const row={...entry,k:t.skill||null,n:t.triggers||0,s};
 queue.set(row.d,row);try{localStorage.setItem(prefix+row.d,JSON.stringify(row))}catch{}
 send(row.d)
}
export function offer(g,t){
 if(!enabled()||t.skill||!t.offers)return;
 if(!games.has(g))games.set(g,{r:crypto.randomUUID(),draws:new Map()});
 const game=games.get(g);
 if(game.draws.has(t))return;
 game.draws.set(t,{d:crypto.randomUUID(),r:game.r,l:g.level.id,p:!!g.practice,o:t.offers.slice()});save(g,t)
}
export function pick(g,t){save(g,t)}
export function settle(g,s){
 const game=games.get(g);if(!game)return;
 for(const t of game.draws.keys())save(g,t,s);
 games.delete(g)
}
export function retry(){
 if(!enabled())return;
 try{for(const k of Object.keys(localStorage))if(k.startsWith(prefix)){
  const a=JSON.parse(localStorage.getItem(k));
  if(a?.d&&prefix+a.d===k&&!queue.has(a.d))queue.set(a.d,a)
 }}catch{}
 for(const id of queue.keys())send(id)
}
