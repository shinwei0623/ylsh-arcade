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
await p.goto(base+'音符守護者/voyage.html')
await p.waitForSelector('#go')
await p.evaluate(()=>{
 localStorage['guardian-1']=JSON.stringify({v:2,flags:{intro:1},frag:{silent:[1]},map:'home',x:7.2,y:4.6,lv:4,exp:13,dir:'d',party:[]})
 const s=Isles.fresh();s.score=15;s.bag.push(4);s.trained=[0];delete s.trio;localStorage['isles-v1']=JSON.stringify(s)
})
await p.reload()
await p.click('#go')
await p.waitForFunction(()=>G.m==='map'&&!S.busy)
await p.evaluate(()=>{const e=S.ents.find(e=>e.kind==='mon');S.x=e.x;S.y=e.y;S.safe=0})
await p.waitForFunction(()=>G.m==='play'&&G.en.length)
const cmd=async c=>p.locator('[data-c="'+c+'"]').first().click()
await p.getByText('裝備',{exact:true}).first().click()
await cmd('wear:4')
await cmd('map')
assert.ok(await p.evaluate(()=>RPG.power()>1&&S.lv===4&&S.frag.silent[0]===1))
await p.evaluate(()=>G.hp=6)
await p.getByText(/^補/).filter({visible:true}).first().click()
assert.ok(await p.evaluate(()=>G.hp>6))
await p.waitForTimeout(1200)
await p.getByText('戰技',{exact:true}).first().click()
await cmd('use:0')
assert.ok(await p.evaluate(()=>JSON.parse(localStorage['isles-v1']).gear[0]===4))
console.log('migration, battle gear, healing and skill passed')
}finally{await browser.close()}
