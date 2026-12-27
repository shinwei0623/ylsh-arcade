import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const {R,L}=runInNewContext(['data','voyage-score','voyage-rules'].map(x=>readFileSync('音符守護者/js/'+x+'.js','utf8')).join('\n')+';({R:Isles,L:Library50})')
it('50 playable distinct themes with a positive duration',()=>{
 expect(L.length).toBe(50)
 expect(new Set(L.map((x:any)=>x.notes.map((n:number[])=>n[0]).join(','))).size).toBe(50)
 for(const t of L){expect(t.bpm).toBeGreaterThan(0);expect(t.notes.length).toBeGreaterThan(8);for(const [m,d] of t.notes)expect(Number.isInteger(m)&&m>=36&&m<96&&d>0).toBe(true)}
})
it('first skills require exactly 2,2,3 and are permanent',()=>{
 const s=R.fresh()
 for(const [i,n] of [2,2,3].entries()){
  R.grant(s,n-1);expect(R.learn(s,i)).toBe(false)
  R.grant(s,1);expect(R.learn(s,i)).toBe(true)
 }
 expect(R.stats(s).n).toBe(7);expect(s.trained.length).toBe(3)
})
it('each of 195 fragments independently increases all six powers',()=>{
 const s=R.fresh()
 for(let i=0;i<195;i++){const before=R.stats(s);R.grant(s,1);const next=R.stats(s);expect(next.p.every((v:number,k:number)=>v>before.p[k])).toBe(true)}
 expect(R.stats(s).sets).toBe(50)
})
it('preserves selected scores, permits 3 attack scores and swaps duplicates',()=>{
 const s=R.fresh();R.equip(s,1,7);R.equip(s,2,9)
 expect(s.trio.map(R.type)).toEqual([0,0,0])
 R.equip(s,0,9);R.normalize(s);expect(s.trio).toEqual([9,7,6])
 expect(R.equip(s,3,5)).toBe(false)
})
it('migrates a single equipped score and keeps inventory',()=>{
 const s=R.fresh();delete s.trio;s.score=13;s.bag.push(4);R.normalize(s)
 expect(s.trio).toEqual([13,6,16]);expect(s.bag).toContain(4)
})
it('allows all three tempo controls together',()=>{
 const s=R.fresh();[15,10,13].forEach((i,j)=>R.equip(s,j,i))
 expect(s.trio.map(R.type)).toEqual([2,2,2])
})
