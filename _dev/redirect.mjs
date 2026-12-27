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
await p.goto(base)
await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000})
await p.reload()
console.log('reload',await p.title())
await p.context().setOffline(true)
for(let path of ['音符守護者/','噶瑪蘭尼亞/','']){await p.goto(base+path);console.log('offline',await p.title())}
}finally{await browser.close()}
