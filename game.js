{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};

/* ===== data ===== */
const HEROES={
  knight:{name:'อัศวิน',hp:24,c:'#7fb2ff',passive:'เกราะหนา: รับดาเมจน้อยลง 1 ทุกครั้ง'},
  mage:{name:'จอมเวท',hp:28,c:'#b98cff',passive:'เวทแรง: การ์ดเวททำดาเมจ +2'},
  rogue:{name:'นักฆ่า',hp:29,c:'#ff7a70',passive:'คมดาบ: การ์ดกายภาพทำดาเมจ +1 ต่อครั้ง'},
  priest:{name:'นักบวช',hp:30,c:'#f2c14e',passive:'พร: ฮีลเพิ่ม +3 และฟื้น 1 HP ทุกต้นเทิร์น'},
  alchemist:{name:'นักปรุงยา',hp:32,c:'#5ad1e6',passive:'ปรุงพิษ: สถานะไม่ดีที่ใส่ศัตรูแรง 2 เท่า (พิษกัด 4 HP, แช่แข็ง 2 เทิร์น, สายฟ้าดูดพลังงาน 2)'},
  sage:{name:'นักปราชญ์',hp:30,c:'#8fb8ff',passive:'ปัญญา: ได้พลังงานมากกว่าคนอื่น 1 ทุกเทิร์น'}
};
const EVO={
  rogue:{n:'เทพสังหาร',d:'ผ่านรอบกระดานทุกครั้ง ดาเมจกายภาพ +2'},
  mage:{n:'มหาจอมเวทย์',d:'ผ่านรอบกระดานทุกครั้ง ดาเมจเวท +2'},
  knight:{n:'เทพผู้พิทักษ์',d:'ดาเมจที่รับลด 50% และดีบัฟทุกอย่างลด 50%'},
  priest:{n:'ผู้ได้พรจากพระเจ้า',d:'จบเทิร์นแล้วฟื้น 2 HP · ชนะมอนสเตอร์ 50% (ครึ่งก้าว 25%) ได้การ์ดการลงทัณฑ์ของพระเจ้า'},
  alchemist:{n:'ราชันโอสถ',d:'ชนะมอนสเตอร์ 75% ได้การ์ดพิษหลากสายพันธุ์ · ลากยาฟื้นฟู 2 ใบรวมเป็นการ์ดพิษ · ไม่โดนพิษหลากสายพันธุ์'},
  sage:{n:'ผู้รู้แจ้ง',d:'เลือกการ์ดที่ขโมย และเลือกการ์ดที่ได้เข้ากองเองได้'}
};
const CARDS={
  slash:{name:'ฟันดาบ',cost:1,k:'phys',d:'ทำดาเมจ 4',n:11},
  double:{name:'ฟันสองจังหวะ',cost:2,k:'phys',d:'ทำดาเมจ 3 สองครั้ง',n:4},
  fire:{name:'ลูกไฟ',cost:2,k:'spell',d:'ทำดาเมจ 7',n:6},
  earth:{name:'เวทดิน',cost:1,k:'spell',d:'ทำดาเมจ 2',n:0},
  chain:{name:'สายฟ้า',cost:3,k:'spell',d:'ทำดาเมจ 4 และทำให้ศัตรูเสียพลังงานเทิร์นหน้า 1',n:2},
  poison:{name:'ยาพิษ',cost:1,k:'spell',d:'ติดพิษ 3 เทิร์น เสีย 2 HP ต้นเทิร์น ใช้ซ้ำดาเมจพิษ +1',n:4},
  freeze:{name:'น้ำแข็งตรึง',cost:2,k:'spell',d:'ศัตรูข้ามเทิร์นถัดไป',n:2},
  shield:{name:'โล่เหล็ก',cost:1,k:'def',d:'ได้โล่ 5 จนถึงเทิร์นหน้า',n:6},
  thorns:{name:'เกราะหนาม',cost:1,k:'def',d:'ใครตีกายภาพใส่คุณ โดนสะท้อน 3 (ซ้อนได้สูงสุด 3 ใบ)',n:2},
  potion:{name:'ยาฟื้นฟู',cost:1,k:'heal',d:'ฟื้น 5 HP',n:4},
  holy:{name:'แสงศักดิ์สิทธิ์',cost:2,k:'heal',d:'ฟื้น 9 HP',n:2},
  ssword:{name:'ดาบวิญญาณ',cost:1,k:'phys',d:'ดาเมจเท่าจำนวนมอนสเตอร์ที่ศัตรูฆ่าไป (ตัวละ 1)',n:0},
  sshield:{name:'โล่วิญญาณ',cost:2,k:'def',d:'กันความเสียหายทุกอย่าง 1 เทิร์น',n:0},
  vflame:{name:'เพลิงแค้น',cost:1,k:'spell',d:'ดาเมจเวทเท่าจำนวนมอนสเตอร์ที่ศัตรูฆ่าไป (ตัวละ 1)',n:0},
  devour:{name:'กลืนชีวิต',cost:3,k:'spell',d:'ดูดเลือดศัตรู 25% ของเลือดที่เหลือ มาเป็นของตัวเอง',n:0},
  curse:{name:'คำสาป',cost:2,k:'trick',d:'สุ่มลด 1 ใน 4: เลือด -6 · พลังงาน -1 · ดาเมจเวท -2 · ดาเมจกายภาพ -1 นาน 2 รอบกระดาน (ลดได้แม้ไม่เคยอัป · ซ้อนได้)',n:0},
  smite:{name:'การลงทัณฑ์ของพระเจ้า',cost:2,k:'spell',d:'ดาเมจเวท 20% ของเลือดสูงสุดคุณ · 10% ติดคนบาป (ใช้การ์ดฟื้นฟูไม่ได้ 2 เทิร์น) · ได้จากชนะมอนสเตอร์ 50% (ครึ่งก้าว 25%) เฉพาะผู้ได้พรจากพระเจ้า',n:0},
  steal:{name:'ล้วงกระเป๋า',cost:1,k:'trick',d:'ขโมยการ์ดสุ่ม 1 ใบจากศัตรู',n:2},
  focus:{name:'สมาธิ',cost:0,k:'trick',d:'+1 พลังงาน และจั่ว 1 ใบ',n:2},
  venom:{name:'พิษหลากสายพันธุ์',cost:2,k:'spell',d:'สุ่มพิษ 1 ใน 6 ใส่ศัตรู: ทำลายเกราะ · ตาบอด · พิษพลังงาน · พิษร้าย (25% เลือดสูงสุดคุณ) · ประสาทหลอน · เลือดไหล · ครึ่งก้าวสุ่มได้แค่ ทำลายเกราะ ตาบอด เลือดไหล · ใช้กับราชันโอสถไม่เกิดผล',n:0},
  crit:{name:'คริติคอล',cost:1,k:'buff',d:'บัฟทั้งการต่อสู้: ตีกายภาพแต่ละครั้งมีโอกาส 50% แรงขึ้น 0.5 เท่าของดาเมจการ์ด',n:3}
};
const KC={phys:'#e4574f',spell:'#9a6cff',def:'#5aa0e0',heal:'#e9c46a',trick:'#ff8fc8',buff:'#f2a65a'};
const KN={phys:'กายภาพ',spell:'เวท',def:'ป้องกัน',heal:'ฟื้นฟู',trick:'กลยุทธ์',buff:'บัฟ'};
const MON={
  slime:{name:'สไลม์',hp:12,dmg:0,xp:1,c:'#5fbf4a',deck:{slash:5,poison:3,potion:2,shield:2}},
  goblin:{name:'ก็อบลิน',hp:18,dmg:0,xp:2,c:'#8fbf3a',deck:{slash:6,double:2,steal:2,shield:2,potion:1,poison:1}},
  ogre:{name:'โอเกอร์',hp:26,dmg:1,xp:3,c:'#a3b65a',deck:{slash:5,double:3,shield:4,potion:2,thorns:1,fire:1}},
  dragon:{name:'มังกร',hp:38,dmg:2,xp:6,c:'#e0503f',deck:{fire:6,chain:2,slash:4,shield:3,freeze:1,poison:2,holy:1}},
  mimic:{name:'มิมิค',hp:16,dmg:1,xp:2,c:'#c98a4a',deck:{slash:6,double:2,steal:3,shield:2}}
};
const TT={
  start:{n:'จุดเริ่ม',c:'#f2c14e',d:'เขตปลอดภัย เดินผ่านได้ 1 XP'},
  slime:{n:'สไลม์',c:'#5fbf4a',d:'มอนสเตอร์อ่อน 12 HP · ชนะได้ 1 XP'},
  goblin:{n:'ก็อบลิน',c:'#8fbf3a',d:'มอนสเตอร์ 18 HP · ชนะได้ 2 XP'},
  ogre:{n:'โอเกอร์',c:'#a3b65a',d:'มอนสเตอร์แกร่ง 26 HP · ชนะได้ 3 XP'},
  dragon:{n:'มังกร',c:'#e0503f',d:'บอส 38 HP · ชนะได้ 6 XP · แพ้เสีย 1 ชีวิต'},
  chest:{n:'หีบสมบัติ',c:'#c98a4a',d:'ได้การ์ด 2 ใบ + สุ่ม: XP, เลือดเพิ่ม, พลังงานเพิ่ม หรือเจอมิมิค'},
  trap:{n:'กับดัก',c:'#8fa6c8',d:'การต่อสู้ครั้งหน้าเริ่มด้วยพิษ'},
  shrine:{n:'แท่นบูชา',c:'#f3ead2',d:'+1 XP และการต่อสู้ครั้งหน้าได้พลังงาน +1'},
  portal:{n:'ประตูวาร์ป',c:'#c070ff',d:'วาร์ปไปช่องสุ่ม'}
};
const TILES=['start','slime','chest','goblin','slime','trap','shrine','slime','goblin','chest','ogre','slime','dragon','ogre','trap','goblin','slime','chest','portal','goblin','slime','ogre','shrine','slime'];
const NT=TILES.length,NIGHT=12,XPS=[0,2,5,9,14,20,27,35,44],HAND=5,MAXH=12,DRAW=2;
const UPS={hp:{n:'เลือด',d:'+6 HP ทุกการต่อสู้'},en:{n:'พลังงาน',d:'+1 พลังงานทุกเทิร์น (อัปได้ 2 ครั้ง)',max:2},sp:{n:'ดาเมจเวท',d:'การ์ดเวททำดาเมจ +2'},ph:{n:'ดาเมจกายภาพ',d:'การ์ดกายภาพทำดาเมจ +1 ต่อครั้ง'}};
const GRID=i=>i<=6?[0,i]:i<=12?[i-6,6]:i<=18?[6,18-i]:[24-i,0]; // [row,col]

/* ===== pixel sprites (12x12) ===== */
const PAL={k:'#1a1020',w:'#ffffff',S:'#dfe8f5',s:'#8fa6c8',b:'#3b6fd6',p:'#7b4fd0',P:'#b48cff',y:'#f2c14e',f:'#f2c3a0',r:'#a8302a',R:'#e0503f',d:'#3a2a40',e:'#f3ead2',g:'#7ad35e',G:'#3e9a3a',o:'#a3b65a',O:'#6f7f35',n:'#8a5a2b',N:'#c98a4a',v:'#c070ff',c:'#5ad1e6'};
const SPR={
 knight:["....kkkk....","...kSSSSk...","..kSSssSSk..","..kSkkkkSk..","..kSSSSSSk..","...kkyykk...","..kbbbbbbk..",".kSkbyybkSk.",".kSkbbbbkSk.","..kkbbbbkk..","...ks..sk...","...kk..kk..."],
 mage:[".....kk.....","....kPPk....","...kPppPk...","..kppyyppk..",".kkkkkkkkkk.","...kffffk...","...kfkkfk...","...kffffk...","..kppppppkyk",".kfkppppkkyk","..kppppppkyk","..kkk..kkk.."],
 rogue:["....kkkk....","...kddddk...","..kddddddk..","..kdkffkdk..","..kdfkfkdk..","..kdffffdk..","..kRRRRRRk..",".kdkddddkSk.",".kfkddddkSk.","..kkddddkk..","...kd..dk...","...kk..kk..."],
 alchemist:["....kkkk....","...kNNNNk...","..kNNNNNNk..","..kNkyykNk..","..kNffffNk..","...kffffk...","..knnnnnnk..",".kfknnnnkck.",".kNknnnnkcck","..kknnnnkkk.","...kn..nk...","...kk..kk..."],
 sage:["....kkkk....","...kSSSSk...","..kSffffSk..","..kfkffkfk..","..kfwwwwfk..","...kwwwwk...","..kbbwwbbk..",".kbkbbbbkyk.",".kfkbbbbkyk.","..kbbbbbbk..","..kbbbbbbk..","..kkkkkkkk.."],
 priest:["....kkkk....","...kffffk...","...kfkkfk...","...kffffk...","..kyeeeeyk..",".keeeyyeeek.",".kfeeyyeefk.","..keeyyeek..","..keeeeeek..","..keeeeeek..","..keeeeeek..","..kkkkkkkk.."],
 avenger:["....kkkk....","...kddddk...","..kddddddk..","..kdkkkkdk..","..kdckkcdk..","..kdkkkkdk..",".kddddddddk.","kdkddvvddkdk","kckddvvddkck",".kkddddddkk.","..kdkddkdk..","..k.k..k.k.."],
 slime:["............","............","............",".....kk.....","....kggk....","...kggggk...","..kgwgggwgk.","..kgkgggkgk.",".kgggggggggk",".kgGgggggGgk",".kGGGGGGGGGk","..kkkkkkkkk."],
 goblin:["............","..k......k..",".kgk.kk.kgk.",".kggkggkggk.","..kgggggggk.","..kgwkgwkgk.","..kggggggk..","...kgkkgk...","..kdddddddk.",".kgkdddddkgk","...kd...dk..","...kk...kk.."],
 ogre:["...kkkkkk...","..koooooook.",".koowooowook",".kookoookook",".koooooooook",".kookwwwkook","..koooooook.","kOkOOOOOOkOk","kokOOOOOOkok","kk.kOOOOk.kk","...kOk.kOk..","...kkk.kkk.."],
 dragon:["..k.....k...",".kRk...kRk..",".kRRkkkRRk..","kRRRRRRRRRk.","kRywRRRywRk.","kRRRRRRRRRRk","kRRkkkkkRRRk",".kRwkwkwRRk.","..kRRRRRRk..",".kyRRRRRRyk.","kykRRRRRRkyk","kk.kkkkkk.kk"],
 mimic:["............","............","...kkkkkk...","..kNNNNNNk..",".kNnnnnnnNk.",".kwkwkwkwkk.",".kkRRRRRRkk.",".kwkwkwkwkk.",".kNnnnnnnNk.",".kkkkkkkkkk.","............","............"],
 chest:["............","............","...kkkkkk...","..kNNNNNNk..",".kNnnnnnnNk.",".kkkkyykkkk.",".kNNkyykNNk.",".kNnnkknnNk.",".kNnnnnnnNk.",".kkkkkkkkkk.","............","............"],
 portal:["....kkkk....","..kkvvvvkk..",".kvvPPPPvvk.",".kvPkkkkPvk.","kvPk....kPvk","kvPk....kPvk","kvPk....kPvk","kvPk....kPvk",".kvPkkkkPvk.",".kvvPPPPvvk.","..kkvvvvkk..","....kkkk...."],
 trap:["............","............","............","............","..k...k...k.",".kSk.kSk.kSk",".kSk.kSk.kSk","kSSSkSSSkSSk","ksssksssksss","kkkkkkkkkkkk","............","............"],
 shrine:[".....kk.....","....kyyk....","...kyeeyk...","....kyyk....",".....kk.....","...kkkkkk...","..kSSSSSSk..","...kSssSk...","...kSssSk...","...kSssSk...","..kSSSSSSk..",".kkkkkkkkkk."],
 start:["..kk........","..kykkkk....","..kyRRRRk...","..kyRrrRRk..","..kyRRRRk...","..kykkkk....","..ky........","..ky........","..ky........","..ky........",".kkkkk......","kkkkkkk....."]
};
const sprC={};
function spr(k){if(sprC[k])return sprC[k];const rows=SPR[k]||SPR.slime;let r='';
  rows.forEach((row,y)=>{let x=0;while(x<12){const c=row[x];if(c&&c!=='.'&&PAL[c]){let w=1;while(x+w<12&&row[x+w]===c)w++;r+=`<rect x="${x}" y="${y}" width="${w}" height="1.04" fill="${PAL[c]}"/>`;x+=w}else x++}});
  return sprC[k]=`<svg viewBox="0 0 12 12" shape-rendering="crispEdges" class="spr" aria-hidden="true">${r}</svg>`}
const ICON={
  slash:'<path d="M20 4 8.5 15.5M20 4v5M20 4h-5M7 13l4 4M4.5 19.5l3.5-3.5"/>',
  double:'<path d="M4 4l11 11M20 4 9 15M6 13l5 5M18 13l-5 5M3 21l3-3M21 21l-3-3"/>',
  earth:'<path d="M3 20h18L15 8l-3 4-2-3Z"/><path d="M8 20l2-4 2 2 2-3"/>',
  fire:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 2 3 3 3 0-3 0-5 0-7Z"/>',
  chain:'<path d="M13 2 5 13h6l-1 9 8-11h-6Z"/>',
  venom:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z"/><path d="M9 14h6M12 11v6"/>',
  poison:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z"/><circle cx="10" cy="14" r="1"/><circle cx="14" cy="16.5" r="1.4"/>',
  freeze:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  shield:'<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6Z"/>',
  thorns:'<path d="M12 7 8 8.6v3.2c0 2.6 1.6 4.4 4 5.4 2.4-1 4-2.8 4-5.4V8.6Z"/><path d="M12 2v3M4.5 5.5l2 2M19.5 5.5l-2 2M3 12h3M21 12h-3M6 19l2-2M18 19l-2-2"/>',
  potion:'<path d="M9 3h6M10 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3L14 8V3"/><path d="M7.5 14h9"/>',
  ssword:'<path d="M14 3l7 0 0 7-9 9-4-4z"/><path d="M5 16l3 3M3 21l3-3"/><circle cx="17" cy="7" r="1"/>',
  sshield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 11h.01M15 11h.01M10 15q2 1.5 4 0"/>',
  vflame:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3-1-3 0-6 0-8z"/>',
  devour:'<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/><path d="M9 15h6"/>',
  curse:'<circle cx="12" cy="10" r="6"/><path d="M9 9h.01M15 9h.01M10 21v-5h4v5"/>',
  smite:'<path d="M12 2v20M6 8h12"/><path d="M4 4l3 3M20 4l-3 3"/>',
  holy:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  steal:'<path d="M8 8V6a4 4 0 0 1 8 0v2"/><path d="M5 8h14l-1 13H6Z"/><path d="M10 13h4"/>',
  crit:'<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.5 6.5 20 8 13.4 3 9l6.4-.6Z"/>',
  focus:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'
};
const svg=k=>`<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]||''}</svg>`;
const heart=on=>`<svg viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1Z" fill="${on?'#e4574f':'#00000066'}"/></svg>`;
const av=(k,c)=>`<span class="av" style="--c:${c||'#888'}">${spr(k)}</span>`;
const ptsOf=p=>p.up?(p.pts||0):Math.max(0,lvlOf(p.xp)-1);
const upTxt=p=>{const u=upOf(p);return `เลือด ${u.hp} · พลังงาน ${u.en} · เวท ${u.sp} · กายภาพ ${u.ph}`};
const SPC=['venom','smite','ssword','sshield','vflame','devour','curse'];
const AVG={name:'ผู้ทวงแค้น',hp:70,en:5,c:'#7fe0c0',deck:{ssword:5,sshield:4,vflame:5,devour:2,curse:4}};
const heroC=h=>(HEROES[h]||MON[h]||(h==='avenger'?AVG:{c:'#888'})).c;

/* ===== engine (pure: works on a copy of state) ===== */
const deckOf=spec=>Object.entries(spec).flatMap(([k,n])=>Array(n).fill(k));
const DECKS={
  mage:{slash:6,double:4,fire:11,earth:16,chain:4,poison:9,freeze:9,shield:9,thorns:8,potion:9,holy:9,steal:8,focus:5,crit:4},
  rogue:{slash:20,double:10,fire:3,earth:5,chain:8,poison:8,freeze:8,shield:8,thorns:8,potion:8,holy:8,steal:7,focus:5,crit:5},
  priest:{slash:10,double:9,fire:9,earth:9,chain:8,poison:8,freeze:7,shield:8,thorns:8,potion:6,holy:12,steal:8,focus:5,crit:4},
  knight:{slash:9,double:9,fire:8,earth:8,chain:8,poison:8,freeze:8,shield:8,thorns:10,potion:9,holy:9,steal:8,focus:5,crit:4},
  alchemist:{slash:6,double:5,fire:8,earth:7,chain:8,poison:18,freeze:8,shield:8,thorns:7,potion:12,holy:8,steal:7,focus:5,crit:4},
  sage:{slash:8,double:8,fire:8,earth:8,chain:8,poison:8,freeze:8,shield:8,thorns:8,potion:8,holy:8,steal:8,focus:11,crit:4}
};
const buildDeck=h=>Object.entries(DECKS[h]||DECKS.knight).flatMap(([k,n])=>Array(n).fill(k));
const lvlOf=xp=>{let l=1;for(let i=1;i<XPS.length;i++)if(xp>=XPS[i])l=i+1;return l};
const upOf=p=>{const u=p.up||{hp:0,en:0,sp:0,ph:0},cs=p.curses||[];if(!cs.length)return u;const r={...u};for(const c of cs)r[c.s]--;return r};
const CST={hp:'เลือด -6',en:'พลังงาน -1',sp:'ดาเมจเวท -2',ph:'ดาเมจกายภาพ -1'},CSTU={hp:['เลือด',6],en:['พลังงาน',1],sp:['ดาเมจเวท',2],ph:['ดาเมจกายภาพ',1]};
// stacked curses summed per stat, e.g. "เลือด -12 · พลังงาน -1"
const cstTxt=cs=>['hp','en','sp','ph'].map(k=>{const n=cs.filter(c=>c.s===k).length;return n?`${CSTU[k][0]} -${CSTU[k][1]*n}`:''}).filter(Boolean).join(' · ');
function norm(s){for(const id of s.order){const p=s.ps[id];if(!p.up){p.up={hp:0,en:0,sp:0,ph:0};p.pts=lvlOf(p.xp)-1}if(!p.clr)p.clr=[];if(p.pts==null)p.pts=0;if(!p.hand){p.hand=[];p.disc=[];p.deck=shuffle(buildDeck(p.hero));fdraw(p,HAND)}if(!p.fin){p.fin=true;p.disc=[]}}}
const other=x=>x==='A'?'B':'A';
function L(s,t){s.log.push(t);if(s.log.length>40)s.log.splice(0,s.log.length-40)}
function BL(s,t){const b=s.battle;if(b){b.log.push(t);if(b.log.length>30)b.log.splice(0,b.log.length-30)}}
function mkF(o){return {id:o.id,name:o.name,hero:o.hero,mon:o.mon||null,hp:o.hp,max:o.hp,dmg:o.dmg||0,dp:o.dp||0,ds:o.ds||0,ben:o.ben??3,sh:0,en:0,hand:[],deck:shuffle(o.deck),disc:[],poi:o.poi||0,frz:false,thn:false,crit:false,evo:!!o.evo,evh:!!o.evh,xen:o.xen||0,zap:0,sin:0,bli:0,ept:0,bld:false,ssh:false}}
function fdraw(f,n){for(let i=0;i<n;i++){if(!f.deck.length){if(f.fin||!f.disc.length)return;f.deck=shuffle(f.disc);f.disc=[]}if(f.hand.length>=MAXH)return;f.hand.push(f.deck.pop())}}
const heroNm=p=>p.av?AVG.name+(p.ohero&&HEROES[p.ohero]?` (เดิม ${HEROES[p.ohero].name})`:''):p.evo&&EVO[p.hero]?EVO[p.hero].n+(p.evh?' (ครึ่งก้าว)':''):HEROES[p.hero].name;
function kn(f){return !!f.evo&&!f.mon&&f.hero==='knight'}
const HALFP=['slash','double','fire','shield','potion','holy'];
function evoNow(s,id,half){const p=s.ps[id];p.evo=true;p.evh=!!half;L(s,`✦ ${p.name} วิวัฒนาการเป็น ${EVO[p.hero].n}${half?' (ครึ่งก้าว เพราะสังหารมังกรก่อน Lv.5)':''}! (${EVO[p.hero].d})`);evoFill(s,id)}
function evoCheck(s,id){const p=s.ps[id];if(!p||p.av||!p.alive||!p.allc||lvlOf(p.xp)<9)return;if(!p.evo)evoNow(s,id,false);else if(p.evh){p.evh=false;L(s,`✦ ${p.name} ปลดปล่อยพลังเต็มของ ${EVO[p.hero].n}!`)}}
const BOTPICK=['fire','fire','double','holy','slash','shield','freeze'];
function pickCard(s,id,k){const p=s.ps[id];if(!p||!(p.pick>0)||!CARDS[k]||SPC.includes(k)||(p.evh&&!HALFP.includes(k))||s.battle||s.phase==='over')return false;p.deck.push(k);p.deck=shuffle(p.deck);p.pick--;L(s,`${p.name} เลือกการ์ด ${CARDS[k].name} เข้ากอง`);return true}
function gainXp(s,id,n){const p=s.ps[id];const o=lvlOf(p.xp);p.xp+=n;L(s,`${p.name} ได้ ${n} XP`);const l=lvlOf(p.xp);if(l>o){const g=l-Math.max(o,p.mlv||0);p.mlv=Math.max(p.mlv||0,l);if(g>0){p.pts=(p.pts||0)+g;L(s,`${p.name} เลเวลอัพ! เป็น Lv.${l} ได้แต้มอัปเกรด ${g}`);giveCards(s,id,g,'เลเวลอัพ')}else L(s,`${p.name} กลับมาเป็น Lv.${l} (เคยถึงแล้ว ไม่ได้แต้มซ้ำ)`)}evoCheck(s,id)}
// evolved players never run low: top the deck back up to 40 with random cards of their hero
function evoFill(s,id){const p=s.ps[id];if(!p||!p.evo||!p.alive||!p.deck)return;const n=40-p.deck.length;if(n<=0)return;const pool=buildDeck(p.hero);for(let i=0;i<n;i++)p.deck.push(pool[rnd(pool.length)]);p.deck=shuffle(p.deck);L(s,`${p.name} กองการ์ดเหลือน้อย ได้การ์ดสุ่ม ${n} ใบ ให้ครบ 40`)}
function giveCards(s,id,n,why){const p=s.ps[id];if(!p.deck||p.av)return;if(p.evo&&p.hero==='sage'){const np=p.evh?Math.ceil(n/2):n;p.pick=(p.pick||0)+np;L(s,`${p.name} ได้สิทธิ์เลือกการ์ดเข้ากอง ${np} ใบ (${why})`);n-=np;if(!n)return}const pool=buildDeck(p.hero),got=[];for(let i=0;i<n;i++){const k=pool[rnd(pool.length)];p.deck.push(k);got.push(CARDS[k].name)}p.deck=shuffle(p.deck);L(s,`${p.name} ได้การ์ด ${n} ใบ (${why}): ${got.join(', ')}`)}
function upgrade(s,id,k){const p=s.ps[id];norm(s);if(s.phase!=='roll'||s.order[s.turn]!==id||!UPS[k]||!(p.pts>0))return false;if(UPS[k].max&&p.up[k]>=UPS[k].max)return false;if(p.av)return false;
  p.up[k]++;p.pts--;L(s,`${p.name} อัปเกรด${UPS[k].n}`);return true}
const BOTUP={mage:['sp','hp','en','sp','hp','sp','en','hp'],rogue:['ph','hp','en','ph','hp','ph','en','hp'],knight:['ph','hp','en','hp','ph','hp','en','ph'],priest:['hp','sp','en','hp','ph','hp','en','sp'],alchemist:['hp','sp','en','hp','sp','hp','en','ph'],sage:['sp','hp','ph','hp','sp','hp','en','ph']};
function botUpgrade(s,id){const p=s.ps[id];norm(s);if(p.evo&&p.hero==='sage')for(let g=0;g<40&&p.pick>0;g++)pickCard(s,id,BOTPICK[rnd(BOTPICK.length)]);const L0=BOTUP[p.hero]||BOTUP.knight;for(let g=0;g<12&&p.pts>0;g++){const used=p.up.hp+p.up.en+p.up.sp+p.up.ph;let k=L0[used%L0.length];if(UPS[k].max&&p.up[k]>=UPS[k].max)k='hp';if(!upgrade(s,id,k))break}}
function sendHome(s,id){const p=s.ps[id];p.pos=0;p.mv={path:[0],n:++s.mseq}}
function loseLife(s,id){const p=s.ps[id];p.lives--;L(s,`${p.name} เสีย 1 ชีวิต (เหลือ ${p.lives})`);if(p.lives<=0){if(!p.revived&&lvlOf(p.xp)<=2)avRevive(s,id);else{p.alive=false;L(s,`${p.name} ออกจากเกมแล้ว!`)}}}
// knocked out at Lv.1-2: come back once as the Avenger with only the 20 soul cards
function avRevive(s,id){const p=s.ps[id];p.ohero=p.hero;p.hero='avenger';p.av=true;p.revived=true;p.alive=true;p.lives=1;p.evo=false;p.evh=false;p.lapb=0;p.pick=0;p.curses=[];p.buff={};p.clr=[];p.allc=false;
  const d=shuffle(Object.entries(AVG.deck).flatMap(([k,n])=>Array(n).fill(k)));p.hand=d.slice(0,HAND);p.deck=d.slice(HAND);p.disc=[];
  L(s,`☠ ${p.name} คืนชีพเป็นผู้ทวงแค้น! ชีวิต 70 · พลังงาน 5 · การ์ดวิญญาณ 20 ใบ (การ์ดหมดเมื่อไรตายทันที)`)}
function avOut(s){const b=s.battle;if(!b)return false;for(const sd of ['A','B']){const f=b[sd];if(f.av&&f.hp>0&&b[other(sd)].hp>0&&!f.hand.length&&!f.deck.length){f.hp=0;BL(s,`${f.name} การ์ดหมด วิญญาณสลายหายไป!`);return true}}return false}
function checkWin(s){const a=s.order.filter(id=>s.ps[id].alive);if(a.length<=1){s.winner=a[0]||s.order[0];s.phase='over';s.battle=null;L(s,`${s.ps[s.winner].name} ชนะเกม!`);return true}return false}
function nextTurn(s){for(let g=0;g<8;g++){s.turn=(s.turn+1)%s.order.length;if(s.turn===0){s.round++;if(s.round===NIGHT)L(s,'ราตรีมาเยือน! มอนสเตอร์แกร่งขึ้น แพ้มอนสเตอร์จะเสียชีวิต')}if(s.ps[s.order[s.turn]].alive)return}}
function newGame(list){const s={v:2,phase:'roll',round:1,turn:0,order:shuffle(list.map(p=>p.id)),ps:{},log:[],battle:null,dice:null,fight:null,winner:null,mseq:0};
  for(const p of list){const h=p.hero in HEROES?p.hero:'knight';s.ps[p.id]={name:String(p.name||'ผู้เล่น').slice(0,16),hero:h,bot:!!p.bot,pos:0,lives:3,xp:0,alive:true,buff:{},mv:null,up:{hp:0,en:0,sp:0,ph:0},pts:0,clr:[],hand:[],disc:[],fin:true,deck:shuffle(buildDeck(h))};fdraw(s.ps[p.id],HAND)}
  L(s,'เริ่มเกม! ลำดับ: '+s.order.map(i=>s.ps[i].name).join(' → '));return s}
function admin(s,op,id,a){norm(s);const p=id&&s.ps[id],b=s.battle,A=n=>L(s,`[แอดมิน] ${p?p.name+' ':''}${n}`);
  const fs=b&&p?['A','B'].map(x=>b[x]).find(f=>!f.mon&&f.id===id):null;
  switch(op){
    case'lv':{if(!p)return false;const l=Math.max(1,Math.min(9,+a|0)),o=lvlOf(p.xp);p.xp=XPS[l-1];p.pts=Math.max(0,(p.pts||0)+(l-o));A(`ตั้งเลเวลเป็น ${l}`);evoCheck(s,id);return true}
    case'xp':if(!p)return false;gainXp(s,id,+a||0);return true
    case'pts':if(!p)return false;p.pts=(p.pts||0)+(+a||0);A(`ได้แต้มอัปเกรด +${+a||0}`);return true
    case'life':{if(!p)return false;p.lives=Math.max(0,Math.min(3,+a|0));p.alive=p.lives>0;A(`ตั้งชีวิตเป็น ${p.lives}`);return true}
    case'goto':case'land':{if(!p||b)return false;p.pos=(((+a-1)%NT)+NT)%NT;p.mv={path:[p.pos],n:++s.mseq};A(`วาร์ปไปช่อง ${p.pos+1}`);if(op==='land'){if(s.phase!=='roll'||s.order[s.turn]!==id)return false;land(s,id,0)}return true}
    case'clearall':if(!p)return false;p.clr=[];for(let i=1;i<NT;i++)p.clr.push(i);p.allc=true;A('เคลียร์ครบทุกช่อง');evoCheck(s,id);return true
    case'clr0':if(!p)return false;p.clr=[];A('ล้างช่องที่เคลียร์');return true
    case'av':{if(!p||b||p.av)return false;p.revived=false;p.xp=Math.min(p.xp,XPS[1]);p.lives=1;A('ทำให้เสียชีวิตสุดท้าย (ทดสอบผู้ทวงแค้น)');loseLife(s,id);if(p.alive)sendHome(s,id);return true}
    case'evo':{if(!p||b||p.av)return false;if(a==='off'){p.evo=false;p.evh=false;p.lapb=0;p.pick=0;p.hand=p.hand.filter(k=>k!=='venom');A('ยกเลิกวิวัฒนาการ')}else evoNow(s,id,a==='half');return true}
    case'card':{if(!p||!CARDS[a.k])return false;const n=Math.max(1,Math.min(12,+a.n|0));for(let i=0;i<n;i++){if(fs&&fs.hand.length<MAXH)fs.hand.push(a.k);if(p.hand.length<MAXH&&!fs)p.hand.push(a.k);else if(!fs)p.deck.push(a.k)}A(`เพิ่มการ์ด ${CARDS[a.k].name} ${n} ใบ`);return true}
    case'deck':{if(!p||b)return false;p.deck=shuffle(buildDeck(p.hero));p.hand=[];p.disc=[];fdraw(p,HAND);A('เติมกอง 111 ใบและจั่วมือใหม่');return true}
    case'force':s.force=+a>=1&&+a<=12?+a:undefined;if(s.force===undefined)delete s.force;L(s,`[แอดมิน] ${s.force?'เต๋าครั้งถัดไป = '+s.force:'เต๋ากลับเป็นสุ่ม'}`);return true
    case'night':s.round=Math.max(s.round,NIGHT);L(s,'[แอดมิน] ข้ามไปกลางคืน');return true
    case'fight':if(!p||b||p.av||s.phase!=='roll'||s.order[s.turn]!==id||!MON[a])return false;A(`เรียก ${MON[a].name}`);startBattle(s,id,null,a);return true
    case'duel':if(!p||b||s.phase!=='roll'||s.order[s.turn]!==id||!s.ps[a]||a===id||!s.ps[a].alive)return false;A(`ดวลกับ ${s.ps[a].name}`);startBattle(s,id,a,null);return true
    case'bfull':if(!fs)return false;fs.hp=fs.max;fs.en=9;A('เลือดเต็มและพลังงาน 9');return true
    case'bkill':{if(!fs)return false;const t=b[fs===b.A?'B':'A'];t.hp=0;A('ฆ่าศัตรู');bfinish(s);return true}
  }return false}
function roll(s,id){if(s.phase!=='roll'||s.order[s.turn]!==id)return false;norm(s);const p=s.ps[id];const r1=1+rnd(6),r2=1+rnd(6),fv=s.force>=1&&s.force<=12?s.force:0,v=fv||r1+r2;delete s.force;evoCheck(s,id);
  // two dice; an admin-forced total is split across the faces (forced 1 shows 1 + blank)
  const da=fv?(fv===1?1:Math.min(6,fv-1)):r1,db=fv?fv-da:r2;
  if(p.clr.length>=NT-1){p.allc=true;p.clr=[];L(s,`${p.name} เคลียร์ครบทุกช่องแล้ว! ทุกช่องกลับมาให้เล่นใหม่`)}
  s.dice={v,a:da,b:db,n:(s.dice?s.dice.n:0)+1,by:id};let pos=p.pos,left=v,passed=false;const path=[];
  // one uncleared tile left: walk straight to it whatever the dice say
  const rest=[];for(let i=1;i<NT;i++)if(!p.clr.includes(i))rest.push(i);const only=!p.av&&rest.length===1?rest[0]:null;
  if(only===null){for(let g=0;g<NT*2&&left>0;g++){pos=(pos+1)%NT;path.push(pos);if(pos===0)passed=true;if(!p.clr.includes(pos))left--}}
  else if(only===pos)path.push(pos);
  else for(let g=0;g<NT;g++){pos=(pos+1)%NT;path.push(pos);if(pos===0)passed=true;if(pos===only)break}
  p.pos=pos;p.mv={path,n:++s.mseq};
  if(only!==null)L(s,`${p.name} ทอยได้ ${v} (${da}+${db}) แต่เหลือช่องให้เคลียร์ช่องเดียว เดินไปช่อง ${only+1} ทันที`);
  else L(s,`${p.name} ทอยได้ ${v} (${da}+${db})`+(path.length>v?` (ข้ามช่องที่เคลียร์แล้ว ${path.length-v} ช่อง)`:''));
  if(passed){L(s,`${p.name} เดินผ่านจุดเริ่ม`);if(p.curses&&p.curses.length){p.curses.forEach(c=>c.l--);const gone=p.curses.filter(c=>c.l<=0);p.curses=p.curses.filter(c=>c.l>0);if(gone.length)L(s,`${p.name} พ้นคำสาป ${cstTxt(gone)}`);if(p.curses.length)L(s,`${p.name} ยังติดคำสาป ${cstTxt(p.curses)}`)}gainXp(s,id,1);if(p.evo&&(p.hero==='rogue'||p.hero==='mage')){const lb=p.evh?1:2;p.lapb=(p.lapb||0)+lb;L(s,`${p.name} ผ่านรอบกระดาน ${p.hero==='rogue'?'ดาเมจกายภาพ':'ดาเมจเวท'} +${lb} (รวม +${p.lapb})`)}}
  land(s,id,0);return true}
const clear=(p,i)=>{if(i>0&&!p.clr.includes(i))p.clr.push(i);if(p.clr.length>=NT-1)p.allc=true};
function land(s,id,depth){const p=s.ps[id],t=TILES[p.pos];
  if(t!=='start'){const foe=s.order.find(o=>o!==id&&s.ps[o].alive&&s.ps[o].pos===p.pos);if(foe){L(s,`${p.name} เจอ ${s.ps[foe].name}! ดวลการ์ด`);startBattle(s,id,foe,null);return}}
  if(p.av){if(t!=='start')L(s,`${p.name} (ผู้ทวงแค้น) ล่องลอยอยู่ช่อง ${p.pos+1} ไม่มีอะไรเกิดขึ้น`);s.phase='roll';nextTurn(s);return}
  if(MON[t]){L(s,`${p.name} เจอ${MON[t].name}!`);startBattle(s,id,null,t);return}
  if(t==='chest'){const r=rnd(4);
    if(r===0){L(s,`${p.name} เปิดหีบ เจอคัมภีร์`);gainXp(s,id,2)}
    else if(r===1){p.buff.hp=(p.buff.hp||0)+6;L(s,`${p.name} เปิดหีบ ได้เกราะ การต่อสู้ครั้งหน้า +6 HP`)}
    else if(r===2){p.buff.en=(p.buff.en||0)+1;L(s,`${p.name} เปิดหีบ ได้คริสตัล การต่อสู้ครั้งหน้าพลังงาน +1`)}
    else{L(s,`หีบนั่นคือมิมิค!`);startBattle(s,id,null,'mimic');return}
    giveCards(s,id,2,'เปิดหีบ');clear(p,p.pos)}
  else if(t==='trap'){clear(p,p.pos);p.buff.poi=3;L(s,`${p.name} เหยียบกับดัก การต่อสู้ครั้งหน้าจะเริ่มด้วยพิษ`)}
  else if(t==='shrine'){clear(p,p.pos);p.buff.en=(p.buff.en||0)+1;L(s,`${p.name} สวดที่แท่นบูชา การต่อสู้ครั้งหน้าพลังงาน +1`);gainXp(s,id,1)}
  else if(t==='portal'&&depth===0){clear(p,p.pos);const opts=[];for(let i=0;i<NT;i++)if(i!==p.pos&&TILES[i]!=='portal'&&!p.clr.includes(i))opts.push(i);if(!opts.length)opts.push(0);const to=opts[rnd(opts.length)];
    L(s,`${p.name} ถูกวาร์ปไปช่อง ${to+1}`);p.pos=to;p.mv.path.push(to);land(s,id,1);return}
  s.phase='roll';nextTurn(s)}
function startBattle(s,aId,bId,mon){
  norm(s);const pf=id=>{const p=s.ps[id],u=upOf(p);const f=mkF({id,name:p.name,hero:p.hero,hp:p.av?AVG.hp:Math.max(1,HEROES[p.hero].hp+u.hp*6+(p.buff.hp||0)),dp:p.av?0:u.ph+(p.evo&&p.hero==='rogue'?p.lapb||0:0),ds:p.av?0:u.sp*2+(p.evo&&p.hero==='mage'?p.lapb||0:0),ben:p.av?AVG.en:3+u.en+(p.hero==='sage'?1:0),deck:[],poi:p.buff.poi?(p.evo&&!p.evh&&p.hero==='knight'?2:p.buff.poi):0,xen:p.buff.en||0,evo:p.evo,evh:p.evh});f.fin=true;f.av=!!p.av;f.cur=(p.curses||[]).length;f.deck=p.deck.slice();f.hand=p.hand.slice();f.disc=[];if(f.hand.length<3)fdraw(f,3-f.hand.length);p.buff={};return f};
  const night=s.round>=NIGHT?1+Math.floor((s.round-NIGHT)/4):0;
  const A=pf(aId),B=bId?pf(bId):mkF({id:'mon',name:MON[mon].name,hero:mon,mon,hp:MON[mon].hp+night*4,dmg:MON[mon].dmg+night,deck:deckOf(MON[mon].deck)});if(!bId)fdraw(B,HAND);
  s.battle={A,B,turn:'A',round:1,kind:bId?'pvp':'pve',tile:s.ps[aId].pos,idle:0,dm:false,log:[`${A.name} ปะทะ ${B.name}!`],n:(s.fight?s.fight.n:0)+1};
  s.phase='battle';bstart(s)}
function bstart(s){const b=s.battle;for(let g=0;g<6&&s.battle;g++){const f=b[b.turn];f.snap={hand:f.hand.slice(),deck:f.deck.slice(),disc:f.disc.slice()};f.sh=0;f.thn=false;f.ssh=false;
  if(f.poi>0){f.poi--;const pd=kn(f)?Math.max(1,Math.ceil((f.pdmg||2)*(f.evh?0.75:0.5))):(f.pdmg||2);f.hp-=pd;b.dm=true;BL(s,`พิษกัด ${f.name} เสีย ${pd} HP`);if(!f.poi)f.pdmg=0}
  if(f.hp>0&&b.round>=8){const d=b.round-7;f.hp-=d;BL(s,`พายุ! ${f.name} เสีย ${d} HP`)}
  if(f.hp<=0){bfinish(s);return}
  if(f.frz){f.frz=(f.frz===true?1:f.frz)-1;BL(s,`${f.name} ถูกแช่แข็ง ข้ามเทิร์น`+(f.frz?` (เหลืออีก ${f.frz})`:''));bswap(b);continue}
  if(!f.mon&&f.hero==='priest'&&f.hp<f.max)f.hp++;
  f.en=Math.max(0,(f.ben??3)+f.xen-f.zap);f.xen=0;f.zap=0;return}}
function bswap(b){b.turn=other(b.turn);if(b.turn==='A')b.round++}
function bmerge(s,side,i,j){const b=s.battle;if(!b||b.turn!==side)return false;const f=b[side];if(f.mon||!f.evo||f.hero!=='alchemist'||i===j||f.hand[i]!=='potion'||f.hand[j]!=='potion')return false;f.hand.splice(Math.max(i,j),1);f.hand[Math.min(i,j)]='venom';BL(s,`${f.name} รวมยาฟื้นฟู 2 ใบเป็นการ์ดพิษ`);return true}
function bend(s,side){const b=s.battle;if(!b||(side&&b.turn!==side))return false;const ef=b[b.turn];const h0=ef.hand.length;fdraw(ef,DRAW);if(ef.hand.length>h0)BL(s,`${ef.name} จั่วการ์ด ${ef.hand.length-h0} ใบ`);if(avOut(s)){bfinish(s);return true}
  if(ef.evo&&!ef.mon&&ef.hero==='priest'&&ef.hp>0){const g=Math.min(ef.evh?1:2,ef.max-ef.hp);if(g>0){ef.hp+=g;BL(s,`พรจากพระเจ้า ${ef.name} ฟื้น ${g} HP`)}}
  if(b.kind==='pvp'){b.idle=b.dm?0:b.idle+1;b.dm=false;if(b.idle>=10){bidle(s);return true}}
  if(ef.sin>0){ef.sin--;if(!ef.sin)BL(s,`${ef.name} พ้นสถานะคนบาป`)}if(ef.bli>0)ef.bli--;if(ef.ept>0)ef.ept--;
  bswap(b);bstart(s);return true}
// idle counts each player's turn: 10 = 5 turns each (the header's turn counter)
function bidle(s){const b=s.battle;if(b.A.hp===b.B.hp){bdraw(s);return}const w=b.A.hp>b.B.hp?'A':'B';
  L(s,`ไม่มีใครทำดาเมจกัน 5 เทิร์น! ${b[w].name} เลือดเหลือมากกว่า (${b[w].hp} ต่อ ${b[other(w)].hp})`);b[b.turn].snap=null;bfinish(s,w)}
function bdraw(s){const b=s.battle;L(s,'ไม่มีใครทำดาเมจกัน 5 เทิร์น และเลือดเท่ากัน! การต่อสู้จบ ทั้งคู่เสีย 1 ชีวิต');
  for(const sd of ['A','B']){const f=b[sd],pp=s.ps[f.id];pp.hand=f.hand.slice(0,MAXH);pp.deck=f.deck.slice();pp.disc=[]}
  let ids=[b.A.id,b.B.id];if(ids.every(i=>s.ps[i].lives<=1)){const sp=b.A.hp===b.B.hp?(rnd(2)?b.A:b.B):(b.A.hp>b.B.hp?b.A:b.B);ids=ids.filter(i=>i!==sp.id);L(s,`${sp.name} เลือดมากกว่า รอดจากการเสียชีวิต`)}
  for(const i of ids)loseLife(s,i);
  s.fight={n:b.n,w:'D',win:b.A.name,lose:b.B.name,winK:b.A.hero,kind:'pvp',winId:null,draw:true};
  for(const i of [b.A.id,b.B.id])if(s.ps[i].alive)sendHome(s,i);
  for(const i of [b.A.id,b.B.id])evoFill(s,i);
  s.battle=null;if(checkWin(s))return;s.phase='roll';nextTurn(s)}
function bhit(s,side,amt,kind){const b=s.battle,a=b[side],t=b[other(side)];if(t.hp<=0)return;if(a.bli>0){BL(s,`${a.name} ตาบอด โจมตีพลาดเป้า!`);return}if(t.ssh){BL(s,`โล่วิญญาณของ ${t.name} กันความเสียหายทั้งหมด`);return}
  if(kind==='phys'&&a.crit&&rnd(2)===0){const cb=Math.round(amt*0.5);amt+=cb;BL(s,`คริติคอล! ${a.name} ตีแรงขึ้น +${cb}`)}
  amt+=a.dmg+(kind==='phys'?(a.dp||0):kind==='spell'?(a.ds||0):0);if(!a.mon&&kind==='phys'&&a.hero==='rogue')amt+=1;if(!a.mon&&kind==='spell'&&a.hero==='mage')amt+=2;amt=Math.max(0,amt);
  if(!t.mon&&t.hero==='knight')amt=Math.max(0,amt-1);
  if(kn(t))amt=Math.ceil(amt*(t.evh?0.75:0.5));
  const ab=Math.min(t.sh,amt);t.sh-=ab;amt-=ab;t.hp-=amt;if(amt>0)b.dm=true;BL(s,`${t.name} เสีย ${amt} HP`+(ab?` (โล่กัน ${ab})`:''));
  if(kind==='phys'&&t.thn&&a.hp>0&&!a.ssh){const th=(kn(a)&&!a.evh?2:3)*Math.max(1,+t.thn||1);a.hp-=th;b.dm=true;BL(s,`หนามสะท้อน ${a.name} เสีย ${th} HP`)}}
function bheal(s,f,n){if(!f.mon&&f.hero==='priest')n+=3;const g=Math.max(0,Math.min(n,f.max-f.hp));f.hp+=g;BL(s,`${f.name} ฟื้น ${g} HP`)}
function bplay(s,side,i,pk){const b=s.battle;if(!b||b.turn!==side)return false;const f=b[side],t=b[other(side)],k=f.hand[i],c=CARDS[k];
  if(!c||f.en<c.cost||f.hp<=0||t.hp<=0)return false;if(f.sin>0&&c.k==='heal')return false;const alc=!f.mon&&f.hero==='alchemist'?2:1;
  f.hand.splice(i,1);f.disc.push(k);f.en-=c.cost;BL(s,`${f.name} ใช้ ${c.name}`);if(f.ept>0&&c.cost>0&&!f.ssh){const d=c.cost*2;f.hp-=d;b.dm=true;BL(s,`พิษพลังงาน! ${f.name} เสีย ${d} HP`)}
  switch(k){
    case'slash':bhit(s,side,4,'phys');break;
    case'double':bhit(s,side,3,'phys');if(t.hp>0&&f.hp>0)bhit(s,side,3,'phys');break;
    case'fire':bhit(s,side,7,'spell');break;
    case'earth':bhit(s,side,2,'spell');break;
    case'ssword':case'vflame':{const kc=t.mon?0:(s.ps[t.id].kills||0);BL(s,`${t.name} เคยฆ่ามอนสเตอร์ ${kc} ตัว`);bhit(s,side,kc,k==='ssword'?'phys':'spell');break}
    case'sshield':f.ssh=true;BL(s,`${f.name} กางโล่วิญญาณ กันความเสียหายทุกอย่างจนถึงเทิร์นหน้า`);break;
    case'devour':{if(t.ssh){BL(s,`โล่วิญญาณของ ${t.name} กันการกลืนชีวิต`);break}const d=Math.max(1,Math.ceil(t.hp*0.25)),g=Math.min(d,f.max-f.hp);t.hp-=d;f.hp+=g;b.dm=true;BL(s,`${f.name} กลืนชีวิต ${t.name} ${d} HP (ฟื้น ${g})`);break}
    case'curse':{const tp=!t.mon&&s.ps[t.id];if(!tp||tp.av){BL(s,`คำสาปไม่มีผลกับ ${t.name}`);break}
      const st=['hp','en','sp','ph'][rnd(4)];tp.curses=tp.curses||[];tp.curses.push({s:st,l:2});t.cur=(t.cur||0)+1;
      if(st==='hp'){t.max=Math.max(1,t.max-6);t.hp=Math.max(1,Math.min(t.max,t.hp-6))}else if(st==='en')t.ben=Math.max(0,(t.ben??3)-1);else if(st==='ph')t.dp-=1;else t.ds-=2;
      BL(s,`${t.name} ติดคำสาป! ${CST[st]} นาน 2 รอบกระดาน`+(tp.curses.length>1?` (ซ้อน ${tp.curses.length} ชั้น รวม ${cstTxt(tp.curses)})`:''));break}
    case'chain':bhit(s,side,4,'spell');t.zap=Math.max(t.zap||0,kn(t)?(t.evh?(rnd(4)?alc:0):Math.ceil(alc/2)*rnd(2)):alc);break;
    case'poison':{const st=t.poi>0;t.pdmg=st?(t.pdmg||2)+alc:2*alc;t.poi=Math.max(t.poi,kn(t)&&!t.evh?2:3);BL(s,`${t.name} ติดพิษ`+(st?` ซ้ำ ดาเมจพิษเป็น ${t.pdmg}`:alc>1?' รุนแรง':''));break}
    case'freeze':{if(kn(t)&&rnd(t.evh?4:2)===0){BL(s,`${t.name} ต้านทานการแช่แข็ง`);break}const fz=kn(t)&&!t.evh?Math.ceil(alc/2):alc;t.frz=Math.max(t.frz===true?1:(t.frz||0),fz);BL(s,`${t.name} จะข้าม ${fz} เทิร์นถัดไป`);break}
    case'shield':f.sh+=5;break;
    case'thorns':f.thn=Math.min(3,(+f.thn||0)+1);if(f.thn>1)BL(s,`เกราะหนามซ้อนเป็น ×${f.thn}`);break;
    case'crit':f.crit=true;BL(s,`${f.name} เล็งจุดตาย ตีกายภาพมีโอกาสคริติคอล`);break;
    case'potion':if(f.bld)BL(s,`${f.name} เลือดไหลไม่หยุด ยาฟื้นฟูไม่ได้ผล`);else bheal(s,f,5);break;
    case'holy':if(f.bld){f.bld=false;BL(s,'แสงศักดิ์สิทธิ์ล้างพิษเลือดไหล')}bheal(s,f,9);if(t.av&&t.hp>0){if(t.ssh)BL(s,`โล่วิญญาณกันแสงศักดิ์สิทธิ์ไว้`);else{t.hp-=9;b.dm=true;BL(s,`แสงศักดิ์สิทธิ์แผดเผา ${t.name} เสีย 9 HP`)}}break;
    case'smite':{const d=Math.max(1,Math.ceil(f.max*0.2));BL(s,`${f.name} ลงทัณฑ์ของพระเจ้า`);bhit(s,side,d,'spell');if(t.hp>0&&rnd(10)===0){t.sin=2;BL(s,`${t.name} ติดสถานะคนบาป ใช้การ์ดฟื้นฟูไม่ได้ 2 เทิร์น`)}break}
    case'steal':{const el=t.hand.map((x,j)=>j);
      if(el.length){let j;if(f.evo&&!f.mon&&f.hero==='sage'){if(f.evh)el.length=Math.ceil(el.length/2);const SP=x=>{const q=['fire','holy','double','chain','freeze','poison','crit','thorns','slash','shield','potion','focus','steal'].indexOf(x);return q<0?99:q};j=(pk!=null&&el.includes(pk))?pk:el.slice().sort((x,y)=>SP(t.hand[x])-SP(t.hand[y]))[0]}else j=el[rnd(el.length)];
        const g=t.hand.splice(j,1)[0];if(f.hand.length<MAXH)f.hand.push(g);else f.disc.push(g);BL(s,f.evo&&f.hero==='sage'?`ขโมยการ์ด ${CARDS[g].name} ไป`:`ขโมยการ์ดไป 1 ใบ`)}
      else if(t.deck.length){const g=t.deck.pop();if(f.hand.length<MAXH)f.hand.push(g);BL(s,`ขโมยการ์ดจากกองของ ${t.name} 1 ใบ`)}break}
    case'venom':{const hf=f.evh,v=hf?[0,1,5][rnd(3)]:rnd(6),kt=kn(t),rs=kt&&rnd(t.evh?4:2)===0;
      if(!t.mon&&t.evo&&t.hero==='alchemist'){BL(s,`${t.name} คือราชันโอสถ พิษไม่ได้ผล ไม่เกิดอะไรขึ้น`);break}
      if(v===0){t.sh=0;t.thn=false;BL(s,'พิษกัดเกราะ! ทำลายโล่และเกราะหนามของศัตรู')}
      else if(v===1){if(rs)BL(s,`${t.name} ต้านพิษตาบอด`);else{t.bli=Math.max(t.bli||0,2);BL(s,`พิษตาบอด! ${t.name} โจมตีพลาดเป้าทุกครั้ง 2 เทิร์น`)}}
      else if(v===2){if(rs)BL(s,`${t.name} ต้านพิษพลังงาน`);else{t.ept=Math.max(t.ept||0,hf?1:2);BL(s,`พิษพลังงาน! ${t.name} ใช้พลังงานละ 2 HP ${hf?1:2} เทิร์น`)}}
      else if(v===3){BL(s,'พิษร้าย!');bhit(s,side,Math.max(1,Math.ceil(f.max*0.25)),'spell')}
      else if(v===4){let n=0;for(let j=0;j<(hf?1:2);j++){if(!t.hand.length)break;t.hand.splice(rnd(t.hand.length),1);n++}BL(s,`พิษหลอนประสาท! ศัตรูทิ้งการ์ด ${n} ใบ`)}
      else{if(rs)BL(s,`${t.name} ต้านพิษเลือดไหล`);else{t.bld=true;BL(s,`พิษเลือดไหล! ${t.name} ใช้ยาฟื้นฟูไม่ได้ผล จนกว่าจะใช้แสงศักดิ์สิทธิ์`)}}
      break}
    case'focus':f.en+=1;fdraw(f,1);break}
  avOut(s);if(f.hp<=0||t.hp<=0)bfinish(s);
  return true}
function bfinish(s,fw){const b=s.battle;if(!b)return;
  const af=b[b.turn];if(af.snap&&!fw){af.hand=af.snap.hand;af.deck=af.snap.deck;af.disc=af.snap.disc}
  for(const sd of ['A','B']){const f=b[sd],pp=!f.mon&&s.ps[f.id];if(pp){pp.hand=f.hand.slice(0,MAXH);pp.deck=f.deck.slice();pp.disc=[]}}
  const w=fw||((b.A.hp<=0&&b.B.hp<=0)?other(b.turn):(b.A.hp<=0?'B':'A'));const win=b[w],lose=b[other(w)];
  L(s,`${win.name} ชนะ ${lose.name}!`);
  s.fight={n:b.n,w,win:win.name,lose:lose.name,winK:win.hero,kind:b.kind,winId:win.id};
  if(b.kind==='pvp'){loseLife(s,lose.id);if(s.ps[win.id].alive)gainXp(s,win.id,2);if(s.ps[lose.id].alive)sendHome(s,lose.id)}
  else{const pid=b.A.id;if(w==='A'){s.ps[pid].kills=(s.ps[pid].kills||0)+1;const lv0=lvlOf(s.ps[pid].xp);const nx=s.round>=NIGHT?2:1;gainXp(s,pid,MON[b.B.mon].xp*nx);if(b.B.mon==='dragon'&&lv0<5&&!s.ps[pid].evo&&s.ps[pid].alive)evoNow(s,pid,true);if(b.B.mon==='dragon')giveCards(s,pid,2+rnd(4),'ชนะมังกร');else giveCards(s,pid,2+rnd(2),'ชนะ'+MON[b.B.mon].name);const pp=s.ps[pid];if(pp.evo&&pp.hero==='priest'&&pp.alive&&rnd(100)<(pp.evh?25:50)){pp.deck.push('smite');pp.deck=shuffle(pp.deck);L(s,`${pp.name} ได้การ์ด การลงทัณฑ์ของพระเจ้า`)}if(pp.evo&&pp.hero==='alchemist'&&pp.alive&&rnd(100)<75){pp.deck.push('venom');pp.deck=shuffle(pp.deck);L(s,`${pp.name} ได้การ์ด พิษหลากสายพันธุ์`)}if(pp.clr&&pp.pos===b.tile)clear(pp,b.tile);evoCheck(s,pid)}
    else{if(b.B.mon==='dragon'||s.round>=NIGHT)loseLife(s,pid);if(s.ps[pid].alive){L(s,`${b.A.name} ถูกส่งกลับจุดเริ่ม`);sendHome(s,pid)}}}
  for(const sd of ['A','B'])if(!b[sd].mon)evoFill(s,b[sd].id);
  s.battle=null;if(checkWin(s))return;s.phase='roll';nextTurn(s)}
// give up a monster fight: no life lost, stay on the tile, drop one level
function bgiveup(s,side){const b=s.battle;if(!b||b.kind!=='pve'||b.turn!==side||b[side].mon)return false;const f=b[side],m=b[other(side)],p=s.ps[f.id];
  p.hand=f.hand.slice(0,MAXH);p.deck=f.deck.slice();p.disc=[];const l=lvlOf(p.xp);p.xp=l>1?XPS[l-2]:0;
  L(s,`${f.name} ยอมแพ้ ${m.name}! ไม่เสียชีวิต แต่เลเวลลดเป็น Lv.${lvlOf(p.xp)}`);
  s.fight={n:b.n,w:other(side),win:m.name,lose:f.name,winK:m.hero,kind:'pve',winId:null,gu:true};evoFill(s,f.id);
  s.battle=null;if(checkWin(s))return true;s.phase='roll';nextTurn(s);return true}
const ctrlOf=(s,side)=>{const f=s.battle[side];if(f.mon)return 'auto';const p=s.ps[f.id];return p&&p.bot?'auto':f.id};

/* ===== bot: tries each card a few times, keeps the best ===== */
function judge(s,side,n){const b=s.battle;if(!b||b.n!==n)return s.fight&&s.fight.n===n?(s.fight.w==='D'?-2000:s.fight.w===side?1e4:-1e4):0;
  const m=b[side],o=b[other(side)];
  return (m.crit?4:0)+0.9*m.hp-(m.hp<=8?(8-m.hp)*1.5:0)+Math.min(m.sh,8)*0.6+m.hand.length*0.2-m.poi*1.5-(o.hp+o.sh*0.6+o.poi*2.5-(o.frz?10:0)+o.zap*3-(o.bli||0)*2-(o.ept||0)*2-(o.bld?2:0)+(o.hp<=8?(8-o.hp)*0.8:0))}
function botBattle(s,side){const n=s.battle.n;
  for(let g=0;g<12;g++){const b=s.battle;if(!b||b.n!==n||b.turn!==side)return;const f=b[side],base=judge(s,side,n);let best=null;
    f.hand.forEach((k,i)=>{if(CARDS[k].cost>f.en)return;let sum=0;for(let r=0;r<3;r++){const x=structuredClone(s);bplay(x,side,i);sum+=judge(x,side,n)}const sc=sum/3-base-CARDS[k].cost*0.15;if(!best||sc>best.sc)best={i,sc}});
    if(!best||best.sc<=0.3)break;bplay(s,side,best.i)}
  if(s.battle&&s.battle.n===n&&s.battle.turn===side)bend(s,side)}

/* ===== rules panel + home art ===== */
$('#brandspr').innerHTML=spr('knight');
$('#homeart').innerHTML=['start','slime','chest','goblin','shrine','portal','knight','','mage','ogre','trap','','dragon','','slime','goblin','rogue','','priest','chest','slime','ogre','trap','slime','mimic'].map((k,i)=>`<div class="${k==='dragon'?'hi':''}">${k?spr(k):''}</div>`).join('');
$('#rheroes').innerHTML=Object.entries(HEROES).map(([k,h])=>`<div class="ritem"><span class="px">${spr(k)}</span><b>${h.name} · ${h.hp} HP</b><span>${h.passive}</span></div>`).join('');
$('#rtiles').innerHTML=Object.entries(TT).map(([k,t])=>`<div class="ritem"><span class="px">${spr(k)}</span><b>${t.n}</b><span>${t.d}</span></div>`).join('');
$('#rdecks').innerHTML=`<div class="ritem" style="color:${AVG.c}"><b style="color:var(--ink)">${AVG.name} · 20 ใบ</b><span>${Object.entries(AVG.deck).map(([k,n])=>CARDS[k].name+' '+n).join(' · ')}</span></div>`+Object.entries(DECKS).map(([h,d])=>`<div class="ritem" style="color:${HEROES[h].c}"><b style="color:var(--ink)">${HEROES[h].name} · ${Object.values(d).reduce((a,b)=>a+b,0)} ใบ</b><span>${Object.entries(d).filter(([k,n])=>n).sort((a,b)=>b[1]-a[1]).map(([k,n])=>CARDS[k].name+' '+n).join(' · ')}</span></div>`).join('');
$('#rcards').innerHTML=Object.entries(CARDS).map(([k,c])=>`<div class="ritem" style="color:${KC[c.k]}">${svg(k)}<b style="color:var(--ink)">${c.name} · ${c.cost} พลัง</b><span>${KN[c.k]} — ${c.d}</span></div>`).join('');

/* ===== app state ===== */
let db=null,user=null,uid=null,mode=null,room=null,roomCode=null,lobby=[],seats=[];
let unsubRoom=null,unsubPlayers=null,roomsList=[],coverOK=null,prevF={},fightSeen=null;
let dpos={},seenMv={},animQ=[],animT=null,diceSeen=null,diceUntil=0,autoKey=null;
const AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',BOTNAMES=['บอทโหด','บอทเหล็ก','บอทเงา','บอทไฟ'];
let wq=Promise.resolve();
const queue=fn=>{wq=wq.then(fn).catch(e=>{toast(e&&e.code==='invalid_argument'?'บันทึกไม่ได้ — คุณอาจมีสิทธิ์แค่ดู ให้เจ้าของแชร์สิทธิ์แก้ไขให้':'บันทึกไม่สำเร็จ ลองอีกครั้ง')});return wq};
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.remove('hide');clearTimeout(tt);tt=setTimeout(()=>t.classList.add('hide'),3500)}
const net=m=>{$('#net').textContent=m;$('#net').classList.toggle('hide',!m)};
function getNick(){const v=$('#nick').value.trim().slice(0,16);if(!v){toast('ใส่ชื่อในเกมก่อน');$('#nick').focus()}return v}
try{$('#nick').value=localStorage.getItem('scb-nick')||''}catch(e){}
$('#nick').addEventListener('change',()=>{try{localStorage.setItem('scb-nick',$('#nick').value.trim())}catch(e){}});

/* ===== online ===== */
(()=>{
  if(typeof P2P==='undefined'||typeof Peer==='undefined'){net('โหลดระบบออนไลน์ไม่สำเร็จ — ระหว่างนี้เล่นในเครื่องเดียวได้');return}
  db=P2P.db;
  try{uid=localStorage.getItem('scb-uid');if(!uid){uid='u'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem('scb-uid',uid)}}catch(e){uid='u'+Math.random().toString(36).slice(2,12)}
  user={id:async()=>uid,can:async()=>true};
  net('');
  $('#create').disabled=$('#join').disabled=false;
  const h=location.hash.slice(1).toUpperCase();
  if(/^[A-Z0-9]{4}$/.test(h)&&getNick()){if(P2P.savedHost()===h)resumeHost(h);else enterRoom(h)}
})();
async function resumeHost(code){try{await P2P.host(code,true);await enterRoom(code)}catch(e){toast('เปิดห้องเดิมไม่ได้ ลองสร้างห้องใหม่');location.hash=''}}
function renderRooms(){const now=Date.now();const l=roomsList.filter(r=>r&&now-(r.created||0)<6*3600e3).sort((a,b)=>b.created-a.created);
  $('#rooms').innerHTML=l.length?l.map(r=>`<li><button data-room="${esc(r.code)}"><span>ห้อง <b>${esc(r.code)}</b> · โดย ${esc(r.hostName||'ใครสักคน')}</span><span>เข้าร่วม</span></button></li>`).join(''):'<li class="empty">ยังไม่มีห้องเปิดอยู่ — สร้างห้องแล้วชวนเพื่อนได้เลย</li>'}
async function createRoom(){if(!db||!uid)return;const nick=getNick();if(!nick)return;
  try{let code,ok=false;for(let t=0;t<6&&!ok;t++){code=Array.from({length:4},()=>AL[rnd(AL.length)]).join('');
      try{await P2P.host(code);ok=true}catch(e){if(!e||e.type!=='unavailable-id')throw e}}
    if(!ok)throw new Error('code');
    await db.doc('rooms/'+code).set({code,host:uid,hostName:nick,status:'lobby',created:Date.now(),state:null,seq:0});
    await enterRoom(code)}catch(e){toast('สร้างห้องไม่ได้ — ต้องต่ออินเทอร์เน็ตและโหลดระบบออนไลน์ให้ได้')}}
async function enterRoom(code){if(!db||!uid)return;code=String(code).toUpperCase();const nick=getNick();if(!nick)return;
  try{if(!P2P.isHost(code)){try{await P2P.join(code)}catch(e){toast(e&&e.type==='peer-unavailable'?'ไม่พบห้อง '+code+' (เจ้าของห้องต้องเปิดหน้านี้ค้างไว้)':'ต่อเข้าห้องไม่ได้ ลองใหม่อีกครั้ง');return}}
    const snap=await db.doc('rooms/'+code).get();
    if(!snap.exists){toast('ไม่พบห้อง '+code);return}
    const r=snap.data();const ps=await db.collection(`rooms/${code}/players`).get();
    const mine=ps.docs.some(d=>d.id===uid);
    if(r.status==='lobby'&&!mine){if(ps.size>=6){toast('ห้องเต็มแล้ว');return}
      const used=ps.docs.map(d=>d.data().hero);const hero=Object.keys(HEROES).find(h=>!used.includes(h))||'knight';
      await db.doc(`rooms/${code}/players/${uid}`).set({name:nick,hero,at:Date.now()})}
    else if(r.status!=='lobby'&&!(r.state&&r.state.ps&&r.state.ps[uid]))toast('เกมในห้องนี้เริ่มไปแล้ว คุณเข้าดูได้');
    resetView();mode='net';roomCode=code;room=r;lobby=ps.docs.map(d=>({id:d.id,...d.data()}));
    location.hash=code;
    unsubRoom=db.doc('rooms/'+code).onSnapshot(s=>{if(!s.exists){toast('ห้องถูกปิดแล้ว');leave(true);return}room=s.data();render()},()=>toast('การเชื่อมต่อกับห้องหลุด ลองออกแล้วเข้าใหม่'));
    unsubPlayers=db.collection(`rooms/${code}/players`).onSnapshot(q=>{lobby=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.at||0)-(b.at||0));render()},()=>{});
    render()}catch(e){toast('เข้าห้องไม่ได้ ลองใหม่อีกครั้ง')}}
function resetView(){dpos={};seenMv={};animQ=[];clearTimeout(animT);animT=null;diceSeen=null;diceUntil=0;autoKey=null;coverOK=null;prevF={};fightSeen=null}
function leave(silent){if(unsubRoom)unsubRoom();if(unsubPlayers)unsubPlayers();unsubRoom=unsubPlayers=null;
  if(mode==='net'&&!silent&&room&&room.status==='lobby'){const c=roomCode,alone=lobby.filter(p=>!p.bot).length<=1&&room.host===uid;
    queue(()=>db.doc(`rooms/${c}/players/${uid}`).delete());if(alone)queue(()=>db.doc('rooms/'+c).delete())}
  try{P2P.leave()}catch(e){}
  mode=null;room=null;roomCode=null;lobby=[];resetView();$('#ovl').innerHTML='';
  if(location.hash)location.hash='';render()}
function commit(nr){room=nr;render();if(mode==='net'){const c=roomCode;queue(()=>db.doc('rooms/'+c).set(nr))}}
function act(fn){if(!room||!room.state)return;const s=structuredClone(room.state);if(fn(s)===false)return;
  commit({...room,state:s,seq:(room.seq||0)+1,status:s.phase==='over'?'over':'playing'})}
const isAuto=()=>mode==='local'||(mode==='net'&&room&&room.host===uid);
function actor(s){if(!s||s.phase==='over')return null;if(s.phase==='roll'){const id=s.order[s.turn];return s.ps[id].bot?'auto':id}
  return s.battle?ctrlOf(s,s.battle.turn):null}
const myId=()=>{if(mode!=='local')return uid;const a=actor(room&&room.state);return a&&a!=='auto'?a:null};
function mySide(s,me){const b=s.battle;if(!b||!me)return null;if(!b.A.mon&&b.A.id===me)return 'A';if(!b.B.mon&&b.B.id===me)return 'B';return null}

/* ===== animation ===== */
const animating=()=>animQ.length>0||!!animT||Date.now()<diceUntil;
function syncAnim(s){
  if(s.dice&&s.dice.n!==diceSeen){if(diceSeen!==null)diceUntil=Date.now()+650;diceSeen=s.dice.n}
  for(const id of s.order){const p=s.ps[id],n=p.mv?p.mv.n:0;
    if(dpos[id]===undefined){dpos[id]=p.pos;seenMv[id]=n;continue}
    if(n!==seenMv[id]){seenMv[id]=n;for(const q of p.mv.path)animQ.push([id,q])}
    else if(!animQ.some(a=>a[0]===id))dpos[id]=p.pos}
  if(animQ.length&&!animT)animT=setTimeout(step,Math.max(0,diceUntil-Date.now()));
  else if(!animQ.length&&!animT&&Date.now()<diceUntil)animT=setTimeout(()=>{animT=null;render()},diceUntil-Date.now()+20)}
function step(){animT=null;const a=animQ.shift();if(!a){render();return}dpos[a[0]]=a[1];paintTokens();
  animT=setTimeout(animQ.length?step:()=>{animT=null;render()},animQ.length?200:320)}

/* ===== auto players (bots, monsters) run on the host's screen ===== */
function driveAuto(){const s=room&&room.state;if(!s||s.phase==='over'||!isAuto()||animating())return;
  if(actor(s)!=='auto')return;const key=room.seq;if(autoKey===key)return;autoKey=key;
  setTimeout(()=>{const t=room&&room.state;if(!t||room.seq!==key||animating()){autoKey=null;if(t)render();return}
    if(t.phase==='roll')act(x=>{const id=x.order[x.turn];botUpgrade(x,id);roll(x,id)});else if(t.battle)act(x=>botBattle(x,x.battle.turn))},900)}

/* ===== render ===== */
function render(){admRender();
  const st=room?room.status:null;
  $('#home').classList.toggle('hide',!!room);
  $('#lobby').classList.toggle('hide',st!=='lobby');
  $('#game').classList.toggle('hide',!(st==='playing'||st==='over'));
  $('#hdr').innerHTML=room?`${roomCode?`<span class="pill">ห้อง ${esc(roomCode)}</span>`:'<span class="pill">ในเครื่องนี้</span>'}<button id="leave">ออก</button>`:'';
  if(st==='lobby'){$('#ovl').innerHTML='';renderLobby()}else if(st)renderGame();else $('#ovl').innerHTML='';
}
function heroCards(cur){return Object.entries(HEROES).map(([k,h])=>`<button class="hcard ${cur===k?'on':''}" style="--c:${h.c}" data-hero="${k}" aria-pressed="${cur===k}"><span class="px">${spr(k)}</span><b>${h.name}</b><span>${h.passive}</span></button>`).join('')}
function renderLobby(){
  if(mode==='local'){
    $('#lobby').innerHTML=`<div class="lobtop"><div class="codebox"><h2>เล่นในเครื่องเดียว</h2><p>ตั้งชื่อ เลือกฮีโร่ และเลือกว่าแต่ละที่นั่งเป็นคนหรือบอท ระหว่างตาของแต่ละคนจะมีหน้าจอบังการ์ดให้</p></div>
      <ul class="seats">${seats.map((p,i)=>`<li class="seat">${av(p.hero,heroC(p.hero))}<div style="flex:1;display:grid;gap:4px"><input data-sn="${i}" value="${esc(p.name)}" maxlength="16" aria-label="ชื่อผู้เล่น ${i+1}"><div class="row" style="gap:4px"><select data-sh="${i}" aria-label="ฮีโร่ผู้เล่น ${i+1}">${Object.entries(HEROES).map(([k,h])=>`<option value="${k}" ${p.hero===k?'selected':''}>${h.name}</option>`).join('')}</select><select data-sb="${i}" aria-label="คนหรือบอท"><option value="">คนเล่น</option><option value="1" ${p.bot?'selected':''}>บอท</option></select></div></div></li>`).join('')}</ul></div>
      <div class="row"><button class="pri" id="start">เริ่มเกม</button></div>`;return}
  const me=lobby.find(p=>p.id===uid),host=room.host===uid,list=lobby.slice(0,6);
  $('#lobby').innerHTML=`<div class="lobtop"><div class="codebox"><span style="color:var(--mute)">รหัสห้อง</span><div class="code">${esc(roomCode)}</div><p>ส่งรหัสนี้ให้เพื่อนพิมพ์เข้าห้อง หรือส่งลิงก์ ${esc(location.origin&&location.origin!=="null"?location.href:"")} (เจ้าของห้องต้องเปิดหน้านี้ค้างไว้)</p></div>
    <ul class="seats">${[0,1,2,3,4,5].map(i=>{const p=list[i];return p?`<li class="seat">${av(p.hero,heroC(p.hero))}<div><span class="nm">${esc(p.name)}${p.id===uid?' (คุณ)':''}</span><small>${esc((HEROES[p.hero]||HEROES.knight).name)}${p.bot?' · บอท':''}${p.id===room.host?' · เจ้าของห้อง':''}</small></div>${host&&p.bot?`<button data-kick="${esc(p.id)}" style="margin-inline-start:auto;min-height:36px">เอาออก</button>`:''}</li>`:host?`<li class="seat empty"><button data-addbot style="width:100%">+ เพิ่มบอท</button></li>`:`<li class="seat empty">ที่ว่าง — รอเพื่อน</li>`}).join('')}</ul></div>
    ${me?`<h2>เลือกฮีโร่ของคุณ</h2><div class="heroes">${heroCards(me.hero)}</div>`:'<p class="spect">คุณกำลังดูห้องนี้</p>'}
    <div class="row">${host?`<button class="pri" id="start" ${list.length<2?'disabled':''}>เริ่มเกม (${list.length}/4)</button>${list.length<2?'<span style="color:var(--mute)">ต้องมีอย่างน้อย 2 คน</span>':''}`:'<span style="color:var(--mute)">รอเจ้าของห้องกดเริ่มเกม…</span>'}</div>`}

const DOTS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieHtml(v,rolling){const on=DOTS[rolling?1+rnd(6):v]||[];return `<div class="die${rolling?' rolling':''}" aria-label="ลูกเต๋า ${rolling?'กำลังหมุน':v}">${[0,1,2,3,4,5,6,7,8].map(i=>`<i class="${on.includes(i)?'on':''}"></i>`).join('')}</div>`}
function paintTokens(){const s=room&&room.state;if(!s||!s.ps)return;const cur=s.phase==='roll'?s.order[s.turn]:null;
  for(let i=0;i<NT;i++){const el=document.getElementById('tk'+i);if(!el)continue;
    el.innerHTML=s.order.filter(id=>s.ps[id].alive&&dpos[id]===i).map(id=>`<span class="${id===cur&&!animating()?'cur':''}" title="${esc(s.ps[id].name)}">${spr(s.ps[id].hero)}</span>`).join('');
    el.parentElement.classList.toggle('here',s.order.some(id=>id===cur&&dpos[id]===i))}}
function renderGame(){const s=room.state;
  if(!s||!s.v){$('#game').innerHTML=`<div class="spect" style="grid-column:1/-1;padding:40px">ห้องนี้เป็นเกมการ์ดเวอร์ชันเก่า ${isAuto()?'<br><br><button class="pri" id="reset">ล้างห้องแล้วเริ่มเกมกระดานใหม่</button>':'รอเจ้าของห้องเริ่มใหม่'}</div>`;$('#ovl').innerHTML='';return}
  syncAnim(s);
  const me=myId(),cur=s.order[s.turn],cp=s.ps[cur],act0=actor(s);
  const myRoll=s.phase==='roll'&&act0===me&&!!me&&!animating();
  const rolling=Date.now()<diceUntil;
  const view=(me&&s.ps[me])?s.ps[me]:(s.ps[cur]&&!s.ps[cur].bot?s.ps[cur]:null),vclr=view&&view.clr?view.clr:[];
  const tiles=TILES.map((t,i)=>{const [r,c]=GRID(i);return `<div class="tl${vclr.includes(i)?' done':''}" style="grid-area:${r+1}/${c+1};--t:${TT[t].c}" title="${TT[t].n}: ${TT[t].d}${vclr.includes(i)?' (เคลียร์แล้ว จะถูกข้าม)':''}"><span class="no">${i+1}</span><span class="ti">${spr(t)}</span><div class="tk" id="tk${i}"></div></div>`}).join('');
  const night=s.round>=NIGHT;
  let center=`<div><span class="sub">รอบ ${s.round}${night?' · กลางคืน':''}</span><h2 class="${myRoll?'mine':''}">${s.phase==='over'?'จบเกม':s.phase==='battle'?'กำลังต่อสู้!':myRoll?'ตาของคุณ':'ตาของ '+esc(cp.name)}</h2></div>
    <div style="display:grid;place-items:center;align-content:center;gap:6px"><div style="display:flex;gap:8px">${dieHtml(s.dice?(s.dice.a??Math.min(6,s.dice.v)):1,rolling)}${dieHtml(s.dice?(s.dice.b??0):1,rolling)}</div>${s.dice&&!rolling?`<small style="color:var(--mute)">รวม ${s.dice.v}</small>`:''}</div>
    <div>${myRoll&&ptsOf(s.ps[me])>0?`<span class="sub pts">มีแต้มอัปเกรด ${ptsOf(s.ps[me])} แต้ม · กดใช้ที่การ์ดของคุณ</span><br>`:''}${myRoll?'<button class="pri" id="roll">ทอยเต๋า</button>':s.phase==='roll'&&act0==='auto'?'<span class="sub">บอทกำลังทอย…</span>':s.phase==='roll'?`<span class="sub">รอ ${esc(cp.name)} ทอยเต๋า</span>`:''}${isAuto()&&mode==='net'&&s.phase!=='over'&&act0!=='auto'&&act0!==me?'<br><button id="skip" style="min-height:36px;margin-top:6px;font-size:14px">ข้ามคนที่ไม่อยู่</button>':''}</div>`;
  const players=s.order.map(id=>{const p=s.ps[id],l=lvlOf(p.xp),nx=XPS[l]||null,pv=XPS[l-1]||0;const bf=[p.buff.hp?`เกราะ +${p.buff.hp}`:'',p.buff.en?`พลัง +${p.buff.en}`:'',p.buff.poi?'คำสาปพิษ':'',(p.curses||[]).length?`คำสาป ${cstTxt(p.curses)} (เหลือ ${p.curses.map(c=>c.l).join('/')} รอบกระดาน)`:''].filter(Boolean).join(' · ');
    return `<div class="pl${id===cur&&s.phase!=='over'?' turn':''}${p.alive?'':' dead'}">${av(p.hero,heroC(p.hero))}<span class="nm"><span>${esc(p.name)}${mode==='net'&&id===uid?' (คุณ)':''}</span><small>${heroNm(p)} Lv.${l}${p.bot?' · บอท':''}</small></span>
      <span class="hearts">${[0,1,2].map(i=>heart(i<p.lives)).join('')}<span class="meta" style="margin-inline-start:6px">ช่อง ${p.pos+1}</span></span>
      <span style="display:grid;gap:2px"><span class="xp"><i style="width:${nx?Math.min(100,(p.xp-pv)/(nx-pv)*100):100}%"></i></span><span class="meta"><span>${p.xp} XP${nx?` / ${nx}`:' · เลเวลสูงสุด'}</span>${bf?`<span>${bf}</span>`:''}</span></span>
      <span class="upline">${upTxt(p)}${ptsOf(p)>0?` · <span class="pts">แต้มเหลือ ${ptsOf(p)}</span>`:''}${p.hand?` · การ์ดบนมือ ${p.hand.length}/${MAXH} · กองเหลือ ${(p.deck||[]).length}`:''}${(p.clr||[]).length?` · เคลียร์แล้ว ${(p.clr||[]).length}/${NT-1} ช่อง`:''}</span>
      ${p.av?`<span class="meta" style="color:${AVG.c};grid-column:1/-1">☠ ผู้ทวงแค้น: ชีวิต 70 · พลังงาน 5 · สู้มอนสเตอร์ไม่ได้ ดวลผู้เล่นได้ · การ์ดหมดตายทันที · โดนแสงศักดิ์สิทธิ์เสีย 9</span>`:p.evo?`<span class="meta" style="color:#f2c14e;grid-column:1/-1">✦ ${EVO[p.hero].d}${p.evh?' (ครึ่งก้าว · เคลียร์ครบ+Lv.9 เพื่อพลังเต็ม)':''}${p.lapb?` · โบนัสรอบ +${p.lapb}`:''}</span>`:`<span class="meta" style="grid-column:1/-1">วิวัฒนาการ: เคลียร์ครบทุกช่อง ${p.allc?'✓':'✗'} · Lv.9 ${l>=9?'✓':'✗'}</span>`}
      ${myRoll&&id===me&&ptsOf(p)>0&&!p.av?`<div class="ups">${Object.entries(UPS).map(([k,u])=>`<button data-up="${k}" ${u.max&&upOf(p)[k]>=u.max?'disabled':''}>+ ${u.n}<small>${u.d}</small></button>`).join('')}</div>`:''}${pickUI(s,p,id,me)}</div>`}).join('');
  $('#game').innerHTML=`<div class="board" aria-label="กระดานเกม">${tiles}<div class="ctr">${center}</div></div>
    <div class="side">${players}<ol class="log" aria-label="บันทึกเกม">${s.log.slice(-14).reverse().map(t=>`<li>${esc(t)}</li>`).join('')}</ol></div>`;
  paintTokens();renderOverlay(s,me);
  if(s.fight&&s.fight.n!==fightSeen){if(fightSeen!==null&&!s.battle)toast(s.fight.draw?'เสมอ! เลือดเท่ากัน ทั้งคู่เสีย 1 ชีวิต':s.fight.gu?`${s.fight.lose} ยอมแพ้ เลเวลลด 1`:`${s.fight.win} ชนะ ${s.fight.lose}!`);fightSeen=s.fight.n}
  driveAuto();
}
let admOpen=false,admSel=null,admCard='fire',admN=1,admTo=1,admMon='slime';
function admRender(){const el=$('#adm');if(!el)return;const s=room&&room.state;
  if(!s||room.status!=='playing'||!isAuto()||s.phase==='over'){el.innerHTML='';return}
  if(!admOpen){el.innerHTML='<button class="admb" data-a="toggle">🛠 แอดมิน</button>';return}
  if(!admSel||!s.ps[admSel])admSel=s.order[s.turn];const cur=s.order[s.turn],pl=s.ps[admSel],b=s.battle;
  const op=(arr,sel,f)=>arr.map(x=>`<option value="${x}" ${x==sel?'selected':''}>${f(x)}</option>`).join('');
  const B=(a,v,t,dis)=>`<button data-a="${a}" ${v!==undefined?`data-v="${v}"`:''} ${dis?'disabled':''}>${t}</button>`;
  el.innerHTML=`<div class="admp"><div class="admh"><b>🛠 แอดมิน (ทดสอบ)</b><button data-a="toggle">ปิด</button></div>
    <label>ผู้เล่น <select data-s="sel">${op(s.order,admSel,i=>esc(s.ps[i].name)+(i===cur?' (ตานี้)':''))}</select></label>
    <p class="admn">Lv.${lvlOf(pl.xp)} · ${pl.xp} XP · ชีวิต ${pl.lives} · ช่อง ${pl.pos+1}${pl.evo?` · ✦ ${heroNm(pl)}`:''}</p>
    <div class="admr"><span>เลเวล</span>${[1,3,5,7,9].map(l=>B('lv',l,l)).join('')}${B('xp',10,'+10 XP')}${B('pts',3,'+3 แต้ม')}</div>
    <div class="admr"><span>ชีวิต</span>${[0,1,2,3].map(l=>B('life',l,l)).join('')}</div>
    <div class="admr"><span>ช่อง</span><input type="number" min="1" max="${NT}" value="${admTo}" data-s="to">${B('goto','','วาร์ป',!!b)}${B('land','','วาร์ป+เข้าช่อง',!!b||admSel!==cur||s.phase!=='roll')}</div>
    <div class="admr">${B('clearall','','เคลียร์ครบ 23 ช่อง')}${B('clr0','','ล้างช่องเคลียร์')}</div>
    <div class="admr"><span>วิวัฒนาการ</span>${B('evo','full','เต็ม',!!b)}${B('evo','half','ครึ่งก้าว',!!b)}${B('evo','off','ยกเลิก',!!b)}</div>
    <div class="admr"><span>ผู้ทวงแค้น</span>${B('av','1','ตาย→คืนชีพ',!!b)}</div>
    <div class="admr"><span>การ์ด</span><select data-s="card">${op(Object.keys(CARDS),admCard,k=>CARDS[k].name)}</select><input type="number" min="1" max="12" value="${admN}" data-s="n">${B('card','','เพิ่ม')}${B('deck','','เติมกอง',!!b)}</div>
    <div class="admr"><span>เต๋าครั้งหน้า</span>${[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>B('force',n,n)).join('')}${B('force',0,'สุ่ม')}${s.force?`<small>ตั้งไว้ ${s.force}</small>`:''}</div>
    <div class="admr"><span>เวลา</span>${B('night','','ข้ามไปกลางคืน')}</div>
    <div class="admr"><span>สู้</span><select data-s="mon">${op(Object.keys(MON),admMon,k=>MON[k].name)}</select>${B('fight','','เรียกมาสู้ (ตานี้)',!!b||admSel!==cur||s.phase!=='roll')}</div>
    <div class="admr"><span>ดวล</span>${s.order.filter(i=>i!==cur&&s.ps[i].alive).map(i=>B('duel',i,esc(s.ps[i].name),!!b||admSel!==cur||s.phase!=='roll')).join('')}</div>
    <div class="admr"><span>ในสู้</span>${B('bfull','','เลือดเต็ม+พลังงาน 9',!b)}${B('bkill','','ฆ่าศัตรู',!b)}</div></div>`}
($('#adm')||document.createElement('div')).addEventListener('change',e=>{const k=e.target.dataset.s;if(!k)return;if(k==='sel')admSel=e.target.value;else if(k==='card')admCard=e.target.value;else if(k==='mon')admMon=e.target.value;else if(k==='n')admN=Math.max(1,Math.min(12,+e.target.value||1));else if(k==='to')admTo=Math.max(1,Math.min(NT,+e.target.value||1));admRender()});
($('#adm')||document.createElement('div')).addEventListener('click',e=>{const bt=e.target.closest('[data-a]');if(!bt||bt.disabled)return;const a=bt.dataset.a;
  if(a==='toggle'){admOpen=!admOpen;admRender();return}
  const v=bt.dataset.v,id=admSel,arg=a==='goto'||a==='land'?admTo:a==='card'?{k:admCard,n:admN}:a==='fight'?admMon:v;
  if(a==='fight'||a==='duel'){act(x=>admin(x,a,id,a==='duel'?v:admMon));return}
  act(x=>admin(x,a,id,arg))});
let stealI=null;
function pickUI(s,p,id,me){return id===me&&(p.pick||0)>0&&!s.battle&&s.phase!=='over'?`<div class="ups"><span class="meta" style="width:100%">เลือกการ์ดเข้ากอง เหลือ ${p.pick} ใบ</span>${Object.keys(CARDS).filter(k=>!SPC.includes(k)&&(!p.evh||HALFP.includes(k))).map(k=>`<button data-pc="${k}">${CARDS[k].name}<small>${CARDS[k].d}</small></button>`).join('')}</div>`:''}
function mrgUI(f,myT){return myT&&f.evo&&!f.mon&&f.hero==='alchemist'&&f.hand.filter(k=>k==='potion').length>=2?'<button id="mrg" style="margin-top:6px">รวมยาฟื้นฟู 2 ใบ → การ์ดพิษ (หรือลากยาไปวางบนยาอีกใบ)</button>':''}
function stealUI(b,side){if(stealI===null||b.turn!==side)return '';const f=b[side],t=b[other(side)];if(!f.evo||f.hero!=='sage'||f.hand[stealI]!=='steal')return '';let o=t.hand.map((k,j)=>[k,j]);if(f.evh)o=o.slice(0,Math.ceil(o.length/2));if(!o.length)return '';return `<div class="hand" aria-label="เลือกการ์ดที่จะขโมย"><p class="spect" style="width:100%">เลือกการ์ดที่จะขโมย <button id="stc">ยกเลิก</button></p>${o.map(([k,j])=>{const c=CARDS[k];return `<button class="card" style="--k:${KC[c.k]}" data-st="${j}"><span class="cost">${c.cost}</span><small>${KN[c.k]}</small>${svg(k)}<b>${c.name}</b><p>${c.d}</p></button>`}).join('')}</div>`}
function fighter(f,side,turn){const hurt=prevF[side]!==undefined&&f.hp<prevF[side];
  const chips=[f.sh?`<span class="chip s">โล่ ${f.sh}</span>`:'',f.poi?`<span class="chip p">พิษ ${f.poi}</span>`:'',f.frz?'<span class="chip f">แช่แข็ง</span>':'',f.thn?`<span class="chip t">หนาม${f.thn>1?' ×'+f.thn:''}</span>`:'',f.crit?'<span class="chip h">คริติคอล</span>':'',f.zap?'<span class="chip f">ช็อต</span>':'',f.sin?`<span class="chip p">คนบาป ${f.sin}</span>`:'',f.bli?`<span class="chip p">ตาบอด ${f.bli}</span>`:'',f.ept?`<span class="chip p">พิษพลังงาน ${f.ept}</span>`:'',f.bld?'<span class="chip p">เลือดไหล</span>':'',f.ssh?'<span class="chip b">โล่วิญญาณ</span>':'',f.cur?`<span class="chip p">คำสาป${f.cur>1?' ×'+f.cur:''}</span>`:'',f.dmg?`<span class="chip h">ดาเมจ +${f.dmg}</span>`:'',f.ds?`<span class="chip h">เวท +${f.ds}</span>`:'',f.dp?`<span class="chip h">กายภาพ +${f.dp}</span>`:'',`<span class="chip h">การ์ด ${f.hand.length}</span>`,f.fin?`<span class="chip h">กอง ${f.deck.length}</span>`:''].join('');
  return `<div class="ft ${side}${turn?' turn':''}${hurt?' hurt':''}"><span class="px">${spr(f.hero)}</span><b>${f.evo?'✦ ':''}${esc(f.name)}</b><span class="bar"><i style="width:${Math.max(0,f.hp/f.max*100)}%"></i></span><span class="hpt">${Math.max(0,f.hp)}/${f.max} HP${turn?' · กำลังเล่น':''}</span><span class="chips">${chips}</span></div>`}
function renderOverlay(s,me){const o=$('#ovl');
  if(s.phase==='over'){const w=s.ps[s.winner];o.innerHTML=`<div class="ov"><div class="ovbox"><span class="px">${spr(w.hero)}</span><h2>${esc(w.name)} ชนะ!</h2><span style="color:var(--mute)">${heroNm(w)} Lv.${lvlOf(w.xp)} · เหลือ ${w.lives} ชีวิต · ${s.round} รอบ</span><div class="row" style="justify-content:center">${isAuto()?'<button class="pri" id="again">เล่นอีกรอบ</button>':'<span style="color:var(--mute)">รอเจ้าของห้องเริ่มรอบใหม่</span>'}<button id="leave2">ออก</button></div></div></div>`;return}
  const b=s.battle;
  if(!b||animating()){o.innerHTML='';prevF={};return}
  const a=actor(s);
  if(mode==='local'&&a&&a!=='auto'&&a!==coverOK){const p=s.ps[a];o.innerHTML=`<div class="ov"><div class="ovbox"><span class="px">${spr(p.hero)}</span><h2>ตาของ ${esc(p.name)}</h2><span style="color:var(--mute)">ส่งเครื่องให้ ${esc(p.name)} แล้วกดเพื่อดูการ์ด</span><button class="pri" id="ready">พร้อมแล้ว</button></div></div>`;return}
  const side=mySide(s,me),f=side?b[side]:null,myT=side&&b.turn===side;
  o.innerHTML=`<div class="ov"><div class="fight" role="dialog" aria-label="การต่อสู้">
    <h2>${b.kind==='pvp'?'ดวลการ์ด!':'ต่อสู้มอนสเตอร์!'} <span style="font-size:.6em;color:var(--mute)">ช่อง ${b.tile+1} · เทิร์น ${b.round}${b.round>=8?' · พายุ':''}</span></h2>
    <div class="arena">${fighter(b.A,'A',b.turn==='A')}<span class="vs">VS</span>${fighter(b.B,'B',b.turn==='B')}</div>
    <ol class="flog">${b.log.slice(-8).reverse().map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
    ${f?`<div class="fbar"><span class="en">พลังงาน ${Array.from({length:Math.max(3,f.en)},(_,i)=>`<i class="${i<f.en?'on':''}"></i>`).join('')}</span>${myT?'<span class="spect" style="font-size:13px">ชนะในเทิร์นนี้ การ์ดที่ใช้จะกลับคืนมือ · กดจบเทิร์นได้การ์ดจากกอง 2 ใบ</span>'+(b.kind==='pve'?'<button id="bgu" title="ไม่เสียชีวิต แต่เลเวลลด 1">ยอมแพ้</button>':'')+'<button class="pri" id="bend">จบเทิร์น</button>':`<span class="spect">รอ ${esc(b[b.turn].name)}…</span>`}</div>
      ${stealUI(b,side)}<div class="hand" aria-label="การ์ดในมือ">${f.hand.map((k,i)=>{const c=CARDS[k];return `<button class="card" style="--k:${KC[c.k]}" data-i="${i}" draggable="${(k==='potion'&&myT&&f.evo&&!f.mon&&f.hero==='alchemist')?'true':'false'}" ${(!myT||f.en<c.cost||(f.sin>0&&c.k==='heal'))?(((k==='potion'&&myT&&f.evo&&!f.mon&&f.hero==='alchemist'))?'data-dim="1"':'disabled'):''}><span class="cost">${c.cost}</span><small>${KN[c.k]}</small>${svg(k)}<b>${c.name}</b><p>${c.d}</p></button>`}).join('')||'<p class="spect">ไม่มีการ์ดในมือ</p>'}</div>${mrgUI(f,myT)}`
      :`<p class="spect">${a==='auto'?esc(b[b.turn].name)+' กำลังคิด…':'รอ '+esc(b[b.turn].name)+' เล่น…'}</p>`}
  </div></div>`;
  prevF={A:b.A.hp,B:b.B.hp};
}

/* ===== local ===== */
function startLocal(){const n=+$('#lcount').value;const hs=Object.keys(HEROES);
  seats=Array.from({length:n},(_,i)=>({id:'p'+(i+1),name:i===0&&$('#nick').value.trim()?$('#nick').value.trim().slice(0,16):'ผู้เล่น '+(i+1),hero:hs[i%hs.length],bot:false}));
  resetView();mode='local';roomCode=null;room={status:'lobby',host:'local',state:null,seq:0};render()}

/* ===== events ===== */
$('#create').addEventListener('click',createRoom);
$('#join').addEventListener('click',()=>{const c=$('#code').value.trim().toUpperCase();if(c.length===4)enterRoom(c);else toast('รหัสห้องมี 4 ตัว')});
$('#code').addEventListener('keydown',e=>{if(e.key==='Enter')$('#join').click()});
$('#local').addEventListener('click',startLocal);
$('#rooms').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b)enterRoom(b.dataset.room)});
$('#hdr').addEventListener('click',e=>{if(e.target.closest('#leave'))leave()});
$('#lobby').addEventListener('click',e=>{
  const hb=e.target.closest('[data-hero]');
  if(hb&&mode==='net'){const h=hb.dataset.hero,c=roomCode;lobby=lobby.map(p=>p.id===uid?{...p,hero:h}:p);render();queue(()=>db.doc(`rooms/${c}/players/${uid}`).update({hero:h}))}
  if(e.target.closest('[data-addbot]')&&mode==='net'&&lobby.length<6){const used=lobby.map(p=>p.hero),hs=Object.keys(HEROES);const hero=hs.find(x=>!used.includes(x))||hs[rnd(hs.length)];
    const nm=BOTNAMES.find(n=>!lobby.some(p=>p.name===n))||'บอท';const id='bot-'+Math.random().toString(36).slice(2,8),c=roomCode;
    lobby=[...lobby,{id,name:nm,hero,bot:true,at:Date.now()}];render();queue(()=>db.doc(`rooms/${c}/players/${id}`).set({name:nm,hero,bot:true,at:Date.now()}))}
  const kb=e.target.closest('[data-kick]');if(kb&&mode==='net'){const id=kb.dataset.kick,c=roomCode;lobby=lobby.filter(p=>p.id!==id);render();queue(()=>db.doc(`rooms/${c}/players/${id}`).delete())}
  if(e.target.closest('#start')){const list=(mode==='local'?seats:lobby.slice(0,6)).map(p=>({id:p.id,name:p.name,hero:p.hero,bot:!!p.bot}));if(list.length<2)return;
    resetView();commit({...room,status:'playing',state:newGame(list),seq:(room.seq||0)+1})}});
$('#lobby').addEventListener('input',e=>{const n=e.target.dataset.sn;if(n!==undefined)seats[n].name=e.target.value.slice(0,16)||'ผู้เล่น '+(+n+1)});
$('#lobby').addEventListener('change',e=>{const n=e.target.dataset.sh;if(n!==undefined){seats[n].hero=e.target.value;render()}const b=e.target.dataset.sb;if(b!==undefined){seats[b].bot=!!e.target.value;render()}});
$('#game').addEventListener('click',e=>{const s=room&&room.state;if(!s)return;const me=myId();
  const pc=e.target.closest('[data-pc]');if(pc){act(x=>pickCard(x,me,pc.dataset.pc));return}
  const ub=e.target.closest('[data-up]');if(ub&&!ub.disabled){act(x=>upgrade(x,me,ub.dataset.up));return}
  if(e.target.closest('#roll')){if(!animating())act(x=>roll(x,me));return}
  if(e.target.closest('#skip')){act(x=>{if(x.phase==='roll'){L(x,`ข้ามตา ${x.ps[x.order[x.turn]].name}`);nextTurn(x)}else if(x.battle){BL(x,`ข้ามเทิร์น ${x.battle[x.battle.turn].name}`);bend(x)}});return}
  if(e.target.closest('#reset')){commit({...room,status:'lobby',state:null,seq:(room.seq||0)+1})}});
const dcard=e=>e.target.closest&&e.target.closest('.card[draggable="true"]');
$('#ovl').addEventListener('dragstart',e=>{const c=dcard(e);if(c){e.dataTransfer.setData('text/plain',c.dataset.i);e.dataTransfer.effectAllowed='move'}});
$('#ovl').addEventListener('dragover',e=>{if(dcard(e))e.preventDefault()});
$('#ovl').addEventListener('drop',e=>{const c=dcard(e);if(!c)return;e.preventDefault();const s=room&&room.state;if(!s)return;const side=mySide(s,myId()),i=+e.dataTransfer.getData('text/plain'),j=+c.dataset.i;if(side&&i!==j)act(x=>bmerge(x,side,i,j))});
$('#ovl').addEventListener('click',e=>{const s=room&&room.state;if(!s)return;const me=myId();
  if(e.target.closest('#stc')){stealI=null;render();return}
  const sb=e.target.closest('[data-st]');if(sb){const side=mySide(s,me),i=stealI;stealI=null;if(side&&i!==null)act(x=>bplay(x,side,i,+sb.dataset.st));return}
  const c=e.target.closest('.card');if(c&&!c.disabled){const side=mySide(s,me);if(side){const i=+c.dataset.i,b=s.battle,fh=b&&b[side];if(fh&&fh.evo&&fh.hero==='sage'&&fh.hand[i]==='steal'&&b[other(side)].hand.length){stealI=i;render();return}act(x=>bplay(x,side,i))}return}
  if(e.target.closest('#mrg')){const side=mySide(s,me);if(side)act(x=>{const q=x.battle[side].hand.map((k,n)=>k==='potion'?n:-1).filter(n=>n>=0);return bmerge(x,side,q[0],q[1])});return}
  if(e.target.closest('#bgu')){const bt=e.target.closest('#bgu');if(!bt.dataset.c){bt.dataset.c='1';bt.textContent='กดอีกครั้งเพื่อยอมแพ้ (เลเวล -1)';return}const side=mySide(s,me);if(side)act(x=>bgiveup(x,side));return}
  if(e.target.closest('#bend')){const side=mySide(s,me);if(side)act(x=>bend(x,side));return}
  if(e.target.closest('#ready')){coverOK=actor(s);render();return}
  if(e.target.closest('#again')){resetView();commit({...room,status:'lobby',state:null,seq:(room.seq||0)+1});return}
  if(e.target.closest('#leave2'))leave()});
}
