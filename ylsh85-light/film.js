async function loadMovie(video,status,short){
 const count=short?8:6,parts=Array(count),name=short?'short':'long',buttons=document.querySelectorAll('#start,[data-chapters] button');
 buttons.forEach(b=>b.disabled=true);
 let done=0;
 status.textContent='正在準備影片…';
 try{
 for(let i=0;i<count;i+=3)await Promise.all(Array.from({length:Math.min(3,count-i)},async(_,j)=>{
 let k=i+j;
 for(let attempt=0;attempt<3;attempt++)try{
 let r=await fetch('clips/'+name+String(k).padStart(2,'0'));if(!r.ok)throw Error('HTTP '+r.status);
 let data=await r.arrayBuffer();if(data.byteLength!==(k===count-1?(short?1154970:1985200):2880000))throw Error('size');
 parts[k]=data;status.textContent='影片載入 '+Math.round(++done/count*100)+'%';return
 }catch(e){if(attempt===2)throw e}
 }));
 video.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));video.load();
 status.textContent='請按播放鍵';buttons.forEach(b=>b.disabled=false)
 }catch(e){status.textContent='影片載入中斷，請重新整理。'}
}
