// 連線層：目前用這個頁面的共用資料庫（要登入 Claude）。
// 之後要給學生免登入使用，只要換掉 open() 傳回的 get / set / watch / del 四個函式。
const PAGE='https://claude.ai/artifact/HoJAidirbpNF5eCjkqDhEm';
const NET={async open(){if(window.KAVNET)return window.KAVNET;if(!window.claude||!window.claude.use)return null;const db=await Promise.race([window.claude.use('db').catch(()=>null),new Promise(r=>DeckTime.after(()=>r(null),15000))]);if(!db)return null;
 const Q={};// 同一份文件一次只寫一筆
 const chain=(p,f)=>Q[p]=(Q[p]||Promise.resolve()).catch(()=>{}).then(()=>f().catch(async e=>{if(e&&e.code==='unavailable'){await new Promise(r=>DeckTime.after(r,400+Math.random()*600));return f()}throw e}));
 return{get:async p=>{const s=await db.doc(p).get();return s.exists?s.data():null},set:(p,d)=>chain(p,()=>db.doc(p).set(d)),del:p=>chain(p,()=>db.doc(p).delete()),watch:(p,f,er)=>db.doc(p).onSnapshot(s=>f(s.exists?s.data():null),er||(()=>{}))}}};
// 別台裝置傳來的內容一律當文字處理
const clean=x=>typeof x==='string'?x.slice(0,400).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'):Array.isArray(x)?x.slice(0,60).map(clean):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).slice(0,40).map(([k,v])=>[clean(k),clean(v)])):x;
const DEV=(()=>{let d;try{d=localStorage.getItem('kav-dev')}catch(e){}if(!d){d='d'+Math.random().toString(36).slice(2,12);try{localStorage.setItem('kav-dev',d)}catch(e){}}return d})();
const seatOk=i=>[0,1,2,3].includes(i);
