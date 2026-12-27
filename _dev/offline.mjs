import fs from 'node:fs'
import {createHash} from 'node:crypto'
fs.mkdirSync('masawa',{recursive:true})
fs.writeFileSync('masawa/index.html',fs.readFileSync('噶瑪蘭尼亞/index.html','utf8').replace('</title>','</title>\n<base href="../噶瑪蘭尼亞/">'))
const files=['transfer.html','index.html','deck.css','runtime/deck.js']
for(const name of fs.readdirSync('.').filter(n=>fs.existsSync(n+'/index.html'))){
 for(const path of fs.readdirSync(name,{recursive:true})) {
 const f=name+'/'+path.replaceAll('\\','/')
 if(!f.endsWith('tim-source.zip')&&fs.statSync(f).isFile())files.push(f)
 }}
fs.writeFileSync('play.html',fs.readFileSync('index.html','utf8').replace('</body>','<script>navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{})</script></body>'))
const paths=files.map(f=>f.replace(/index[.]html$/,'')||'./')
const hash=createHash('sha256')
for(const f of files)hash.update(f).update(fs.readFileSync(f))
fs.writeFileSync('sw.js',`const prefix='ylsh-'+self.registration.scope+'-'
const cacheName=prefix+'${hash.digest('hex').slice(0,16)}'
const files=${JSON.stringify(paths)}
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const nav=e.request.mode==='navigate'
 if(nav)url.pathname=url.pathname.replace(/index[.]html$/,'').replace(/[/]play[.]html$/,'/')
 e.respondWith((async()=>{
  const cached=await caches.open(cacheName).then(c=>c.match(url.href,{ignoreSearch:true})).catch(()=>null)
  if(!cached)return fetch(e.request)
  if(nav&&cached.redirected)return new Response(cached.body,{status:cached.status,headers:cached.headers})
  return cached
 })())
})`)
