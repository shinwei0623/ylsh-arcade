// Only game-owned callbacks opt in. Browser, libraries and the menu keep their own time.
export function clock(){
 let paused=false, stopped=0, offset=0, seq=0
 const now=()=> (paused?stopped:performance.now())-offset
 const audio=new Set<AudioContext>(),wake=new Set<AudioContext>()
 const jobs=new Map<number,{due:number,repeat:number,fn:()=>void,frame:boolean,handle:number}>()
 const animations=new Set<Animation>()
 function arm(id:number){
  const j=jobs.get(id)
  if(!j||paused)return
  const fire=()=>{
   if(paused||!jobs.has(id))return
   if(!j.repeat)jobs.delete(id)
   else{j.due=now()+j.repeat;arm(id)}
   j.fn()
  }
  j.handle=j.frame?requestAnimationFrame(fire):window.setTimeout(fire,Math.max(0,j.due-now()))
 }
 function schedule(fn:()=>void,ms:number,repeat=0,frame=false){
  const id=++seq
  jobs.set(id,{fn,due:now()+ms,repeat,frame,handle:0});arm(id);return id
 }
 function cancel(id:number){
  const j=jobs.get(id)
  if(j){if(j.frame)cancelAnimationFrame(j.handle);else clearTimeout(j.handle)}
 }
 function clear(id:number){cancel(id);jobs.delete(id)}
 function track(c:AudioContext){audio.add(c);return c}
 function pause(){
  if(paused)return
  stopped=performance.now();paused=true
  jobs.forEach((_,id)=>cancel(id))
  document.getAnimations().forEach(a=>{if(a.playState==='running'){a.pause();animations.add(a)}})
  audio.forEach(c=>{if(c.state==='running'){wake.add(c);c.suspend().catch(()=>{})}})
  dispatchEvent(new Event('deck-menu'))
 }
 function resume(){
  if(!paused)return
  offset+=performance.now()-stopped;paused=false
  wake.forEach(c=>{if(c.state!=='closed')c.resume().catch(()=>{})});wake.clear()
  animations.forEach(a=>{if(a.playState==='paused')a.play()});animations.clear()
  jobs.forEach((_,id)=>arm(id));dispatchEvent(new Event('deck-resume'))
 }
 return {now,pause,resume,track,get paused(){return paused},clear,
  audio:(opts?:AudioContextOptions)=>track(new (window.AudioContext||(window as any).webkitAudioContext)(opts)),
  frame:(fn:FrameRequestCallback)=>schedule(()=>fn(now()),0,0,true),
  after:(fn:()=>void,ms=0)=>schedule(fn,ms),
  every:(fn:()=>void,ms:number)=>schedule(fn,ms,Math.max(1,ms))}
}
