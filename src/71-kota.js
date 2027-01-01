/* =====================================================================
   KOTA MINI 3D — Level 1 (TK–SD 2): balok, arah, kartu perintah
   Peta: '.' rumput, '=' jalan, '~' sungai, 'B' celah jembatan, 'S' mulai, 'A' 'C' tujuan (urut), '#' gedung hiasan
   ===================================================================== */
const DX=[1,0,-1,0],DY=[0,1,0,-1];// 0 kanan, 1 bawah, 2 kiri, 3 atas
const KT={bk:{n:'Kotak merah',c:0xd8332f},bb:{n:'Kotak biru',c:0x2f6fb0},bh:{n:'Kotak hijau',c:0x23804a},at:{n:'Atap',c:0xffc21a},jb:{n:'Jembatan',c:0xb8742d}};
const KOTA=[
  {id:1,name:'Susun Balok',say:'Ayo bangun kota! Lihat bayangan baloknya. Pilih balok yang bentuk dan warnanya sama, lalu ketuk bayangannya.',
   map:['.......','.......','.......','.......','.......'],
   slot:[['bk',1,2,0],['bk',1,2,1],['at',1,2,2],['bb',3,2,0],['at',3,2,1],['bh',5,2,0],['bb',5,2,1],['at',5,2,2]],
   win:'Kotamu sudah berdiri! Balok bawah harus dipasang dulu supaya balok atas tidak jatuh.'},
  {id:2,name:'Ke Sekolah',dir:0,max:7,say:'Robot mau ke sekolah. Susun kartu panah, lalu tekan JALAN. Robot mengikuti kartumu satu per satu.',
   map:['..#....','...A...','...=...','.S==...','.....#.'],best:5,win:'Robot sampai di sekolah. Kamu baru saja menulis program pertamamu!'},
  {id:3,name:'Dua Tujuan',dir:3,max:8,say:'Sekarang ada dua tujuan. Ke sekolah dulu, lalu ke taman. Urutannya jangan terbalik.',
   map:['.......','.A==C..','.=...#.','.S.....','....#..'],best:6,win:'Dua tujuan dengan satu program. Urutan perintah itu penting!'},
  {id:4,name:'Kartu Salah',dir:0,max:9,say:'Kartu ini sudah disusun teman, tapi ada satu yang salah. Coba jalankan, lihat di mana robot tersesat, lalu ganti kartunya.',
   map:['......#','..==A..','..=....','.S=....','.....#.'],pre:['maju','kanan','maju','maju','kanan','maju','maju'],best:7,win:'Kamu menemukan kartu yang salah. Programmer juga melakukan ini setiap hari.'},
  {id:5,name:'Jembatan Kota',dir:3,max:10,say:'Sungai memotong jalan. Pasang jembatan dan lengkapi rumahnya dulu, lalu antar robot sampai ke rumah.',
   map:['.~...#.','A~.....','=B===..','.~..S..','.~.....'],slot:[['jb',1,2,0],['bk',6,3,0],['at',6,3,1]],best:8,win:'Jembatan kokoh dan robot sampai di rumah. Kota Mini selesai!'}
];
const KW=7,KH=5,kx=c=>c-3,kz=r=>r-2;let KO=null,K3=null,kc={};
const ARW={maju:'<path d="M24 42V8M10 21 24 7l14 14"/>',kiri:'<path d="M38 42V26a10 10 0 0 0-10-10H9M19 5 8 16l11 11"/>',kanan:'<path d="M10 42V26a10 10 0 0 1 10-10h19M29 5l11 11-11 11"/>'};
const ARN={maju:'Maju',kiri:'Belok kiri',kanan:'Belok kanan'},ARC={maju:'#2f6fb0',kiri:'#23804a',kanan:'#c98a12'};
const arw=t=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ARW[t]}</svg>`;
function kBlock(t,gh){const o=gh?{transparent:true,opacity:.38,depthWrite:false}:undefined,c=KT[t].c,ol=gh?0:.03;let m;
  if(t==='at')m=prism(.94,.62,.86,c,0,0,0,ol,o);
  else if(t==='jb'){m=new T3.Group();m.add(box(1,.12,.8,c,0,.1,0,ol,o),box(1,.2,.08,c,0,.26,-.38,ol,o),box(1,.2,.08,c,0,.26,.38,ol,o))}
  else{m=new T3.Group();m.add(rbox(.86,.7,.86,c,0,.35,0,.05,ol,o));[-.2,.2].forEach(a=>[-.2,.2].forEach(b=>m.add(cyl(.13,.13,.1,c,a,.75,b,12,gh?0:.02,o))))}
  if(gh)m.traverse(q=>{if(q.isMesh)q.castShadow=false});return m}
const kY=(t,l)=>t==='jb'?0:l*.72;
function kotaEnter(){
  if(!KO){KO=mkShell('kota',KOTA,kotaLoad);G3.cv.addEventListener('pointerdown',e=>{if(screen==='kota')kotaTap(e)})}
  musUI();sndUI();vocUI();KO.enter()}
function kotaLoad(lv){
  const s=mkScene(0xcdebf7,{shadow:7});K3={s,cam:new T3.PerspectiveCamera(30,1,.1,60),t:0};
  const st=new T3.Group();st.add(box(7.6,.5,5.6,0xb8742d,0,-.3,0),box(7.2,.12,5.2,0x7fb45a,0,-.02,0,0));
  const R=rnd(lv.id*13),at=(r,c)=>lv.map[r]&&lv.map[r][c]||'.';
  for(let r=0;r<KH;r++)for(let c=0;c<KW;c++){const m=at(r,c),x=kx(c),z=kz(r);
    if('=SAC'.includes(m)){st.add(box(1,.06,1,0x5b564c,x,.06,z,0));[[1,0],[0,1]].forEach(([a,b])=>{if('=SACB'.includes(at(r+b,c+a))&&at(r+b,c+a)!=='.')st.add(box(a?.34:.07,.02,a?.07:.34,0xffd23f,x+a*.5,.1,z+b*.5,0))})}
    else if(m==='~'||m==='B')st.add(box(1,.05,1,0x4bb3e6,x,.05,z,0),box(.4,.02,.06,0xffffff,x-.1,.085,z+.2,0),box(.3,.02,.06,0xffffff,x+.15,.085,z-.2,0));
    else if(m==='#'){const k=[0xd8332f,0x2f6fb0,0xffc21a][R()*3|0];st.add(box(.8,.9,.8,k,x,.5,z,.03),prism(.95,.5,.9,0xf3ead6,x,.95,z,.03),box(.22,.36,.06,INK,x,.25,z+.4,0))}
    else{if(R()<.45)[-.3,.3].forEach(a=>st.add(cyl(.12,.12,.07,0x8fc262,x+a,.07,z+(R()-.5)*.6,10,0)));if(R()<.2&&!(lv.slot||[]).some(q=>q[1]===c&&q[2]===r))st.add(cyl(.05,.07,.3,0x7a5230,x,.2,z,8,0),mk(new T3.IcosahedronGeometry(.27,1),new T3.IcosahedronGeometry(.3,1),0x4b8b3b,x,.5,z))}}
  // tujuan
  const goal=(ch,f)=>{for(let r=0;r<KH;r++)for(let c=0;c<KW;c++)if(at(r,c)===ch)f(c,r)};
  goal('A',(c,r)=>{const home=lv.id===5,x=kx(c),z=kz(r)-.95,g=home?0x2f6fb0:0xffc21a;st.add(box(1.5,.9,.7,home?0xf3ead6:0xfff3cf,x,.5,z,.03),home?prism(1.7,.6,.85,0xd8332f,x,.95,z,.03):box(1.6,.14,.8,g,x,1,z,.03),box(.3,.5,.06,INK,x,.3,z+.36,0));[-.5,.5].forEach(q=>st.add(box(.26,.26,.05,0x6fc3ec,x+q,.6,z+.36,.02)));if(!home)st.add(cyl(.025,.025,.8,INK,x+.6,1.4,z,6,0),box(.36,.12,.03,0xd8332f,x+.8,1.72,z,0),box(.36,.12,.03,0xffffff,x+.8,1.6,z,0))});
  goal('C',(c,r)=>{const x=kx(c),z=kz(r);st.add(cyl(.05,.05,.8,INK,x+.8,.4,z-.5,8,0),mk(new T3.IcosahedronGeometry(.42,1),new T3.IcosahedronGeometry(.45,1),0xff7a8a,x+.8,1,z-.5),box(.7,.08,.24,0xa8683a,x,.3,z-.75,.02),box(.08,.24,.2,INK,x-.25,.15,z-.75,0),box(.08,.24,.2,INK,x+.25,.15,z-.75,0))});
  s.add(bake(st));
  kc={slot:(lv.slot||[]).map(([t,c,r,l])=>{const g=kBlock(t,true);g.position.set(kx(c),kY(t,l)+.05,kz(r));s.add(g);return{t,c,r,l,g,on:false}}),pick:null,wrong:0,cards:lv.pre?lv.pre.slice():[],sel:-1,tries:0,run:null,flags:{}};
  ['A','C'].forEach(ch=>goal(ch,(c,r)=>{const f=grp(cyl(.03,.03,1.1,INK,0,.55,0,6,0),box(.42,.28,.03,0xff5a1f,.22,.94,0,.02));f.position.set(kx(c)+.36,.08,kz(r)+.36);s.add(f);kc.flags[ch]={f,c,r}}));
  if(lv.dir!=null){const P=mkAvatar(rpg().ava);P.g.scale.setScalar(.3);s.add(P.g);kc.P=P;for(let r=0;r<KH;r++){const c=lv.map[r].indexOf('S');if(c>=0)kc.s0={c,r,d:lv.dir}}kotaReset()}
  K3.arrow=null;kotaGoals();kotaPanel();KO.say(lv.say,'idle')}
function kotaReset(){if(!kc.s0)return;kc.b={...kc.s0,vx:kx(kc.s0.c),vz:kz(kc.s0.r),va:kc.s0.d,walk:0,moving:false,blink:2,got:[],fall:0};}
const kNeed=()=>kc.slot.filter(q=>!q.on).length;
function kotaGoals(){const lv=KO.cur,g=[];if(lv.slot)g.push({t:lv.id===5?'Jembatan dan rumah terpasang':'Semua balok terpasang',ok:!kNeed()});if(lv.dir!=null){if(kc.flags.C)g.push({t:'Sampai di sekolah'},{t:'Lalu sampai di taman'});else g.push({t:lv.id===5?'Robot sampai di rumah':'Robot sampai di sekolah'})}KO.goal(g)}
function blkIcon(t){const c='#'+KT[t].c.toString(16).padStart(6,'0'),d='#0003';return t==='at'?`<svg viewBox="0 0 48 48"><path d="M4 38 20 10l18 28z" fill="${c}" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><path d="M20 10 30 6l15 26-7 6z" fill="${c}" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><path d="M20 10 30 6l15 26-7 6z" fill="${d}"/></svg>`:t==='jb'?`<svg viewBox="0 0 48 48"><path d="M3 34 12 20h33l-9 14z" fill="${c}" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><path d="M3 34v-9M36 34v-9M12 20v-9M45 20v-9M3 26h33M12 12h33" stroke="#1b1a17" stroke-width="3"/></svg>`:`<svg viewBox="0 0 48 48"><path d="M6 18 18 9h25v22L31 41H6z" fill="${c}" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><path d="M31 18 43 9v22L31 41z" fill="${d}"/><path d="M6 18h25v23M31 18 43 9" fill="none" stroke="#1b1a17" stroke-width="3"/><ellipse cx="18" cy="14" rx="4" ry="2" fill="#fff6" stroke="#1b1a17" stroke-width="2"/><ellipse cx="31" cy="13" rx="4" ry="2" fill="#fff6" stroke="#1b1a17" stroke-width="2"/></svg>`}
function kotaPanel(){const lv=KO.cur;let h='';
  if(kNeed()){const kinds=[...new Set(lv.slot.map(q=>q[0]))];if(!kc.pick||!kc.slot.some(q=>!q.on&&q.t===kc.pick))kc.pick=null;h+=`<div class="blks">${kinds.map(t=>{const n=kc.slot.filter(q=>!q.on&&q.t===t).length;return`<button data-b="${t}" aria-pressed="${kc.pick===t}" ${n?'':'disabled'}>${blkIcon(t)}<span>${KT[t].n}</span><i>${n}</i></button>`}).join('')}</div>`}
  if(lv.dir!=null&&(!lv.slot||!kNeed())){const r=kc.run;h+=`<div class="strip" aria-label="Susunan kartu">${kc.cards.map((c,i)=>`<button data-i="${i}" class="cd${r&&r.i===i?' act':''}${kc.sel===i?' sel':''}" style="--c:${ARC[c]}" aria-label="Kartu ${i+1}: ${ARN[c]}">${arw(c)}<small>${i+1}</small></button>`).join('')}${kc.cards.length<lv.max&&kc.sel<0?'<span class="nx"></span>':''}</div>
    <div class="cards">${['kiri','maju','kanan'].map(c=>`<button data-k="${c}" style="--c:${ARC[c]}" ${r?'disabled':''}>${arw(c)}<span>${ARN[c]}</span></button>`).join('')}</div>
    <div class="row"><button class="go big" data-run ${r||!kc.cards.length?'disabled':''}>JALAN</button><button data-del ${r||!kc.cards.length?'disabled':''}>${kc.sel>=0?'BUANG KARTU':'HAPUS TERAKHIR'}</button></div>`}
  KO.ctl.innerHTML=h}
document.getElementById('kota').addEventListener('click',e=>{const b=e.target.closest('.ctl button');if(!b||b.disabled||!KO)return;ac();const d=b.dataset,lv=KO.cur;
  if(d.b){kc.pick=d.b;SFX.pick();voc(KT[d.b].n);kotaPanel();return}
  if(kc.run)return;KO.res.hidden=true;
  if(d.i!=null){const i=+d.i;kc.sel=kc.sel===i?-1:i;SFX.click()}
  else if(d.k){if(kc.sel>=0){kc.cards[kc.sel]=d.k;kc.sel=-1;SFX.snap()}else if(kc.cards.length<lv.max){kc.cards.push(d.k);SFX.snap()}else{SFX.bad();KO.say(`Kartunya penuh, paling banyak ${lv.max}. Buang yang tidak perlu.`,'think')}voc(ARN[d.k])}
  else if('del' in d){if(kc.sel>=0){kc.cards.splice(kc.sel,1);kc.sel=-1}else kc.cards.pop();SFX.pick()}
  else if('run' in d){kc.sel=-1;kc.tries++;kotaReset();KO.goals.forEach((g,i)=>{if(!(lv.slot&&i===0))g.ok=false});KO.goal(KO.goals);kc.run={i:-1,t:.35};SFX.boot()}
  kotaPanel()});
function kotaPlace(q){const lv=KO.cur;if(!kc.pick){SFX.bad();KO.say('Pilih dulu baloknya di bawah, lalu ketuk bayangannya.','think');return}
  if(q.t!==kc.pick){kc.wrong++;SFX.bad();q.sh=.4;KO.say(`Itu tempat ${KT[q.t].n.toLowerCase()}. Cari balok yang bentuk dan warnanya sama.`,'think');return}
  if(q.l&&!kc.slot.some(p=>p.on&&p.c===q.c&&p.r===q.r&&p.l===q.l-1)){kc.wrong++;SFX.bad();q.sh=.4;KO.say('Balok di bawahnya belum ada. Pasang dari bawah dulu supaya tidak jatuh.','think');return}
  q.on=true;K3.s.remove(q.g);const g=kBlock(q.t);g.position.set(kx(q.c),kY(q.t,q.l)+2.2,kz(q.r));g.traverse(m=>{if(m.isMesh)m.castShadow=true});K3.s.add(g);q.g=g;q.drop=0;SFX.pick();if(!kNeed()){KO.tick(0);if(lv.dir==null)setTimeout(()=>{const n=kc.wrong<3?3:kc.wrong<6?2:1;KO.win(n,'Kota pertamamu sudah jadi.',n===3?'Semua balok terpasang rapi.':'Bintang 3: salah pasang kurang dari 3 kali.',lv.win)},900);else KO.say('Bagus! Sekarang susun kartu untuk mengantar robot ke rumah.','happy')}kotaPanel()}
function kotaTap(e){if(!K3||!kNeed()||KO.done)return;ac();const ray=G3.ray(e,K3.cam);let best=null,bd=1e9;for(const q of kc.slot)if(!q.on){const h=ray.intersectObject(q.g,true)[0];if(h&&h.distance<bd){bd=h.distance;best=q}}
  if(!best){let m=46;for(const q of kc.slot)if(!q.on){const p=G3.toScreen(q.g.position.x,q.g.position.y+.35,q.g.position.z,K3.cam),d=Math.hypot(p[0]-e.clientX,p[1]-e.clientY);if(d<m){m=d;best=q}}}
  if(best){const cand=kc.slot.filter(q=>!q.on&&q.c===best.c&&q.r===best.r).sort((a,b)=>a.l-b.l);const w=cand.find(q=>q.t===kc.pick&&q.l===cand[0].l)||best;kotaPlace(w)}}
function kotaStep(){const r=kc.run,b=kc.b,lv=KO.cur;r.i++;kotaPanel();const el=KO.ctl.querySelector('.act');if(el)el.scrollIntoView({block:'nearest',inline:'nearest'});
  if(r.i>=kc.cards.length){kc.run=null;kotaPanel();KO.fail('Kartunya habis, robot belum sampai.','Robot berhenti sebelum tujuan. Tambah kartu lagi, lalu coba JALAN.');return}
  const c=kc.cards[r.i];if(c==='kiri')b.d=(b.d+3)%4;else if(c==='kanan')b.d=(b.d+1)%4;
  else{const nc=b.c+DX[b.d],nr=b.r+DY[b.d],m=lv.map[nr]&&lv.map[nr][nc]||'';b.c=nc;b.r=nr;SFX.step();
    if(!m||!'=SACB'.includes(m)){kc.run=null;b.fall=1;setTimeout(()=>{kotaPanel();KO.fail('Robot keluar dari jalan.',`Lihat kartu nomor ${r.i+1}. Robot maju ke tempat yang bukan jalan. Ganti kartu itu atau kartu sebelumnya.`);kc.sel=r.i;kotaReset();kotaPanel()},900);return}
    if(m==='A'||m==='C'){if(m==='C'&&!b.got.includes('A')){kc.run=null;setTimeout(()=>{kotaPanel();KO.fail('Robot ke taman dulu.','Tujuan pertama adalah sekolah. Susun kartunya supaya robot ke sekolah lebih dulu.');kotaReset()},700);return}
      if(!b.got.includes(m)){b.got.push(m);const base=lv.slot?1:0;KO.tick(base+(m==='C'?1:0));const[x,y]=G3.toScreen(kx(nc),1,kz(nr),K3.cam);burst(x,y,{n:12,shape:'star',size:6,sp:180})}
      if(b.got.length===Object.keys(kc.flags).length){kc.run=null;const n=kc.tries<=2?3:kc.tries<=4?2:1;setTimeout(()=>{kotaPanel();KO.win(n,`Sampai tujuan dengan ${kc.cards.length} kartu.`,n===3?'Hebat, susunan kartunya tepat.':'Bintang 3: berhasil dalam 2 kali jalan.',lv.win)},700);return}}}
  r.t=.62}
function kotaFrame(dt){if(!K3)return;K3.t+=dt;hubT+=dt;const t=K3.t;
  kc.slot.forEach(q=>{if(!q.on){const k=kc.tun===q?1.06+Math.sin(t*9)*.14:kc.pick===q.t?1+Math.sin(t*6)*.05:1;q.g.scale.setScalar(k);if(q.sh>0){q.sh-=dt;q.g.position.x=kx(q.c)+Math.sin(q.sh*50)*.05}else q.g.position.x=kx(q.c);q.g.visible=!(q.l>0&&false)}
    else if(q.drop!=null){q.drop+=dt*9;const y0=kY(q.t,q.l)+.05;q.g.position.y-=q.drop*dt*3.2;if(q.g.position.y<=y0){q.g.position.y=y0;q.drop=null;SFX.snap();const[x,y]=G3.toScreen(q.g.position.x,y0+.1,q.g.position.z+.3,K3.cam);burst(x,y,{n:9,col:['#f3ead6','#cdbf9e'],sp:120,size:4,g:60,life:.45})}}});
  Object.entries(kc.flags).forEach(([k,f],i)=>{f.f.rotation.y=Math.sin(t*2+i)*.3});
  if(kc.b){const b=kc.b,k=Math.min(1,dt*7);const tx=kx(b.c),tz=kz(b.r),d=Math.hypot(tx-b.vx,tz-b.vz);b.moving=d>.03;if(b.moving)b.walk+=dt*12;b.vx+=(tx-b.vx)*k;b.vz+=(tz-b.vz)*k;let a=b.d-b.va;while(a>2)a-=4;while(a<-2)a+=4;b.va+=a*k;const onB=KO.cur.slot&&KO.cur.map[b.r]&&KO.cur.map[b.r][b.c]==="B";b.vy=(b.vy||.09)+((onB?.22:.09)-(b.vy||.09))*k;kc.P.g.position.set(b.vx,b.vy,b.vz);kc.P.g.rotation.set(0,Math.PI/2-b.va*Math.PI/2,b.fall?Math.sin(t*22)*.18:0);animAvatar(kc.P,b,dt);
    if(kc.run){kc.run.t-=dt;if(kc.run.t<=0)kotaStep()}}
  const asp=G3.host?G3.host.clientWidth/G3.host.clientHeight:1.6,far=asp<1.35?1.25:1;K3.cam.position.set(Math.sin(t*.25)*.35,8.2*far,8.6*far);K3.cam.lookAt(0,.35,.05);G3.render(K3.s,K3.cam)}
window.__KOTA={st:()=>({need:kNeed(),done:KO.done,res:KO.res.innerText.slice(0,90),cards:kc.cards.slice()}),slotXY:i=>{const q=kc.slot[i];return G3.toScreen(q.g.position.x,q.g.position.y+.3,q.g.position.z,K3.cam).slice(0,2)},slots:()=>kc.slot.map(q=>q.t)};
