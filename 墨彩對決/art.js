// 原創 SVG 角色與場景
const svg=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`;
const uri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const face=(skin,o={})=>`<ellipse cx="72" cy="122" rx="10" ry="13" fill="${skin}"/><ellipse cx="130" cy="112" rx="60" ry="56" fill="${skin}"/>
<g fill="#20191a"><ellipse cx="124" cy="118" rx="6" ry="${o.old?4:8.5}"/><ellipse cx="163" cy="118" rx="5.5" ry="${o.old?4:8.5}"/></g>${o.old?'':'<circle cx="126" cy="114" r="2.4" fill="#fff"/><circle cx="165" cy="114" r="2.4" fill="#fff"/>'}
<g stroke="${o.brow||'#20191a'}" stroke-width="${o.bw||4.5}" stroke-linecap="round" fill="none"><path d="M112 100q11-7 21-1M154 99q9-5 17 2"/></g>
<path d="M146 122q6 6 1 9" stroke="#b9765a" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="${o.mouth||'M134 143q10 8 20 0'}" stroke="#8d3a30" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<g fill="#e8806a" opacity=".4"><ellipse cx="106" cy="134" rx="10" ry="6"/><ellipse cx="174" cy="134" rx="8" ry="6"/></g>`;
const brush=(x,y,a,c,tip)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-5" y="-92" width="10" height="130" rx="4" fill="${c}"/><rect x="-8" y="-104" width="16" height="16" rx="3" fill="#d9c08a"/><path d="M-10-104q-6-26 10-48q16 22 10 48z" fill="${tip}"/></g>`;
const SPR={
libai:svg(300,340,`<path d="M96 160q-54 70-64 160h196q-10-92-60-160z" fill="#eef3f7" stroke="#2b3a55" stroke-width="4"/>
<path d="M96 162l40 62 34-62-12 158h-52z" fill="#9fc3e3"/><path d="M78 236h112l4 18H72z" fill="#2f5d93"/><path d="M118 254l-8 62h18l4-62z" fill="#2f5d93"/>
<path d="M100 176q-66 18-78 74l38 16q18-34 50-48z" fill="#fff" stroke="#2b3a55" stroke-width="4"/>
<path d="M164 176q44 8 58-24l18 26q-20 44-72 44z" fill="#fff" stroke="#2b3a55" stroke-width="4"/>
${brush(236,160,24,'#6b2d1f','#1c1c22')}<circle cx="232" cy="164" r="13" fill="#f6d3b3"/>
<g transform="translate(40 268)"><circle r="12" cx="4" cy="-8" fill="#f6d3b3"/><circle cy="26" r="21" fill="#c4622d"/><circle cy="0" r="13" fill="#d97b3d"/><rect x="-5" y="-22" width="10" height="12" rx="3" fill="#6b2d1f"/><path d="M-13 9h26" stroke="#d8402c" stroke-width="6"/></g>
${face('#f6d3b3')}<path d="M70 118q-8-66 60-68 66 0 62 54-22-26-60-24-34 0-44 38z" fill="#1d1b22"/><path d="M106 54q-2-34 26-36 28 2 26 36z" fill="#2f5d93" stroke="#1d1b22" stroke-width="3"/><path d="M84 42h92" stroke="#e8c65a" stroke-width="6" stroke-linecap="round"/>
<path d="M78 60q-38 30-40 86M74 70q-22 40-14 80" stroke="#2f5d93" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M128 138q8-6 14-1 8-5 16 1M138 160q7 24 6 32 8-10 6-32z" fill="#1d1b22" stroke="#1d1b22" stroke-width="3"/>`),
liqz:svg(300,340,`<path d="M98 160q-44 74-70 162h204q-22-92-64-162z" fill="#a33f6c" stroke="#4a1933" stroke-width="4"/>
<path d="M98 164l38 58 32-58 6 156h-84z" fill="#f4d9dc"/><path d="M84 222h100l4 22H80z" fill="#e0b04a"/><path d="M130 244q-16 40-8 76M142 244q14 40 8 76" stroke="#e0b04a" stroke-width="7" fill="none"/>
<path d="M102 176q-60 24-66 96l44 8q8-40 38-56z" fill="#c25d88" stroke="#4a1933" stroke-width="4"/>
<path d="M164 176q38 22 60 6l14 34q-32 26-72 4z" fill="#c25d88" stroke="#4a1933" stroke-width="4"/>
<g transform="translate(228 190) rotate(14)"><rect x="-13" y="-62" width="42" height="96" fill="#f7edd3" stroke="#6b4a2a" stroke-width="3"/><path d="M-4-48v66M6-48v66M16-48v50" stroke="#6b4a2a" stroke-width="3" stroke-dasharray="7 4"/><rect x="-19" y="-69" width="54" height="10" rx="5" fill="#6b2d1f"/><rect x="-19" y="30" width="54" height="10" rx="5" fill="#6b2d1f"/></g><circle cx="222" cy="200" r="11" fill="#fbdcc4"/>
<circle cx="58" cy="278" r="11" fill="#fbdcc4"/><g fill="#e7b93f"><circle cx="50" cy="252" r="8"/><circle cx="66" cy="250" r="8"/><circle cx="58" cy="240" r="8"/><circle cx="50" cy="262" r="6"/></g>
<path d="M72 96q-22 60-10 116l22-10q-6-50 6-90z" fill="#211820"/>${face('#fbdcc4',{bw:3.5,mouth:'M137 143q8 7 15 0'})}
<path d="M68 122q-10-74 62-76 68 0 64 62-30-6-52-34-22 36-74 48z" fill="#211820"/><ellipse cx="104" cy="36" rx="30" ry="24" fill="#211820"/><ellipse cx="146" cy="30" rx="24" ry="20" fill="#211820"/>
<path d="M70 26l84 22" stroke="#e8c65a" stroke-width="5" stroke-linecap="round"/><g fill="#e8536b"><circle cx="82" cy="54" r="9"/><circle cx="96" cy="62" r="9"/><circle cx="80" cy="68" r="9"/></g><circle cx="87" cy="61" r="5" fill="#ffe08a"/><path d="M72 30v22" stroke="#e8c65a" stroke-width="3"/><circle cx="72" cy="56" r="4" fill="#e8c65a"/>
<circle cx="147" cy="84" r="3.5" fill="#d8402c"/>`),
vangogh:svg(300,340,`<path d="M100 250l-10 78h38l6-60 8 60h38l-12-78z" fill="#3b3a4d" stroke="#1c1c28" stroke-width="4"/><path d="M84 320h46v14H76zM140 320h40l10 14h-50z" fill="#4a2c1a"/>
<path d="M88 164q-22 50-18 106h124q4-60-20-106z" fill="#2f6f9f" stroke="#17324d" stroke-width="4"/><path d="M112 162l20 46 24-46z" fill="#f2ead2"/><path d="M132 208v60" stroke="#17324d" stroke-width="4"/><circle cx="142" cy="226" r="4" fill="#f2c230"/><circle cx="142" cy="248" r="4" fill="#f2c230"/>
<path d="M92 176q-48 24-46 78l30 6q4-34 28-46z" fill="#2f6f9f" stroke="#17324d" stroke-width="4"/><path d="M170 176q30 14 48-14l20 22q-26 42-70 26z" fill="#2f6f9f" stroke="#17324d" stroke-width="4"/>
<g transform="translate(52 270)"><ellipse rx="42" ry="28" fill="#c98d4e" stroke="#5a3514" stroke-width="3"/><circle cx="-22" cy="-6" r="7" fill="#f2c230"/><circle cx="-6" cy="-14" r="7" fill="#d8402c"/><circle cx="12" cy="-13" r="7" fill="#2458a6"/><circle cx="26" cy="-2" r="7" fill="#3f8f5b"/><circle cx="6" cy="10" r="6" fill="#fff"/></g>
${brush(232,172,20,'#c98d4e','#f2c230')}<circle cx="228" cy="176" r="13" fill="#f3c9a5"/>
${face('#f3c9a5',{brow:'#b5521b',mouth:'M136 146h16'})}<path d="M72 112q0 66 62 68 58-2 58-62-10 20-22 20-18-14-40 0-34 0-42-34z" fill="#d86a24"/><path d="M134 147h20" stroke="#7a2a1c" stroke-width="4" stroke-linecap="round"/><path d="M124 140q12-8 20-2 10-6 20 2" stroke="#b5521b" stroke-width="6" fill="none" stroke-linecap="round"/>
<ellipse cx="130" cy="78" rx="98" ry="19" fill="#e8bd4a" stroke="#8a6116" stroke-width="4"/><path d="M76 74q0-54 54-54t54 54q-54 18-108 0z" fill="#f0cc62" stroke="#8a6116" stroke-width="4"/><path d="M77 66q54 18 106 0v10q-54 18-107 0z" fill="#2f4d7a"/><path d="M92 40q38-12 76 2M86 52q44-10 88 0" stroke="#c9982e" stroke-width="3" fill="none"/>`),
hokusai:svg(300,340,`<path d="M96 162q-44 72-56 160h180q-10-92-52-160z" fill="#1f4e79" stroke="#0e2440" stroke-width="4"/>
<g fill="none" stroke="#cfe3ea" stroke-width="4"><path d="M58 300q14-20 28 0t28 0 28 0 28 0 28 0"/><path d="M66 274q13-18 26 0t26 0 26 0 26 0 24 0"/></g><path d="M100 164l36 54 34-54 4 40-36 40-38-40z" fill="#e9dfc8"/><path d="M80 232h110l4 20H76z" fill="#7b2f22"/>
<path d="M98 176q-54 20-64 74l40 12q12-32 38-46z" fill="#2a6596" stroke="#0e2440" stroke-width="4"/><path d="M164 176q40 14 56-16l22 26q-24 46-74 32z" fill="#2a6596" stroke="#0e2440" stroke-width="4"/>
<g transform="scale(1)">${brush(234,176,16,'#2b2018','#1f4e79')}</g><circle cx="230" cy="174" r="13" fill="#eec39d"/><circle cx="52" cy="262" r="12" fill="#eec39d"/>
<g transform="translate(46 280) rotate(-12)"><rect x="-26" y="-14" width="52" height="40" fill="#f3e9d2" stroke="#7b2f22" stroke-width="3"/><path d="M-20 20l18-24 18 24z" fill="#c04a2f"/><path d="M-7 3l5-7 5 7z" fill="#fff"/></g>
${face('#eec39d',{old:1,brow:'#f2f0ea',bw:7})}<g stroke="#b9865f" stroke-width="2.5" fill="none"><path d="M114 82q18-6 40 0M118 72q14-5 32 0M106 126q-6 3-9 8M178 126q5 3 7 7"/></g>
<path d="M68 100q-8 36 8 52 14-16 10-48-2-18 4-30-18 6-22 26z" fill="#f2f0ea"/><path d="M104 62q-8-40 16-46 20 8 12 42z" fill="#f2f0ea" stroke="#bdb8aa" stroke-width="3"/><path d="M104 54q14 6 28 0" stroke="#7b2f22" stroke-width="6"/>
<path d="M126 158q20 10 34 0-4 42-20 52-14-14-14-52z" fill="#f2f0ea"/><path d="M122 138q12-6 20 0 10-6 20 0" stroke="#f2f0ea" stroke-width="7" fill="none" stroke-linecap="round"/>`)
};
let _r=7;const rnd=()=>(_r=(_r*16807)%2147483647)/2147483647;
const stars=(n,w,h)=>Array.from({length:n},()=>`<circle cx="${rnd()*w|0}" cy="${rnd()*h|0}" r="${(rnd()*2+.6).toFixed(1)}" fill="#fff" opacity="${(rnd()*.6+.3).toFixed(1)}"/>`).join('');
const boat=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0h68l-12 14h-44z" fill="#3a2030"/><path d="M-2-4V-62q30 22 28 54z" fill="#f7e6d8"/><path d="M-6-6v-46q-20 18-18 44z" fill="#e8b9b4"/></g>`;
const SCENE={
libai:svg(900,560,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#0c2348"/><stop offset=".6" stop-color="#2d5c8c"/><stop offset="1" stop-color="#8fb3c4"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#f7e2a6"/><stop offset="1" stop-color="#c98b3a"/></linearGradient></defs><rect width="900" height="560" fill="url(#a)"/>${stars(70,900,260)}
<circle cx="660" cy="130" r="118" fill="#f7efcf" opacity=".12"/><circle cx="660" cy="130" r="82" fill="#f7efcf"/><g fill="#e6d9ae"><circle cx="636" cy="112" r="14"/><circle cx="684" cy="150" r="20"/><circle cx="676" cy="96" r="8"/></g>
<path d="M0 330q70-130 120-150 40 60 80 40 60-110 100-110 30 80 70 130l70-60 90 130 90-70 110 90 170-60v300H0z" fill="#24466e"/><path d="M0 400q90-110 150-90 60 60 110 40l70 60 300 10 110-80 160 40v190H0z" fill="#16325a"/>
<path d="M372 0h70q14 120-10 210-14 80 60 130 120 50 230 220H210q160-120 150-220-20-150 12-340z" fill="url(#b)"/><g stroke="#fff3cf" stroke-width="5" fill="none" opacity=".75"><path d="M390 0q14 130-6 220-14 90 40 140 40 60 10 200M420 0q12 120-10 220-10 80 60 130 90 70 130 210"/><path d="M400 330q-30 110-130 230"/></g>
<g fill="#fff" opacity=".5"><ellipse cx="420" cy="350" rx="90" ry="18"/><ellipse cx="380" cy="370" rx="70" ry="14"/></g><path d="M0 500q120-30 240 10l-20 50H0zM900 490q-120-20-190 20l30 50h160z" fill="#0d2242"/>`),
liqz:svg(900,560,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#2a1a4a"/><stop offset=".5" stop-color="#8a4a7c"/><stop offset=".75" stop-color="#e79a8c"/><stop offset="1" stop-color="#3d3a68"/></linearGradient></defs><rect width="900" height="560" fill="url(#a)"/>${stars(120,900,320)}
<g fill="none" stroke-linecap="round"><path d="M-20 290Q240 40 520 120T930 10" stroke="#f3d9f0" stroke-width="80" opacity=".13"/><path d="M-20 280Q240 50 520 116T930 14" stroke="#fff" stroke-width="30" opacity=".2"/></g>
<g fill="#f6d6d3" opacity=".55"><ellipse cx="160" cy="330" rx="220" ry="26"/><ellipse cx="640" cy="318" rx="280" ry="22"/><ellipse cx="420" cy="346" rx="260" ry="16"/></g>
<path d="M0 360q50-30 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v200H0z" fill="#4d4580"/>${boat(170,360,.8)}${boat(330,350,.55)}${boat(470,362,.9)}${boat(610,350,.5)}${boat(740,366,1)}
<path d="M0 420q60-36 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0v140H0z" fill="#352f66"/><path d="M0 480q75-40 150 0t150 0 150 0 150 0 150 0 150 0v80H0z" fill="#231f4b"/><g fill="none" stroke="#f3c6cf" stroke-width="4" opacity=".6"><path d="M0 420q60-36 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0M0 480q75-40 150 0t150 0 150 0 150 0 150 0 150 0"/></g>`),
sun:svg(900,560,(()=>{const f=(x,y,r,c)=>`<g transform="translate(${x} ${y})">${Array.from({length:18},(_,i)=>`<ellipse rx="${r*.2}" ry="${r*.52}" cy="${-r*.78}" transform="rotate(${i*20+rnd()*9})" fill="${i%2?c:'#e39a12'}"/>`).join('')}<circle r="${r*.5}" fill="#8a4a16"/><circle r="${r*.3}" fill="#5e2f10"/></g>`;
return`<rect width="900" height="560" fill="#f3d565"/><rect y="400" width="900" height="160" fill="#cf9022"/><path d="M0 400h900" stroke="#2f6f9f" stroke-width="5"/><g stroke="#5f7d2d" stroke-width="10" fill="none"><path d="M430 380L300 150M445 380L450 110M460 380L610 160M425 380L230 270M470 380L690 290M450 380L370 250M455 380L540 260"/></g><path d="M360 350h180q26 90-20 170H380q-46-80-20-170z" fill="#f0c33a" stroke="#a86f12" stroke-width="5"/><path d="M350 430q100 14 200 0v84q-15 6-30 6H380q-14 0-24-20z" fill="#fbeeb8"/>${f(300,150,72,'#f2b705')}${f(450,100,78,'#f7c51e')}${f(610,155,74,'#f2b705')}${f(228,275,62,'#e8a80c')}${f(690,290,64,'#f7c51e')}${f(370,250,66,'#f7c51e')}${f(540,262,70,'#e8a80c')}`})()),
fuji:svg(900,560,`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#1f5a96"/><stop offset="1" stop-color="#cfe0dc"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#7a2a1c"/><stop offset=".55" stop-color="#c4502f"/><stop offset="1" stop-color="#5a7a4a"/></linearGradient></defs><rect width="900" height="560" fill="url(#a)"/><g fill="#f5f2e4">${Array.from({length:34},()=>`<ellipse cx="${rnd()*900|0}" cy="${60+rnd()*250|0}" rx="${40+rnd()*70|0}" ry="${5+rnd()*6|0}"/>`).join('')}</g><path d="M40 560Q470 330 590 84l26-8 24 10q80 210 270 330v144z" fill="url(#b)"/><path d="M590 84l26-8 24 10 26 66-14-14-6 40-16-46-12 60-14-58-20 40 2-40-20 30z" fill="#f7f4ea"/><path d="M0 560v-60q60-26 120-6 60-24 120 0 60-20 120 4 60-14 120 8l60 54z" fill="#2f4f38"/>`)
};
const ART={...Object.fromEntries(Object.entries(SCENE).map(([k,v])=>[k,uri(v)])),wave:PAINT.wave,starry:PAINT.starry};
const FIG=Object.fromEntries(Object.entries(SPR).map(([k,v])=>[k,uri(v)]));
const DRAWN={sun:1,fuji:1,libai:1,liqz:1};
