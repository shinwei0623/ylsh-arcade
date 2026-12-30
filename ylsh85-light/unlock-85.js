(()=>{
'use strict';
const enc=new TextEncoder(),dec=new TextDecoder(),slot='ylsh85.temp.v1',form=document.querySelector('form'),msg=form.querySelector('p'),pass=form.querySelector('input'),button=form.querySelector('button'),net=window.fetch.bind(window);
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(p){
 const material=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:decode('VSNhazjvmrroc3rTHhCmjQ=='),iterations:600000,hash:'SHA-256'},material,256))
}
function forget(){try{sessionStorage.removeItem(slot)}catch{}}
async function enter(saved){
 button.disabled=true;msg.textContent='正在核對密碼…';let verified=false;
 try{
 const raw=saved?decode(saved.key):await derive(pass.value);pass.value='';
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 async function read(id){
  let response=await net('vault/'+id+'.bin',{signal:AbortSignal.timeout(60000)});
  if(!response.ok)throw Error('network');
  let b=new Uint8Array(await response.arrayBuffer());
  return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:enc.encode(id)},key,b.subarray(12))
 }
 let {pack,n}=JSON.parse(dec.decode(await read('enter')));verified=true;
 const until=saved?saved.until:Date.now()+1800000;
 try{sessionStorage.setItem(slot,JSON.stringify({until,key:btoa(String.fromCharCode(...raw))}))}catch{}
 raw.fill(0);
 let chunks=[],count=0;
 msg.textContent='正在開啟長廊…';
 await Promise.all(Array.from({length:n},async(_,i)=>{chunks[i]=await read('p'+i);msg.textContent='正在開啟長廊　'+(++count)+' / '+n}));
 const all=new Blob(chunks),url=Object.create(null),page=location.pathname.split('/').pop()||'index.html';
 const resolve=s=>url[s.split('?')[0]]||s;
 const rewrite=s=>String(s).replace(/((?:src|poster|href)=["']|url\(["']?)([\w./?=-]+)(?=["')])/g,(_,prefix,f)=>prefix+resolve(f));
 for(let [f,start,len] of pack)if(/\.(jpg|m4a|js)$/.test(f))url[f]=URL.createObjectURL(all.slice(start,start+len,f.endsWith('.js')?'text/javascript':f.endsWith('.jpg')?'image/jpeg':'audio/mp4'));
 let html;
 for(let [f,start,len] of pack)if(f===page||f.endsWith('.css')){
  let source=await all.slice(start,start+len).text();
  if(f===page)html=rewrite(source);else url[f]=URL.createObjectURL(new Blob([rewrite(source)],{type:'text/css'}))
 }
 if(!html)throw Error('page');
 function patch(proto,name,fn){
  const d=Object.getOwnPropertyDescriptor(proto,name);if(!d?.set||!d.configurable)return;
  Object.defineProperty(proto,name,{...d,set(value){d.set.call(this,fn(String(value)))}})
 }
 patch(HTMLImageElement.prototype,'src',resolve);patch(Element.prototype,'innerHTML',rewrite);patch(CSSStyleDeclaration.prototype,'backgroundImage',rewrite);
 window.fetch=async(input,opts)=>typeof input==='string'&&/^clips\/(long|short)\d\d$/.test(input)?new Response(await read(input.slice(6))):net(typeof input==='string'?resolve(input):input,opts);
 document.open();document.write(rewrite(html));document.close();
 const lock=()=>{forget();location.reload()};
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 window.addEventListener('visibilitychange',()=>{if(Date.now()>=until)lock()});
 setTimeout(lock,Math.max(0,until-Date.now()));
 }catch(e){
 if(!verified&&e.name==='OperationError'){forget();msg.textContent='密碼不正確，請再試一次。'}else msg.textContent='載入失敗，請確認網路後重新整理。';
 button.disabled=false;pass.focus()
 }
}
form.onsubmit=e=>{e.preventDefault();enter(null)};
let cached;try{cached=JSON.parse(sessionStorage.getItem(slot))}catch{}
if(cached?.until>Date.now())enter(cached);else forget();
})();
