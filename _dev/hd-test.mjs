import {chromium} from 'playwright-core'
import bin from '@sparticuz/chromium'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],executablePath:await bin.executablePath()})
const base=process.env.BASE||'http://127.0.0.1:8101/'
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
p.setDefaultTimeout(35000)
p.on('pageerror',e=>{console.error('ERROR',e.message);process.exitCode=1})
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
try{
await p.goto(base+'音符守護者/voyage.html')
await p.waitForSelector('#go')
await p.evaluate(()=>{
 localStorage['guardian-1']=JSON.stringify({v:2,flags:{intro:1},frag:{silent:[1]},map:'home',x:7.2,y:4.6,lv:4,exp:13,dir:'d',party:[]})
 const s=Isles.fresh();s.score=15;s.bag.push(1,2,3,4);s.trained=[0];delete s.trio;localStorage['isles-v1']=JSON.stringify(s)
})
await p.reload()
await p.click('#go')
await p.waitForFunction(()=>G.m==='map'&&!S.busy)
await p.waitForTimeout(900);await p.screenshot({path:"/tmp/hd.png"})
console.log(await p.evaluate(()=>HD.on()));assert.ok(await p.evaluate(()=>HD.on()))}finally{await browser.close()}
