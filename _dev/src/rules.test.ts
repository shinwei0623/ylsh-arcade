import {it,expect} from 'vitest'
import {games} from './games'
import {readFileSync as read} from 'node:fs'
import {runInNewContext} from 'node:vm'
it('seven unique cartridges linked to the runtime',()=>{
 expect(new Set(games.map(g=>g.id)).size).toBe(7)
 for(const g of games)expect(read(g.name+'/index.html','utf8')).toContain('data-game="'+g.id+'"')
})
for(const level of [1,2,3,6,7,8])it('recycling '+level,()=>{
 const js=(f:string)=>read('校園回收十關/js/'+f+'.js','utf8')
 expect(runInNewContext(js('stack-rules')+'\n'+js('stack').split('const Stack=')[0]+'\nconst l=STACK['+level+'],a=sParse(l),m=sSolve(a);m.length===l.best&&sWon(m.reduce(sApply,a))')).toBe(true)
})
const fair=runInNewContext(read('校園回收十關/fair-rules.js','utf8')+';Fair')
it('conserves items across every legal daily allocation',()=>{
 let s=fair.fresh()
 for(let day=0;day<6;day++){
  for(let a=0;a<=5;a++)for(let b=0;b<=5-a;b++)for(const i of [0,1,2,3]){
   const t=fair.step(s,i,[a,b,5-a-b])
   expect(t.reused+t.collected+t.dirty+t.clean+t.lost).toBe(t.total)
  }
  s=fair.step(s,0,[0,0,5])
 }
 expect(s.dirty).toBeGreaterThan(5)
})
it('rain damages paper unless protected, reversing a choice changes the result',()=>{
 const s={...fair.fresh(),day:2}
 expect(fair.step(s,0,[1,2,2]).lost).toBe(5)
 expect(fair.step(s,1,[1,2,2]).lost).toBe(0)
 expect(s.cash).toBe(6)
})
it('poetry styles reward different actions',()=>{
 const {trigger}=runInNewContext(read('墨彩對決/poetry.js','utf8')+';Poetry')
 expect([0,1,2].map(i=>trigger(i,2,1,false))).toEqual([true,false,false])
 expect([0,1,2].map(i=>trigger(i,1,1,false))).toEqual([false,true,false])
 expect([0,1,2].map(i=>trigger(i,1,2,true))).toEqual([false,false,true])
})
it('a six day win is possible with exactly six tokens',()=>{
 let s=fair.fresh()
 const team=[[1,1,3],[1,2,2],[0,2,3],[0,2,3],[0,3,2],[0,2,3]]
 for(let d=0;d<6;d++)s=fair.step(s,[2,0,0,0,3,3][d],team[d])
 expect(s.cash).toBe(0)
 expect(s.dirty+s.clean).toBe(0)
 expect((s.reused+s.collected)/s.total).toBeGreaterThanOrEqual(.75)
})
