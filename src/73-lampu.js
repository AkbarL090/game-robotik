/* =====================================================================
   LAMPU MERAH 3D — Level 3 (SD 3–4): Arduino, LED berurutan, traffic light
   Mekanik: kabel ke pin → papan irama lampu (kolom = langkah, tiap langkah punya lama)
   ===================================================================== */
const LAMPU=[
  {id:1,name:'Pasang Kabel',say:'Baca kodenya: tiap warna lampu punya nomor pin. Pilih kabel, lalu ketuk lubang pin yang sesuai di papan Arduino.',win:'Program dan kabel harus cocok. Kalau nomor pinnya beda, lampu yang menyala juga beda.'},
  {id:2,name:'LED Berlari',say:'Buat cahaya berlari ke kanan lalu kembali ke kiri. Tiap kolom adalah satu langkah. Nyalakan satu LED di setiap kolom.',win:'Itulah running LED! Kelihatannya bergerak, padahal lampunya hanya bergantian menyala.'},
  {id:3,name:'Satu Lampu',say:'Mobil dan pejalan kaki berbagi jalan ini. Atur urutan lampu dan lamanya. Pejalan kaki butuh 5 detik untuk menyeberang.',win:'Kuning memberi waktu untuk mengerem. Tanpa kuning, mobil bisa tidak sempat berhenti.'},
  {id:4,name:'Simpang Dua Arah',say:'Sekarang ada dua jalan yang berpotongan. Kalau Jalan Raya hijau, Jalan Sekolah harus merah. Isi keempat langkahnya.',win:'Dua lampu harus saling tahu. Itulah kenapa satu Arduino mengatur keduanya.'},
  {id:5,name:'Simpang Ramai',say:'Pagi hari, Jalan Raya jauh lebih ramai. Atur lamanya supaya antrean kedua jalan tidak lebih dari 5 mobil.',win:'Jalan yang ramai diberi hijau lebih lama. Lampu merah pintar di kota besar menghitungnya dengan sensor.'}];
const LC={m:'#ff3b30',k:'#ffc21a',h:'#3fd06a'},LCN={m:'merah',k:'kuning',h:'hijau'};
let lm={};
function mkTL(x,z,lab,col){const g=new T3.Group();g.add(cyl(.09,.11,2.1,INK,0,1.05,0,10,0),rbox(.5,1.5,.24,INK,0,2.7,0,.08,0));const L={};[['m',3.16],['k',2.7],['h',2.24]].forEach(([k,y])=>{const s=new T3.Mesh(new T3.SphereGeometry(.2,16,12),mat(0x4a463e));s.position.set(0,y,0);s.scale.z=1.25;g.add(s);const h=new T3.Mesh(new T3.SphereGeometry(.36,14,10),glowMat(new T3.Color(LC[k]).getHex(),.3));h.position.set(0,y,0);h.visible=false;g.add(h);L[k]={s,h}});
  if(lab){const t=label3(lab,1.5,.36,col,'#fff');t.position.set(0,3.75,.1);t.rotation.x=-.4;g.add(t)}g.position.set(x,0,z);g.userData.set=on=>Object.keys(L).forEach(k=>{const a=!!on[k];L[k].s.material=a?glowMat(new T3.Color(LC[k]).getHex()):mat(0x4a463e);L[k].h.visible=a});return g}
function mkCar(c){const g=new T3.Group();g.add(rbox(1.5,.42,.8,c,0,.42,0,.1,.03),rbox(.8,.36,.7,0x9fdcff,-.06,.78,0,.08,.03),box(.82,.08,.72,c,-.06,.98,0,.02),box(.06,.14,.6,0xfff3b0,.76,.42,0,0),box(.06,.12,.6,0xc92a26,-.76,.42,0,0));[-.45,.45].forEach(x=>[-.4,.4].forEach(z=>{const w=cyl(.19,.19,.12,INK,x,.2,z,14,0);w.rotation.x=Math.PI/2;g.add(w)}));return bake(g)}
const CARC=[0xff5a1f,0x2f6fb0,0xffc21a,0xf3ead6,0x6b3fa0,0x23804a];
const LSTOP=-3.95;
/* satu langkah lalu lintas; dipakai layar dan uji tanpa gambar */
function lmCars(R,dt,sig){
  R.lanes.forEach(L=>{L.nx-=dt;if(L.nx<=0){const last=L.c[L.c.length-1];if(!last||last.s>-15.5){L.c.push({s:-18,v:4.5,col:CARC[(R.n++)%6]});L.nx+=L.ev}}
    const s=sig(L.r);L.c.forEach((c,i)=>{let lim=99;const a=L.c[i-1];if(a)lim=a.s-1.95;
      if(c.s<=LSTOP+.05&&s!=='h'&&!(s==='k'&&LSTOP-c.s<c.v*.55))lim=Math.min(lim,LSTOP);
      const d=lim-c.s,vt=d<.02?0:Math.min(4.5,Math.sqrt(Math.max(0,2*6*d)));c.v+=clamp(vt-c.v,-14*dt,5*dt);if(c.v<0)c.v=0;c.s=Math.min(c.s+c.v*dt,Math.max(c.s,lim))});
    while(L.c.length&&L.c[0].s>18){R.pass++;const c=L.c.shift();if(c.g)c.g.visible=false,R.pool.push(c.g)}
    L.qn=L.c.filter(c=>c.s<LSTOP+.3&&c.v<.6).length});
  R.qA=Math.max(0,...R.lanes.filter(l=>l.r==='A').map(l=>l.qn));R.qB=Math.max(0,...R.lanes.filter(l=>l.r==='B').map(l=>l.qn))}
function lmRoad(B,ea=3.4,eb=4.6){return{n:0,pass:0,qA:0,qB:0,pool:[],lanes:[{r:'A',d:1,o:-.9,ev:ea,nx:0},{r:'A',d:-1,o:.9,ev:ea,nx:1.1},...(B?[{r:'B',d:-1,o:-.9,ev:eb,nx:.6},{r:'B',d:1,o:.9,ev:eb,nx:2}]:[])].map(l=>({...l,c:[],qn:0}))}}
/* aturan aman: mengembalikan pesan salah untuk langkah i, atau null */
function lmCheck(seq,i,two){const s=seq[i],pv=seq[(i-1+seq.length)%seq.length];for(const r of two?['A','B']:['A']){const nm=two?(r==='A'?'Jalan Raya':'Jalan Sekolah'):'Lampu',on='mkh'.split('').filter(k=>s.on[r+k]),po='mkh'.split('').filter(k=>pv.on[r+k]);
    if(!on.length)return[`${nm} mati di langkah ${i+1}.`,'Setiap langkah harus ada tepat satu lampu yang menyala untuk tiap jalan.'];if(on.length>1)return[`${nm} menyala ${on.length} warna di langkah ${i+1}.`,'Pengemudi jadi bingung. Nyalakan satu warna saja di tiap langkah.'];
    if(on[0]==='m'&&po[0]==='h')return[`${nm} langsung dari hijau ke merah.`,'Mobil tidak sempat mengerem. Beri langkah kuning di antara hijau dan merah.'];
    if(on[0]==='k'&&po[0]==='m')return[`${nm} dari merah ke kuning.`,'Di Indonesia, setelah merah langsung hijau. Kuning dipakai sebelum merah.'];
    if(on[0]==='k'&&(s.d<2||s.d>3))return[`Kuning ${s.d} detik.`,s.d<2?'Terlalu singkat, mobil belum sempat berhenti. Coba 2 atau 3 detik.':'Terlalu lama, pengemudi jadi tidak sabar. Cukup 2 atau 3 detik.'];
    if(!two&&on[0]==='m'&&s.d<5)return[`Merah hanya ${s.d} detik.`,'Pejalan kaki masih di tengah jalan saat lampu hijau lagi. Mereka butuh 5 detik.'];
    if(!two&&on[0]==='h'&&s.d<4)return[`Hijau hanya ${s.d} detik.`,'Antrean mobil belum habis. Beri hijau minimal 4 detik.']}
  if(two&&!s.on.Am&&!s.on.Bm)return[`Tabrakan di langkah ${i+1}!`,'Kedua jalan boleh jalan bersamaan. Kalau yang satu hijau atau kuning, yang lain harus merah.'];
  return null}
function lmAll(seq,two){for(const r of two?['A','B']:['A'])if(!seq.some(s=>s.on[r+'h']))return[`${r==='A'?two?'Jalan Raya':'Mobil':'Jalan Sekolah'} tidak pernah dapat hijau.`,'Tambahkan satu langkah hijau supaya mobilnya bisa jalan.'];return null}
function lmSeqUI(o){const L=o.lv.id,rows=L===2?[...Array(5)].map((_,i)=>['L'+i,'LED '+(i+1),'#ff3b30']):(L===3?['A']:['A','B']).flatMap(r=>'mkh'.split('').map(k=>[r+k,`${L===3?'':r==='A'?'Raya ':'Sek. '}${LCN[k]}`,LC[k]])),q=lm.seq,run=!!lm.run;
  return`<table class="seq"><thead><tr><th></th>${q.map((_,i)=>`<th data-h="${i}">${i+1}</th>`).join('')}</tr></thead><tbody>${rows.map(([k,n,c])=>`<tr><th>${n}</th>${q.map((s,i)=>`<td><button data-do="c" data-r="${k}" data-c="${i}" class="${s.on[k]?'on':''}" style="--c:${c}" aria-label="${n}, langkah ${i+1}" aria-pressed="${!!s.on[k]}" ${run?'disabled':''}></button></td>`).join('')}</tr>`).join('')}
  ${L===2?'':`<tr><th>Detik</th>${q.map((s,i)=>`<td><div class="dur" style="flex-direction:column;gap:3px"><button data-do="up" data-c="${i}" aria-label="Tambah detik langkah ${i+1}" ${run?'disabled':''}>+</button><span>${s.d}</span><button data-do="dn" data-c="${i}" aria-label="Kurangi detik langkah ${i+1}" ${run?'disabled':''}>−</button></div></td>`).join('')}</tr>`}</tbody></table>`}
function lmPanel(o){const L=o.lv.id;
  if(L===1){const K=[['m','Merah'],['k','Kuning'],['h','Hijau'],['g','Hitam (GND)']];o.html(code([`${kw('int')} merah = ${lm.pin.m};`,`${kw('int')} kuning = ${lm.pin.k};`,`${kw('int')} hijau = ${lm.pin.h};`,`<i>// kaki pendek LED ke GND</i>`])+`<div class="cable">${K.map(([k,n])=>`<button data-do="k" data-k="${k}" aria-pressed="${lm.pick===k}" style="--c:${k==='g'?'#1b1a17':LC[k]}"><i></i><span>${n}<small>${lm.at[k]?'di pin '+lm.at[k]:'belum terpasang'}</small></span></button>`).join('')}</div>`+goBtn('NYALAKAN','run',Object.keys(lm.at).length<4||lm.run?'disabled':''));return}
  o.html(lmSeqUI(o)+(L===2?slid('dl','Jeda tiap langkah',100,1000,100,o.v.dl||1000,' ms'):'')+`<div class="row">${goBtn(lm.run?'BERJALAN…':'JALANKAN','run',lm.run?'disabled':'')}${lm.run?'<button data-do="stop">BERHENTI</button>':''}</div>`)}
function lmCables(o){Object.values(lm.rope||{}).forEach(g=>o.sc.remove(g));lm.rope={};const src={m:[-3.1,2.1,.2],k:[-3.1,1.75,.2],h:[-3.1,1.4,.2],g:[-3.1,.9,.2]};Object.entries(lm.at).forEach(([k,p])=>{const P=lm.pins.find(q=>q.n===p),g=rope(src[k],[P.x,P.y+.12,P.z],k==='g'?0x35322c:new T3.Color(LC[k]).getHex(),.06,-.55);o.sc.add(g);lm.rope[k]=g})}
regGame('lampu',LAMPU,(lv,o)=>{
  const X=o.X,L=lv.id;
  if(L===1){const s=o.scene(0xcfe8dc,{shadow:7}),st=new T3.Group();st.add(box(12,.4,7,0xb8742d,0,-.3,0),box(5.6,.3,3.2,0x0f8a94,1.6,.15,.3,.04),box(.9,.34,.8,0x9aa5b0,-.9,.42,-.7,.03),box(1.5,.14,.5,INK,2,.36,.9,.02),box(4.9,.24,.36,INK,1.7,.42,-1,.02),box(.5,.3,.6,INK,-1,.4,1.2,.02));const n=signPlane(1.9,.5,(x,w,h)=>{x.fillStyle='#0f8a94';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';fitText(x,'ARDUINO',w/2,h/2,w*.95,h*.8)});n.rotation.x=-Math.PI/2;n.position.set(1.4,.31,.25);s.add(n);s.add(bake(st));
    const R=()=>Math.random()-.5,P=['13','12','11','10','9','8'],ch=P.slice().sort(R).slice(0,3);lm={pin:{m:ch[0],k:ch[1],h:ch[2]},at:{},pick:'m',pins:[...P,'GND','5V'].map((n,i)=>({n,x:-.52+i*.63,y:.56,z:-1})),run:null};
    lm.pins.forEach(p=>{const h=box(.26,.06,.24,0x5b5648,p.x,.55,p.z,0);s.add(h);const t=label3(p.n,.58,.3,'#fff','#1b1a17');t.rotation.x=-.75;t.position.set(p.x,.42,-.55);s.add(t)});
    lm.tl=mkTL(-3.6,.1);lm.tl.scale.setScalar(.95);s.add(lm.tl,box(1.1,.2,.9,0x3b4a5a,-3.6,0,.1));X.goal([{t:'Tiga kabel lampu sesuai kode'},{t:'Kabel hitam ke GND'},{t:'Lampu menyala bergantian'}]);lm.mark=new T3.Mesh(new T3.RingGeometry(.2,.28,24),glowMat(0xff5a1f));lm.mark.rotation.x=-Math.PI/2;lm.mark.visible=false;s.add(lm.mark)}
  else if(L===2){const s=o.scene(0x2a3a4a,{shadow:8,gnd:0x7a8a9a}),st=new T3.Group();st.add(box(11,.4,6,0xb8742d,0,-.35,0),rbox(8.6,.3,2.6,0xf3ead6,0,0,0,.1,.04));for(let i=0;i<30;i++)for(let j=0;j<6;j++)st.add(box(.07,.02,.07,0x8d8678,-4+i*.276,.16,-.9+j*.36,0));s.add(bake(st));
    lm={seq:[...Array(8)].map(()=>({on:{},d:1})),run:null,led:[...Array(5)].map((_,i)=>{const x=-3.2+i*1.6,g=grp(cyl(.42,.42,.5,0x5a1a16,0,.6,0,20,.03),half(.42,0x5a1a16,0,.85,0,.03),cyl(.5,.5,.12,0x5a1a16,0,.35,0,20,.03));const h=new T3.Mesh(new T3.SphereGeometry(.85,16,12),glowMat(0xff3b30,.28));h.position.y=.9;h.visible=false;const c=new T3.Mesh(new T3.SphereGeometry(.44,16,12),glowMat(0xff6a5c));c.position.y=.82;c.visible=false;g.add(h,c);g.position.x=x;s.add(g);const t=label3('LED '+(i+1),.9,.3);t.rotation.x=-.9;t.position.set(x,.3,1);s.add(t);return{h,c}})};o.v.dl=1000;X.goal([{t:'LED 1 ke 5, lalu kembali ke 2'},{t:'Jeda 200 ms atau kurang, supaya terlihat berlari'}])}
  else{const two=L>3,s=o.scene(0xbfe6f5,{shadow:13,fog:[34,70]}),st=new T3.Group();st.add(box(60,.2,50,0x7fb45a,0,-.12,0,0),box(44,.06,3.8,0x5b564c,0,0,0,0));if(two)st.add(box(3.8,.06,44,0x5b564c,0,.002,0,0));
    for(let i=-20;i<=20;i+=1.6)if(Math.abs(i)>3){st.add(box(.8,.02,.1,0xffd23f,i,.04,0,0));if(two)st.add(box(.1,.02,.8,0xffd23f,0,.045,i,0))}
    const zb=[[1,0],...(two?[]:[])];if(two){[-1,1].forEach(a=>{st.add(box(.24,.02,1.8,0xffffff,a*3.05,.04,a*.9,0),box(1.8,.02,.24,0xffffff,-a*.9,.045,a*3.05,0))})}else{for(let i=-1.6;i<=1.6;i+=.46)st.add(box(2.2,.02,.26,0xffffff,0,.045,i,0));[-1,1].forEach(a=>st.add(box(.24,.02,1.8,0xffffff,a*3.05,.04,a*.9,0)))}
    [[-6,-6,0xd8332f],[-10,-7,0x2f6fb0],[6,-6,0xffc21a],[10.5,-6.5,0x6b3fa0],[-8.5,7.5,0x0a8fb8],[9,7.5,0xff5a1f]].forEach(([x,z,c],i)=>{const h=2.2+(i%3)*.8;st.add(box(3,h,2.6,0xf3ead6,x,h/2,z),box(3.3,.4,2.9,c,x,h+.2,z));for(let q=-1;q<=1;q+=1)st.add(box(.5,.6,.1,0x6fc3ec,x+q*.9,h*.6,z+1.32,.03))});[[-4.5,5],[4.6,5.4],[-13,-3.6],[13,-3.4],[4.2,-3.8]].forEach(([x,z])=>st.add(tree3(x,z,.7)));s.add(bake(st));
    lm={seq:[...Array(L===3?3:4)].map((_,i)=>({on:{},d:3})),run:null,R:lmRoad(two,L===5?1.6:3.4,L===5?7:4.6),two};
    if(L===5)[['Ah','Bm'],['Ak','Bm'],['Am','Bh'],['Am','Bk']].forEach((a,i)=>{a.forEach(k=>lm.seq[i].on[k]=1);lm.seq[i].d=[5,2,5,2][i]});
    lm.tls=[[...(two?[[-2.75,-2.75],[2.75,2.75]]:[[-3,-2.6],[3,2.6]]),'A'],...(two?[[[-2.75,2.75],[2.75,-2.75],'B']]:[])].flatMap(([a,b,r])=>[a,b].map(p=>{const t=mkTL(p[0],p[1],two?(r==='A'?'RAYA':'SEKOLAH'):null,r==='A'?'#c94512':'#2b59c3');t.scale.setScalar(.92);s.add(t);return{t,r}}));
    if(!two){lm.ped=[0x2b59c3,0xffc21a,0xd6336c].map((c,i)=>{const P=mkAvatar({body:'#'+c.toString(16).padStart(6,'0'),head:['kotak','bulat','tv'][i],ant:'bola',move:'rantai'});P.g.scale.setScalar(.42);s.add(P.g);return{P,z:2.7+i*.1,x:-.7+i*.7,side:1,walk:0,blink:2,moving:false,del:i*.35}})}
    X.goal(L===3?[{t:'Urutan aman: hijau, kuning, merah'},{t:'Semua pejalan kaki menyeberang'}]:L===4?[{t:'Kedua jalan dapat hijau bergantian'},{t:'Dua putaran tanpa tabrakan'}]:[{t:'45 detik tanpa tabrakan'},{t:'Antrean paling panjang 5 mobil'}]);
    if(L===5){X.hud.innerHTML='<div class="tl"><div class="bars"><div><span>Raya</span><span id="lqA">0</span></div><div><span>Sekolah</span><span id="lqB">0</span></div></div><span id="lqT">0 dtk</span></div>'}}
  o.act=(d,b)=>{
    if(d==='k'){lm.pick=b.dataset.k;SFX.pick();lmPanel(o);return}
    if(d==='c'){const s=lm.seq[+b.dataset.c],r=b.dataset.r;if(s.on[r])delete s.on[r];else{if(L===2)s.on={};else'mkh'.split('').forEach(k=>delete s.on[r[0]+k]);s.on[r]=1}SFX.snap();X.res.hidden=true;lmPanel(o);return}
    if(d==='up'||d==='dn'){const s=lm.seq[+b.dataset.c];s.d=clamp(s.d+(d==='up'?1:-1),1,15);SFX.tick();lmPanel(o);return}
    if(d==='stop'){lm.run=null;SFX.click();lmPanel(o);return}
    if(d==='run'){X.res.hidden=true;o.tries++;SFX.boot();
      if(L===1){lm.run={i:-1,t:.3};lmPanel(o);return}
      if(L===5||L===4){const two=true,e=lmAll(lm.seq,two);if(e&&lm.seq.every(s=>Object.keys(s.on).length)){X.fail(...e);return}}
      if(L===3){const e=lmAll(lm.seq,false);if(e&&lm.seq.every(s=>Object.keys(s.on).length)){X.fail(...e);return}}
      if(L>2){lm.R.lanes.forEach(q=>q.c.forEach(c=>c.g&&o.sc.remove(c.g)));lm.R=lmRoad(lm.two,L===5?1.6:3.4,L===5?7:4.6)}
      lm.run={i:-1,t:0,n:0,all:0,mA:0,mB:0};lmPanel(o)}};
  lmPanel(o);X.say(lv.say,'idle')},
(dt,o)=>{const L=o.lv.id,X=o.X,r=lm.run,q=lm.seq;
  if(L===1){o.view([.6+Math.sin(o.t*.3)*.3,5.6,7.6],[.1,.6,-.1],2.05);lm.mark.visible=!!lm.pick&&!r;lm.mark.scale.setScalar(1+Math.sin(o.t*5)*.12);const p=lm.pins.find(p=>p.n===lm.at[lm.pick]);lm.mark.visible=!!p&&!r;if(p)lm.mark.position.set(p.x,.62,p.z);
    if(r){r.t-=dt;if(r.t<=0){r.i++;const nm=['m','k','h'];
      if(lm.at.g!=='GND'){lm.run=null;lmPanel(o);X.fail('Tidak ada lampu yang menyala.',`Kabel hitam ada di pin ${lm.at.g}. Arus harus pulang lewat GND, seperti air yang butuh saluran keluar.`);return}
      if(r.i<6){const w=nm[r.i%3],a=nm.find(k=>lm.at[k]===lm.pin[w]);const on={};if(a)on[a]=1;lm.tl.userData.set(on);SFX.tick();r.t=.7;if(a!==w&&!r.bad)r.bad=[w,a]}
      else{lm.run=null;lm.tl.userData.set({});if(r.bad){const[w,a]=r.bad;lmPanel(o);X.fail(a?`Program menyalakan ${LCN[w]}, yang menyala ${LCN[a]}.`:`Lampu ${LCN[w]} tidak menyala.`,`Di kode, ${LCN[w]} ada di pin ${lm.pin[w]}. Kabel ${LCN[w]}-mu ada di pin ${lm.at[w]}.`)}else{lm.tl.userData.set({m:1,k:1,h:1});[0,1,2].forEach(i=>X.tick(i));lmPanel(o);X.win(bintang(o.tries,1,3),'Semua lampu menurut pada program.',o.tries===1?'Langsung benar.':'Bintang 3: benar pada percobaan pertama.',o.lv.win)}}}}return}
  if(L===2){o.view([Math.sin(o.t*.3)*.5,5.2,7.4],[0,.4,.1],2.15);if(r){r.t-=dt;if(r.t<=0){r.i++;const i=r.i%8;const on=q[i].on;lm.led.forEach((l,k)=>{l.c.visible=l.h.visible=!!on['L'+k]});SFX.tick();X.el.querySelectorAll('.seq thead th').forEach(h=>h.classList.toggle('cur',+h.dataset.h===i&&'h' in h.dataset));r.t=(o.v.dl||1000)/1000;
      const want=[0,1,2,3,4,3,2,1][i],ok=on['L'+want]&&Object.keys(on).length===1;if(!ok){lm.run=null;lmPanel(o);X.fail(`Langkah ${i+1} belum pas.`,Object.keys(on).length?`Setelah langkah ${i||8}, cahaya harus pindah ke LED ${want+1}.`:`Tidak ada LED yang menyala. Seharusnya LED ${want+1}.`);return}
      if(r.i===7){X.tick(0);if((o.v.dl||1000)>200){r.slow=1}}
      if(r.i===15){lm.run=null;lmPanel(o);if(r.slow)X.fail('Urutannya benar, tapi masih terlihat berkedip satu-satu.','Kecilkan jeda sampai 200 ms atau kurang. Mata kita akan melihatnya seperti cahaya yang berlari.');else{X.tick(1);X.win(bintang(o.tries,2,4),'Cahayanya berlari mulus.',`Jeda ${o.v.dl} ms.`,o.lv.win)}}}}return}
  /* jalan raya */
  const two=lm.two;o.view(two?[-1,15.5,15.5]:[-1.5,8.6,12.4],[0,.4,two?.4:.2],1.45);let cur=null;
  if(r){if(r.t<=0){r.i=(r.i+1);const i=r.i%q.length;r.cur=i;r.t=q[i].d;r.el=0;r.err=null;const e=(r.i>0||!/langsung|merah ke/.test((lmCheck(q,i,two)||[''])[0]))?lmCheck(q,i,two):null;if(e)r.err=e;X.el.querySelectorAll('.seq thead th').forEach(h=>h.classList.toggle('cur','h' in h.dataset&&+h.dataset.h===i));SFX.tick();if(r.i&&i===0)r.n++}
    r.t-=dt;r.el+=dt;r.all+=dt;cur=q[r.cur].on;if(r.err&&r.el>.9){const e=r.err;lm.run=null;lmPanel(o);if(/Tabrakan|langsung|Merah hanya/.test(e[0])){boom(o,0,1,0,'smoke',12);boom(o,0,1,0,'spark',14)}X.fail(...e);return}}
  lm.tls.forEach(t=>{const a={};if(cur)'mkh'.split('').forEach(k=>a[k]=cur[t.r+k]);else a.m=1;t.t.userData.set(a)});
  const sig=R=>cur?(cur[R+'h']?'h':cur[R+'k']?'k':'m'):'m';lmCars(lm.R,dt,sig);
  lm.R.lanes.forEach(l=>l.c.forEach(c=>{if(!c.g){c.g=lm.R.pool.pop()||mkCar(c.col);c.g.visible=true;if(!c.g.parent)o.sc.add(c.g)}if(l.r==='A'){c.g.position.set(c.s*l.d,.03,l.o);c.g.rotation.y=l.d>0?0:Math.PI}else{c.g.position.set(l.o,.03,c.s*l.d);c.g.rotation.y=l.d>0?-Math.PI/2:Math.PI/2}}));
  if(lm.ped){const go=cur&&cur.Am&&r.t>(5-Math.min(4.4,0))*0+.2;lm.ped.forEach(p=>{const tz=p.side*2.7,crossing=Math.abs(p.z-tz)>.05;if(!crossing&&go&&r.el<1.5+p.del&&r.el>p.del&&p.last!==r.i){p.side*=-1;p.last=r.i;p.cr=(p.cr||0)+1}const t2=p.side*2.7,d=t2-p.z;p.moving=Math.abs(d)>.05;if(p.moving){p.z+=Math.sign(d)*Math.min(Math.abs(d),1.5*dt);p.walk+=dt*12}p.P.g.position.set(p.x,.05,p.z);p.P.g.rotation.y=p.moving?(d>0?0:Math.PI):(p.side>0?Math.PI:0);animAvatar(p.P,p,dt)})}
  if(r){if(L===5){r.mA=Math.max(r.mA,lm.R.qA);r.mB=Math.max(r.mB,lm.R.qB);$('lqA').textContent=lm.R.qA+' mobil';$('lqB').textContent=lm.R.qB+' mobil';$('lqT').textContent=Math.floor(r.all)+' dtk';
      const bad=lm.R.qA>5?'A':lm.R.qB>5?'B':0;if(bad){lm.run=null;lmPanel(o);X.fail(`Antrean ${bad==='A'?'Jalan Raya':'Jalan Sekolah'} sampai 6 mobil.`,bad==='A'?'Jalan Raya lebih ramai. Tambah detik hijaunya, atau kurangi hijau Jalan Sekolah.':'Jalan Sekolah menunggu terlalu lama. Kurangi sedikit hijau Jalan Raya.');return}
      if(r.all>=45){lm.run=null;X.tick(0);X.tick(1);lmPanel(o);X.win(bintang(o.tries),`${lm.R.pass} mobil lewat dalam 45 detik.`,`Antrean terpanjang: Raya ${r.mA}, Sekolah ${r.mB}.`,o.lv.win)}}
    else if(r.n>=2){lm.run=null;X.tick(0);X.tick(1);lmPanel(o);X.win(bintang(o.tries),'Dua putaran, semuanya selamat.',o.tries<=2?'Rapi sekali.':'Bintang 3: berhasil dalam 2 kali jalan.',o.lv.win)}}
},
(e,o)=>{if(o.lv.id!==1||lm.run||o.X.done)return;const p=near3(e,o,lm.pins,46);if(!p)return;if(!lm.pick){o.X.say('Pilih dulu warna kabelnya.','think');return}
  const old=Object.keys(lm.at).find(k=>lm.at[k]===p.n);if(old)delete lm.at[old];lm.at[lm.pick]=p.n;SFX.snap();boom(o,p.x,p.y,p.z,'star',6);const nx=['m','k','h','g'].find(k=>!lm.at[k]);lm.pick=nx||lm.pick;lmCables(o);
  if(['m','k','h'].every(k=>lm.at[k]===lm.pin[k]))o.X.tick(0);if(lm.at.g==='GND')o.X.tick(1);o.X.res.hidden=true;lmPanel(o)});
window.__LAMPU={sim:(D,ea,eb)=>{const R=lmRoad(true,ea,eb);let i=0,t=0,a=0,b=0;const S4=[['h','m'],['k','m'],['m','h'],['m','k']];for(let T=0;T<45;T+=.05){if(t<=0){t=D[i%4];i++}t-=.05;const s=S4[(i-1)%4];lmCars(R,.05,r=>s[r==='A'?0:1]);a=Math.max(a,R.qA);b=Math.max(b,R.qB)}return[a,b,R.pass]},get s(){return lm},pin:n=>{const p=lm.pins.find(p=>p.n===n);return G3.toScreen(p.x,p.y,p.z,GM.lampu.cam)}};
