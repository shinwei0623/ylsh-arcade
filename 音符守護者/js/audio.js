'use strict';
/* 聲音引擎：真實取樣樂器 + 教堂殘響 + 隨關卡變化的背景編曲 */
const Snd={ctx:null,bank:{},on:true,ready:0,total:0,mode:null,bar:0,nextBar:0,heat:0,duck:1};
const FILES={harp:'A3 C4 Ds4 Fs4 A4 C5 Ds5 Fs5 A5 C6',drive:'A3 C4 Ds4 Fs4 A4 C5 Ds5 Fs5 A5 C6',pno:'C2 Fs2 A2 C3 Ds3 Fs3 A3 C4 Ds4 Fs4 A4 C5 Ds5 Fs5 A5 C6',str:'C2 G2 C3 E3 A3 C4 E4 A4 C5 E5',cho:'C3 G3 C4 E4 A4 C5 E5',org:'C2 G2 C3 G3 C4 G4 C5',bel:'C4 G4 C5',cel:'C5 G5 C6 G6',piz:'C2 G2 C3 G3 C4',tim:'C2 G2',hrn:'C3 G3 C4 G4 C5',gtr:'E3 A3 C4 E4 A4 C5 E5',hpd:'E3 A3 C4 E4 A4 C5 E5'};
const GAIN={harp:.32,drive:.22,pno:.95,str:.62,cho:.55,org:.42,bel:.8,cel:1,piz:1.5,tim:2.2,hrn:.6,gtr:1.5,hpd:.75};
const NN={C:0,Ds:3,E:4,Fs:6,G:7,A:9};
const n2m=s=>{const m=s.match(/([A-Z]s?)(\d)/);return NN[m[1]]+(+m[2]+1)*12};

Snd.init=function(){
 if(this.ctx)return;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 const c=this.ctx=DeckTime.audio({latencyHint:'interactive'});
 const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.2;
 this.master=c.createGain();this.master.gain.value=2.5;this.master.connect(comp);comp.connect(c.destination);
 this.music=c.createGain();this.music.gain.value=.65;this.music.connect(this.master);
 this.keys=c.createGain();this.keys.gain.value=1;this.keys.connect(this.master);
 // 教堂殘響：自行運算的脈衝響應
 const len=c.sampleRate*2.8,ir=c.createBuffer(2,len,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const t=i/len,k=.55-.45*t;lp+=k*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-t,3.2)*(i<900?i/900:1)}}
 const cv=c.createConvolver();cv.buffer=ir;this.rev=c.createGain();this.rev.gain.value=.55;this.rev.connect(cv);cv.connect(this.master);
 this.loadAll();
};
Snd.wake=function(){const c=this.ctx;if(c&&c.state!=='running')c.resume().catch(()=>{})};
Snd.loadAll=async function(){
 const jobs=[];for(const k in FILES)for(const n of FILES[k].split(' '))jobs.push([k,n]);
 jobs.sort((a,b)=>(b[0]==='pno')-(a[0]==='pno'));this.total=jobs.length;
 const one=async()=>{let j;while(j=jobs.shift()){try{
   const ab=await(await fetch('snd/'+j[0]+'_'+j[1]+'.mp3')).arrayBuffer();
   const buf=await new Promise((r,x)=>this.ctx.decodeAudioData(ab,r,x));
   const d=buf.getChannelData(0);let i=0;const lim=Math.min(d.length,9000);while(i<lim&&Math.abs(d[i])<.004)i++;   // 去掉檔頭空白，按下就發聲
   (this.bank[j[0]]=this.bank[j[0]]||[]).push({m:n2m(j[1]),buf,off:Math.max(0,i-40)/buf.sampleRate});
  }catch(e){}this.ready++}};
 await Promise.all([one(),one(),one(),one(),one(),one()]);
};
Snd.play=function(inst,m,o={}){
 const c=this.ctx,b=this.bank[inst];if(!c||!b||!b.length||!this.on)return null;
 let s=b[0];for(const x of b)if(Math.abs(x.m-m)<Math.abs(s.m-m))s=x;
 const t=Math.max(o.t||0,c.currentTime),src=c.createBufferSource(),g=c.createGain(),v=(o.v??.7)*GAIN[inst],dur=o.d??1.2,at=o.a??0,rel=o.r??.35;
 src.buffer=s.buf;src.playbackRate.value=Math.pow(2,(m-s.m)/12);
 g.gain.setValueAtTime(at?0.0001:v,t);if(at)g.gain.linearRampToValueAtTime(v,t+at);
 g.gain.setValueAtTime(v,t+Math.max(dur,at));g.gain.setTargetAtTime(0,t+Math.max(dur,at),rel/3);
 src.connect(g);let out=g;
 if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=o.pan;g.connect(p);out=p}
 const S1=this.rec;out.connect(S1?S1.dry:o.bus||this.keys);if(S1)S1.src.push(src);
 if(o.rev){const r=c.createGain();r.gain.value=o.rev;out.connect(r);r.connect(S1?S1.wet:this.rev)}
 src.start(t,s.off);src.stop(t+dur+rel*2);return g;
};
// 歌曲專用聲道：同一時間只有一首歌。fn 內排定的音都屬於這首歌，換歌或停止時一起淡出取消
Snd.stopSong=function(){const s=this.song,c=this.ctx;this.song=null;this.hold=0;if(!s||!c)return false;const t=c.currentTime;for(const g of[s.dry,s.wet]){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+.12)}for(const n of s.src)try{n.stop(t+.14)}catch(e){}DeckTime.after(()=>{s.dry.disconnect();s.wet.disconnect()},400);return t<s.end};
Snd.asSong=function(fn){const c=this.ctx;if(!c)return 0;const was=this.stopSong(),s=this.song={dry:c.createGain(),wet:c.createGain(),src:[],end:0};s.dry.connect(this.keys);s.wet.connect(this.rev);this.rec=s;let d=0;try{d=fn(was?.3:.12)}finally{this.rec=null}s.end=c.currentTime+d+.5;return d};
// 玩家的琴鍵：鋼琴 + 目前化身的樂器
Snd.key=function(m,form,v=.85){
 if(v<.5){this.play('pno',m,{v,d:.35,r:.2});return}
 const pan=(m-68)/24;this.play('pno',m,{v,d:1.5,r:.7,rev:.3,pan});
 if(form==='hrn')this.play('hrn',m,{v:.45,d:.8,rev:.25,pan:-pan});
 if(form==='gtr')this.play('gtr',m,{v:.42,d:1.2,rev:.25,pan:-pan});
 if(form==='cel')this.play('cel',m+12,{v:.4,d:1,rev:.4,pan:-pan});
 if(form==='org')this.play('org',m,{v:.42,d:.7,rev:.3,pan:-pan});
 if(form==='hpd')this.play('hpd',m,{v:.4,d:.8,rev:.2,pan:-pan});
 if(form==='low')this.play('pno',m-12,{v:.5,d:1.3,rev:.25});
};
Snd.chord=function(name,v=.5,d=2){const c=CH[name];if(!c)return;c.forEach((m,i)=>{this.play('str',m,{v:v*(i?.7:1),d,a:.05,r:.6,rev:.5});if(i)this.play('cho',m,{v:v*.6,d,a:.08,r:.7,rev:.6})});this.play('tim',c[0]%12<6?36+c[0]%12:36+c[0]%12-12+12,{v:v*.5,d:1})};
Snd.fx=function(k){const p=(i,m,o)=>this.play(i,m,o);
 if(k==='hurt'){p('tim',38,{v:.6,d:.5});p('pno',37,{v:.4,d:.3})}
 if(k==='break'){p('tim',43,{v:.9,d:.8});[84,88,91].forEach((m,i)=>p('cel',m,{v:.6,t:this.ctx.currentTime+i*.04,d:.6,rev:.5}))}
 if(k==='frag')[72,76,79,84].forEach((m,i)=>p('cel',m+12*(i>2?0:0),{v:.7,t:this.ctx.currentTime+i*.07,d:1,rev:.6}));
 if(k==='heal')[79,84,91].forEach((m,i)=>p('cel',m,{v:.5,t:this.ctx.currentTime+i*.09,d:1,rev:.6}));
 if(k==='jam'){[48,49,54].forEach(m=>p('pno',m,{v:.5,d:.5}));p('tim',37,{v:.8,d:.6})}
 if(k==='bell'){p('bel',60,{v:.8,d:3,rev:.7});p('bel',67,{v:.4,d:3,rev:.7})}
 if(k==='morph'){['C'].forEach(n=>this.chord(n,.8,2.6));[60,64,67,72,76,79,84,88,91,96].forEach((m,i)=>p('cel',m,{v:.6,t:this.ctx.currentTime+i*.06,d:1.2,rev:.6}));p('bel',72,{v:.6,d:3,rev:.7})}
};
// 整段樂句由管弦樂重奏。回傳秒數
Snd.perform=function(song,full){return this.asSong(lead=>this.performAt(song,full,lead))};
Snd.performAt=function(song,full,lead){
 const s=SONGS[song],sp=60/s.bpm,FS=full&&typeof SCORE!=='undefined'&&SCORE[song];let t=this.ctx.currentTime+lead;const t0=this.ctx.currentTime;
 const run=(ns,ch)=>{let cur=null,held=0;ns.forEach(([m,b],i)=>{const d=b*sp;
   this.play('hrn',m,{t,d:d*.92,v:.75,rev:.5});this.play('str',m+12<=88?m+12:m,{t,d:d*.95,v:.55,a:.03,rev:.5});this.play('cho',m,{t,d:d*.95,v:.6,a:.05,rev:.6});this.play('pno',m,{t,d,v:.5,rev:.3});
   if(ch[i]){cur=ch[i];let k=i,len=0;do{len+=ns[k][1]*sp;k++}while(k<ns.length&&!ch[k]);CH[cur].forEach((x,q)=>{this.play('org',x,{t,d:len*.96,v:q?.5:.9,a:.03,rev:.4});this.play('str',x,{t,d:len*.96,v:.5,a:.06,rev:.4})});
     this.play('tim',CH[cur][0]%12===7?43:36,{t,v:.6,d:1});this.play('bel',72,{t,v:.25,d:2,rev:.6})}
   t+=d})};
 if(FS){const ns=[],ch={};FS.forEach((p,i)=>{if(SCCH[song][i])ch[ns.length]=SCCH[song][i];ns.push(...p)});run(ns,ch)}else run(s.notes,s.ch);
 this.hold=t+.4;return t-t0;
};
/* 背景編曲：每小節排一次，跟著 mode 走 */
const BGM={
 title:{bpm:66,beats:3,prog:['C','Am','F','G'],lay:'cel gtr pad'},
 village:{bpm:92,beats:3,prog:['C','C','F','C','Am','F','G','G'],lay:'piz cel pad gtr'},
 tower:{bpm:112,beats:4,prog:['C','Am','F','G','C','Em','F','G'],lay:'walk cel pad hrn'},
 pass:{bpm:112,beats:4,prog:['F','C','Dm','Bb','F','Bb','C','C'],lay:'gtr walk pad hrn cel'},
 works:{bpm:76,beats:3,prog:['C','Am','F','G','C','Em','F','G'],lay:'trip piz org'},
 cathedral:{bpm:100,beats:4,prog:['Am','F','C','G','Am','Dm','G','G'],lay:'org cho piz tim'},
 stage:{bpm:116,beats:4,prog:['C','Am','F','G','C','F','G','G'],lay:'piz pad hrn cel tim'},
 void:{bpm:104,beats:4,prog:['Am','F','Dm','Em','Am','F','G','G'],lay:'ost cho hush tim'},
 town:{bpm:84,beats:4,prog:['C','G','Am','F','C','F','G','C'],lay:'gtr pad cel'},
 hush:{bpm:54,beats:4,prog:['Am','F','Am','Em'],lay:'hush'},
 boss:{bpm:132,beats:4,prog:['Am','F','G','Am','Dm','F','G','G'],lay:'ost cho tim piz hrn'}
};
Snd.setMode=function(m){if(this.mode===m)return;this.mode=m;this.bar=0;this.nextBar=this.ctx?this.ctx.currentTime+.1:0};
Snd.beatPhase=function(){if(window.TESTBEAT){const p=60/(BGM[this.mode]||{bpm:100}).bpm;return{ph:G.t/p%1,sp:p}}const b=BGM[this.mode];if(!b||!this.ctx||!this.t0)return null;const sp=60/(b.bpm*(this.tempo||1));return{ph:(((this.ctx.currentTime-this.t0)/sp)%1+1)%1,sp}};
Snd.pump=function(){
 const c=this.ctx,b=BGM[this.mode];if(!c||!b||c.state!=='running')return;
 const target=this.quiet?0:(this.hold>c.currentTime?.12:1)*this.duck*.65;this.music.gain.setTargetAtTime(target,c.currentTime,.12);
 if(this.nextBar<c.currentTime-.3)this.nextBar=c.currentTime+.05;
 while(this.nextBar<c.currentTime+.35){this.sched(b,this.nextBar);this.nextBar+=b.beats*60/(b.bpm*(this.tempo||1));this.bar++}
};
Snd.sched=function(b,t){
 const sp=60/(b.bpm*(this.tempo||1)),L=b.beats*sp,fl=G.m==='play'&&!!SONGS[cfg().song].flat&&this.mode!=='pass',pg=fl?(this.mode==='boss'||this.mode==='void'?['Dm','Bb','C','Dm','F','Bb','C','C']:['F','C','Dm','Bb','F','Bb','C','C']):b.prog,ch=CH[pg[this.bar%pg.length]],[r,x,y,z]=ch,bus=this.music,has=k=>b.lay.includes(k),hot=this.heat;
 this.t0=t;
 const P=(i,m,o)=>this.play(i,m,Object.assign({bus},o));
 if(has('pad'))[x,y,z].forEach((m,i)=>P('str',m,{t,d:L*.95,v:.42+hot*.15,a:.25,r:.8,rev:.4,pan:(i-1)*.4}));
 if(has('org'))ch.forEach((m,i)=>P('org',m,{t,d:L*.97,v:i?.4:.75,a:.05,r:.5,rev:.35}));
 if(has('cho'))[x,y,z].forEach((m,i)=>P('cho',m,{t,d:L*.96,v:.5+hot*.25,a:.2,r:.7,rev:.6,pan:(1-i)*.5}));
 if(has('hrn')&&(hot>.3||this.bar%2===0))P('hrn',z-12>47?z-12:z,{t,d:L*.8,v:.35+hot*.3,a:.06,rev:.5});
 if(has('piz')){P('piz',r-(r>47?12:0),{t,v:.8,d:.7,rev:.2});for(let i=1;i<b.beats;i++)[y,z].forEach(m=>P('piz',m-12,{t:t+i*sp,v:.36,d:.4,rev:.25}))}
 if(has('walk')){const w=[r,r+7,r+12,r+7];for(let i=0;i<b.beats;i++){P('piz',w[i]-(w[i]>55?12:0),{t:t+i*sp,v:.75,d:.5,rev:.2});P('piz',i%2?y:z,{t:t+(i+.5)*sp,v:.3,d:.3,rev:.3})}}
 if(has('gtr')){[r,x,y,z,y,x].slice(0,b.beats*2).forEach((m,i)=>P('gtr',m<52?m+12:m,{t:t+i*sp/2,v:.42,d:1,rev:.3,pan:-.3}))}
 if(has('cel')){const a=[x,y,z,x+12,z,y,x+12,z];for(let i=0;i<b.beats*2;i++)if(hot>.25||i%2===0||this.bar%4===3)P('cel',a[i%8]+12,{t:t+i*sp/2,v:.24+hot*.14,d:.9,rev:.55,pan:.35})}
 if(has('trip')){const a=[x,y,z,x+12,z,y,z,y,x];for(let i=0;i<9;i++)P('cel',a[i]+12,{t:t+i*sp/3,v:.24+hot*.12,d:.8,rev:.5,pan:.3});P('str',z,{t,d:L*.9,v:.3,a:.3,rev:.5})}
 if(has('hush')){P('str',r-(r>47?12:0),{t,d:L*.9,v:.22,a:.9,r:1.4,rev:.6});if(this.bar%2===0)P('cel',z+12,{t:t+sp*1.5,v:.2,d:2,rev:.9,pan:-.3});if(this.bar%4===3)P('cel',y+12,{t:t+sp*3,v:.15,d:2,rev:.9,pan:.4})}
 if(has('ost'))for(let i=0;i<b.beats*2;i++)P('str',[r+12,x,y,x][i%4],{t:t+i*sp/2,d:sp*.36,v:i%2?.5:.75,a:.005,r:.12,rev:.2,pan:i%2?.3:-.3});
 if(has('tim')){P('tim',r%12<7?36+r%12:31+r%12-7+0,{t,v:.6+hot*.3,d:1});if(hot>.4||this.mode==='boss'){P('tim',43,{t:t+(b.beats-1)*sp,v:.4,d:.5});P('tim',43,{t:t+(b.beats-.5)*sp,v:.5,d:.5})}}
};
DeckTime.every(()=>Snd.pump(),60);

Snd.weapon=function(inst,m,v=.85,d){
 const [level,len,tail,room]={gtr:[1,1,.32,.11],hrn:[1.55,.74,.21,.19],harp:[1,1.65,.55,.35],drive:[1,.64,.14,.06],org:[1.85,1.15,.35,.32]}[inst]
 const out=this.play(inst,m,{v:v*level,d:d??len,r:tail,rev:room})
 if(out&&this.music)this.hold=this.ctx.currentTime+.32
 return out
}
