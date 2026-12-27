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
 const s=Isles.fresh();s.score=15;s.bag.push(1,2,3,4);s.trained=[0];delete s.trio;localStorage['isles-v1']=JSON.stringify(s)
})
await p.reload()
await p.click('#go')
await p.waitForFunction(()=>G.m==='map'&&!S.busy)
await p.waitForTimeout(900);await p.screenshot({path:"/tmp/world.png"})
await p.evaluate(()=>{const e=S.ents.find(e=>e.kind==='mon');S.x=e.x;S.y=e.y;S.safe=0})
await p.waitForFunction(()=>G.m==='play'&&G.en.length)
const cmd=async c=>p.locator('[data-c="'+c+'"]').first().click()
await p.getByText('裝備',{exact:true}).first().click()
await p.evaluate(()=>G.manual=true)
for(let i=0;i<5;i++){
 await cmd('sample:'+i);await cmd('wear:'+i);await cmd('map')
 let result=await p.evaluate(i=>{
 const inst=RPG.inst();const note=RPG.note(64);RPG.reset()
 G.en=[];G.combo=0;G.hp=6;G.mp=0
 spawn('shade:2',0);spawn('shade:2',1)
 let [a,b]=G.en;a.x=100;b.x=110;b.seq=Array(20).fill(64)
 let k;for(let j=0;j<[1,2,3,3,2][i];j++){G.combo++;k=RPG.strike(a,1,true)}
 return [inst,!!note,Snd.bank[inst].length,[G.mp===6&&k>=2,a.x>100,G.hp===8,k>=3,b.i>=1][i]]
 },i)
 console.log(result)
 assert.ok(result[1]&&result[3])
 await p.evaluate(()=>{let e=G.en[0];e.x=W*.68;e.seq=[64,65,67,69,71];G.en=[e];G.notes=[];G.fx=[];G.fade=0;G.card=null;G.hist=[];press(64,false);for(let q=0;q<6;q++)step(.04);draw();if(!G.fx.some(f=>f.k==='musicHit'))throw Error('missing hit')});await p.screenshot({path:"/tmp/style"+i+".png"})
 await p.evaluate(()=>RPG.open('gear'))
}
await p.screenshot({path:'/tmp/loadout.png'})
}finally{await browser.close()}
