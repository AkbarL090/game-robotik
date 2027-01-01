/* =====================================================================
   RPG: XP, level pemain, gelar fase kurikulum, garasi avatar
   ===================================================================== */
const XP_AT=L=>60*(L-1)*L;// XP kumulatif untuk mencapai level L
function lvOf(xp){let L=1;while(xp>=XP_AT(L+1))L++;return L}
const TITLES=['','Perakit Pemula','Perakit Pemula','Teknisi Dasar','Teknisi Dasar','Insinyur Muda','Insinyur Muda','Ahli Robot','Ahli Robot','Profesor Robot'];
const titleOf=L=>TITLES[Math.min(L,9)];
const PARTS2={
  body:[{id:'#ff5a1f',n:'Oranye IQ'},{id:'#2b59c3',n:'Biru Maskot',req:{lv:2}},{id:'#23804a',n:'Hijau PCB',req:{lv:3}},{id:'#ffc21a',n:'Kuning Pita',req:{lv:4}},{id:'#d6336c',n:'Merah Balok',req:{game:'kota'}},{id:'#6b3fa0',n:'Ungu Langit',req:{game:'drone'}},{id:'#e8e4da',n:'Putih Lab',req:{game:'lab'}},{id:'#3b4a5a',n:'Baja',req:{lv:5}},{id:'#00a6d6',n:'Biru Neon AI',req:{game:'ai'}},{id:'#3fb950',n:'Hijau Jalan',req:{game:'lampu'}},{id:'#7cff6b',n:'Hijau Kode',req:{game:'kode'}}],
  head:[{id:'kotak',n:'Kotak'},{id:'bulat',n:'Bulat',req:{lv:2}},{id:'tv',n:'Layar Lebar',req:{lv:4}},{id:'helm',n:'Helm Balap',req:{game:'lf'}},{id:'proyek',n:'Helm Proyek',req:{game:'pabrik'}},{id:'toga',n:'Topi Wisuda',req:{game:'profesor'}}],
  ant:[{id:'bola',n:'Bola LED'},{id:'baling',n:'Baling-baling',req:{game:'drone'}},{id:'petir',n:'Petir',req:{game:'lab'}},{id:'ganda',n:'Sensor Ganda',req:{game:'logic'}},{id:'gir',n:'Roda Gigi',req:{game:'lengan'}},{id:'radar',n:'Radar',req:{game:'agv'}}],
  move:[{id:'rantai',n:'Rantai'},{id:'roda',n:'Roda',req:{lv:3}},{id:'hover',n:'Melayang',req:{stars:30}}]
};
const SLOT_N={body:'Badan',head:'Kepala',ant:'Antena',move:'Penggerak'};
const GAME_N=new Proxy({},{get:(_,k)=>gameOf(k)?gameOf(k).n:''});
function rpg(){
  if(!S.rpg){// migrasi dari versi lama: XP dari bintang yang sudah ada
    let xp=0;[S.stars,(S.lab||{}).stars||{},(S.lg||{}).stars||{},(S.ai||{}).stars||{}].forEach(o=>Object.values(o).forEach(n=>xp+=40+20*n));
    S.rpg={xp,name:'',ava:{body:'#ff5a1f',head:'kotak',ant:'bola',move:'rantai'},named:false};save()}
  return S.rpg}
function partOpen(p){const r=p.req;if(!r)return true;if(r.lv)return lvOf(rpg().xp)>=r.lv;if(r.game)return rawDone(r.game);if(r.stars)return totalStars()>=r.stars;return false}
function reqText(p){const r=p.req;if(r.lv)return'Capai LV '+r.lv;if(r.game)return gameOf(r.game).open?'Tamatkan '+GAME_N[r.game]:'Saat Level '+gameOf(r.game).lv+' dibuka';if(r.stars)return'Kumpulkan '+r.stars+' bintang';return''}
function openSet(){const o=new Set();for(const k in PARTS2)PARTS2[k].forEach(p=>{if(partOpen(p))o.add(k+':'+p.id)});return o}

/* ---------- gambar avatar (dipakai di plaza dan garasi) ---------- */
function drawAvatar(g,a=av,c=rpg().ava,label=true){
  const {x,y}=a,hov=c.move==='hover',bob=hov?Math.sin(hubT*3)*3-6:a.moving?Math.abs(Math.sin(a.walk))*-3:Math.sin(hubT*2)*.8,back=a.ly<-.55&&Math.abs(a.lx)<.8;
  g.fillStyle='#0004';g.beginPath();g.ellipse(x,y+4,hov?16:22,hov?6:8,0,0,7);g.fill();
  if(c.move==='rantai'){g.fillStyle='#1b1a17';g.fillRect(x-20,y-14,10,20);g.fillRect(x+10,y-14,10,20);
    g.fillStyle='#4a4740';const ph=(a.walk*3)%6;for(let i=0;i<4;i++){g.fillRect(x-19,y-13+((i*6+ph)%20),8,2);g.fillRect(x+11,y-13+((i*6+ph)%20),8,2)}}
  else if(c.move==='roda'){[-17,17].forEach(dx=>{g.fillStyle='#1b1a17';g.beginPath();g.arc(x+dx,y-4,10,0,7);g.fill();g.save();g.translate(x+dx,y-4);g.rotate(a.walk*.6);g.fillStyle='#ffc21a';g.fillRect(-1.5,-7,3,14);g.fillRect(-7,-1.5,14,3);g.restore()})}
  else{const gr=g.createRadialGradient(x,y-2,2,x,y-2,22);gr.addColorStop(0,'rgba(120,220,255,.9)');gr.addColorStop(1,'rgba(120,220,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y-2,22,9,0,0,7);g.fill();g.fillStyle='#3b4a5a';g.fillRect(x-14,y-12,28,6)}
  const by=y+bob;
  g.fillStyle=c.body;g.fillRect(x-15,by-36,30,28);g.strokeStyle='#1b1a17';g.lineWidth=3;g.strokeRect(x-15,by-36,30,28);
  if(!back){g.fillStyle=c.body==='#ffc21a'?'#fff':'#ffd23f';g.fillRect(x-8,by-29,16,9);g.fillStyle='#1b1a17';g.font='8px Bungee';g.textAlign='center';g.textBaseline='middle';g.fillText('IQ',x,by-24.5)}
  else{g.fillStyle='#1b1a17';g.fillRect(x-6,by-30,12,14);g.fillStyle='#23804a';g.fillRect(x-4,by-28,8,4)}
  const sw=a.moving?Math.sin(a.walk)*4:0;g.fillStyle='#1b1a17';g.fillRect(x-21,by-33+sw,6,14);g.fillRect(x+15,by-33-sw,6,14);
  // kepala
  const hw=c.head==='tv'?22:17,ht=c.head==='tv'?-62:-64;
  g.fillStyle='#1b1a17';
  if(c.head==='bulat'){g.beginPath();g.arc(x,by-51,16,0,7);g.fill()}
  else if(c.head==='helm'){g.fillStyle=c.body;g.beginPath();g.moveTo(x-18,by-40);g.lineTo(x-18,by-56);g.quadraticCurveTo(x,by-76,x+18,by-56);g.lineTo(x+18,by-40);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(x-18,by-58,36,4)}
  else g.fillRect(x-hw,by+ht,hw*2,c.head==='tv'?24:26);
  const ex=a.lx*3.5,ey=a.ly*2,bl=a.blink<0;
  if(!back){
    g.fillStyle=c.head==='tv'?'#1d3f8f':'#2b2925';
    if(c.head==='bulat'){g.beginPath();g.arc(x,by-51,12,0,7);g.fill()}else if(c.head==='helm')g.fillRect(x-14,by-54,28,12);else g.fillRect(x-hw+3,by+ht+3,hw*2-6,c.head==='tv'?18:20);
    g.fillStyle=c.head==='tv'?'#9fe8ff':'#ffd23f';const eyY=c.head==='helm'?by-48:by-51;
    if(bl){g.fillRect(x-10+ex,eyY+ey,7,2);g.fillRect(x+3+ex,eyY+ey,7,2)}
    else{g.beginPath();g.ellipse(x-6.5+ex,eyY+ey,3.5,c.head==='helm'?3:5,0,0,7);g.ellipse(x+6.5+ex,eyY+ey,3.5,c.head==='helm'?3:5,0,0,7);g.fill()}
  }else if(c.head!=='bulat'&&c.head!=='helm'){g.fillStyle='#3b4a5a';g.fillRect(x-12,by-59,24,4);g.fillRect(x-12,by-51,24,4)}
  // antena
  const top=c.head==='bulat'?by-67:c.head==='helm'?by-69:by+ht,tilt=a.moving?-a.lx*4:0;
  g.strokeStyle='#1b1a17';g.lineWidth=3;
  if(c.ant==='ganda'){[-8,8].forEach(d=>{g.beginPath();g.moveTo(x+d,top);g.lineTo(x+d*1.4+tilt,top-12);g.stroke();g.fillStyle='#9fe8ff';g.beginPath();g.arc(x+d*1.4+tilt,top-14,3.5,0,7);g.fill()})}
  else{g.beginPath();g.moveTo(x,top);g.lineTo(x+tilt,top-12);g.stroke();
    if(c.ant==='bola'){g.fillStyle=Math.sin(hubT*4)>0?'#ff5a1f':'#ffd23f';g.beginPath();g.arc(x+tilt,top-14,4,0,7);g.fill()}
    else if(c.ant==='petir'){g.fillStyle='#ffd23f';g.beginPath();g.moveTo(x+tilt+2,top-24);g.lineTo(x+tilt-5,top-13);g.lineTo(x+tilt,top-13);g.lineTo(x+tilt-2,top-5);g.lineTo(x+tilt+5,top-16);g.lineTo(x+tilt,top-16);g.closePath();g.fill();g.lineWidth=1.5;g.stroke()}
    else if(c.ant==='baling'){g.save();g.translate(x+tilt,top-13);g.scale(Math.cos(hubT*14),1);g.fillStyle='#ff5a1f';g.fillRect(-12,-2,24,4);g.restore();g.fillStyle='#1b1a17';g.beginPath();g.arc(x+tilt,top-13,2.5,0,7);g.fill()}}
  if(label){const nm=(rpg().name||'KAMU').toUpperCase();g.font='11px Bungee';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(nm).width+10;g.fillStyle='#1b1a17cc';g.fillRect(x-w/2,top-36,w,16);g.fillStyle='#fff';g.fillText(nm,x,top-27.5)}
}

/* ---------- kartu pemain di plaza ---------- */
let cardDirty=true;
function pcardUI(){cardDirty=true;
  const R=rpg(),L=lvOf(R.xp),a=XP_AT(L),b=XP_AT(L+1),k=(R.xp-a)/(b-a);
  $('pcName').textContent=(R.name||'KAMU').toUpperCase();$('pcLv').textContent='LV '+L;$('pcTitle').textContent=titleOf(L);
  $('pcBar').style.width=Math.round(k*100)+'%';$('pcXp').textContent=`${R.xp-a}/${b-a} XP`;
}
const pcv=$('pcAva'),pcx=pcv.getContext('2d');
function drawPortrait(cv,cx,scale,c,rot){const d=Math.min(2,devicePixelRatio||1),ww=Math.max(1,Math.round(cv.clientWidth*d));if(cv.width!==ww){cv.width=ww;cv.height=Math.max(1,Math.round(cv.clientHeight*d))}
  if(portrait3(cv,cx,c,rot))return;
  cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);const s=scale*d;cx.setTransform(s,0,0,s,cv.width/2,cv.height*.86);
  drawAvatar(cx,{x:0,y:0,lx:0,ly:1,walk:hubT*0,moving:false,blink:av.blink},c,false)}

/* ---------- garasi ---------- */
let gTab='body',gDraft=null,gcv=null,gcx=null;
function openGarage(first){const R=rpg();gDraft=JSON.parse(JSON.stringify(R.ava));$('gName').value=R.name||('ROBO-'+(100+Math.random()*900|0));$('gHead').textContent=first?'RAKIT ROBOTMU!':'GARASI AVATAR';
  $('garage').hidden=false;$('garage').classList.remove('out');gcv=$('gAva');gcx=gcv.getContext('2d');renderGarage();SFX.ok();setTimeout(()=>$('gName').focus({preventScroll:true}),300)}
function renderGarage(){
  $('gTabs').innerHTML=Object.keys(SLOT_N).map(k=>`<button data-k="${k}" aria-current="${k===gTab}">${SLOT_N[k]}</button>`).join('');
  $('gGrid').innerHTML=PARTS2[gTab].map(p=>{const ok=partOpen(p),on=gDraft[gTab]===p.id,prev=JSON.parse(JSON.stringify(gDraft));prev[gTab]=p.id;
    return`<button class="gp${on?' on':''}" data-id="${p.id}" ${ok?'':'disabled'} aria-label="${p.n}${ok?'':' — '+reqText(p)}"><canvas data-prev='${JSON.stringify(prev)}'></canvas><b>${p.n}</b>${ok?'':`<small><svg class="lk" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7" fill="#1b1a17"/><path d="M3 6V4a3 3 0 0 1 6 0v2" stroke="#1b1a17" stroke-width="2" fill="none"/></svg> ${reqText(p)}</small>`}</button>`}).join('');
  $('gGrid').querySelectorAll('canvas').forEach(cv=>{const c=JSON.parse(cv.dataset.prev);cv.style.width='64px';cv.style.height='64px';drawPortrait(cv,cv.getContext('2d'),.62,c)});
  const R=rpg(),L=lvOf(R.xp);$('gInfo').innerHTML=`<b>LV ${L}</b> · ${titleOf(L)} · ${R.xp} XP total`;
}
$('gTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gTab=b.dataset.k;SFX.click();renderGarage()});
$('gGrid').addEventListener('click',e=>{const b=e.target.closest('.gp');if(!b||b.disabled)return;gDraft[gTab]=b.dataset.id;SFX.snap();renderGarage();const[x,y]=elC(gcv);burst(x,y,{n:10,col:['#ffd23f','#fff',gDraft.body],sp:160,size:4})});
$('gName').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9 -]/g,'').slice(0,12)});
$('gSave').onclick=()=>{const R=rpg(),nm=$('gName').value.trim();R.name=nm||R.name||'KAMU';R.ava=gDraft;if(!R.named)vocKey('halo');R.named=true;save();setAvatar();pcardUI();cardDirty=true;netSync();SFX.boot();certCheck(1500);if(!G3.ok)setTimeout(openBook,500);
  const[x,y]=elC(gcv);burst(x,y,{n:22,shape:'star',size:7,sp:260});$('garage').classList.add('out');setTimeout(()=>{$('garage').hidden=true},300)};
$('gClose').onclick=()=>{$('garage').classList.add('out');setTimeout(()=>{$('garage').hidden=true},300);SFX.click()};
$('pcard').onclick=()=>{ac();openGarage(false)};
function garageFrame(){if($('garage').hidden||!gcv)return;drawPortrait(gcv,gcx,gcv.clientHeight/96,gDraft,Math.sin(hubT*.9)*.8)}

/* ---------- XP & naik level ---------- */
function grantXP(prev,n,own){nlShow(nlWin(n,own));
  const R=rpg(),gain=(prev?0:40)+20*Math.max(0,n-prev);if(!gain)return;
  const before=openSet(),L0=lvOf(R.xp);R.xp+=gain;save();const L1=lvOf(R.xp);
  const t=$('xpt');t.textContent=`+${gain} XP`;t.classList.remove('show');void t.offsetWidth;t.classList.add('show');setTimeout(SFX.tick,200);
  const after=openSet(),fresh=[...after].filter(k=>!before.has(k));
  if(L1>L0||fresh.length)setTimeout(()=>levelUp(L1>L0?L1:0,fresh),1500);
  pcardUI();netSync();certCheck(L1>L0||fresh.length?3200:1900);
}
function levelUp(L,fresh){
  const parts=fresh.map(k=>{const[s,id]=k.split(':'),p=PARTS2[s].find(x=>x.id===id),c=JSON.parse(JSON.stringify(rpg().ava));c[s]=id;return{p,s,c}});
  $('luHead').textContent=L?`NAIK LEVEL ${L}!`:'SUKU CADANG BARU!';$('luTitle').textContent=L?titleOf(L):'Hadiah karena menamatkan tantangan';
  $('luParts').innerHTML=parts.length?parts.map(o=>`<div class="lup"><canvas data-prev='${JSON.stringify(o.c)}'></canvas><span>${SLOT_N[o.s]}: <b>${o.p.n}</b></span></div>`).join(''):'<p class="fact">Terus kumpulkan bintang untuk membuka suku cadang berikutnya.</p>';
  $('lvup').hidden=false;$('lvup').classList.remove('out');
  $('luParts').querySelectorAll('canvas').forEach(cv=>{cv.style.width='72px';cv.style.height='72px';drawPortrait(cv,cv.getContext('2d'),.7,JSON.parse(cv.dataset.prev))});
  SFX.win();musDuck(3);const[x,y]=elC($('luHead'));burst(x,y,{n:30,shape:'star',size:9,sp:340,life:1.3});ring(x,y,'#ffd23f',110);
}
$('luOk').onclick=()=>{$('lvup').classList.add('out');setTimeout(()=>{$('lvup').hidden=true},300);SFX.click()};
$('luGarage').onclick=()=>{$('lvup').hidden=true;openGarage(false)};

