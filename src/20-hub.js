/* =====================================================================
   DAFTAR 12 GAME (satu game = satu level kurikulum, revisi Desember 2026)
   ===================================================================== */
const BUKA=6;// level yang sudah dibuka; naikkan angka ini untuk membuka level berikutnya
const GAMES=[
  {lv:1,id:'kota',n:'Kota Mini',sub:'Balok & kartu perintah',fase:'Pemula',max:5,open:true,st:()=>gS('kota').stars,x:-20,row:0,col:0xc92a26,css:'#c92a26',learn:'menyusun bangunan yang kokoh, mengenal arah, dan menyusun langkah perintah secara berurutan'},
  {lv:2,id:'lab',n:'Lab Listrik',sub:'Elektronika dasar',fase:'Pemula',max:5,open:true,st:()=>labS().stars,x:-7.8,row:0,col:0x2f6fb0,css:'#2f6fb0',learn:'merangkai rangkaian seri dan paralel, memilih resistor, serta memakai saklar, LED, dan motor dengan aman'},
  {lv:3,id:'lampu',n:'Lab Arduino',sub:'Elektronika, mekanik & Arduino',fase:'Pemula',max:9,open:true,st:()=>gS('lampu').stars,x:7.8,row:0,col:0x23804a,css:'#23804a',learn:'merangkai LED, merakit robot beroda, membaca resistor, memprogram Running LED dan traffic light, serta memakai multimeter'},
  {lv:4,id:'logic',n:'Mobil Robot',sub:'Saklar, Arduino & sensor ping',fase:'Dasar',max:9,open:true,st:()=>gS('logic').stars,x:20,row:0,col:0xb8860b,css:'#b8860b',learn:'merakit mobil bersaklar, memprogram mobil Arduino dengan blok, menyusun rute, dan membuat mobil ping yang menghindar sendiri'},
  {lv:5,id:'drone',n:'Drone & Mobil',sub:'Drone, Arduino & mobil pintar',fase:'Dasar',max:9,open:true,st:()=>gS('drone').stars,x:20,row:1,col:0x6b3fa0,css:'#6b3fa0',learn:'menerbangkan drone dengan aman, memprogram traffic light dan Running LED, serta merakit mobil kendali HP dan mobil ping'},
  {lv:6,id:'lf',n:'Robot Cerdas',sub:'IoT, listrik aman & humanoid',fase:'Dasar',max:9,open:true,st:()=>gS('lf').stars,x:7.8,row:1,col:0xff5a1f,css:'#ff5a1f',learn:'mengendalikan lampu dan robot lewat internet, mengenal listrik yang aman, serta memprogram line follower dan humanoid'},
  {lv:7,id:'ai',n:'Lab AI',sub:'AI dasar',fase:'Menengah',max:5,open:true,st:()=>aiS().stars,x:-7.8,row:1,col:0x0a8fb8,css:'#0a8fb8',learn:'melatih AI dengan contoh, membersihkan data yang keliru, dan memilih sensor yang tepat'},
  {lv:8,id:'lengan',n:'Lengan Robot',sub:'Mekatronika menengah',fase:'Menengah',max:5,open:true,st:()=>gS('lengan').stars,x:-20,row:1,col:0xd98a00,css:'#d98a00',learn:'menghitung perbandingan gigi, menggerakkan sendi servo, dan merekam gerakan lengan robot dengan aman'},
  {lv:9,id:'kode',n:'Kode Lanjut',sub:'Pemrograman lanjutan',fase:'Menengah',max:5,open:true,st:()=>gS('kode').stars,x:-20,row:2,col:0x3b4a5a,css:'#3b4a5a',learn:'memakai perulangan bersarang, interupsi, penjadwalan tugas, dan mesin keadaan pada program robot'},
  {lv:10,id:'agv',n:'Gudang AGV',sub:'Sistem robot otonom',fase:'Lanjut',max:5,open:true,st:()=>gS('agv').stars,x:-7.8,row:2,col:0x23804a,css:'#23804a',learn:'menghitung odometri, menyetel PID, merencanakan rute, dan mengatur lalu lintas robot AGV di gudang'},
  {lv:11,id:'pabrik',n:'Pabrik Pintar',sub:'Robot industri & AI',fase:'Lanjut',max:5,open:true,st:()=>gS('pabrik').stars,x:7.8,row:2,col:0x8a5a2b,css:'#8a5a2b',learn:'memprogram logika PLC, waktu tunda, ambang kamera AI, keselamatan kerja, dan keseimbangan lini produksi'},
  {lv:12,id:'profesor',n:'Lab Profesor',sub:'Riset & profesional',fase:'Profesor',max:5,open:true,st:()=>gS('profesor').stars,x:20,row:2,col:0x1d2b5e,css:'#1d2b5e',learn:'merancang percobaan yang adil, menggabungkan data sensor, melatih model AI, memetakan ruang, dan menulis hasil riset'}
];
GAMES.forEach(g=>{g.raw=g.st;g.open=g.lv<=BUKA;g.kls=g.lv<=2?'TK & SD kelas 1':g.lv<=6?'SD kelas 2–6':''});
const akhirId=()=>BUKA<12?'akhir'+BUKA:'semua';
/* Level 3, 4, dan 5 versi lama diganti isi modul; kemajuan lamanya disimpan terpisah (lampuLama, logicLama, droneLama) */
const V2=['lampu','logic','drone','lf'];
function levelBaru(id){const a=S.g[id];S.g[id+'Lama']=a;S.g[id]={unlocked:1,stars:{},lv:1,v2:1};if(S.cert&&S.cert[id]){a.cert=S.cert[id];delete S.cert[id]}if(S.nl)delete S.nl[id];save()}
function gS(id){if(!S.g)S.g={};if(id==='logic'&&!S.g.logic&&S.lg){S.g.logic=S.lg;delete S.lg}if(id==='lf'&&!S.g.lf&&Object.keys(S.stars||{}).length)S.g.lf={unlocked:S.unlocked,stars:S.stars,lv:S.lv};if(!S.g[id])S.g[id]={unlocked:1,stars:{},lv:1,...(V2.includes(id)?{v2:1}:{})};else if(V2.includes(id)&&!S.g[id].v2)levelBaru(id);return S.g[id]}
const gameOf=id=>GAMES.find(g=>g.id===id);
const starSum=g=>g.open?Object.values(g.st()).reduce((a,b)=>a+b,0):0;
const doneCount=g=>g.open?Object.keys(g.st()).length:0;
const totalStars=()=>GAMES.reduce((a,g)=>a+starSum(g),0);
const maxStars=()=>GAMES.reduce((a,g)=>a+(g.open?g.max*3:0),0);
function gameDone(id){const g=gameOf(id);return!!g&&g.open&&doneCount(g)>=g.max}
const rawDone=id=>{const g=gameOf(id);return!!g&&Object.keys(g.raw()).length>=g.max};
function questTarget(){for(const g of GAMES)if(g.open&&!gameDone(g.id))return{id:g.id,t:`${g.n}: tantangan ${doneCount(g)+1} dari ${g.max}`};return null}
function rnd(seed){let s=seed;return()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0)>>>0)/4294967296}

/* =====================================================================
   PLAZA 3D
   Tiga jalan (baris gedung), satu jalan tengah, lapangan patung di depan.
   x ke kanan, z ke arah kamera.
   ===================================================================== */
const ROWZ=[10,-8,-26],BW=9.6,BD=7,DOORZ=r=>ROWZ[r]+BD/2+1.5,STREET=[18,-.6,-18.6];
GAMES.forEach(g=>{g.z=ROWZ[g.row];g.dx=g.x;g.dz=DOORZ(g.row)});
const HB={x0:-28.5,x1:28.5,z0:-22,z1:38},SQ={x:0,z:27};
const av={x:0,z:15.8,dir:0,path:[],auto:null,moving:false,walk:0,lx:0,ly:1,blink:2,stepT:0,enter:null,exit:0};
const hub={sc:null,cam:null,zoom:1,cx:0,cz:30,t:0,near:null,npc:[],props:[],tap:null};
const intro={on:true,sweep:-1};
let screenPrev='hub',hubT=0;const keys={};

/* ---------- avatar 3D ---------- */
function mkAvatar(c){
  const g=new T3.Group(),B=new T3.Color(c.body).getHex(),P={g,arms:[],wheels:[],eyes:[],c};
  const up=new T3.Group();P.up=up;g.add(up);
  if(c.move==='rantai')[-.52,.52].forEach(x=>{const t=rbox(.34,.42,1.15,INK,x,.21,0,.14,.04);t.add(box(.36,.1,.8,0x5b5648,0,.05,0,0));g.add(t);P.wheels.push(t)});
  else if(c.move==='roda')[-.55,.55].forEach(x=>{const w=cyl(.4,.4,.24,INK,x,.4,0,18,.03);w.rotation.z=Math.PI/2;w.add(box(.6,.26,.12,0xffc21a,0,0,0,0),box(.12,.26,.6,0xffc21a,0,0,0,0));g.add(w);P.wheels.push(w)});
  else{const t=new T3.Mesh(new T3.TorusGeometry(.5,.12,8,24),glowMat(0x7fe3ff));t.rotation.x=Math.PI/2;t.position.y=.3;g.add(t);const d=new T3.Mesh(new T3.CircleGeometry(.75,24),glowMat(0x7fe3ff,.35));d.rotation.x=-Math.PI/2;d.position.y=.04;g.add(d);P.hover=t}
  up.add(rbox(1.08,.88,.78,B,0,.92,0,.16,.05));
  const tag=signPlane(.56,.3,(x,w,h)=>{x.fillStyle=c.body==='#ffc21a'?'#fff':'#ffd23f';x.fillRect(0,0,w,h);x.fillStyle='#1b1a17';x.textAlign='center';x.textBaseline='middle';x.font=`${h*.72}px Bungee`;x.fillText('IQ',w/2,h*.55)},160);tag.position.set(0,1,.4);up.add(tag);
  up.add(box(.5,.5,.12,INK,0,.95,-.43,0));
  [-1,1].forEach(s=>{const p=new T3.Group();p.position.set(s*.68,1.18,0);p.add(rbox(.2,.62,.24,INK,0,-.26,0,.08,0),sph(.14,0xffc21a,0,-.58,.02,.03));up.add(p);P.arms.push(p)});
  const hd=new T3.Group();hd.position.y=1.42;up.add(hd);P.head=hd;let ey=.42,ez=.42,top=.86;
  const scr=(w,h,z,col)=>{const m=rbox(w,h,.06,col,0,ey,z,.03,0);hd.add(m)};
  if(c.head==='bulat'){hd.add(sph(.55,INK,0,.45,0,0));const f=sph(.47,0x2b2925,0,.45,.13,0);hd.add(f);ez=.57;ey=.47;top=.98}
  else if(c.head==='tv'){hd.add(rbox(1.5,.86,.62,INK,0,.43,0,.1,0));scr(1.3,.66,.31,0x1d3f8f);ez=.36;top=.86}
  else if(c.head==='helm'){hd.add(half(.68,B,0,.12,0,.05),box(1.34,.1,1.34,0xffffff,0,.1,0,.03));ey=.36;hd.add(rbox(.96,.36,.24,0x2b2925,0,ey,.54,.08,.03));ez=.68;top=.8}
  else{hd.add(rbox(1.16,.86,.74,INK,0,.43,0,.12,0));scr(.96,.62,.37,0x2b2925);ez=.42;
    if(c.head==='proyek'){hd.add(half(.6,0xffc21a,0,.84,0,.03),cyl(.74,.76,.08,0xffc21a,0,.86,.06,24,.03),box(.16,.5,1.02,0xffe28a,0,1.08,0,0));top=1.42}
    if(c.head==='toga'){hd.add(box(.8,.24,.62,0x1d2b5e,0,.96,0,.03));const t=box(1.3,.08,1.3,0x1d2b5e,0,1.12,0,.03);t.rotation.y=.5;hd.add(t,cyl(.02,.02,.5,0xffc21a,.62,.9,.3,6,0),sph(.08,0xffc21a,.62,.64,.3,.015));top=1.14}}
  const ec=c.head==='tv'?0x9fe8ff:0xffd23f;[-.22,.22].forEach(x=>{const e=new T3.Mesh(new T3.SphereGeometry(.115,12,10),glowMat(ec));e.scale.set(1,1.45,.4);e.position.set(x,ey,ez);hd.add(e);P.eyes.push(e)});P.ey=ey;
  const an=new T3.Group();an.position.y=top;hd.add(an);P.ant=an;
  if(c.ant==='ganda')[-1,1].forEach(s=>{const a=cyl(.03,.03,.42,INK,s*.24,.2,0,8,0);a.rotation.z=-s*.25;an.add(a,sph(.11,0x9fe8ff,s*.3,.44,0,.03))});
  else{an.add(cyl(.035,.035,.4,INK,0,.2,0,8,0));
    if(c.ant==='baling'){const b=box(1,.05,.16,0xff5a1f,0,.42,0,.03);an.add(b,sph(.07,INK,0,.44,0,0));P.spin=b}
    else if(c.ant==='petir')an.add((()=>{const z=grp(box(.12,.3,.1,0xffd23f,.05,.58,0,.03),box(.12,.3,.1,0xffd23f,-.05,.4,0,.03));z.rotation.z=.35;return z})());
    else if(c.ant==='gir'){const w=grp(cyl(.22,.22,.1,0xffc21a,0,0,0,16,.02));for(let i=0;i<8;i++){const a=i/8*6.283,b=box(.1,.1,.1,0xffc21a,Math.cos(a)*.26,0,Math.sin(a)*.26,.015);b.rotation.y=-a;w.add(b)}w.rotation.x=Math.PI/2;w.position.y=.55;an.add(w)}
    else if(c.ant==='radar'){const d=grp(half(.26,0x9fe8ff,0,0,0,.03),sph(.06,0xff5a1f,0,.0,0,0));d.rotation.x=Math.PI;d.position.y=.66;const w=grp(d);an.add(w);P.spin=w;P.slow=1}
    else{const b=sph(.13,0xff5a1f,0,.46,0,.03);an.add(b)}}
  g.traverse(m=>{if(m.isMesh&&!m.userData.ink&&m.material.isMeshToonMaterial)m.castShadow=true});
  return P}
function animAvatar(P,o,dt){const w=Math.sin(o.walk);P.arms[0].rotation.x=o.moving?w*.7:Math.sin(hubT*2)*.06;P.arms[1].rotation.x=o.moving?-w*.7:-Math.sin(hubT*2)*.06;
  P.up.position.y=P.hover?.28+Math.sin(hubT*3)*.08:o.moving?Math.abs(w)*.06:Math.sin(hubT*2)*.012;P.head.rotation.z=o.moving?w*.04:Math.sin(hubT*1.3)*.03;
  if(P.spin)P.spin.rotation.y+=dt*(P.slow?2:16);if(P.c.move==='roda'&&o.moving)P.wheels.forEach(x=>x.rotation.x+=dt*9);const b=o.blink<0?.15:1.45;P.eyes.forEach(e=>e.scale.y=b)}
/* potret avatar 3D untuk kartu, garasi, dan papan peringkat */
const PT3={};
function portrait3(cv,cx,c,rot){
  if(!G3.ok)return false;if(!PT3.r){const k=document.createElement('canvas');try{PT3.r=new T3.WebGLRenderer({canvas:k,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){PT3.fail=1;return false}
    PT3.r.setSize(260,260,false);PT3.s=mkScene(0xffffff,{shadow:3});PT3.s.background=null;PT3.c=new T3.PerspectiveCamera(26,1,.1,40);PT3.c.position.set(0,1.75,8.2);PT3.c.lookAt(0,1.5,0);PT3.k={}}
  if(PT3.fail)return false;const key=JSON.stringify(c);let P=PT3.k[key];if(!P){P=PT3.k[key]=mkAvatar(c);const n=Object.keys(PT3.k);if(n.length>40){delete PT3.k[n[0]]}}
  if(PT3.cur)PT3.s.remove(PT3.cur);PT3.s.add(P.g);PT3.cur=P.g;P.g.rotation.y=rot==null?-.45:rot;animAvatar(P,{walk:0,moving:false,blink:rot==null?1:av.blink},.016);PT3.r.render(PT3.s,PT3.c);
  cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(PT3.r.domElement,0,0,cv.width,cv.height);return true}

/* ---------- gedung ---------- */
function roofProp(id,h){// ornamen khas tiap gedung; mengembalikan {g, tick}
  const g=new T3.Group();g.position.y=h;let tick=null;
  if(id==='kota'){[[-2.6,.6,0xffd23f],[0,.6,0x2f6fb0],[2.6,.6,0x23804a]].forEach(([x,y,c],i)=>{const b=box(2.2,1.2,2.2,c,x,y,0);[-.5,.5].forEach(a=>[-.5,.5].forEach(e=>b.add(cyl(.28,.28,.22,c,a,.71,e,12,.03))));g.add(b)});g.add(prism(2.6,1.5,2.3,0xff5a1f,-1.3,1.45,0))}
  if(id==='lab'){const b=sph(1.5,0xffe46b,0,2.5,0,.06);g.add(cyl(.75,.75,.9,0x9aa5b0,0,.5,0),cyl(.8,.8,.12,INK,0,.6,0,18,0),b);const h2=new T3.Mesh(new T3.SphereGeometry(2,18,12),glowMat(0xffe46b,.22));h2.position.y=2.5;g.add(h2);tick=t=>{h2.scale.setScalar(1+Math.sin(t*3)*.1)}}
  if(id==='lampu'){g.add(cyl(.18,.18,2,INK,0,1,0,10,0),rbox(1.3,3.2,1,INK,0,3.2,0,.2,0));const L3=[0xff3b30,0xffc21a,0x3fd06a].map((c,i)=>{const s=sph(.4,c,0,4.2-i,.45,0);g.add(s);return s})}
  if(id==='logic'){g.add(box(3,1,1.4,0xffd8bf,-.8,.5,0),box(3,1,1.4,0xcfe0ff,.4,1.55,0),box(3,1,1.4,0xecdcff,-.4,2.6,0));const a=grp(box(.5,.5,1.1,0xff5a1f,0,0,0),(()=>{const k=mk(new T3.ConeGeometry(.7,.9,4),null,0xff5a1f,0,0,.9);k.rotation.x=Math.PI/2;return k})());a.position.set(3,1.4,0);g.add(a);tick=t=>{a.rotation.y=t*1.2;a.position.y=1.5+Math.sin(t*2)*.15}}
  if(id==='drone'){g.add(cyl(2.7,2.7,.25,0x3b4a5a,0,.13,0,28));const H=signPlane(3,3,(x,w,h)=>{x.fillStyle='#3b4a5a';x.fillRect(0,0,w,h);x.strokeStyle='#ffd23f';x.lineWidth=16;x.beginPath();x.arc(w/2,h/2,w*.44,0,7);x.stroke();x.fillStyle='#fff';x.font=`${h*.6}px Bungee`;x.textAlign='center';x.textBaseline='middle';x.fillText('H',w/2,h*.54)},80);H.rotation.x=-Math.PI/2;H.position.y=.27;g.add(H);const d=mkDrone(0x6b3fa0);d.g.scale.setScalar(1.5);g.add(d.g);tick=(t,dt)=>{d.g.position.set(Math.sin(t*.8)*.5,2.1+Math.sin(t*1.7)*.35,0);d.g.rotation.y=t*.5;d.props.forEach(p=>p.rotation.y+=dt*30)}}
  if(id==='lf'){const gear=grp(cyl(1.5,1.5,.5,0xffc21a,0,0,0,24),cyl(.5,.5,.6,INK,0,0,0,16,0));for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=box(.5,.5,.5,0xffc21a,Math.cos(a)*1.65,0,Math.sin(a)*1.65);b.rotation.y=-a;gear.add(b)}gear.rotation.x=Math.PI/2;const w=grp(gear);w.position.set(0,1.95,0);g.add(w);tick=(t,dt)=>{gear.rotation.y+=dt*.6}}
  if(id==='ai'){const hd=grp(rbox(3.4,2.4,2.2,0x2b59c3,0,0,0,.4),rbox(2.7,1.7,.2,0xffffff,0,0,1.1,.09,0));[-.6,.6].forEach(x=>hd.add(sph(.24,0x1d2b5e,x,.1,1.2,0)));hd.add(cyl(.07,.07,.8,INK,0,1.6,0,8,0),sph(.28,0xffc21a,0,2.1,0,.04),sph(.35,0xffc21a,-1.9,0,0),sph(.35,0xffc21a,1.9,0,0));hd.position.y=1.5;g.add(hd);tick=t=>{hd.rotation.y=Math.sin(t*.7)*.5}}
  if(id==='lengan'){g.add(cyl(.9,1.1,.6,INK,0,.3,0,18,0));const a=grp(box(.5,2.2,.5,0xffc21a,0,1.1,0)),b=grp(box(.4,1.8,.4,0xffc21a,0,.9,0),box(.9,.2,.3,INK,0,1.85,0,0));b.position.y=2.2;a.add(b);a.position.y=.6;g.add(a);tick=t=>{a.rotation.z=Math.sin(t*.8)*.35;b.rotation.z=-1.2+Math.sin(t*1.1)*.4}}
  if(id==='kode'){g.add(box(3.6,2.3,.4,INK,0,1.6,0,0),box(1,.5,.9,0x9aa5b0,0,.25,0));const p=signPlane(3.2,1.9,(x,w,h)=>{x.fillStyle='#12261c';x.fillRect(0,0,w,h);x.fillStyle='#7cff6b';x.font=`${h*.16}px monospace`;['void loop(){',' baca();',' gerak();','}'].forEach((t,i)=>x.fillText(t,14,h*(.24+i*.2)))},90);p.position.set(0,1.6,.21);g.add(p)}
  if(id==='agv'){[-1.5,0,1.5].forEach(x=>g.add(box(1.2,1,1.2,0xc98a4b,x,.5,0),box(.2,1.02,1.22,0xffd23f,x,.5,0,0)));g.add(box(1.2,1,1.2,0xc98a4b,-.7,1.6,0))}
  if(id==='pabrik')[-2.4,0].forEach((x,i)=>g.add(cyl(.45,.6,2.6+i*.6,0xb5532d,x,1.3+i*.3,-.6,14),cyl(.5,.5,.3,0xffffff,x,2.2+i*.6,-.6,14,.02)));
  if(id==='profesor'){g.add(cyl(2.1,2.1,.8,0xe8e4da,0,.4,0,24),half(2,0x1d2b5e,0,.8,0));const t2=cyl(.35,.35,2.6,0x9aa5b0,.7,2.4,.9,14);t2.rotation.set(.9,0,-.5);g.add(t2)}
  return{g,tick}}
function mkBuilding(b){
  const st=new T3.Group(),dyn=new T3.Group(),o=b.open,wall=o?0xf1e8d5:0xc9c2b2,c=o?b.col:0x8d8678,H=o?4:3.4;b.H=H;
  st.add(box(BW,H,BD,wall,0,H/2,0),box(BW+.3,.7,BD+.3,c,0,.35,0),box(BW+.7,.45,BD+.7,c,0,H+.22,0));
  if(['kode','pabrik'].includes(b.id))[-3.2,0,3.2].forEach(x=>st.add(prism(3,1,BD,c,x,H+.45,0)));
  // pintu
  st.add(box(2.9,2.9,.3,INK,0,1.45,BD/2+.05,0),box(2.4,2.5,.34,o?0xffcf7a:0x7b828a,0,1.25,BD/2+.06,0));
  if(o){st.add(box(2.4,.5,.4,0x9ba2a9,0,2.3,BD/2+.08,0));const aw=box(3.8,.16,1.3,c,0,3,BD/2+.7);aw.rotation.x=.22;st.add(aw);for(let i=-1.5;i<=1.5;i+=1){const s=box(.4,.18,1.32,0xffffff,i,3.01,BD/2+.7,0);s.rotation.x=.22;st.add(s)}}
  else for(let i=0;i<5;i++)st.add(box(2.4,.06,.38,0x5b6168,0,.4+i*.5,BD/2+.07,0));
  [-3.3,3.3].forEach(x=>{st.add(box(1.7,1.3,.2,INK,x,1.9,BD/2+.04,0),box(1.4,1,.24,o?0x9fdcff:0x8f98a3,x,1.9,BD/2+.05,0),box(.1,1,.28,INK,x,1.9,BD/2+.05,0),box(1.9,.18,.5,c,x,1.15,BD/2+.2,.03))});
  if(o)[-4.2,4.2].forEach(x=>st.add(cyl(.42,.34,.55,0xb5532d,x,.28,BD/2+.9,14),mk(new T3.IcosahedronGeometry(.5,1),new T3.IcosahedronGeometry(.55,1),0x5a9145,x,.85,BD/2+.9)));
  else{[-4.6,-1.6,1.6,4.6].forEach(x=>st.add(cyl(.08,.08,5,0x5b6670,x,2.5,BD/2+1,8,.02)));[1.6,3.3,4.9].forEach(y=>st.add(box(9.6,.12,.12,0x5b6670,0,y,BD/2+1,.02)));st.add(box(9.4,.1,.8,0xb8742d,0,3.36,BD/2+.8,.02));st.add(cone3(-2.4,BD/2+2.1),cone3(2.4,BD/2+2.1));
    const tp=signPlane(8.6,.5,(x,w,h)=>{x.fillStyle='#ffd23f';x.fillRect(0,0,w,h);x.fillStyle='#1b1a17';for(let i=-h;i<w;i+=h*1.6){x.beginPath();x.moveTo(i,h);x.lineTo(i+h*.8,h);x.lineTo(i+h*1.8,0);x.lineTo(i+h,0);x.fill()}},60);tp.position.set(0,1.1,BD/2+1.12);tp.rotation.z=.03;dyn.add(tp)}
  const f=bake(st);const R=roofProp(b.id,H+.45);if(!o){const k=bake(R.g);k.position.copy(R.g.position);dyn.add(k)}else dyn.add(R.g);
  const sg=signPlane(7.4,1.15,(x,w,h)=>drawSign(x,w,h,b),120);sg.position.set(0,H-.32,BD/2+(o?1.4:1.25));if(o){dyn.add(box(7.6,1.35,.16,INK,0,H-.32,BD/2+1.3,0));sg.position.y=H+.35;dyn.children[dyn.children.length-1].position.y=H+.35}else dyn.add(box(7.6,1.35,.1,INK,0,H-.32,BD/2+1.18,0));dyn.add(sg);b.sign=sg;
  const all=grp(f,dyn);all.position.set(b.x,0,b.z);b.tick=o?R.tick:null;return all}
function drawSign(x,w,h,b){const o=b.open;x.fillStyle=o?b.css:'#6f6a5e';x.fillRect(0,0,w,h);x.fillStyle='#1b1a17';x.fillRect(0,0,h*1.35,h);x.fillStyle='#ffd23f';x.textAlign='center';x.textBaseline='middle';x.font=`${h*.26}px Bungee`;x.fillText('LEVEL',h*.67,h*.26);x.font=`${h*.56}px Bungee`;x.fillText(b.lv,h*.67,h*.66);
  x.fillStyle='#fff';x.textAlign='left';fitText(x,b.n.toUpperCase(),h*1.52,h*.38,w-h*(o&&nlGame(b)?2.8:1.7),h*.52);
  if(o){const R=nlGame(b),k9=Math.min(1,(w-h*1.62-(R?h*1.3:h*.2))/(h*(b.max*.84)));x.fillStyle='#ffd23f';for(let i=0;i<b.max;i++){const r=b.st()[i+1]||0;for(let k=0;k<3;k++){x.globalAlpha=k<r?1:.28;starPathAt(x,h*1.62+((i*3+k)*h*.24+i*h*.12)*k9,h*.8,h*.12*Math.min(1,k9*1.15));x.fill()}}x.globalAlpha=1;
    if(R){x.fillStyle='#1b1a17';x.fillRect(w-h*1.12,h*.1,h*1.02,h*.8);x.fillStyle='#ffd23f';x.textAlign='center';x.font=`${h*.2}px Bungee`;x.fillText('NILAI',w-h*.61,h*.28);x.font=`${h*.46}px Bungee`;x.fillText(R.v,w-h*.61,h*.64)}}
  else{x.fillStyle='#ffd23f';const q=h*1.52,y=h*.64;x.fillRect(q,y+h*.1,h*.26,h*.2);x.strokeStyle='#ffd23f';x.lineWidth=h*.05;x.beginPath();x.arc(q+h*.13,y+h*.1,h*.08,Math.PI,0);x.stroke();x.font=`${h*.26}px Bungee`;x.fillText('TERKUNCI',h*1.9,h*.8)}}
function mkDrone(col=0xff5a1f){// dipakai plaza dan game Drone; depan = -z
  const g=new T3.Group(),props=[],rot=[];g.add(rbox(.62,.2,.86,col,0,0,0,.09,.03),rbox(.4,.14,.44,INK,0,.14,.04,.06,0),sph(.1,0x9fe8ff,0,-.04,-.46,.02),box(.3,.05,.06,0xffd23f,0,.05,-.44,0));
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz],i)=>{const arm=box(.1,.07,.72,INK,sx*.34,.02,sz*.36,0);arm.rotation.y=Math.atan2(sx,sz);g.add(arm);const mx=sx*.62,mz=sz*.62;g.add(cyl(.09,.1,.18,0x9aa5b0,mx,.06,mz,12,.02),cyl(.05,.03,.2,INK,mx,-.14,mz,8,0));
    const p=new T3.Group();p.position.set(mx,.18,mz);const pc=sz<0?0xff5a1f:0xf3ead6;p.add(box(.74,.025,.09,pc,0,0,0,.012),sph(.045,INK,0,.02,0,0));g.add(p);props.push(p);
    const d=new T3.Mesh(new T3.CircleGeometry(.38,20),glowMat(0xffffff,.22));d.rotation.x=-Math.PI/2;d.position.set(mx,.185,mz);d.visible=false;g.add(d);rot.push(d)});
  return{g,props,rot}}
