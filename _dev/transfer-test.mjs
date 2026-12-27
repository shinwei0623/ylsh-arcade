import {chromium} from 'playwright-core'
import bin from '@sparticuz/chromium'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-webgl'],executablePath:await bin.executablePath()})
const base=process.env.BASE||'http://127.0.0.1:8101/'
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
p.setDefaultTimeout(8500)
p.on('pageerror',e=>{console.error('ERROR',e.message);process.exitCode=1})
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
try{
p.on('dialog',d=>d.accept())
await p.goto(base+'音符守護者/')
await p.evaluate(()=>{let s=Isles.fresh();s.fr[6]=2;localStorage['isles-v1']=JSON.stringify(s);localStorage['guardian-1']=JSON.stringify({v:2,flags:{intro:1},frag:{silent:[2]},party:[],lv:4,exp:13,map:'home',x:7,y:5,dir:'d'});localStorage.other='secret'})
await p.goto(base+'transfer.html')
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
let download=p.waitForEvent('download');await p.click('#download');let path=await (await download).path()
let content=fs.readFileSync(path,'utf8');assert(!content.includes('secret'))
await p.evaluate(()=>{localStorage.removeItem('isles-v1');localStorage.removeItem('guardian-1');localStorage['deck-note']='{"count":2}'})
await p.reload();await p.setInputFiles('#choose',path);await p.waitForSelector('#rows input')
assert.equal(await p.isChecked('#rows input'),false)
await p.check('#rows input');await p.click('#apply')
assert.equal(await p.evaluate(()=>JSON.parse(localStorage['guardian-1']).lv),4)
await p.click('#undo');assert.equal(await p.evaluate(()=>localStorage.getItem('guardian-1')),null)
await p.setInputFiles('#choose',{name:'fake.json',mimeType:'application/json',buffer:Buffer.from(content.replace('guardian-1','other'))})
await p.getByText(/不相容/).waitFor();assert.equal(await p.evaluate(()=>localStorage.other),'secret')
console.log('PASS')
}finally{await browser.close()}
