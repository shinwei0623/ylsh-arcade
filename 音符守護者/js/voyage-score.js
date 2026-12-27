// Lead lines, transposed and shortened for one-handed play. Lowercase c = C4.
const Library50=(()=>{
 const list=Object.values(SONGS).slice(0,6).map(s=>({name:s.name,by:s.by,source:'原作主線樂譜 · '+s.year,bpm:s.bpm,notes:[...s.notes,...s.tail]}))
 function parse(s){
 return s.split(' ').filter(Boolean).flatMap(x=>[...x.matchAll(/([a-gA-G])([#b]?)([0-9.]+)?/g)].map(([,n,a,d])=>[60+({c:0,d:2,e:4,f:5,g:7,a:9,b:11})[n.toLowerCase()]+(n===n.toUpperCase()?12:0)+(a==='#'?1:a==='b'?-1:0),Number(d||1)]))
 }
 function score(name,by,source,bpm,s){list.push({name,by,source,bpm,notes:parse(s)})}
 const moz='莫札特',bee='貝多芬',m='Breitkopf & Härtel · Mozart Werke',b='Breitkopf & Härtel · Beethoven Werke 1862–65'
 score('小星星',moz,m+' K.265，1878',106,'ccggaag2 ffeeddc2 ggffeed2 ggffeed2 ccggaag2 ffeeddc2')
 score('小夜曲',moz,m+' K.525 I，1883',128,'c1.5g.5c1.5g.5 cgege2 d1.5a.5d1.5a.5 dafafd2')
 score('單純奏鳴曲',moz,m+' K.545 I，1878',100,'c2eg b1.5C.5D2 C2eg a1.5b.5C2 a.5b.5C.5D.5E.5D.5C.5b.5 a.5g.5f.5e.5d.5c.5d.5e.5')
 score('土耳其進行曲',moz,m+' K.331 III，1878',118,'b.5a.5g#.5a.5 C2 D.5C.5b.5C.5 E2 F.5E.5D#.5E.5 B.5A.5G#.5A.5 B.5A.5G#.5A.5 C3')
 score('第四十號交響曲',moz,m+' K.550 I，1880',122,'eb.5d.5d eb.5d.5d eb.5d.5d bb2 bb.5a.5g.5g f.5eb.5eb d.5c.5c d2')
 score('命運交響曲',bee,b+' Op.67 I',104,'g.5g.5g.5eb3 f.5f.5f.5d3 g.5g.5g.5eb1.5 ab.5ab.5ab.5g1.5 C.5C.5C.5bb3')
 score('月光奏鳴曲',bee,b+' Op.27 No.2 I',76,'e.5a.5C.5 e.5a.5C.5 e.5a.5C.5 e.5a.5C.5 e.5a.5C.5 e.5a.5C.5 f.5a.5C.5 f.5a.5C.5 f.5b.5D.5 f.5b.5D.5 e.5g#.5D.5 e.5a.5C.5')
 score('給愛麗絲',bee,'Ludwig Nohl · Neue Briefe Beethovens，1867，WoO 59',84,'E.5D#.5E.5D#.5E.5b.5D.5C.5a1.5 c.5e.5a.5b1.5 e.5g#.5b.5C1.5 e.5E.5D#.5E.5D#.5E.5b.5D.5C.5a1.5 c.5e.5a.5b1.5 e.5C.5b.5a2')
 score('平均律前奏曲','巴赫','Bach Gesellschaft XIV，1866 · BWV 846',90,'c.5e.5g.5C.5E.5g.5C.5E.5 c.5e.5g.5C.5E.5g.5C.5E.5 c.5d.5a.5D.5F.5a.5D.5F.5 c.5d.5a.5D.5F.5a.5D.5F.5 b.5d.5g.5D.5F.5g.5D.5F.5 c.5e.5g.5C.5E.5g.5C.5E.5')
 score('G 大調小步舞曲','佩措爾德','Anna Magdalena Bach 曲集手稿，1725 · BWV Anh.114',108,'Dg.5a.5b.5C.5 Dgg Eb.5C.5D.5E.5 F#gg C D.5C.5b.5a.5 b C.5b.5a.5g.5 f#g.5a.5b.5g.5 a3')
 score('搖籃曲','布拉姆斯','Simrock，1868 · Op.49 No.4',88,'e.5e.5 g1.5e.5e g2 e.5g.5 Cb1.5a.5 a2 g.5a.5 b1.5g.5a b2 g.5a.5 bC1.5b.5 a2')
 score('清晨','葛利格','Peters · Peer Gynt Op.46 No.1，1888',86,'g.5e.5d.5c.5d.5e.5 g.5e.5d.5c.5d.25e.25d.25e.25 g.5e.5g.5a.5e.5a.5 g.5e.5d.5c1.5')
 score('山魔王的宮殿','葛利格','Peters · Peer Gynt Op.46 No.4，1888',108,'c.5d.5eb.5f.5g.5eb.5g gb.5d.5gb f.5db.5f c.5d.5eb.5f.5g.5eb.5g C.5bb.5g.5eb.5c2')
 score('新世界交響曲・慢板','德弗札克','Simrock，1894 · Op.95 II',80,'e1.5g.5g2 e1.5d.5c2 d1.5e.5g1.5e.5 d4 e1.5g.5g2 e1.5d.5c2 d1.5e.5dc c4')
 score('噢！蘇珊娜','佛斯特','W. C. Peters，1848 · Oh! Susanna',112,'c.5d.5 egga g1.5e.5c d2 e1.5d.5 c.5d.5 egga g1.5e.5d dc3 f2ff a2a2 g1.5e.5cd e2d2')
 score('康城賽馬','佛斯特','F. D. Benteen，1850 · Camptown Races',124,'gg e.5g.5a ge e2 d2 e2 d2 gg e.5g.5a ge d2 e d c3')
 score('鈴兒響叮噹','皮爾龐特','Oliver Ditson，1857 · The One Horse Open Sleigh，副歌簡化',116,'eee2 eee2 egc1.5d.5 e4 ffff fee.5e.5e edd e d2g2 eee2 eee2 egc1.5d.5 e4 ffff fee.5e.5e ggfd c4')
 score('亞維儂橋上','法國民謠','Bantock · 100 Folksongs of All Nations，1911，No.20',112,'cccd ee2 edef g2g2 cccd ee2 eded c3')
 score('常青樹','德國民謠','Bantock · 100 Folksongs of All Nations，1911，No.34',92,'g C1.5C.5C D1.5E.5E E1.5D.5E F2b D C2 g C1.5C.5C D1.5E.5E E1.5D.5E F2b D C3')
 score('雅克兄弟・小調輪唱','馬勒','Weinberger，1899 · 第一交響曲 III',94,'defd defd fga2 fga2 a.5bb.5a.5g.5fd a.5bb.5a.5g.5fd dad2 dad2')
 score('四季・春','韋瓦第','Le Cène，1725 · Op.8 No.1 I',120,'e g#.5g#.5g# f#.5e.5b2 b.5a.5g#.5a.5b2 b.5a.5g#.5a.5b.5a.5g#.5f#.5 e2')
 score('葬禮進行曲','蕭邦','Troupenas，1840 · Op.35 III',76,'c2 c1.5c.5 c2 eb1.5d.5 d1.5c.5c2 c2 c1.5c.5 c2 eb1.5d.5 d1.5c.5c2')
 score('哈巴奈拉','比才','Choudens，1875 · Carmen I，No.5',94,'D1.5C#.5C1.5b.5 bb.5bb.5a.5g#.5g f#.5g.5a1.5g.5 f1.5e.5d2')
 score('寫給孩子的第一首旋律','舒曼','Schuberth，1848 · Album für die Jugend Op.68 No.1，簡化',88,'gfe d1.5e.5f edc d2g gfe d1.5e.5f edc c3')
 // Twenty eight-bar miniatures. Each symbol is a scale degree, dash sustains.
 const scale=[0,60,62,64,65,67,69,71,72,74]
 const studies=[
 ['蘭陽第一班車',112,'1353 2652 3457 6853 1535 2486 5327 1---'],
 ['借光的紙船',76,'531- 236- 5423 21-- 6815 635- 4232 1---'],
 ['石階上的貓',126,'3352 1-65 4246 53-- 3358 7653 6242 1---'],
 ['東門小雨',82,'6132 3-56 4231 2--- 6135 8624 3217 6---'],
 ['兩隻風箏',98,'1585 2686 3797 4854 6156 8423 7252 1---'],
 ['鐘樓修理師',118,'1531 4264 5375 6586 3153 6424 7525 1---'],
 ['落在黑鍵的雪',72,'653- 232- 4532 6--- 8635 43-- 2172 6---'],
 ['潮池之眼',92,'2315 6-42 3712 5--- 6287 6531 2427 1---'],
 ['彩窗與飛鳥',115,'3186 53-- 6428 75-- 3856 9246 5372 1---'],
 ['車站以北',89,'5735 6424 1532 1--- 3589 8765 4357 8---'],
 ['森林郵差',108,'1623 51-- 2426 35-- 3853 6252 4352 1---'],
 ['晨霧中的鼓',97,'6613 6-32 4461 5-43 6635 8623 4217 6---'],
 ['水晶礦脈',114,'1843 2752 3865 4976 5813 6542 3725 1---'],
 ['星際候車亭',78,'8265 3-15 4263 2--- 8631 5724 3152 1---'],
 ['月色裡的港',84,'3656 2-43 1358 7--- 6845 3253 4217 6---'],
 ['雲海旅店',105,'1316 5325 2876 45-- 6834 5725 4327 1---'],
 ['青銅風鈴',118,'5285 6426 3715 8234 5825 6472 5432 1---'],
 ['逆行的星圖',100,'9765 8426 7315 62-- 1583 4267 9532 1---'],
 ['消失的第四拍',104,'316- 245- 537- 682- 765- 342- 571- 8---'],
 ['我們合奏的清晨',96,'1358 6532 4689 75-- 3865 4296 5732 1---']]
 for(const [name,bpm,s] of studies){
 const notes=[];for(const k of s.replaceAll(' ','')){if(k==='-')notes.at(-1)[1]++;else notes.push([scale[k],1])}
 list.push({name,bpm,notes,by:'迴聲群島',source:'原創練習曲 · 4/4 拍，共八小節'})
 }
 return list
})()
