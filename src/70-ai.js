/* =====================================================================
   ROBOT CERDAS — AI Dasar (kurikulum Level 7)
   Robot pemilah sampah belajar dari contoh (k-tetangga terdekat, k=3).
   Peta otak menampilkan contoh sebagai titik; robot menebak dari 3 contoh paling mirip.
   ===================================================================== */
const FEAT=['warna','kilap','berat','magnet','bentuk'];
const FEAT_N={warna:'Warna',kilap:'Kilap',berat:'Berat',magnet:'Magnet',bentuk:'Bentuk'};
const ITYPE={
  daun:{c:'organik',n:'Daun',f:[.25,.15,.08,0,.7]},apel:{c:'organik',n:'Sisa apel',f:[.35,.3,.55,0,.3]},pisang:{c:'organik',n:'Kulit pisang',f:[.6,.25,.35,0,.8]},
  botol:{c:'plastik',n:'Botol',f:[.7,.6,.25,0,.6]},gelas:{c:'plastik',n:'Gelas plastik',f:[.8,.5,.12,0,.4]},kantong:{c:'plastik',n:'Kantong',f:[.5,.45,.05,0,.5]},
  kaleng:{c:'logam',n:'Kaleng',f:[.55,.85,.3,0,.6]},paku:{c:'logam',n:'Paku',f:[.4,.75,.45,1,.9]},tutup:{c:'logam',n:'Tutup botol',f:[.6,.9,.2,1,.2]}
};
const CLS={organik:{n:'Organik',col:'#23804a'},plastik:{n:'Plastik',col:'#2b59c3'},logam:{n:'Logam',col:'#6b7480'}};
function mkItem(t,R){return{t,c:ITYPE[t].c,f:ITYPE[t].f.map((v,i)=>i===3?v:Math.min(1,Math.max(0,v+(R()-.5)*.14))),lab:null}}
const AILV=[
  {id:1,name:'Ajari Robot',cls:['organik','plastik'],feat:['kilap','berat'],need:.8,
   say:'Robot ini belum tahu apa-apa. Tunjukkan contoh: setiap barang yang lewat, pilih tempat sampahnya. Robot belajar dari contohmu.',
   train:['daun','botol','apel','gelas','kantong','pisang'],test:['daun','apel','pisang','botol','gelas','kantong','apel','botol','daun','gelas']},
  {id:2,name:'Contoh Keliru',cls:['organik','plastik'],feat:['kilap','berat'],need:.9,given:1,wrong:[0,2,4],
   say:'Temanmu sudah memberi 10 contoh, tapi beberapa labelnya salah. Lihat peta otak: titik yang warnanya nyasar ke kelompok lain. Ketuk untuk memperbaiki.',
   train:['daun','botol','apel','gelas','pisang','kantong','daun','botol','apel','gelas'],test:['daun','apel','pisang','botol','gelas','kantong','pisang','kantong','apel','gelas']},
  {id:3,name:'Contoh Beragam',cls:['organik','plastik'],feat:['kilap','berat'],need:1,pick:4,
   say:'Robot baru kenal daun dan botol. Pilih 4 barang lagi untuk diajarkan. Ujiannya berisi barang yang beragam, jadi ajari dia barang yang belum pernah ia lihat.',
   base:['daun','botol','daun','botol'],pool:['daun','botol','apel','kantong','daun','botol','pisang','gelas'],test:['apel','botol','pisang','gelas','apel','kantong','daun','botol','apel','gelas']},
  {id:4,name:'Pilih Sensor',cls:['plastik','logam'],feat:null,need:.95,given:1,choose:1,
   say:'Robot punya 5 sensor, tapi otaknya hanya muat 2. Pilih 2 sensor yang paling bisa membedakan plastik dan logam. Lihat apakah titiknya terpisah.',
   train:['botol','kaleng','gelas','paku','kantong','tutup','botol','kaleng'],test:['botol','kaleng','gelas','paku','kantong','tutup','kaleng','botol','tutup','gelas','kaleng','kantong']},
  {id:5,name:'Tiga Tempat Sampah',cls:['organik','plastik','logam'],feat:null,need:.85,choose:1,
   say:'Tugas besar! Tiga tempat sampah. Ajari robot dengan 9 contoh, lalu pilih 2 sensor terbaik. Kamu sekarang seorang pelatih AI.',
   train:['daun','botol','kaleng','apel','gelas','paku','pisang','kantong','tutup'],test:['daun','botol','kaleng','apel','gelas','paku','pisang','kantong','tutup','kaleng','apel','botol']}
];
let aiResults=[],AL=AILV[0],aiTrain=[],aiTest=[],aiPool=[],aiStage='train',aiIdx=0,aiFeat=['kilap','berat'],aiRun=null,aiDone=false,aiHL=null,aiArm=0;
function aiS(){if(!S.ai)S.ai={unlocked:1,stars:{},lv:1};return S.ai}
function knn(x,k=3){const fi=aiFeat.map(f=>FEAT.indexOf(f)),pts=aiTrain.filter(p=>p.lab);
  const d=pts.map(p=>({p,d:Math.hypot(...fi.map(i=>p.f[i]-x.f[i]))})).sort((a,b)=>a.d-b.d).slice(0,k);
  const vote={};d.forEach((o,i)=>vote[o.p.lab]=(vote[o.p.lab]||0)+1+(i===0?.1:0));
  return{c:Object.keys(vote).sort((a,b)=>vote[b]-vote[a])[0],nb:d}}
function aiAcc(){let ok=0;aiTest.forEach(t=>{if(knn(t).c===t.c)ok++});return ok/aiTest.length}

/* ---------- gambar barang ---------- */
function itemSVG(t,s=1){const g={
  daun:'<path d="M-16 10 C-14 -14 10 -18 18 -14 C16 4 0 14 -16 10Z" fill="#4b8b3b" stroke="#1b1a17" stroke-width="2.5"/><path d="M-12 7 L12 -10" stroke="#2f5d25" stroke-width="2"/>',
  apel:'<path d="M-10 -12 C-16 -6 -16 8 -10 14 L10 14 C16 8 16 -6 10 -12 C6 -8 -6 -8 -10 -12Z" fill="#f2e6b8" stroke="#1b1a17" stroke-width="2.5"/><path d="M-10 -12 C-4 -16 4 -16 10 -12" fill="#c92a26" stroke="#1b1a17" stroke-width="2.5"/><path d="M-10 14 C-4 18 4 18 10 14" fill="#c92a26" stroke="#1b1a17" stroke-width="2.5"/><path d="M0 -15 v-6" stroke="#6b4a2b" stroke-width="3"/>',
  pisang:'<path d="M-18 -6 C-10 16 12 16 18 -4 C10 6 -6 6 -18 -6Z" fill="#ffd23f" stroke="#1b1a17" stroke-width="2.5"/><path d="M-18 -6 l-4 -4M18 -4 l3 -5" stroke="#6b4a2b" stroke-width="3"/>',
  botol:'<rect x="-8" y="-12" width="16" height="28" rx="5" fill="#9fd8ff" stroke="#1b1a17" stroke-width="2.5"/><rect x="-4" y="-20" width="8" height="8" fill="#2b59c3" stroke="#1b1a17" stroke-width="2"/><rect x="-8" y="-2" width="16" height="8" fill="#fff" opacity=".7"/>',
  gelas:'<path d="M-12 -14 H12 L8 16 H-8Z" fill="#ffe0ef" stroke="#1b1a17" stroke-width="2.5"/><path d="M-11 -6 H11" stroke="#ff5a7a" stroke-width="3"/>',
  kantong:'<path d="M-14 -6 H14 L12 16 H-12Z" fill="#f3ead6" stroke="#1b1a17" stroke-width="2.5"/><path d="M-8 -6 C-8 -18 -2 -18 -2 -6 M2 -6 C2 -18 8 -18 8 -6" fill="none" stroke="#1b1a17" stroke-width="2.5"/>',
  kaleng:'<rect x="-10" y="-14" width="20" height="30" rx="3" fill="#c7cdd3" stroke="#1b1a17" stroke-width="2.5"/><rect x="-10" y="-4" width="20" height="10" fill="#c92a26"/><ellipse cx="0" cy="-14" rx="10" ry="3" fill="#e9eef2" stroke="#1b1a17" stroke-width="2"/>',
  paku:'<rect x="-2.5" y="-12" width="5" height="26" fill="#8f98a3" stroke="#1b1a17" stroke-width="2"/><rect x="-8" y="-16" width="16" height="5" fill="#8f98a3" stroke="#1b1a17" stroke-width="2"/><path d="M-2.5 14 L0 20 L2.5 14" fill="#8f98a3" stroke="#1b1a17" stroke-width="2"/>',
  tutup:'<circle r="13" fill="#d9b44a" stroke="#1b1a17" stroke-width="2.5"/><circle r="8" fill="none" stroke="#8a6a0b" stroke-width="2" stroke-dasharray="3 3"/>'
}[t];return`<g transform="scale(${s})">${g}</g>`}

/* ---------- papan ---------- */
const MAPX=500,MAPY=86,MAPS=360;
function binX(i,n){return n===2?[150,330][i]:[110,240,370][i]}
function renderAi(){
  const n=AL.cls.length;let s=`<rect width="900" height="560" fill="#1f2a44"/>`;
  // lantai & ban berjalan 2.5D
  s+=`<path d="M0 330H900V560H0Z" fill="#18213a"/><path d="M0 330H900" stroke="#ffffff14" stroke-width="3"/>`;
  s+=`<ellipse cx="232" cy="352" rx="214" ry="16" fill="#0005"/>${[60,230,400].map(x=>`<rect x="${x-9}" y="300" width="18" height="48" fill="#3b4a5a" stroke="#1b1a17" stroke-width="3"/>`).join('')}<path d="M20 288H434V316H20Z" fill="#ffc21a" stroke="#1b1a17" stroke-width="4"/>${[...Array(10)].map((_,k)=>`<path d="M${36+k*41} 316l12-28h14l-12 28z" fill="#1b1a17"/>`).join('')}<path d="M20 288 44 236H456L434 288Z" fill="#3a3732" stroke="#1b1a17" stroke-width="4" stroke-linejoin="round"/><path d="M434 288 456 236V264L434 316Z" fill="#b8860b" stroke="#1b1a17" stroke-width="4" stroke-linejoin="round"/>`;
  s+=`<clipPath id="bcp"><path d="M22 286 45 238H453L433 286Z"/></clipPath><g clip-path="url(#bcp)"><g id="belts">${[...Array(23)].map((_,k)=>`<path d="M${-22+k*22} 288l24-52h7l-24 52z" fill="#57524a"/>`).join('')}</g></g>`;
  // robot pemindai
  const hd=`<rect x="-60" y="-50" width="120" height="70" rx="12" fill="#2b59c3" stroke="#1b1a17" stroke-width="4"/>`;
  s+=`<g transform="translate(250 120)"><path id="aiBeam" d="M-26 34 L26 34 L62 146 L-62 146Z" fill="#9fe8ff" opacity="0"/><line x1="0" y1="-50" x2="0" y2="-70" stroke="#1b1a17" stroke-width="4"/><circle cx="0" cy="-74" r="7" fill="#ffc21a" stroke="#1b1a17" stroke-width="3"/>${ex25(hd,12,false)}<rect x="-46" y="-38" width="92" height="46" rx="8" fill="#fff"/>
    <g id="aiEyes" fill="none" stroke="#1d2b5e" stroke-width="5" stroke-linecap="round"><path d="M-26 -14 q8 -10 16 0 M10 -14 q8 -10 16 0"/></g><rect x="-22" y="20" width="44" height="16" rx="4" fill="#3b4a5a" stroke="#1b1a17" stroke-width="3"/></g>`;
  // tempat sampah 2.5D
  AL.cls.forEach((c,i)=>{const x=binX(i,n),col=CLS[c].col;s+=`<g class="bin2" data-c="${c}" transform="translate(${x} 440)" style="cursor:pointer"><ellipse cx="10" cy="64" rx="66" ry="12" fill="#0006"/><path d="M50 -40 66 -62 56 40 42 60Z" fill="${col}" stroke="#1b1a17" stroke-width="4" stroke-linejoin="round"/><path d="M50 -40 66 -62 56 40 42 60Z" fill="#0005"/><path d="M-56 -40-40 -62H66L50 -40Z" fill="#12100d" stroke="#1b1a17" stroke-width="6" stroke-linejoin="round"/><path d="M-56 -40-40 -62H66L50 -40Z" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/><path d="M-56 -40H50L42 60H-48Z" fill="${col}" stroke="#1b1a17" stroke-width="4" stroke-linejoin="round"/><path d="M-56 -40H50L49 -28H-55Z" fill="#fff3"/>
    <text x="-3" y="14" text-anchor="middle" font-family="Bungee,sans-serif" font-size="17" fill="#fff">${CLS[c].n.toUpperCase()}</text><text id="bc_${c}" x="-3" y="38" text-anchor="middle" font-family="Bungee,sans-serif" font-size="14" fill="#ffffffcc"></text></g>`});
  s+=`<g id="aiItem"></g><g id="aiFly"></g>`;
  // feature map
  s+=`<text x="${MAPX}" y="${MAPY-30}" font-family="Bungee,sans-serif" font-size="16" fill="#9fb0c8">PETA OTAK ROBOT</text><g id="aiMap"></g>`;
  s+=``;
  $('aiBoard').innerHTML=s;renderMap();renderCur();binCounts();
}
function mp(it){const fi=aiFeat.map(f=>FEAT.indexOf(f));return[MAPX+8+it.f[fi[0]]*(MAPS-16),MAPY+MAPS-8-it.f[fi[1]]*(MAPS-16)]}
function renderMap(extra){
  let s=`<rect x="${MAPX+16}" y="${MAPY+20}" width="${MAPS}" height="${MAPS}" fill="#0005"/><rect x="${MAPX}" y="${MAPY+10}" width="${MAPS}" height="${MAPS}" fill="#a8986e" stroke="#1b1a17" stroke-width="4"/><rect x="${MAPX}" y="${MAPY}" width="${MAPS}" height="${MAPS}" fill="#f7f2e4" stroke="#1b1a17" stroke-width="4"/>`;
  for(let i=1;i<4;i++)s+=`<path d="M${MAPX+i*MAPS/4} ${MAPY}V${MAPY+MAPS}M${MAPX} ${MAPY+i*MAPS/4}H${MAPX+MAPS}" stroke="#e1d8c2" stroke-width="2"/>`;
  s+=`<text x="${MAPX+MAPS/2}" y="${MAPY+MAPS+36}" text-anchor="middle" font-family="Bungee,sans-serif" font-size="14" fill="#fff">${FEAT_N[aiFeat[0]]} →</text><text transform="translate(${MAPX-14} ${MAPY+MAPS/2}) rotate(-90)" text-anchor="middle" font-family="Bungee,sans-serif" font-size="14" fill="#fff">${FEAT_N[aiFeat[1]]} →</text>`;
  if(extra)s+=extra;
  aiTrain.forEach((p,i)=>{if(!p.lab)return;const[x,y]=mp(p);s+=`<g class="dot" data-i="${i}" transform="translate(${x} ${y})" style="cursor:${AL.given&&!AL.choose?'pointer':'default'}"><circle cx="3" cy="9" r="15" fill="#0003"/><circle cy="5" r="15" fill="${CLS[p.lab].col}" stroke="#1b1a17" stroke-width="2.5"/><circle cy="5" r="15" fill="#0006"/><circle r="15" fill="${CLS[p.lab].col}" stroke="#1b1a17" stroke-width="2.5"/>${itemSVG(p.t,.45)}</g>`});
  const m=$('aiMap');if(m)m.innerHTML=s;
}
function renderCur(){const g=$('aiItem');if(!g)return;let it=null;
  if(aiStage==='train'&&!AL.given&&!AL.pick)it=aiTrain[aiIdx];
  g.innerHTML=it?`<g transform="translate(250 250)"><g class="pop">${ex25(itemSVG(it.t,1.7),6)}</g></g>`:''}
function binCounts(){AL.cls.forEach(c=>{const el=document.getElementById('bc_'+c);if(el)el.textContent=aiTrain.filter(p=>p.lab===c).length+' contoh'})}
function aiEyes(m){const e=$('aiEyes');if(!e)return;e.innerHTML={idle:'<path d="M-26 -14 q8 -10 16 0 M10 -14 q8 -10 16 0"/>',think:'<circle cx="-18" cy="-16" r="4" fill="#1d2b5e"/><circle cx="18" cy="-18" r="4" fill="#1d2b5e"/>',happy:'<path d="M-28 -12 q10 -16 20 0 M8 -12 q10 -16 20 0"/>',sad:'<path d="M-26 -20 l14 6 M26 -20 l-14 6"/>'}[m]}

/* ---------- panel ---------- */
function aiSay(t,m='idle'){const b=$('bub4');if(b.textContent===t)return;voc(t);b.textContent=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');$('mascot4').innerHTML=mascotSVG(m==='sad'?'worry':m)}
function renderAiPanel(){
  const p=$('aiCtl');let h='';
  if(aiStage==='train'&&!AL.given&&!AL.pick&&!aiTrain[aiIdx])h='<p class="lbl">Robot sedang belajar dari contohmu…</p>';
  else if(aiStage==='train'&&!AL.given&&!AL.pick){const it=aiTrain[aiIdx];
    h=`<p class="lbl">Contoh ${aiIdx+1} dari ${aiTrain.length}: <b style="font-family:Nunito">${ITYPE[it.t].n}</b>. Masuk tempat sampah mana?</p><div class="row">${AL.cls.map(c=>`<button class="go" data-lab="${c}" style="background:${CLS[c].col};color:#fff">${CLS[c].n.toUpperCase()}</button>`).join('')}</div>`}
  else if(aiStage==='train'&&AL.pick){const left=AL.pick-aiTrain.filter(p=>p.picked).length;
    h=`<p class="lbl">Pilih ${AL.pick} barang untuk diajarkan (sisa ${left}):</p><div class="aipool">${aiPool.map((it,i)=>`<button class="aip${it.used?' used':''}" data-pi="${i}" ${it.used||!left?'disabled':''}><svg viewBox="-24 -24 48 48">${itemSVG(it.t)}</svg><span>${ITYPE[it.t].n}</span></button>`).join('')}</div>`+(left?'':`<button class="go" data-next="1">LANJUT ▸</button>`)}
  else if(aiStage==='train'&&AL.given){h=`<p class="lbl">Ketuk titik di peta otak untuk mengganti labelnya.</p><button class="go" data-next="1">${AL.choose?'LANJUT KE SENSOR ▸':'UJI ROBOT ▶'}</button>`}
  if(aiStage==='feat'){h=`<p class="lbl">Pilih tepat 2 sensor:</p><div class="row">${FEAT.map(f=>`<button class="chip${aiFeat.includes(f)?' on':''}" data-f="${f}">${FEAT_N[f]}</button>`).join('')}</div><button class="go" data-next="1" ${aiFeat.length===2?'':'disabled'}>UJI ROBOT ▶</button>`}
  if(aiStage==='test')h=`<div class="aiscore"><span>Ujian</span><b id="aiScore">${aiResults.filter(x=>x).length}/${aiTest.length}</b></div><div class="aitests" id="aiTests">${aiTest.map((t,i)=>`<i id="at${i}" class="${aiResults[i]===true?'ok':aiResults[i]===false?'no':''}"><svg viewBox="-24 -24 48 48">${itemSVG(t.t)}</svg></i>`).join('')}</div>`;
  p.innerHTML=h;
  $('aiGoal').innerHTML=`<li class="${aiDone?'ok':''}"><i></i>Robot menebak benar minimal ${Math.round(AL.need*100)}% di ujian</li>`;
}
$('aiCtl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||aiRun)return;ac();
  if(b.dataset.lab){const it=aiTrain[aiIdx];it.lab=b.dataset.lab;SFX.snap();flyToBin(it,b.dataset.lab);aiIdx++;renderMap();binCounts();
    if(aiIdx>=aiTrain.length){aiSay('Robot sudah belajar dari semua contohmu. Lihat peta otaknya: barang yang mirip berkumpul berdekatan.','happy');setTimeout(()=>{aiStage=AL.choose?'feat':'ready';if(aiStage==='ready')startAiTest();else renderAiPanel()},700)}
    else renderCur();renderAiPanel();return}
  if(b.dataset.pi!=null){const it=aiPool[+b.dataset.pi];it.used=true;const c=mkItem(it.t,Math.random);c.lab=c.c;c.picked=true;aiTrain.push(c);SFX.snap();flyToBin(c,c.lab);renderMap();binCounts();renderAiPanel();return}
  if(b.dataset.f){const f=b.dataset.f;if(aiFeat.includes(f))aiFeat=aiFeat.filter(x=>x!==f);else{if(aiFeat.length>=2)aiFeat.shift();aiFeat.push(f)}SFX.tick();
    if(aiFeat.length===2){renderMap();sepHint()}renderAiPanel();return}
  if(b.dataset.next){if(aiStage==='train'&&AL.choose){aiStage='feat';aiFeat=[];renderAiPanel();aiSay('Pilih 2 sensor. Setiap kali kamu memilih, peta otak berubah. Sensor yang bagus membuat warna-warna titik terpisah jelas.','think');return}startAiTest()}
});
function sepHint(){// seberapa terpisah kelompok di peta: pakai ketepatan silang (leave-one-out)
  const pts=aiTrain.filter(p=>p.lab);let ok=0;pts.forEach(p=>{const keep=aiTrain;aiTrain=pts.filter(q=>q!==p);if(knn(p).c===p.lab)ok++;aiTrain=keep});const r=ok/pts.length;
  aiSay(r>.95?`${FEAT_N[aiFeat[0]]} + ${FEAT_N[aiFeat[1]]}: titik-titiknya terpisah rapi. Pilihan bagus!`:r>.75?`${FEAT_N[aiFeat[0]]} + ${FEAT_N[aiFeat[1]]}: sebagian titik masih bercampur. Mungkin ada sensor yang lebih baik.`:`${FEAT_N[aiFeat[0]]} + ${FEAT_N[aiFeat[1]]}: titik-titiknya campur aduk. Robot akan sering salah tebak.`,r>.95?'happy':'think')}
$('aiBoard').addEventListener('click',e=>{const d=e.target.closest('.dot');if(!d||!AL.given||aiStage!=='train'||aiRun)return;const p=aiTrain[+d.dataset.i],i=AL.cls.indexOf(p.lab);p.lab=AL.cls[(i+1)%AL.cls.length];SFX.snap();
  const[x,y]=svgC($('aiBoard'),...mp(p));burst(x,y,{n:8,col:[CLS[p.lab].col,'#fff'],sp:140,size:4});renderMap()});
$('aiBoard').addEventListener('click',e=>{const b=e.target.closest('.bin2');if(!b||aiStage!=='train'||AL.given||AL.pick)return;const btn=$('aiCtl').querySelector(`[data-lab="${b.dataset.c}"]`);if(btn)btn.click()});
function flyToBin(it,c){const g=$('aiFly');if(!g)return;const i=AL.cls.indexOf(c),tx=binX(i,AL.cls.length);const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=itemSVG(it.t,1.5);g.appendChild(el);
  const t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/450),x=250+(tx-250)*k,y=250+(392-250)*k-Math.sin(k*Math.PI)*90;el.setAttribute('transform',`translate(${x} ${y}) rotate(${k*200}) scale(${1-k*.4})`);if(k<1)requestAnimationFrame(step);else{el.remove();const[cx,cy]=svgC($('aiBoard'),tx,388);burst(cx,cy,{n:8,col:[CLS[c].col,'#fff'],sp:150,size:4,up:80})}})(t0)}
/* ---------- ujian ---------- */
function startAiTest(){aiResults=[];aiStage='test';renderAiPanel();aiRun={i:0,t:0,ok:0};aiSay('Ujian dimulai! Robot menebak sendiri berdasarkan contoh yang paling mirip.','think');aiEyes('think')}
function aiFrame(dt){
  document.querySelectorAll('#aiBoard .belt').forEach((b,i)=>{});// sabuk statis; gerak ditiru dengan geser barang
  if(!aiRun)return;aiRun.t+=dt;const R=aiRun,it=aiTest[R.i];
  const g=$('aiItem');if(!g)return;
  if(R.t<.5){const x=40+R.t/.5*210;g.innerHTML=`<g transform="translate(${x} 250)">${ex25(itemSVG(it.t,1.7),6)}</g>`;const bl=$('belts');if(bl)bl.setAttribute('transform',`translate(${(R.t/.5*210)%22} 0)`);$('aiBeam').setAttribute('opacity','0');return}
  if(!R.res){R.res=knn(it);const[x,y]=mp(it);
    renderMap(R.res.nb.map(o=>{const[a,b]=mp(o.p);return`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="#1b1a17" stroke-width="2.5" stroke-dasharray="5 4"/>`}).join('')+`<g transform="translate(${x} ${y})"><circle r="19" fill="#fff" stroke="#ff5a1f" stroke-width="4"/>${itemSVG(it.t,.55)}</g>`);
    $('aiBeam').setAttribute('opacity','.45');SFX.tick()}
  if(R.t<1.15)return;
  if(!R.flown){R.flown=true;$('aiBeam').setAttribute('opacity','0');g.innerHTML='';flyToBin(it,R.res.c);const ok=R.res.c===it.c;if(ok){R.ok++;SFX.ok();aiEyes('happy')}else{SFX.bad();aiEyes('sad')}
    aiResults[R.i]=ok;const cell=$('at'+R.i);if(cell)cell.classList.add(ok?'ok':'no');$('aiScore').textContent=`${R.ok}/${aiTest.length}`;
    if(!ok)aiSay(`Robot mengira ${ITYPE[it.t].n.toLowerCase()} itu ${CLS[R.res.c].n.toLowerCase()}, padahal ${CLS[it.c].n.toLowerCase()}. Tiga contoh terdekatnya di peta menipu dia.`,'sad')}
  if(R.t<1.6)return;
  R.i++;R.t=0;R.res=null;R.flown=false;aiEyes('think');
  if(R.i>=aiTest.length){aiRun=null;aiEnd(R.ok/aiTest.length)}
}
function aiEnd(acc){
  aiEyes(acc>=AL.need?'happy':'sad');renderMap();
  const box=$('aiRes');box.hidden=false;const pct=Math.round(acc*100);
  if(acc<AL.need){SFX.fail();
    const tip=AL.id===1?'Periksa lagi contohmu: apakah ada yang masuk tempat sampah yang salah? Contoh yang salah membuat robot salah.':AL.id===2?'Masih ada titik yang labelnya salah. Cari titik hijau di tengah kelompok biru, atau sebaliknya.':AL.id===3?'Robot belum kenal sebagian barang di ujian. Pilih contoh yang belum ada, misalnya buah dan botol.':'Coba pasangan sensor lain. Pilih yang membuat warna titik terpisah jelas di peta.';
    aiSay(tip,'worry');box.innerHTML=`<b>Ketepatan ${pct}%. Butuh ${Math.round(AL.need*100)}%.</b><span class="tip">${tip}</span><div class="row" style="margin-top:10px"><button class="go" id="aiRetry">COBA LAGI</button></div>`;
    $('aiRetry').onclick=()=>loadAi(AL.id);return}
  aiDone=true;const L=aiS(),n=acc>=1?3:acc>=.9?2:1,prevS=L.stars[AL.id]||0;if(prevS<n)L.stars[AL.id]=n;if(AL.id===L.unlocked&&L.unlocked<AILV.length)L.unlocked++;save();grantXP(prevS,n);
  SFX.win();musDuck();setTimeout(SFX.stampS,350);
  aiSay(['Robotmu belajar dari contoh, persis seperti AI sungguhan dilatih.','Data yang salah membuat AI salah. Kamu baru saja membersihkan data!','Contoh yang beragam membuat AI siap menghadapi barang baru.','Memilih sensor yang tepat adalah separuh kecerdasan robot.','Selamat, pelatih AI! Robotmu siap memilah sampah di sekolah.'][AL.id-1],'happy');
  const next=AL.id<AILV.length;box.innerHTML=`<div class="stamp">LULUS<svg viewBox="0 0 66 20">${[0,1,2].map(i=>`<path transform="translate(${4+i*21} 1)" d="M9 0l2.4 5.3 5.7.6-4.3 3.9 1.2 5.6L9 12.6 4 15.4l1.2-5.6L.9 5.9l5.7-.6z" fill="${i<n?'#c92a26':'none'}" stroke="#c92a26" stroke-width="1.6"/>`).join('')}</svg></div>
   <b>Ketepatan robot ${pct}%.</b><span class="tip">${n===3?'Sempurna, semua tebakan benar.':'Bintang 3 butuh 100% benar.'}</span><div class="row" style="margin-top:10px;clear:both">${next?`<button class="go" id="aiNext">LEVEL ${AL.id+1} ▸</button>`:'<button class="go" id="aiHome">KEMBALI KE PLAZA</button>'}<button id="aiAgain">ULANGI</button></div>`;
  winBurst(box);if(innerWidth<900)box.scrollIntoView({block:'center',behavior:'smooth'});
  const nx=$('aiNext');if(nx)nx.onclick=()=>loadAi(AL.id+1);const hm=$('aiHome');if(hm)hm.onclick=()=>goScreen('hub');$('aiAgain').onclick=()=>loadAi(AL.id);renderAiLvls();renderAiPanel();
}
function renderAiLvls(){const L=aiS();$('aiLvls').innerHTML=AILV.map((l,i)=>{const st=L.stars[l.id]||0,lock=l.id>L.unlocked;
  return`<button data-l="${l.id}" style="--r:${[-1.5,1,-.5,1.5,-1][i]}deg" aria-current="${l.id===AL.id}" ${lock?'disabled':''}>${l.id}. ${l.name}<small>${lock?'TERKUNCI':miniStars(st)+nlTag('ai',l.id)}</small></button>`}).join('')}
$('aiLvls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SFX.click();loadAi(+b.dataset.l)});
function loadAi(id){aiResults=[];const L=aiS();L.lv=id;save();AL=AILV[id-1];aiRun=null;aiDone=false;aiIdx=0;const R=rnd(id*97+7);
  aiFeat=AL.feat?AL.feat.slice():['warna','bentuk'];aiStage='train';
  if(AL.pick){aiTrain=AL.base.map(t=>{const x=mkItem(t,R);x.lab=x.c;return x});aiPool=AL.pool.map(t=>({t,used:false}))}
  else{aiTrain=AL.train.map(t=>mkItem(t,R));if(AL.given)aiTrain.forEach((x,i)=>{x.lab=x.c;if(AL.wrong&&AL.wrong.includes(i))x.lab=AL.cls.find(c=>c!==x.c)})}
  aiTest=AL.test.map(t=>mkItem(t,R));
  renderAi();renderAiPanel();renderAiLvls();$('aiRes').hidden=true;aiSay(AL.say,'idle');aiEyes('idle')}
function aiEnter(){const L=aiS();loadAi(Math.min(L.lv||1,L.unlocked))}
$('aiHub').onclick=()=>goScreen('hub');
window.__AI={setLv:(i,o)=>Object.assign(AILV[i-1],o),load:loadAi,acc:()=>aiAcc(),label:(fn)=>{aiTrain.forEach(p=>{p.lab=fn(p)})},feat:f=>{aiFeat=f},state:()=>({stage:aiStage,done:aiDone,res:$('aiRes').innerText.slice(0,80),n:aiTrain.length}),test:startAiTest,
  loo:()=>{const pts=aiTrain.filter(p=>p.lab);let ok=0;pts.forEach(p=>{const keep=aiTrain;aiTrain=pts.filter(q=>q!==p);if(knn(p).c===p.lab)ok++;aiTrain=keep});return ok/pts.length}};

