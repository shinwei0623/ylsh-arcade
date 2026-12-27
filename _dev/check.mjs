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
assert.equal(await p.locator('.cart').count(),7)
await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000})
await p.screenshot({path:'preview.png',fullPage:true})
await p.context().setOffline(true)
await p.reload()
await p.click('#star');await p.reload();await p.click('#fav')
assert.equal(await p.locator('.cart').count(),1)
await p.click('#all')
for(let i=0;i<7;i++){
 let title
 if(i===3){
 const cart=p.locator('.cart').nth(3)
 assert.ok(await cart.isDisabled());assert.match(await cart.innerText(),/（建置中）/);assert.ok(await cart.locator('svg').count())
 await p.goto(base+'噶瑪蘭尼亞/')
 }else{
 await p.locator('.cart').nth(i).click()
 title=await p.innerText('h2')
 await p.click('#play')}await p.waitForSelector('#return')
 console.log(await p.title(),(await p.innerText('body')).slice(0,15))
 await p.waitForTimeout(300)
 if(i===3){await p.click('#solo');assert.equal(await p.locator('.role').count(),4)}
 if(i===0){
 await p.click('[data-l="1"]');await p.click('#d-go')
 const moves=await p.evaluate(()=>sSolve(sParse(STACK[1])))
 for(const [a,b] of moves)for(const x of [a,b]){await p.click('#s-cols [data-i="'+x+'"]');await p.waitForTimeout(340)}
 await p.waitForSelector('#d-map')
 }
 if(i===1){await p.click('#start');await p.waitForSelector('#ov .go',{timeout:7000});await p.click('#ov .go')}
 if(i===4)await p.getByText('跳到第二幕').click()
 if(i===6){
 for(const a of ['made','studio','snap'])await p.click('[data-a="'+a+'"]')
 await p.reload()
 for(const a of ['album','view'])await p.click('[data-a="'+a+'"]')
 const dl=p.waitForEvent('download',{timeout:5000})
 await p.click('[data-a="save"]')
 const path=await (await dl).path()
 const png=fs.readFileSync(path)
 assert.equal(png.readUInt32BE(16),900);assert.equal(png.readUInt32BE(20),1200)
 console.log('PNG verified')
 }
 if(i===5)await p.getByText('開始',{exact:true}).click()
 await p.click('#return')
 const freeze=await p.evaluate(()=>DeckTime.now())
 await p.waitForTimeout(100)
 assert.equal(await p.evaluate(()=>DeckTime.now()),freeze)
 await p.click('#cancel')
 await p.waitForTimeout(100)
 assert.ok(await p.evaluate(()=>DeckTime.now())>freeze)
 await p.click('#return');await p.click('#exit')
 await p.waitForSelector('.cart')
 if(i!==3)assert.equal(await p.innerText('h2'),title);if(i===0)assert.match(await p.innerText('strong'),/1\/10/)
}
await p.click('#recent');assert.equal(await p.locator('.cart').count(),6)
await p.click('#all')
await p.locator('.cart').nth(0).click()
await p.click('#plus')
await p.waitForSelector('#map canvas')
await p.click('nav button:nth-child(2)')
await p.click('#go')
await p.reload()
await p.waitForSelector('#map canvas')
assert.match(await p.innerText('#day'),/2 天/)
await p.click('#return');await p.click('#cancel')
for(let i=0;i<5;i++) await p.click('#go')
await p.waitForSelector('#finish:visible')
console.log(await p.innerText('#finish'))
await p.getByText('回到前一天，試另一種配置').click()
await p.click('#return');await p.click('#exit')
await p.locator('.cart').nth(1).click();await p.click('#plus');await p.waitForSelector('#start')
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300)
console.log(p.url(), await p.innerText('h1'));await p.click('#start')
console.log('styles',await p.locator('[data-path]').count())
await p.click('[data-path="1"]');await p.click('#ov .go',{timeout:8000})
await p.click('#return');await p.click('#exit')
await p.locator('.cart').nth(0).click();await p.click('#play')
await p.click('[data-l="1"]');await p.click('#d-go')
await p.click('#s-cols [data-i="0"]');await p.click('#s-cols [data-i="3"]');await p.waitForTimeout(500)
await p.click('#return');await p.click('#exit');await p.click('#play')
await p.getByText('接續上次',{exact:false}).click()
assert.match(await p.innerText('#s-n'),/1 步/)
console.log('PASS')
}finally{await browser.close()}
