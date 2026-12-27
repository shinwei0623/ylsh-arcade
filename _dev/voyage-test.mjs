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
await p.goto(base+'音符守護者/index.html')
await p.click('#go')
await p.waitForFunction(()=>G.m==='map')
await p.waitForTimeout(1900)
for(let i=0;i<13;i++){await p.waitForTimeout(350);await p.evaluate(()=>{if(G.card)act()})}
await p.waitForTimeout(500)
console.log(await p.evaluate(()=>[S.busy,S.ents.map(e=>e.id),G.m,!!G.card]))
await p.screenshot({path:'/tmp/map.png'})
await p.evaluate(()=>{const e=S.ents.find(e=>e.id==='echo-home');S.x=e.x;S.y=e.y})
await p.waitForTimeout(400)
await p.getByText('♫ 裝備・技能',{exact:true}).click()
await p.screenshot({path:'/tmp/gear.png'})
const cmd=async c=>p.locator('[data-c="'+c+'"]').first().click()
await cmd('skill');await cmd('learn:0');await cmd('gear')
for(const [j,i] of [[0,10],[1,13]]){await cmd('target:'+j);await cmd('filter:2');await cmd('equipScore:'+i)}
await cmd('map')
await p.evaluate(()=>{const e=S.ents.find(e=>e.kind==='mon');S.safe=0;S.x=e.x;S.y=e.y})
await p.waitForFunction(()=>G.m==='play'&&G.en.length)
await p.waitForTimeout(800)
await p.screenshot({path:'/tmp/fight.png'})
await p.getByText('慢板',{exact:true}).first().click()
await p.waitForTimeout(850)
assert.equal(await p.evaluate(()=>Snd.tempo),.55)
await p.getByText('快板',{exact:true}).first().click()
await p.waitForTimeout(850)
assert.ok(await p.evaluate(()=>RPG.power()>=2))
await p.getByText('休止符',{exact:true}).first().click()
const state=()=>p.evaluate(()=>[G.t,G.en[0].x])
let a=await state();await p.waitForTimeout(650);assert.deepEqual(await state(),a)
await p.waitForTimeout(3200)
assert.ok((await state())[0]>a[0])
await p.evaluate(()=>{for(let i=0;i<1200&&G.m==='play';i++){for(let e of G.en)if(e.seq)adv(e,10);step(.02)}})
console.log(await p.evaluate(()=>[G.m,JSON.parse(localStorage['isles-v1']).xp]))
assert.equal(await p.evaluate(()=>G.m),'map')
}finally{await browser.close()}
