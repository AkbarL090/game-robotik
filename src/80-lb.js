/* =====================================================================
   PAPAN PERINGKAT (Firebase: Anonymous Auth + Firestore REST, tanpa SDK)
   Data pemain: nama panggilan, kode kelas, sekolah (awalan kode), XP, LV, bintang, avatar.
   Tidak ada nama asli, email, foto, atau nomor HP.
   ===================================================================== */
const FB={apiKey:'AIzaSyDvIHkJXSzPpV3syW2wcd7hgL7Fl6hVf_w',projectId:'iq-robotik-park'};
const FS=()=>`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;
const netOn=()=>!!(FB.apiKey&&FB.projectId);
function net(){if(!S.net)S.net={uid:'',rt:'',kelas:'',tok:'',exp:0};return S.net}
const KODE_RE=/^[A-Z0-9]{2,8}-[A-Z0-9]{1,8}$/;
async function idToken(){
  const N=net();if(N.tok&&Date.now()<N.exp-60000)return N.tok;
  let r;
  if(N.rt){r=await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB.apiKey}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(N.rt)});
    if(r.ok){const j=await r.json();N.tok=j.id_token;N.rt=j.refresh_token;N.uid=j.user_id;N.exp=Date.now()+(+j.expires_in)*1000;save();return N.tok}}
  r=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FB.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
  if(!r.ok)throw new Error('auth '+r.status);const j=await r.json();N.uid=j.localId;N.rt=j.refreshToken;N.tok=j.idToken;N.exp=Date.now()+(+j.expiresIn)*1000;save();return N.tok;
}
const fv=v=>typeof v==='number'?{integerValue:String(Math.round(v))}:{stringValue:String(v)};
const pv=f=>f.integerValue!=null?+f.integerValue:f.stringValue!=null?f.stringValue:f.timestampValue||null;
let syncT=0,syncing=false;
function netSync(){if(!netOn()||!net().kelas)return;clearTimeout(syncT);syncT=setTimeout(doSync,600)}
async function doSync(){
  if(syncing)return;syncing=true;
  try{const t=await idToken(),N=net(),R=rpg(),d={name:(R.name||'KAMU').slice(0,12),kelas:N.kelas,sekolah:N.kelas.split('-')[0],xp:Math.min(8000,R.xp),lv:lvOf(R.xp),stars:Math.min(180,totalStars()),ava:JSON.stringify(R.ava).slice(0,200),prog:GAMES.map(g=>doneCount(g)+'/'+starSum(g)).join(',')};
    const fields={};for(const k in d)fields[k]=fv(d[k]);fields.t={timestampValue:new Date().toISOString()};
    const mask=Object.keys(fields).map(k=>'updateMask.fieldPaths='+k).join('&');
    const r=await fetch(`${FS()}/players/${N.uid}?${mask}`,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({fields})});
    if(!r.ok)throw new Error('sync '+r.status);N.last=Date.now();save();
  }catch(e){console.warn('[IQR] sinkron gagal',e.message)}finally{syncing=false}
}
async function query(sq){const r=await fetch(`${FS()}:runQuery`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:sq})});
  if(!r.ok)throw new Error('query '+r.status);const j=await r.json();
  return j.filter(x=>x.document).map(x=>{const o={id:x.document.name.split('/').pop()};for(const k in x.document.fields)o[k]=pv(x.document.fields[k]);return o})}
async function classBoard(kode){const rows=await query({from:[{collectionId:'players'}],where:{fieldFilter:{field:{fieldPath:'kelas'},op:'EQUAL',value:{stringValue:kode}}},limit:300});
  return rows.sort((a,b)=>b.xp-a.xp||b.stars-a.stars)}
async function schoolBoard(){const rows=await query({from:[{collectionId:'players'}],orderBy:[{field:{fieldPath:'xp'},direction:'DESCENDING'}],limit:800});
  const m={};rows.forEach(p=>{const s=m[p.sekolah]||(m[p.sekolah]={sekolah:p.sekolah,n:0,xp:0,stars:0,kelas:new Set()});s.n++;s.xp+=p.xp;s.stars+=p.stars;s.kelas.add(p.kelas)});
  return Object.values(m).map(s=>({...s,avg:Math.round(s.xp/s.n),kelas:s.kelas.size})).sort((a,b)=>b.avg-a.avg||b.n-a.n)}

/* ---------- UI ---------- */
let lbTab='kelas';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function openBoard(){ac();$('lb').hidden=false;$('lb').classList.remove('out');SFX.ok();renderBoardUI()}
$('lbBtn').onclick=openBoard;
$('lbClose').onclick=()=>{$('lb').classList.add('out');setTimeout(()=>{$('lb').hidden=true},300);SFX.click()};
$('lbTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lbTab=b.dataset.t;SFX.click();renderBoardUI()});
function medal(i){const c=['#ffc21a','#c7cdd3','#d08a4a'][i];return c?`<span class="md" style="background:${c}">${i+1}</span>`:`<span class="md n">${i+1}</span>`}
async function renderBoardUI(){
  $('lbTabs').innerHTML=[['kelas','KELAS SAYA'],['maju','KEMAJUAN'],['sekolah','ANTAR-SEKOLAH']].map(([k,n])=>`<button data-t="${k}" aria-current="${k===lbTab}">${n}</button>`).join('');
  const body=$('lbBody'),N=net();
  if(!netOn()){body.innerHTML='<p class="fact">Papan peringkat sedang disiapkan. Segera aktif.</p>';return}
  if(lbTab!=='sekolah'&&!N.kelas){body.innerHTML=`<div class="join"><p class="fact">Masukkan kode kelas dari tutor IQ Robotic, misalnya <b>SDMP-5A</b>. Kamu akan bersaing dengan teman sekelas.</p>
    <div class="row"><input id="kodeIn" maxlength="17" placeholder="KODE-KELAS" autocomplete="off" spellcheck="false" aria-label="Kode kelas"><button class="go" id="kodeGo">GABUNG</button></div>
    <p class="mini">Yang disimpan hanya nama robot, kode kelas, XP, bintang, game yang tamat, dan tampilan avatar. Tidak ada nama asli atau nomor HP.</p></div>`;
    $('kodeIn').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g,'')});
    $('kodeGo').onclick=async()=>{const k=$('kodeIn').value.trim();if(!KODE_RE.test(k)){$('kodeIn').classList.remove('shake');void $('kodeIn').offsetWidth;$('kodeIn').classList.add('shake');SFX.bad();return}
      N.kelas=k;save();SFX.boot();$('kodeGo').disabled=true;$('kodeGo').textContent='MENYAMBUNG…';await doSync();renderBoardUI()};return}
  body.innerHTML='<p class="fact">Memuat papan…</p>';
  try{
    if(lbTab==='maju'){const rows=(await classBoard(N.kelas)).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
      body.innerHTML=`<div class="lbhead"><b>${esc(N.kelas)}</b><span>${rows.length} pemain</span></div><p class="mini">Untuk guru: angka = tantangan yang sudah lulus di tiap level. Hijau berarti gamenya tamat.</p>
      <div class="prog12"><table><thead><tr><th>Robot</th>${GAMES.filter(g=>g.open).map(g=>`<th title="${g.n}">L${g.lv}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>{const P=String(r.prog||'').split(',');return`<tr><td>${esc(r.name)}</td>${GAMES.filter(g=>g.open).map((g,i)=>{const d=parseInt(P[i])||0;return`<td class="${d>=g.max?'f':d?'p':''}">${r.prog?d:'–'}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>${rows.length?'':'<p class="fact">Belum ada pemain.</p>'}`}
    else if(lbTab==='kelas'){const rows=await classBoard(N.kelas);const me=rows.findIndex(r=>r.id===N.uid);
      body.innerHTML=`<div class="lbhead"><b>${esc(N.kelas)}</b><span>${rows.length} pemain</span><button id="kodeX">GANTI KELAS</button></div>
      <ol class="lbl2">${rows.slice(0,50).map((r,i)=>`<li class="${r.id===N.uid?'me':''}">${medal(i)}<canvas data-ava='${esc(r.ava||'{}')}'></canvas><span class="nm">${esc(r.name)}<small>LV ${r.lv} · ${esc(titleOf(r.lv))}</small></span><span class="st">${r.stars}★</span><span class="xp">${r.xp} XP</span></li>`).join('')}</ol>
      ${me>=50?`<p class="fact">Posisimu: ${me+1}</p>`:''}${rows.length?'':'<p class="fact">Belum ada pemain. Jadilah yang pertama!</p>'}
      <button id="lbDel" class="mini">Hapus dataku dari papan</button>`;
      body.querySelectorAll('canvas').forEach(cv=>{let c;try{c=JSON.parse(cv.dataset.ava)}catch(e){}if(!c||!c.body)c={body:'#ff5a1f',head:'kotak',ant:'bola',move:'rantai'};cv.style.width='40px';cv.style.height='40px';drawPortrait(cv,cv.getContext('2d'),40/96,c)});
      $('kodeX').onclick=()=>{N.kelas='';save();renderBoardUI()};
      $('lbDel').onclick=async()=>{try{const t=await idToken();await fetch(`${FS()}/players/${N.uid}`,{method:'DELETE',headers:{Authorization:'Bearer '+t}});N.kelas='';save();SFX.click();renderBoardUI()}catch(e){}};
    }else{const rows=await schoolBoard();const mine=(N.kelas||'').split('-')[0];
      body.innerHTML=`<p class="mini">Diurutkan dari rata-rata XP per pemain, supaya sekolah kecil tetap bisa juara.</p><ol class="lbl2">${rows.slice(0,30).map((r,i)=>`<li class="${r.sekolah===mine?'me':''}">${medal(i)}<span class="nm">${esc(r.sekolah)}<small>${r.n} pemain · ${r.kelas} kelas</small></span><span class="st">${r.stars}★</span><span class="xp">${r.avg} XP rata²</span></li>`).join('')}</ol>${rows.length?'':'<p class="fact">Belum ada sekolah.</p>'}`}
  }catch(e){body.innerHTML=`<p class="fact">Papan tidak bisa dimuat. Periksa koneksi internet, lalu coba lagi.</p><button id="lbRetry">COBA LAGI</button>`;$('lbRetry').onclick=renderBoardUI}
}

