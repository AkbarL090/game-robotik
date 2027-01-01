/* =====================================================================
   STUDIO LOGIKA — Pemrograman Dasar, Logika & Sensor (kurikulum Level 4)
   Program blok → robot gudang di grid. Program diuji di 2 ruang berbeda,
   jadi robot harus memakai sensor, bukan menghafal jalan.
   ===================================================================== */
const DX=[1,0,-1,0],DY=[0,1,0,-1];// 0 kanan,1 bawah,2 kiri,3 atas
const LGT=66,LGOX=(900-8*66)/2,LGOY=(560-6*66)/2+8;
const BLK={
  maju:{n:'Maju',ic:'<path d="M12 20V5M6 11l6-6 6 6" />'},
  kiri:{n:'Belok kiri',ic:'<path d="M17 20v-7a5 5 0 0 0-5-5H5M9 4 5 8l4 4" />'},
  kanan:{n:'Belok kanan',ic:'<path d="M7 20v-7a5 5 0 0 1 5-5h7M15 4l4 4-4 4" />'},
  ambil:{n:'Ambil',ic:'<path d="M6 10h12v9H6zM9 10V6h6v4M12 13v3" />'},
  ulangi:{n:'Ulangi',ic:'<path d="M4 12a8 8 0 0 1 14-5M20 4v4h-4M20 12a8 8 0 0 1-14 5M4 20v-4h4" />',box:1},
  selama:{n:'Selama belum sampai',ic:'<path d="M4 12h12M12 6l6 6-6 6M20 5v14" />',box:1},
  jika:{n:'Jika',ic:'<path d="M12 3l9 9-9 9-9-9z M12 8v5M12 16v.5" />',box:1}
};
const COND={depan:'ada dinding di depan',kanan:'jalan di kanan terbuka',baterai:'lantai ada baterai'};
const LGLV=[
  {id:1,name:'Urutan',par:8,max:12,pal:['maju','kiri','kanan'],cond:[],
   say:'Robot gudang ini menunggu perintah. Susun langkah-langkahnya supaya ia sampai ke dok pengisian.',
   maps:[{d:0,m:['########','#S....##','#####.##','#####.##','#####G##','########']}]},
  {id:2,name:'Ulangi',par:6,max:8,pal:['maju','kiri','kanan','ulangi'],cond:[],
   say:'Tangga zig-zag! Langkahnya berulang. Kamu cuma punya 8 blok, jadi pakai Ulangi.',
   maps:[{d:0,m:['########','#S.#####','##..####','###..###','####..##','#####.G#']}]},
  {id:3,name:'Sensor Jarak',par:4,max:8,pal:['maju','kiri','kanan','ulangi','selama','jika'],cond:['depan'],
   say:'Satu program, dua ruangan berbeda. Robot tidak tahu petanya, tapi punya sensor jarak di depan. Pakai Selama dan Jika.',
   maps:[{d:0,m:['########','#S.....#','######.#','#G.....#','########','########']},
         {d:3,m:['########','#.....##','#.###.##','#.#G..##','#S######','########']}]},
  {id:4,name:'Ambil Baterai',par:6,max:10,pal:['maju','kiri','kanan','ambil','ulangi','selama','jika'],cond:['depan','baterai'],
   say:'Dok baru mau mengisi kalau semua baterai sudah diambil. Letak baterai berbeda di tiap ruang. Sensor lantai bisa melihatnya.',
   maps:[{d:0,m:['########','#S.B...#','######B#','#G..B..#','########','########']},
         {d:3,m:['########','#...B.##','#B###.##','#.#G.B##','#S######','########']}]},
  {id:5,name:'Labirin',par:7,max:12,pal:['maju','kiri','kanan','ambil','ulangi','selama','jika'],cond:['depan','kanan','baterai'],
   say:'Labirin berbelok ke kanan dan ke kiri. Trik penjelajah: selalu ikuti dinding di sisi kanan.',
   maps:[{d:1,m:['########','#S..#..#','#.#.#.##','#.#...G#','#.####.#','#......#']},
         {d:0,m:['########','#S#....#','#.#.##.#','#...#..#','###.#.##','#G..#..#']}]}
];
let LV=LGLV[0],prog=[],lgid=0,cursor={c:'root',after:null},lgMap=0,bot=null,run=null,lgSpeed=1,lgDone=false,lgMood='idle',beam=null,lgBat=[];
function lgS(){if(!S.lg)S.lg={unlocked:1,stars:{},lv:1};return S.lg}
const tile=(m,x,y)=>(y<0||y>=m.length||x<0||x>=8)?'#':m[y][x];
const isWall=(m,x,y)=>tile(m,x,y)==='#';
function mapStart(mp){for(let y=0;y<mp.m.length;y++){const x=mp.m[y].indexOf('S');if(x>=0)return{x,y,d:mp.d}}}
/* ---------- program model ---------- */
function newNode(t){const n={id:++lgid,t};if(t==='ulangi'){n.n=3;n.a=[]}if(t==='selama')n.a=[];if(t==='jika'){n.c=LV.cond[0];n.a=[];n.b=[]}return n}
function countBlocks(l=prog){return l.reduce((s,n)=>s+1+(n.a?countBlocks(n.a):0)+(n.b?countBlocks(n.b):0),0)}
function findList(c,l=prog){if(c==='root')return prog;for(const n of l){if(c===n.id+'.a')return n.a;if(c===n.id+'.b')return n.b;for(const k of['a','b'])if(n[k]){const r=findList(c,n[k]);if(r)return r}}return null}
function findNode(id,l=prog,par=prog){for(const n of l){if(n.id===id)return{n,list:l};for(const k of['a','b'])if(n[k]){const r=findNode(id,n[k]);if(r)return r}}return null}
function addBlock(t){
  if(run)return;if(countBlocks()>=LV.max){lgMsg(`Batas ${LV.max} blok tercapai. Coba ringkas dengan Ulangi atau Selama.`,true);return}
  const list=findList(cursor.c)||prog,n=newNode(t);let i=list.length;
  if(cursor.after){const k=list.findIndex(x=>x.id===cursor.after);if(k>=0)i=k+1}
  list.splice(i,0,n);SFX.snap();
  if(BLK[t].box){cursor={c:n.id+'.a',after:null}}else cursor.after=n.id;
  renderProg(n.id);
}
/* ---------- editor rendering ---------- */
const icon=t=>`<svg viewBox="0 0 24 24" aria-hidden="true">${BLK[t].ic}</svg>`;
function nodeHTML(n){
  const sel=cursor.after===n.id?' sel':'';
  if(!BLK[n.t].box)return`<div class="blk k-${n.t}${sel}" data-id="${n.id}" tabindex="0">${icon(n.t)}<span>${BLK[n.t].n}</span><button class="x" data-del="${n.id}" aria-label="Hapus">×</button></div>`;
  const slot=(c,l)=>`${l.map(nodeHTML).join('')}<button class="slot${cursor.c===c&&!cursor.after?' on':''}" data-c="${c}">+ taruh blok di sini</button>`;
  let head='';
  if(n.t==='ulangi')head=`${icon('ulangi')}<span>Ulangi</span><span class="num"><button data-dn="${n.id}" aria-label="Kurangi">−</button><b>${n.n}</b><button data-up="${n.id}" aria-label="Tambah">+</button></span><span>kali</span>`;
  if(n.t==='selama')head=`${icon('selama')}<span>Selama belum sampai di dok</span>`;
  if(n.t==='jika')head=`${icon('jika')}<span>Jika</span><select data-cond="${n.id}" aria-label="Kondisi sensor">${LV.cond.map(c=>`<option value="${c}" ${c===n.c?'selected':''}>${COND[c]}</option>`).join('')}</select>`;
  return`<div class="box k-${n.t}${sel}" data-id="${n.id}"><div class="bh" data-id="${n.id}" tabindex="0">${head}<button class="x" data-del="${n.id}" aria-label="Hapus">×</button></div><div class="bb">${slot(n.id+'.a',n.a)}</div>${n.t==='jika'?`<div class="bh else"><span>Selain itu</span></div><div class="bb">${slot(n.id+'.b',n.b)}</div>`:''}</div>`;
}
function renderProg(flash){
  $('lgProg').innerHTML=prog.map(nodeHTML).join('')+`<button class="slot${cursor.c==='root'&&!cursor.after?' on':''}" data-c="root">+ taruh blok di sini</button>`;
  const used=countBlocks();$('lgCount').innerHTML=`Blok <b>${used}</b>/${LV.max}`;$('lgCount').classList.toggle('full',used>=LV.max);
  if(flash){const el=$('lgProg').querySelector(`[data-id="${flash}"]`);if(el){el.classList.add('pop');el.scrollIntoView({block:'nearest'})}}
}
function renderPal(){$('lgPal').innerHTML=Object.keys(BLK).map(t=>{const ok=LV.pal.includes(t);return`<button class="pb k-${t}" data-t="${t}" ${ok?'':'disabled aria-label="'+BLK[t].n+' (terkunci)"'}>${icon(t)}<span>${t==='selama'?'Selama':BLK[t].n}</span></button>`}).join('')}
$('lgPal').addEventListener('click',e=>{const b=e.target.closest('.pb');if(!b||b.disabled)return;ac();addBlock(b.dataset.t)});
$('lgProg').addEventListener('click',e=>{if(run)return;const t=e.target;ac();
  const del=t.closest('[data-del]');if(del){const id=+del.dataset.del,f=findNode(id);if(f){f.list.splice(f.list.indexOf(f.n),1);SFX.pick();cursor={c:'root',after:null};renderProg()}return}
  const up=t.closest('[data-up]'),dn=t.closest('[data-dn]');if(up||dn){const f=findNode(+(up||dn).dataset[up?'up':'dn']);f.n.n=clamp(f.n.n+(up?1:-1),2,9);SFX.tick();renderProg();return}
  const sl=t.closest('.slot');if(sl){cursor={c:sl.dataset.c,after:null};SFX.click();renderProg();return}
  if(t.closest('select'))return;
  const b=t.closest('[data-id]');if(b){const id=+b.dataset.id,f=findNode(id);const c=f.list===prog?'root':(()=>{for(const k of['a','b']){const p=findParent(id,k);if(p)return p}})();cursor={c,after:id};SFX.click();renderProg()}
});
function findParent(id,k,l=prog){for(const n of l){if(n[k]&&n[k].some(x=>x.id===id))return n.id+'.'+k;for(const kk of['a','b'])if(n[kk]){const r=findParent(id,k,n[kk]);if(r)return r}}return null}
$('lgProg').addEventListener('change',e=>{const s=e.target.closest('[data-cond]');if(s){findNode(+s.dataset.cond).n.c=s.value;SFX.tick()}});
function lgMsg(t,bad){const f=$('lgFact');f.textContent=t;f.style.color=bad?'#a3201c':'';if(bad){SFX.bad();f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}}
function lgSay(t,m='idle'){const b=$('bub3');if(b.textContent===t)return;voc(t);b.textContent=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');lgMood=m;$('mascot3').innerHTML=mascotSVG(m)}

/* ---------- board ---------- */
function crate(x,y){return`<g transform="translate(${x} ${y})"><rect x="2" y="10" width="${LGT-4}" height="${LGT-8}" fill="#7a4a1d"/><rect x="2" y="2" width="${LGT-4}" height="${LGT-14}" fill="#b8742d" stroke="#5a3512" stroke-width="2"/><path d="M6 6 L${LGT-6} ${LGT-16} M${LGT-6} 6 L6 ${LGT-16}" stroke="#8a5420" stroke-width="3"/></g>`}
function lgMapTabs(){$('lgMaps').innerHTML=LV.maps.length>1?LV.maps.map((_,i)=>`<button data-m="${i}" aria-current="${i===lgMap}">RUANG ${'AB'[i]}</button>`).join(''):'';}
function renderLgBoard(){
  if(G3.ok){lg3Build();lgMapTabs();return}
  const mp=LV.maps[lgMap],m=mp.m;let s=`<rect width="900" height="560" fill="#2a2f3a"/>`;
  s+=`<text x="${LGOX}" y="${LGOY-14}" font-family="Bungee,sans-serif" font-size="16" fill="#9fb0c8">GUDANG · RUANG ${'AB'[lgMap]}</text>`;
  for(let y=0;y<6;y++)for(let x=0;x<8;x++){const X=LGOX+x*LGT,Y=LGOY+y*LGT,c=m[y][x];
    if(c!=='#')s+=`<rect x="${X}" y="${Y}" width="${LGT}" height="${LGT}" fill="${(x+y)%2?'#d9d3c4':'#e4dfd2'}" stroke="#c7c0ae" stroke-width="1"/>`}
  for(let y=0;y<6;y++)for(let x=0;x<8;x++){const X=LGOX+x*LGT,Y=LGOY+y*LGT,c=m[y][x];
    if(c==='#')s+=crate(X,Y);
    if(c==='G')s+=`<g transform="translate(${X+LGT/2} ${Y+LGT/2})"><circle r="27" fill="#2b59c3" opacity=".25" class="dockglow"/><rect x="-24" y="-24" width="48" height="48" rx="6" fill="#2b59c3" stroke="#1b1a17" stroke-width="3"/><path d="M3 -16 -9 3h9l-3 13 12-19h-9z" fill="#ffd23f" stroke="#1b1a17" stroke-width="1.5"/></g>`;
    if(c==='S')s+=`<rect x="${X+8}" y="${Y+8}" width="${LGT-16}" height="${LGT-16}" fill="none" stroke="#8f877a" stroke-width="2" stroke-dasharray="5 4"/>`;}
  lgBat.forEach((b,i)=>{if(b.got)return;const X=LGOX+b.x*LGT+LGT/2,Y=LGOY+b.y*LGT+LGT/2;s+=`<g transform="translate(${X} ${Y})" id="bat${i}"><g class="bob"><rect x="-9" y="-16" width="18" height="30" rx="3" fill="#ffc21a" stroke="#1b1a17" stroke-width="2.5"/><rect x="-9" y="2" width="18" height="12" fill="#1b1a17"/><rect x="-4" y="-20" width="8" height="5" fill="#1b1a17"/></g></g>`});
  s+=`<g id="lgBeam"></g><g id="lgBot">${botSVG()}</g><g id="lgTrail"></g>`;
  s+=``;
  $('lgBoard').innerHTML=s;placeBot();
  lgMapTabs();
}
function botSVG(){return`<g id="botBody"><rect x="-24" y="-22" width="48" height="44" rx="9" fill="#0004" transform="translate(3 4)"/><rect x="-22" y="-27" width="30" height="9" fill="#1b1a17"/><rect x="-22" y="18" width="30" height="9" fill="#1b1a17"/>
  <rect x="-24" y="-20" width="48" height="40" rx="9" fill="#ff5a1f" stroke="#1b1a17" stroke-width="3"/><rect x="-14" y="-10" width="18" height="20" rx="3" fill="#ffd23f" stroke="#1b1a17" stroke-width="2"/>
  <rect x="14" y="-12" width="9" height="24" rx="3" fill="#1d3f8f" stroke="#1b1a17" stroke-width="2"/><circle cx="18.5" cy="-5" r="3" fill="#9fe8ff"/><circle cx="18.5" cy="5" r="3" fill="#9fe8ff"/><circle id="botLed" cx="-5" cy="0" r="3.5" fill="#23804a"/></g>`}
function placeBot(){if(!bot)return;if(G3.ok){lg3Sync();return}const g=$('lgBot');if(!g)return;const X=LGOX+bot.vx*LGT+LGT/2,Y=LGOY+bot.vy*LGT+LGT/2;
  g.setAttribute('transform',`translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(bot.va*90).toFixed(1)}) ${bot.bump?`translate(${(Math.sin(bot.bump*60)*3).toFixed(1)} 0)`:''}`)}
function resetBot(){const mp=LV.maps[lgMap],s=mapStart(mp);bot={x:s.x,y:s.y,d:s.d,vx:s.x,vy:s.y,va:s.d,bump:0,carry:0};
  lgBat=[];mp.m.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='B')lgBat.push({x,y,got:false})}));beam=null}
$('lgMaps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||run)return;lgMap=+b.dataset.m;resetBot();renderLgBoard();SFX.click()});

/* ---------- interpreter ---------- */
function senses(c){const m=LV.maps[lgMap].m,b=bot;
  if(c==='depan')return isWall(m,b.x+DX[b.d],b.y+DY[b.d]);
  if(c==='kanan'){const d=(b.d+1)%4;return!isWall(m,b.x+DX[d],b.y+DY[d])}
  if(c==='baterai')return lgBat.some(t=>!t.got&&t.x===b.x&&t.y===b.y);return false}
const atGoal=()=>tile(LV.maps[lgMap].m,bot.x,bot.y)==='G';
function* ex(list){for(const n of list){yield*rn(n);if(atGoal())return}}
let inSelama=0;
function* rn(n){
  switch(n.t){
    case'maju':case'kiri':case'kanan':case'ambil':yield{a:n.t,id:n.id};break;
    case'ulangi':for(let i=0;i<n.n&&!atGoal();i++){yield{a:'tick',id:n.id};yield*ex(n.a)}break;
    case'selama':inSelama++;while(!atGoal()){yield{a:'tick',id:n.id};const before=run.steps;yield*ex(n.a);if(run.steps===before)break}inSelama--;break;
    case'jika':{const v=senses(n.c);yield{a:'sense',id:n.id,c:n.c,v};yield*ex(v?n.a:n.b);break}
  }
}
function startLg(){
  if(run)return;ac();if(!prog.length){lgMsg('Program masih kosong. Ketuk blok di atas untuk menyusunnya.',true);return}
  lgMap=0;resetBot();renderLgBoard();run={gen:ex(prog),t:0,steps:0,res:[],busy:null};$('lgRun').disabled=true;$('lgRes').hidden=true;lgSay('Robot menjalankan programmu…','think');SFX.click();
}
function stopLg(){run=null;$('lgRun').disabled=false;document.querySelectorAll('#lgProg .act').forEach(e=>e.classList.remove('act'));beam=null;$('lgBeam')&&($('lgBeam').innerHTML='')}
function hl(id){document.querySelectorAll('#lgProg .act').forEach(e=>e.classList.remove('act'));const el=$('lgProg').querySelector(`[data-id="${id}"]`);if(el){(el.classList.contains('box')?el.querySelector('.bh'):el).classList.add('act')}}
function lgAct(a){
  const m=LV.maps[lgMap].m;run.steps++;
  if(a.a!=='tick')hl(a.id);
  if(a.a==='maju'){const nx=bot.x+DX[bot.d],ny=bot.y+DY[bot.d];if(isWall(m,nx,ny)){bot.bump=.35;return'bump'}bot.x=nx;bot.y=ny;SFX.step();
    const[cx,cy]=svgC($('lgBoard'),LGOX+bot.x*LGT+LGT/2-DX[bot.d]*28,LGOY+bot.y*LGT+LGT/2-DY[bot.d]*28);burst(cx,cy,{n:5,col:['#bdb29c','#d9d3c4'],sp:60,size:4,g:0,life:.5})}
  if(a.a==='kiri'){bot.d=(bot.d+3)%4;SFX.tick()}
  if(a.a==='kanan'){bot.d=(bot.d+1)%4;SFX.tick()}
  if(a.a==='ambil'){const t=lgBat.find(t=>!t.got&&t.x===bot.x&&t.y===bot.y);if(t){t.got=true;const el=document.getElementById('bat'+lgBat.indexOf(t));if(el)el.remove();SFX.ok();
      const[cx,cy]=svgC($('lgBoard'),LGOX+bot.x*LGT+LGT/2,LGOY+bot.y*LGT+LGT/2);burst(cx,cy,{n:14,shape:'star',size:6,col:['#ffc21a','#fff'],sp:180});floatText(cx,cy-20,'+1')}else{SFX.bad()}}
  if(a.a==='sense'){beam={c:a.c,v:a.v,t:0};SFX.tick()}
  if(run.steps>260)return'loop';
  return null;
}
function lgEnd(reason){
  const r=run;run=null;$('lgRun').disabled=false;beam=null;
  if(reason==='ok'){
    const left=lgBat.filter(t=>!t.got).length;
    if(left){return lgFail(`Robot sampai di dok, tapi ${left} baterai tertinggal di Ruang ${'AB'[lgMap]}.`,'Tambahkan "Jika lantai ada baterai → Ambil" di dalam Selama, supaya robot memeriksa lantai di setiap langkah.')}
    const[cx,cy]=svgC($('lgBoard'),LGOX+bot.x*LGT+LGT/2,LGOY+bot.y*LGT+LGT/2);ring(cx,cy,'#2b59c3',80);burst(cx,cy,{n:12,col:['#9fe8ff','#2b59c3','#fff'],sp:200});
    if(lgMap<LV.maps.length-1){SFX.ok();lgSay(`Ruang ${'AB'[lgMap]} berhasil! Sekarang program yang sama diuji di Ruang ${'AB'[lgMap+1]}.`,'happy');
      setTimeout(()=>{lgMap++;resetBot();renderLgBoard();run={gen:ex(prog),t:-.5,steps:0};$('lgRun').disabled=true},1300);return}
    return lgWin();
  }
  const msgs={bump:['Robot menabrak peti!',`Di Ruang ${'AB'[lgMap]} ada dinding tepat di depan saat perintah Maju. `+(LV.cond.includes('depan')?'Gunakan "Jika ada dinding di depan" sebelum maju.':'Hitung lagi jumlah langkahnya.')],
    loop:['Robot berputar-putar terlalu lama.','Program tidak pernah membawa robot ke dok. Periksa urutan belok di dalam Selama.'],
    end:['Program habis, robot belum sampai dok.',LV.maps.length>1&&lgMap>0?'Program ini berhasil di Ruang A karena menghafal jalannya. Di Ruang B jalannya lain. Pakai sensor: Selama + Jika.':'Tambahkan langkah lagi, atau gunakan Ulangi.']};
  const[w,t]=msgs[reason];lgFail(w+(LV.maps.length>1?` (Ruang ${'AB'[lgMap]})`:''),t);
}
function lgFail(what,tip){SFX.fail();lgSay(tip,'worry');const box=$('lgRes');box.hidden=false;box.innerHTML=`<b>${what}</b><span class="tip">${tip}</span>`;
  if(innerWidth<900)setTimeout(()=>box.scrollIntoView({block:'center',behavior:'smooth'}),50)}
function lgWin(){
  lgDone=true;const L=lgS(),used=countBlocks(),n=used<=LV.par?3:used<=LV.par+3?2:1;
  const prevS=L.stars[LV.id]||0;if(prevS<n)L.stars[LV.id]=n;if(LV.id===L.unlocked&&L.unlocked<LGLV.length)L.unlocked++;save();grantXP(prevS,n);
  SFX.win();musDuck();setTimeout(SFX.stampS,350);
  lgSay(['Rapi! Robot mengikuti urutan perintahmu persis.','Ulangi membuat program pendek tapi kuat.','Itulah logika sensor: robot memutuskan sendiri dari apa yang ia lihat.','Satu program, banyak ruang. Begitulah robot gudang sungguhan bekerja.','Kamu baru saja memprogram algoritma penjelajah labirin!'][LV.id-1],'happy');
  const box=$('lgRes');box.hidden=false;const next=LV.id<LGLV.length;
  box.innerHTML=`<div class="stamp">LULUS<svg viewBox="0 0 66 20">${[0,1,2].map(i=>`<path transform="translate(${4+i*21} 1)" d="M9 0l2.4 5.3 5.7.6-4.3 3.9 1.2 5.6L9 12.6 4 15.4l1.2-5.6L.9 5.9l5.7-.6z" fill="${i<n?'#c92a26':'none'}" stroke="#c92a26" stroke-width="1.6"/>`).join('')}</svg></div>
   <b>Program berhasil dengan ${used} blok.</b><span class="tip">${n===3?'Ringkas dan tepat. Tiga bintang.':`Bintang 3 butuh paling banyak ${LV.par} blok.`}</span>
   <div class="row" style="margin-top:10px;clear:both">${next?`<button class="go" id="lgNext">LEVEL ${LV.id+1} ▸</button>`:'<button class="go" id="lgHome">KEMBALI KE PLAZA</button>'}</div>`;
  winBurst(box);if(innerWidth<900)box.scrollIntoView({block:'center',behavior:'smooth'});
  const nx=$('lgNext');if(nx)nx.onclick=()=>loadLg(LV.id+1);const hm=$('lgHome');if(hm)hm.onclick=()=>goScreen('hub');renderLgLvls();
}
/* ---------- per frame ---------- */
function lgFrame(dt){
  if(!bot)return;const k=Math.min(1,dt*12*lgSpeed);
  bot.vx+=(bot.x-bot.vx)*k;bot.vy+=(bot.y-bot.vy)*k;let tv=bot.d;if(tv-bot.va>2)tv-=4;if(bot.va-tv>2)tv+=4;bot.va+=(tv-bot.va)*k;if(Math.abs(bot.va-bot.d)<.01||Math.abs(bot.va-bot.d)>3.9)bot.va=bot.d;
  if(bot.bump>0){bot.bump-=dt;if(bot.bump<=0)bot.bump=0}
  placeBot();
  const bm=$('lgBeam');if(beam)beam.t+=dt;if(bm){if(beam){const X=LGOX+bot.vx*LGT+LGT/2,Y=LGOY+bot.vy*LGT+LGT/2;let s='';const col=beam.v?'#ffd23f':'#9fe8ff';
      if(beam.c==='baterai')s=`<circle cx="${X}" cy="${Y}" r="${18+beam.t*60%20}" fill="none" stroke="${col}" stroke-width="3" opacity=".8"/>`;
      else{const d=beam.c==='kanan'?(bot.d+1)%4:bot.d,a=d*90;s=`<g transform="translate(${X} ${Y}) rotate(${a})"><path d="M24 0 L${24+LGT*.9} -26 L${24+LGT*.9} 26Z" fill="${col}" opacity=".35"/><path d="M24 0 L${24+LGT*.9} 0" stroke="${col}" stroke-width="2" stroke-dasharray="4 4"/></g>`}
      bm.innerHTML=s}else bm.innerHTML=''}
  if(!run)return;run.t+=dt*lgSpeed;
  if(run.t<.34)return;run.t=0;beam=null;
  const nx=run.gen.next();
  if(nx.done){return lgEnd(atGoal()?'ok':'end')}
  const r=lgAct(nx.value);
  if(r==='bump'){const[cx,cy]=svgC($('lgBoard'),LGOX+bot.x*LGT+LGT/2+DX[bot.d]*34,LGOY+bot.y*LGT+LGT/2+DY[bot.d]*34);burst(cx,cy,{n:16,shape:'spark',col:['#ffd23f','#ff5a1f'],sp:320,g:200,life:.5});SFX.bad();setTimeout(()=>lgEnd('bump'),350);run.t=-9}
  else if(r==='loop'){lgEnd('loop')}
  else if(atGoal()&&!inSelama){/* sequence reached goal: finish after current list */}
}
/* ---------- level flow ---------- */
function renderLgLvls(){const L=lgS();$('lgLvls').innerHTML=LGLV.map((l,i)=>{const st=L.stars[l.id]||0,lock=l.id>L.unlocked;
  return`<button data-l="${l.id}" style="--r:${[-1.5,1,-.5,1.5,-1][i]}deg" aria-current="${l.id===LV.id}" ${lock?'disabled':''}>${l.id}. ${l.name}<small>${lock?'TERKUNCI':miniStars(st)+nlTag('logic',l.id)}</small></button>`}).join('')}
$('lgLvls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SFX.click();loadLg(+b.dataset.l)});
function loadLg(id){const L=lgS();L.lv=id;save();LV=LGLV[id-1];stopLg();prog=[];lgid=0;cursor={c:'root',after:null};lgMap=0;lgDone=false;resetBot();
  renderLgBoard();renderPal();renderProg();renderLgLvls();$('lgRes').hidden=true;lgSay(LV.say,'idle');lgMsg('Ketuk blok untuk menambahkannya ke program. Ketuk "+ taruh blok di sini" untuk memilih tempatnya.')}
function lgEnter(){if(G3.ok){G3.mount($('lgMat'));$('lgBoard').style.display='none'}const L=lgS();loadLg(Math.min(L.lv||1,L.unlocked))}
$('lgRun').onclick=startLg;$('lgStop').onclick=()=>{stopLg();resetBot();renderLgBoard();SFX.click()};
$('lgClear').onclick=()=>{if(run)return;prog=[];cursor={c:'root',after:null};renderProg();SFX.click()};
$('lgSpd').onclick=()=>{lgSpeed=lgSpeed===1?2:lgSpeed===2?4:1;$('lgSpd').textContent=lgSpeed+'×';SFX.click()};
$('lgHub').onclick=()=>goScreen('hub');
window.__LG={load:loadLg,set:p=>{const mk=n=>{const o=newNode(n.t);if(n.n)o.n=n.n;if(n.c)o.c=n.c;if(n.a)o.a=n.a.map(mk);if(n.b)o.b=n.b.map(mk);return o};prog=p.map(mk);renderProg()},
  sim:()=>{const out=[];for(let mi=0;mi<LV.maps.length;mi++){lgMap=mi;resetBot();run={steps:0};const g=ex(prog);let r=null,it;while(!(it=g.next()).done){r=lgAct(it.value);if(r)break}
    out.push(r||(atGoal()?(lgBat.some(t=>!t.got)?'battery':'ok'):'end'));run=null}lgMap=0;resetBot();renderLgBoard();return out},
  run:startLg,state:()=>({lgDone,res:$('lgRes').innerText.slice(0,120),bub:$('bub3').textContent})};


/* ---------- gudang 3D ---------- */
const LG3={};const lgx=x=>x-3.5,lgz=y=>y-2.5;
function lg3Build(){const mp=LV.maps[lgMap],m=mp.m,s=LG3.sc=mkScene(0x39435a,{shadow:7,hemi:1.6});if(!LG3.cam)LG3.cam=new T3.PerspectiveCamera(30,1,.1,60);
  const st=new T3.Group();st.add(box(26,.3,20,0x2f384c,0,-.4,0,0),box(8.3,.3,6.3,0x6b5644,0,-.17,0,.05));const R=rnd(LV.id*7+lgMap);
  for(let y=0;y<6;y++)for(let x=0;x<8;x++){const c=m[y][x],X=lgx(x),Z=lgz(y);if(c!=='#'){st.add(box(.98,.06,.98,(x+y)%2?0xd9d0ba:0xeae2cf,X,0,Z,0));if(c==='S'){[[0,.42,.7,.06],[0,-.42,.7,.06],[.42,0,.06,.7],[-.42,0,.06,.7]].forEach(q=>st.add(box(q[2],.02,q[3],0xff5a1f,X+q[0],.04,Z+q[1],0)))}}
    else{const edge=x===0||x===7||y===0||y===5,h=edge?.62:.82,c1=[0xc98a4b,0xb8742d,0xd39a5c][R()*3|0];if(edge&&R()<.35){st.add(box(.9,.3,.9,0x2b59c3,X,.15,Z,.025),box(.8,.24,.8,0x3f73e0,X,.42,Z,.025))}else{const k=box(.88,h,.88,c1,X,h/2,Z,.03);st.add(k,box(.9,.1,.9,0x8a5420,X,h*.5,Z,0),box(.16,h+.02,.9,0xffd23f,X,h/2,Z,0));if(!edge&&R()<.4)st.add(box(.5,.34,.5,0xd8b27a,X+(R()-.5)*.2,h+.17,Z,.025))}}}
  s.add(bake(st));
  for(let y=0;y<6;y++){const x=m[y].indexOf('G');if(x>=0){const d=grp(cyl(.42,.46,.12,0x2b59c3,0,.09,0,24,.03),cyl(.3,.3,.02,0x9fe8ff,0,.16,0,24,0),box(.1,.9,.1,INK,-.36,.5,-.36,0),rbox(.5,.34,.12,0x2b59c3,-.18,.98,-.36,.05,.025));const b=signPlane(.4,.26,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1d2b5e';g.textAlign='center';g.textBaseline='middle';fitText(g,'DOK',w/2,h*.55,w-6,h*.7)},200);b.position.set(-.18,.98,-.29);d.add(b);const gl=new T3.Mesh(new T3.RingGeometry(.44,.52,28),glowMat(0x9fe8ff,.8));gl.rotation.x=-Math.PI/2;gl.position.y=.05;d.add(gl);LG3.gl=gl;d.position.set(lgx(x),0,lgz(y));s.add(d)}}
  LG3.bat=lgBat.map(b=>{const g=grp(cyl(.13,.13,.34,0xffc21a,0,.28,0,14,.025),cyl(.135,.135,.12,INK,0,.17,0,14,0),cyl(.05,.05,.07,0xc7cdd3,0,.48,0,8,.015));g.position.set(lgx(b.x),0,lgz(b.y));s.add(g);return g});
  const r=LG3.r=grp(rbox(.62,.26,.5,0xff5a1f,0,.24,0,.07,.025),box(.24,.1,.26,0xffd23f,-.08,.41,0,.015),box(.44,.2,.1,INK,-.02,.14,.29,0),box(.44,.2,.1,INK,-.02,.14,-.29,0),box(.1,.16,.34,0x1d3f8f,.33,.27,0,.02),sph(.055,0x9fe8ff,.39,.28,.09,0),sph(.055,0x9fe8ff,.39,.28,-.09,0),cyl(.012,.012,.22,INK,-.2,.5,0,6,0),sph(.045,0xffc21a,-.2,.62,0,.012));s.add(r);
  const bm=new T3.Mesh(new T3.ConeGeometry(.36,.95,20,1,true),new T3.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.45,side:T3.DoubleSide,depthWrite:false}));bm.rotation.z=Math.PI/2;LG3.bm=grp(bm);bm.position.x=.9;bm.position.y=.28;LG3.bmM=bm.material;s.add(LG3.bm);const fr=LG3.fr=new T3.Mesh(new T3.RingGeometry(.3,.4,24),bm.material);fr.rotation.x=-Math.PI/2;fr.position.y=.05;s.add(fr);lg3Sync()}
function lg3Sync(){if(!LG3.r||!bot)return;const X=lgx(bot.vx),Z=lgz(bot.vy),b=bot.bump?Math.sin(bot.bump*60)*.04:0;LG3.r.position.set(X+DX[bot.d]*b,0,Z+DY[bot.d]*b);LG3.r.rotation.y=-bot.va*Math.PI/2;lgBat.forEach((t,i)=>{if(LG3.bat[i])LG3.bat[i].visible=!t.got});
  const on=!!beam,fl=on&&beam.c==='baterai';LG3.bm.visible=on&&!fl;LG3.fr.visible=fl;if(on){LG3.bmM.color.set(beam.v?0xffd23f:0x9fe8ff);LG3.bm.position.set(X,0,Z);LG3.bm.rotation.y=-(bot.d+(beam.c==='kanan'?1:0))*Math.PI/2;LG3.fr.position.x=X;LG3.fr.position.z=Z;LG3.fr.scale.setScalar(1+(beam.t%.3))}}
function lg3Render(dt){if(!LG3.sc)return;LG3.t=(LG3.t||0)+dt;LG3.bat.forEach((g,i)=>{g.position.y=Math.sin(LG3.t*3+i)*.05;g.rotation.y+=dt});if(LG3.gl)LG3.gl.scale.setScalar(1+Math.sin(LG3.t*4)*.12);lg3Sync();const asp=G3.host?G3.host.clientWidth/G3.host.clientHeight:1.6,f=Math.max(1,1.5/asp);LG3.cam.position.set(0,11.2*f,5.2*f);LG3.cam.lookAt(0,0,.05);G3.render(LG3.sc,LG3.cam)}
