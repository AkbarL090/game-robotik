/* =====================================================================
   PEMAIN & SERTIFIKAT
   Nama lengkap hanya disimpan di perangkat ini (localStorage), tidak pernah dikirim ke server.
   Satu perangkat bisa dipakai bergantian oleh banyak siswa.
   ===================================================================== */
const plyName=()=>{const p=PLY.list.find(p=>p.id===PLY.active);return p?p.nama:''};
const savePly=()=>{try{localStorage.setItem(PKEY,JSON.stringify(PLY))}catch(e){}};
const cleanName=t=>t.replace(/[<>{}\[\]\\/|`~^*_=+#$%&@!?:;"0-9]/g,'').replace(/\s+/g,' ').trimStart().slice(0,40);
function newPlayer(nama){const id='p'+Date.now().toString(36)+(Math.random()*1e4|0).toString(36),first=!PLY.list.length;
  if(!first)S=readSave('-baru-');SKEY=KEY+':'+id;PLY.list.push({id,nama});PLY.active=id;savePly();save();if(first)try{localStorage.removeItem(KEY)}catch(e){}afterSwitch()}
function usePlayer(id){PLY.active=id;savePly();SKEY=KEY+':'+id;S=readSave(SKEY);afterSwitch()}
function delPlayer(id){try{localStorage.removeItem(KEY+':'+id)}catch(e){}PLY.list=PLY.list.filter(p=>p.id!==id);if(PLY.active===id){PLY.active='';SKEY=KEY;S=readSave('-baru-')}savePly();afterSwitch()}
function afterSwitch(){rpg();sndUI();musUI();vocUI();if(musG)musG.gain.value=S.music===false?0:.55;L=LEVELS[Math.min(S.lv,S.unlocked)-1];setAvatar();hubUI()}
let introNew=false;
function introPlayers(){const el=$('ipl'),has=PLY.list.length>0;
  if(has&&!introNew){el.innerHTML=`<p class="q">Siapa yang main?</p><div class="chips">${PLY.list.slice(-8).map(p=>`<button data-p="${p.id}" aria-pressed="${p.id===PLY.active}">${esc(p.nama)}</button>`).join('')}<button class="nw" data-new="1">+ Pemain baru</button></div>`}
  else el.innerHTML=`<label class="q" for="inama">Siapa namamu?</label><input id="inama" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Nama lengkap"><small>Dipakai di sertifikatmu. Hanya disimpan di perangkat ini.</small>${has?'<button class="lnk" data-old="1">Kembali ke daftar pemain</button>':''}`;
  $('introGo').disabled=has&&!introNew?!PLY.active:true;const i=$('inama');if(i){i.addEventListener('input',()=>{const v=cleanName(i.value);if(v!==i.value)i.value=v;$('introGo').disabled=v.trim().length<2});i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('introGo').disabled)$('introGo').click()})}}
$('ipl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ac();SFX.click();if(b.dataset.new){introNew=true;introPlayers();$('inama').focus()}else if(b.dataset.old){introNew=false;introPlayers()}else{usePlayer(b.dataset.p);introPlayers()}});
$('introGo').onclick=()=>{ac();musInit();const i=$('inama');if(i){const v=cleanName(i.value).trim();if(v.length<2)return;newPlayer(v.replace(/(^|[\s'-])\S/g,m=>m.toUpperCase()))}introNew=false;
  music('plaza');SFX.boot();$('intro').classList.add('out');setTimeout(()=>{$('intro').hidden=true;$('intro').classList.remove('out')},480);intro.on=false;intro.sweep=0;$('hint').classList.toggle('gone',!!S.seenHint);
  if(!rpg().named)setTimeout(()=>openGarage(true),1700);else{vocKey('lagi');setTimeout(()=>certCheck(0),2600);if(!G3.ok)setTimeout(openBook,900)}};

/* ---------- buku pemain: peta 12 game + sertifikat ---------- */
function openBook(){ac();$('book').hidden=false;$('book').classList.remove('out');SFX.ok();renderBook()}
function closeM(id){$(id).classList.add('out');setTimeout(()=>{$(id).hidden=true},280)}
function renderBook(){const n=Object.keys(S.cert||{}).length;
  $('bkTop').innerHTML=`<div><b>${esc(plyName()||'Pemain')}</b><span>${totalStars()} dari ${maxStars()} bintang · ${n} sertifikat</span></div><button id="bkGanti">GANTI PEMAIN</button><button class="snd" data-voc aria-label="Suara pemandu"></button>`;
  $('bkList').innerHTML=GAMES.map(g=>{const d=doneCount(g),ok=gameDone(g.id),R=nlGame(g),hd=g.lv===1||g.lv===3?`<li class="gr">Level ${g.lv===1?'1–2':'3–6'}: ${g.kls}</li>`:g.lv===BUKA+1?`<li class="gr">Level ${g.lv}–12: segera dibuka</li>`:'';return`${hd}<li class="${g.open?'':'off'}" style="--c:${g.css}"><i>${g.lv}</i><div><b>${g.n}</b><span>${g.sub}</span>${g.open?`<em><u style="width:${d/g.max*100}%"></u></em>${R?`<span class="nlb"><b>${R.v}</b>${PRED(R.v)}${ok?'':' (sementara)'}</span>`:''}`:''}</div>${g.open?`<div class="ac">${ok?`<button data-c="${g.id}">SERTIFIKAT</button>`:`<span>${d}/${g.max}</span>`}${!G3.ok&&need3D(g.id)?'<span class="sg">Butuh 3D</span>':`<button class="go" data-g="${g.id}">MAIN</button>`}</div>`:`<div class="ac">${(S.cert||{})[g.id]?`<button data-c="${g.id}">SERTIFIKAT</button>`:''}<span class="sg"><svg class="lk" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7" fill="#1b1a17"/><path d="M3 6V4a3 3 0 0 1 6 0v2" stroke="#1b1a17" stroke-width="2" fill="none"/></svg> Terkunci</span></div>`}</li>`}).join('');
  $('bkGanti').onclick=()=>{closeM('book');$('intro').hidden=false;intro.on=true;introPlayers();$('prompt').hidden=true;SFX.click()};vocUI()}
$('bkList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SFX.click();if(b.dataset.c){showCert(b.dataset.c);return}closeM('book');const g=gameOf(b.dataset.g);if(!G3.ok){screenPrev=g.id;enterBld(g);return}av.x=g.dx;av.z=g.dz+2;av.path=[];hub.cx=av.x;hub.cz=av.z;setTimeout(()=>enterBld(g),250)});
$('bkBtn').onclick=openBook;$('bkClose').onclick=()=>{closeM('book');SFX.click()};
$('bkDel').onclick=()=>{const b=$('bkDel');if(b.dataset.y){delPlayer(PLY.active);b.dataset.y='';b.textContent='Hapus pemain ini dari perangkat';closeM('book');$('intro').hidden=false;intro.on=true;introPlayers()}else{b.dataset.y=1;b.textContent='Yakin? Ketuk lagi. Semua bintang dan sertifikat pemain ini hilang.';setTimeout(()=>{b.dataset.y='';b.textContent='Hapus pemain ini dari perangkat'},5000)}};

/* ---------- sertifikat ---------- */
let certQ=[];
function certCheck(delay){if(!S.cert)S.cert={};const fresh=[];GAMES.forEach(g=>{if(gameDone(g.id)&&!S.cert[g.id]){S.cert[g.id]=Date.now();fresh.push(g.id)}});{const k=akhirId();if(GAMES.every(g=>!g.open||gameDone(g.id))&&!S.cert[k]){S.cert[k]=Date.now();fresh.push(k)}}
  if(!fresh.length)return;save();certQ.push(...fresh);setTimeout(nextCert,delay||0)}
function nextCert(){if(!certQ.length)return;if(document.querySelector('.modal:not([hidden])')){setTimeout(nextCert,700);return}showCert(certQ.shift(),true)}
const TGL=t=>new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
function drawCert(id){
  const c=document.createElement('canvas');c.width=1600;c.height=1131;const g=c.getContext('2d'),W2=1600,H2=1131,G=gameOf(id)||null,AK=+String(id).slice(5)||12,col=G?G.css:'#ff5a1f',R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
  R(0,0,W2,H2,'#fbf4e2');g.strokeStyle='#efe3c4';g.lineWidth=2;for(let x=40;x<W2;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H2);g.stroke()}for(let y=40;y<H2;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W2,y);g.stroke()}
  R(0,0,W2,210,col);R(0,210,W2,12,'#1b1a17');g.fillStyle='#ffffff14';for(let i=-3;i<20;i++){g.beginPath();g.moveTo(i*120,210);g.lineTo(i*120+60,210);g.lineTo(i*120+270,0);g.lineTo(i*120+210,0);g.fill()}
  g.lineWidth=14;g.strokeStyle='#1b1a17';g.strokeRect(7,7,W2-14,H2-14);
  R(70,48,116,116,'#1b1a17');R(78,56,100,100,'#ffd23f');g.fillStyle='#1b1a17';g.textAlign='center';g.textBaseline='middle';g.font='58px Bungee';g.fillText('IQ',128,110);
  g.textAlign='left';g.fillStyle='#fff';g.font='46px Bungee';g.fillText('IQ ROBOTIC SCHOOL',216,88);g.font='800 28px Nunito';g.fillText('Batam · game belajar IQ Robotik Park',218,138);
  g.textAlign='center';g.fillStyle='#1b1a17';g.font='74px Bungee';g.fillText('SERTIFIKAT GAME',W2/2,318);g.font='800 32px Nunito';g.fillText('diberikan kepada',W2/2,392);
  g.fillStyle='#1b1a17';fitText(g,plyName()||'Pemain',W2/2,486,1240,104,'Kalam');R(W2/2-460,546,920,6,col);
  g.font='800 34px Nunito';g.fillText(G?`karena telah menamatkan game Level ${G.lv}`:`karena telah menamatkan Level 1 sampai ${AK}`,W2/2,606);
  g.fillStyle=col;fitText(g,G?G.n.toUpperCase():'IQ ROBOTIK PARK',W2/2,680,1200,78);
  g.fillStyle='#1b1a17';g.font='800 30px Nunito';const tx='dan telah berlatih '+(G?G.learn:AK<12?'menyusun perintah, merangkai elektronika, memprogram Arduino, menerbangkan drone, dan merakit robot pengikut garis':'merakit, memprogram, dan melatih robot dari tingkat Pemula sampai Profesor')+'.';let line='',y=754;tx.split(' ').forEach(w=>{const t=line+w+' ';if(g.measureText(t).width>1180){g.fillText(line.trim(),W2/2,y);line=w+' ';y+=42}else line=t});g.fillText(line.trim(),W2/2,y);
  // bintang
  const n=G?Object.values(G.raw()).reduce((p,q)=>p+q,0):totalStars(),m=G?G.max*3:maxStars(),NV=G?(nlGame(G)||{v:0}).v:nlAll();
  R(96,838,190,160,'#1b1a17');g.fillStyle='#ffd23f';g.textAlign='center';g.font='26px Bungee';g.fillText('NILAI',191,866);g.font='92px Bungee';g.fillText(NV,191,938);
  g.textAlign='left';g.fillStyle='#1b1a17';fitText(g,PRED(NV).toUpperCase(),306,880,270,38);g.fillStyle='#ffc21a';g.strokeStyle='#1b1a17';g.lineWidth=4;starPathAt(g,326,942,22);g.fill();g.stroke();g.fillStyle='#1b1a17';g.font='800 30px Nunito';g.fillText(`${n}/${m} bintang`,358,944);
  g.textAlign='center';g.font='800 26px Nunito';g.fillText(TGL((S.cert||{})[id]||Date.now()),W2/2,934);R(W2/2-150,956,300,3,'#1b1a17');g.fillText('Tanggal',W2/2,984);
  g.fillText('Pimpinan IQ Robotic',1290,870);R(1080,958,420,3,'#1b1a17');g.font='800 32px Nunito';g.fillText('Mohd Iqbal, S.T., M.Kom',1290,990);
  g.fillStyle='#6a5d3c';g.font='600 22px Nunito';g.fillText('Sertifikat pencapaian di dalam game. Bukan sertifikat kelulusan level kelas IQ Robotic.',W2/2,1078);
  return c}
function showCert(id,fresh){const c=drawCert(id),G=gameOf(id);$('ctImg').src=c.toDataURL('image/png');$('ctImg').alt='Sertifikat '+(G?G.n:'Level 1 sampai '+BUKA)+' untuk '+plyName();$('ctHead').textContent=fresh?'SELAMAT, KAMU TAMAT!':'SERTIFIKATMU';$('cert').hidden=false;$('cert').classList.remove('out');$('cert').dataset.id=id;
  if(fresh){SFX.win();musDuck(3);vocKey('sert');const[x,y]=[innerWidth/2,innerHeight*.35];burst(x,y,{n:34,shape:'star',size:9,sp:360,life:1.4});ring(x,y,'#ffd23f',130)}}
$('ctClose').onclick=()=>{closeM('cert');SFX.click();setTimeout(nextCert,500)};
$('ctSave').onclick=()=>{const id=$('cert').dataset.id,a=document.createElement('a');a.href=$('ctImg').src;a.download=`Sertifikat IQ Robotic - ${gameOf(id)?gameOf(id).n:'Level 1 sampai '+BUKA} - ${plyName()}.png`.replace(/[^\p{L}0-9 ._-]/gu,'');a.click();SFX.ok()};
$('ctPrint').onclick=()=>{SFX.click();document.body.classList.add('cetak');try{print()}catch(e){}setTimeout(()=>document.body.classList.remove('cetak'),800)};

/* ---------- suara pemandu: rekaman orang, bukan suara bawaan perangkat ----------
   Kalimat yang ada rekamannya diputar utuh. Kalimat lain memakai sapaan umum sesuai suasana
   (happy = pujian, worry = ajakan mencoba lagi), supaya anak tetap mendapat umpan balik suara. */
const SIX={};Object.entries(SUARA).forEach(([f,a])=>a.forEach(([t,p,d])=>{SIX[t]=[f,p,d]}));
const SBUF={};let vocJ=0,vocN=null,vocT=0,vocG=0;const vocA={};
function sLoad(f){if(SBUF[f])return SBUF[f];const a=ac();if(!a)return Promise.reject();const k=Object.keys(SBUF).filter(x=>x!=='umum');if(k.length>2)delete SBUF[k[0]];return SBUF[f]=fetch('suara/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>{const q=a.decodeAudioData(b,y,n);if(q&&q.catch)q.catch(n)})).catch(e=>{delete SBUF[f];throw e})}
function vocStop(){vocG++;if(vocN){const n=vocN;vocN=null;try{n.g.gain.setTargetAtTime(0,AC.currentTime,.02);n.s.stop(AC.currentTime+.08)}catch(e){}if(musG)musG.gain.setTargetAtTime(S.music===false?0:.55,AC.currentTime,.2)}}
const vocOn=()=>S.voc!==false&&!S.muted;
function vocPlay(t,jeda=0){const q=SIX[t];if(!q||!vocOn())return;const a=ac();if(!a)return;vocStop();const g=vocG,tj=jeda+vocJ;sLoad(q[0]).then(buf=>{if(g!==vocG||!vocOn())return;const s=a.createBufferSource(),v=a.createGain();s.buffer=buf;s.connect(v);v.connect(a.destination);v.gain.value=1;const n=vocN={s,g:v,t};vocT=performance.now();if(musG&&S.music!==false)musG.gain.setTargetAtTime(.14,a.currentTime,.08);s.onended=()=>{if(vocN===n){vocN=null;if(musG)musG.gain.setTargetAtTime(S.music===false?0:.55,AC.currentTime,.25)}};s.start(a.currentTime+tj,Math.max(0,q[1]-.03),q[2]+.06)}).catch(()=>{})}
function vocUmum(j){const a={happy:['h1','h2','h3','h4','h5'],worry:['w1','w2','w3','w4','w5']}[j];if(!a)return;let k;do{k=a[Math.random()*a.length|0]}while(k===vocA[j]);vocA[j]=k;vocPlay(SUM[k],.22)}
function voc(t,m){if(intro.on||!vocOn())return;if(SIX[t])vocPlay(t);else if(m)vocUmum(m);else vocStop()}
const vocKey=k=>{if(SUM[k])vocPlay(SUM[k])};
const VOC_SVG=on=>`<svg viewBox="0 0 24 24"><path d="M3 4h18v12h-9l-5 4v-4H3z" fill="${on?'#ffd23f':'#d9cfb8'}" stroke="#1b1a17" stroke-width="2.2" stroke-linejoin="round"/>${on?'<path d="M8 8.5v3M12 7v6M16 8.5v3" stroke="#1b1a17" stroke-width="2.2" stroke-linecap="round"/>':'<path d="M4 3l16 18" stroke="#c92a26" stroke-width="2.6" stroke-linecap="round"/>'}</svg>`;
function vocUI(){document.querySelectorAll('[data-voc]').forEach(b=>{b.innerHTML=VOC_SVG(S.voc!==false);b.setAttribute('aria-pressed',String(S.voc!==false))})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-voc]');if(b){S.voc=S.voc===false;save();vocUI();if(S.voc===false)vocStop();else vocKey('nyala')}const u=e.target.closest('.bub');if(u)voc(u.textContent)});

