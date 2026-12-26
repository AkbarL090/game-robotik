/* =====================================================================
   DRONE 3D — Level 5: bagian drone, arah putar baling-baling, latihan terbang
   Satuan meter. Depan drone = -z. Tuas seperti remote asli (Mode 2):
   kiri = naik/turun & putar badan, kanan = maju/mundur & geser. Lepas tuas = melayang diam.
   ===================================================================== */
const MOT=['Depan kiri','Depan kanan','Belakang kiri','Belakang kanan'];
const DRONE=[
  {id:1,name:'Pasang Baling',say:'Baling-baling yang berputar mendorong badan drone ke arah sebaliknya. Atur arah putar keempatnya supaya drone tidak ikut berputar, lalu tekan UJI TERBANG.'},
  {id:2,name:'Melayang',right:false,yaw:false,start:[0,0,0],say:'Dorong tuas kiri ke atas untuk naik. Masuk ke cincin hijau dan tahan 3 detik, lalu turunkan pelan-pelan sampai mendarat.',goals:['Tahan di cincin hijau 3 detik','Mendarat pelan di landasan']},
  {id:3,name:'Empat Arah',right:true,yaw:false,start:[0,0,0],say:'Tuas kanan menggerakkan drone maju, mundur, kiri, dan kanan. Naik dulu, lalu ambil keempat bola energi.',goals:['Ambil 4 bola energi','Kembali mendarat di landasan'],orb:[[0,3,-9],[8,3,-2],[-8,4,-2],[0,3,7]],t3:45,t2:75},
  {id:4,name:'Lewat Gerbang',right:true,yaw:true,start:[0,0,6],say:'Sekarang tuas kiri juga memutar badan drone ke kiri dan ke kanan. Lewati lima gerbang sesuai urutan nomornya.',goals:['Lewati 5 gerbang berurutan'],gate:[[0,3,-4,0],[-5,3.6,-11,60],[-12.5,4.2,-9,130],[-14.5,3.6,0,180],[-7,3,7.5,-90]],t3:50,t2:80},
  {id:5,name:'Kirim Paket',right:true,yaw:true,start:[0,0,6],wind:true,bat:100,say:'Hari ini berangin! Turun pelan di atas kotak paket untuk mengambilnya, lalu antar ke landasan di atap sekolah. Perhatikan baterai.',goals:['Ambil paket','Lepas paket di landasan atap']}
];
let DO=null,D3=null,ds=null;const dIn={lx:0,ly:0,rx:0,ry:0,k:{}};
const RB={x:20,z:-14,w:12,d:8,h:4};// gedung sekolah
function droneEnter(){if(!DO)DO=mkShell('drone',DRONE,droneLoad);musUI();sndUI();vocUI();DO.enter()}
function droneLoad(lv){
  dIn.lx=dIn.ly=dIn.rx=dIn.ry=0;const s=mkScene(0xa9ddf5,{fog:[45,110],shadow:lv.id===1?4:16});D3={s,cam:new T3.PerspectiveCamera(lv.id===1?32:58,1,.1,200),t:0};const st=new T3.Group();
  const d=mkDrone(0xff5a1f);s.add(d.g);d.g.rotation.order='YXZ';
  ds={d,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,vyaw:0,px:0,pz:0,on:false,hits:0,cool:0,t:0,run:false,hold:0,ph:0,idx:0,spin:0,dir:[1,1,1,1],tries:0,test:null,bat:lv.bat||0,cx:0,cy:3,cz:9,wx:0,wz:0,gust:0,armed:false};
  if(lv.id===1){
    st.add(box(9,.3,6,0xb8742d,0,-.62,0),box(6,.06,4,0x1f6b4a,0,-.44,0,0));for(let x=-2.5;x<=2.5;x+=.5)st.add(box(.015,.01,4,0x3f8a6b,x,-.405,0,0));for(let z=-1.5;z<=1.5;z+=.5)st.add(box(6,.01,.015,0x3f8a6b,0,-.405,z,0));
    st.add(cyl(.16,.2,.36,0x9aa5b0,0,-.24,0,16,.02),box(.9,.12,.24,0xffc21a,3.4,-.38,1,.02),box(.24,.1,1.4,0xd8332f,-3.5,-.38,.6,.02),cyl(.2,.2,.5,0x2f6fb0,3.6,-.2,-1.2,14,.02));s.add(bake(st));
    ds.arr=[0,1,2,3].map(i=>{const a=grp();for(let k=0;k<9;k++){const q=k/9*4.6,b=box(.16,.02,.07,0xffffff,Math.cos(q)*.47,0,Math.sin(q)*.47,0);b.rotation.y=-q+Math.PI/2;b.userData.keep=1;a.add(b)}const h=mk(new T3.ConeGeometry(.12,.24,3),null,0xffffff,Math.cos(4.75)*.47,0,Math.sin(4.75)*.47);h.rotation.set(Math.PI/2,0,-4.75-Math.PI);a.add(h);a.traverse(m=>{if(m.isMesh){m.material=glowMat(0xffffff).clone();m.castShadow=false}});const p=ds.d.props[i].position;a.position.set(p.x,p.y+.12,p.z);ds.d.g.add(a);return a});
    DO.goal([{t:'Drone terbang tanpa ikut berputar'}])}
  else{
    st.add(box(160,.1,160,0x86b45f,0,-.05,0,0));const R=rnd(5);for(let i=0;i<110;i++){const x=(R()-.5)*110,z=(R()-.5)*110;st.add(box(.9+R(),.02,.5+R(),R()<.5?0x7aa855:0x95c26c,x,.01,z,0))}
    st.add(cyl(2.1,2.2,.16,0x3b4a5a,0,.04,lv.start[2],32,.04),cyl(1.75,1.75,.02,0xffd23f,0,.135,lv.start[2],32,0),cyl(1.55,1.55,.03,0x3b4a5a,0,.14,lv.start[2],32,0),box(.22,.03,1.4,0xffffff,-.42,.165,lv.start[2],0),box(.22,.03,1.4,0xffffff,.42,.165,lv.start[2],0),box(.8,.03,.22,0xffffff,0,.165,lv.start[2],0));
    [[-14,-16],[-19,-4],[-16,9],[-24,-24],[-6,-26],[6,-30],[33,-24],[36,-6],[32,10],[24,18],[-10,20],[10,24],[-26,18],[-3,-42],[20,-38],[44,8]].forEach(([x,z],i)=>st.add(tree3(x,z,1.2+(i%3)*.25)));
    // sekolah
    st.add(box(RB.w,RB.h,RB.d,0xfff3cf,RB.x,RB.h/2,RB.z),box(RB.w+.6,.5,RB.d+.6,0xd8332f,RB.x,RB.h-.1,RB.z),box(RB.w+.2,.7,RB.d+.2,0xb8742d,RB.x,.35,RB.z));[-4,-1.5,1.5,4].forEach(x=>st.add(box(1.5,1.3,.2,0x6fc3ec,RB.x+x,2,RB.z+RB.d/2+.05,.06)));st.add(box(1.4,2.2,.24,INK,RB.x,1.1,RB.z+RB.d/2+.06,0));
    st.add(cyl(.07,.07,7,INK,-8,3.5,-14,8,0),box(1.6,.5,.06,0xd8332f,-7.1,6.6,-14,.03),box(1.6,.5,.06,0xffffff,-7.1,6.1,-14,.03));
    if(lv.id===5)st.add(cyl(1.9,1.9,.14,0x23804a,RB.x-2,RB.h+.24,RB.z,28,.04),cyl(1.5,1.5,.03,0xffffff,RB.x-2,RB.h+.33,RB.z,28,0),cyl(1.2,1.2,.04,0x23804a,RB.x-2,RB.h+.34,RB.z,28,0));
    s.add(bake(st));
    if(lv.id===2){ds.ring=new T3.Mesh(new T3.TorusGeometry(1.7,.12,8,40),glowMat(0x3fd06a).clone());ds.ring.rotation.x=Math.PI/2;ds.ring.position.set(0,5,0);s.add(ds.ring);const b=new T3.Mesh(new T3.CylinderGeometry(1.7,1.7,1.6,32,1,true),new T3.MeshBasicMaterial({color:0x3fd06a,transparent:true,opacity:.2,side:T3.DoubleSide,depthWrite:false}));b.position.set(0,5,0);s.add(b)}
    if(lv.orb)ds.orb=lv.orb.map(p=>{const o=grp(sph(.42,0xffd23f,0,0,0,.05),(()=>{const r=new T3.Mesh(new T3.TorusGeometry(.72,.05,6,28),glowMat(0xff5a1f));return r})());o.position.set(...p);s.add(o);const sh=new T3.Mesh(new T3.CircleGeometry(.5,20),glowMat(0x000000,.18));sh.rotation.x=-Math.PI/2;sh.position.set(p[0],.04,p[2]);s.add(sh);return{o,sh,p,got:false}});
    if(lv.gate)ds.gate=lv.gate.map((q,i)=>{const [x,y,z,a]=q,g=new T3.Group(),c=i%2?0x2f6fb0:0xff5a1f;[-1.9,1.9].forEach(k=>g.add(box(.26,y+1.75,.26,c,k,(y+1.75)/2-y,0,.05)));g.add(box(4.06,.3,.3,c,0,1.75,0,.05),box(3.6,.16,.2,0xffffff,0,-1.65,0,.03));const f=bake(g);const w=new T3.Group();w.add(f);const n=signPlane(.9,.9,(k,W2,H2)=>{k.fillStyle='#1b1a17';k.fillRect(0,0,W2,H2);k.fillStyle='#ffd23f';k.textAlign='center';k.textBaseline='middle';k.font=`${H2*.72}px Bungee`;k.fillText(i+1,W2/2,H2*.55)},110);n.position.set(0,2.5,.1);n.material.side=T3.DoubleSide;w.add(n);const gl=new T3.Mesh(new T3.PlaneGeometry(3.5,3.2),glowMat(0xffd23f,.25).clone());gl.material.side=T3.DoubleSide;gl.position.y=.05;w.add(gl);w.position.set(x,y,z);w.rotation.y=a*Math.PI/180;s.add(w);return{x,y,z,a:a*Math.PI/180,gl,side:null}});
    if(lv.id===5){const p=grp(box(.7,.5,.7,0xc98a4b,0,0,0,.04),box(.72,.52,.14,0xffd23f,0,0,0,0));p.position.set(-6,.27,-2);s.add(p);ds.pk={g:p,st:0};const m=new T3.Mesh(new T3.RingGeometry(1,1.25,32),glowMat(0xffd23f,.9));m.rotation.x=-Math.PI/2;m.position.set(-6,.05,-2);s.add(m);ds.pkr=m;ds.sock=grp(cyl(.05,.05,3,INK,0,1.5,0,8,0));const cn=mk(new T3.ConeGeometry(.3,1.5,12),new T3.ConeGeometry(.34,1.58,12),0xff5a1f,.75,2.8,0);cn.rotation.z=-Math.PI/2;ds.sock.add(cn);ds.sock.position.set(-3.4,0,5);s.add(ds.sock)}
    ds.sh=new T3.Mesh(new T3.CircleGeometry(.75,24),glowMat(0x000000,.28).clone());ds.sh.rotation.x=-Math.PI/2;s.add(ds.sh);
    [ds.x,ds.y,ds.z]=[lv.start[0],.36,lv.start[2]];ds.cx=ds.x;ds.cz=ds.z+7;ds.floor0=.36;DO.goal(lv.goals.map(t=>({t})))}
  droneHud(lv);dronePanel(lv);DO.say(lv.say,'idle')}

/* ---------- tuas & HUD ---------- */
function droneHud(lv){
  DO.hud.innerHTML=lv.id===1?'':`<div class="tl"><b id="dAlt">0,0 m</b><span id="dT">0 dtk</span>${lv.bat?'<span class="bt"><i id="dBat"></i></span>':''}</div><div class="msg3" id="dMsg"></div><div class="stk" data-s="l"><i></i><em class="u">NAIK</em><em class="d">TURUN</em>${lv.yaw?'<em class="l">↺</em><em class="r">↻</em>':''}</div><div class="stk${lv.right?'':' off'}" data-s="r"><i></i><em class="u">MAJU</em><em class="d">MUNDUR</em><em class="l">KIRI</em><em class="r">KANAN</em></div>${lv.id===5?'<button class="go drop" id="dDrop" hidden>LEPAS PAKET</button>':''}`;
  DO.hud.querySelectorAll('.stk:not(.off)').forEach(el=>{const l=el.dataset.s==='l',nb=el.querySelector('i');let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=el.getBoundingClientRect(),R2=r.width/2;let x=(e.clientX-r.left-R2)/(R2*.72),y=-(e.clientY-r.top-R2)/(R2*.72);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}nb.style.transform=`translate(${x*R2*.6}px,${-y*R2*.6}px)`;const dz=v=>Math.abs(v)<.14?0:v;if(l){dIn.lx=lv.yaw?dz(x):0;dIn.ly=dz(y)}else{dIn.rx=dz(x);dIn.ry=dz(y)}};
    const up=e=>{if(e.pointerId!==id)return;id=null;nb.style.transform='';if(l)dIn.lx=dIn.ly=0;else dIn.rx=dIn.ry=0};
    el.addEventListener('pointerdown',e=>{e.preventDefault();ac();id=e.pointerId;try{el.setPointerCapture(id)}catch(x){}mv(e)});el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
  const dp=$('dDrop');if(dp)dp.onclick=droneDrop}
addEventListener('keydown',e=>{if(screen!=='drone')return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){dIn.k[k]=1;e.preventDefault()}if(k===' '&&$('dDrop')&&!$('dDrop').hidden){e.preventDefault();droneDrop()}});
addEventListener('keyup',e=>{delete dIn.k[e.key.toLowerCase()]});addEventListener('blur',()=>{dIn.k={}});
function dronePanel(lv){
  if(lv.id===1){DO.ctl.innerHTML=`<div class="mots">${MOT.map((n,i)=>`<button data-m="${i}" class="${ds.dir[i]>0?'cw':'ccw'}"><svg viewBox="0 0 48 48" aria-hidden="true"><g ${ds.dir[i]>0?'':'transform="matrix(-1 0 0 1 48 0)"'}><path d="M38 24a14 14 0 1 1-6-11.500"/><path d="M33 4v10H23"/></g></svg><b>${n}</b><span>${ds.dir[i]>0?'searah jarum jam':'berlawanan'}</span></button>`).join('')}</div><button class="go" data-t ${ds.test?'disabled':''}>UJI TERBANG</button>`;return}
  DO.ctl.innerHTML=`<p class="fact">Laptop: <b>W S</b> naik turun${lv.yaw?', <b>A D</b> memutar badan':''}${lv.right?', <b>tombol panah</b> maju, mundur, geser':''}. Lepas tuas, drone melayang diam.</p><button data-r>ULANG DARI AWAL</button>`}
document.getElementById('drone').addEventListener('click',e=>{const b=e.target.closest('.ctl button');if(!b||b.disabled||!DO)return;ac();if(b.dataset.m){if(ds.test)return;const i=+b.dataset.m;ds.dir[i]*=-1;SFX.snap();dronePanel(DO.cur)}else if('t' in b.dataset){DO.res.hidden=true;ds.tries++;ds.test={t:0};SFX.boot();dronePanel(DO.cur)}else if('r' in b.dataset){SFX.click();DO.go(DO.cur.id)}});
const dMsg=(t,ms=1800)=>{const m=$('dMsg');if(!m)return;m.textContent=t;m.classList.add('on');clearTimeout(dMsg.h);dMsg.h=setTimeout(()=>m.classList.remove('on'),ms)};

/* ---------- misi 1: torsi baling-baling ---------- */
function droneTest(dt){const T=ds.test;T.t+=dt;const sum=ds.dir.reduce((a,b)=>a+b,0),diag=ds.dir[0]===ds.dir[3]&&ds.dir[1]===ds.dir[2]&&ds.dir[0]!==ds.dir[1];
  const up=Math.min(1,Math.max(0,(T.t-.6)/1));ds.vyaw+=(sum?sum*2.6:0)*dt*(T.t>.6?1:0);let y=up*1.1+Math.sin(T.t*5)*.02;
  if(sum){if(T.t>2.6)y=Math.max(0,1.1-(T.t-2.6)*2.2)}else ds.vyaw=0;
  ds.yaw+=ds.vyaw*dt;let roll=0;if(!sum&&!diag&&T.t>1.7){const k=Math.min(1,(T.t-1.7)*1.4);roll=k*.75;y=Math.max(0,1.1-(T.t-2)*1.3);ds.yaw+=Math.sin(T.t*9)*.02}
  ds.d.g.position.y=y;ds.d.g.rotation.set(0,ds.yaw,sum&&T.t>1.6?Math.sin(T.t*14)*.12:roll);
  if(T.t>3.4){ds.test=null;ds.vyaw=0;ds.yaw=0;ds.d.g.rotation.set(0,0,0);ds.d.g.position.y=diag?1:0;
    if(diag){DO.tick(0);const n=ds.tries<=2?3:ds.tries<=4?2:1;DO.win(n,'Drone terbang stabil.',n===3?'Tepat dalam 2 kali uji.':'Bintang 3: berhasil dalam 2 kali uji.','Benar! Baling-baling yang berseberangan berputar searah, yang bersebelahan berlawanan. Dorongannya saling menghapus.')}
    else if(sum){const cw=ds.dir.filter(d=>d>0).length;DO.fail('Badan drone ikut berputar.',`Ada ${cw} baling searah jarum jam dan ${4-cw} berlawanan. Supaya dorongannya saling menghapus, jumlahnya harus sama, 2 dan 2.`)}
    else DO.fail('Drone miring dan jatuh.','Jumlahnya sudah 2 dan 2, tapi letaknya belum tepat. Drone jadi tidak bisa memutar badan tanpa ikut miring. Coba samakan baling yang saling berseberangan.');
    dronePanel(DO.cur)}}

/* ---------- terbang ---------- */
const groundAt=(x,z)=>Math.abs(x-RB.x)<RB.w/2+.3&&Math.abs(z-RB.z)<RB.d/2+.3?RB.h+.15:0;
function droneFly(dt){
  const lv=DO.cur,k=dIn.k,cl=v=>clamp(v,-1,1);let ty=cl(dIn.ly+(k.w?1:0)-(k.s?1:0)),yw=lv.yaw?cl(dIn.lx+(k.d?1:0)-(k.a?1:0)):0,pt=lv.right?cl(dIn.ry+(k.arrowup?1:0)-(k.arrowdown?1:0)):0,rl=lv.right?cl(dIn.rx+(k.arrowright?1:0)-(k.arrowleft?1:0)):0;
  const gd=groundAt(ds.x,ds.z)+(ds.pk&&ds.pk.st===1?.86:.36),land=ds.y<=gd+.02;
  if(DO.done){ty=land?0:-.45;yw=pt=rl=0}
  if(!ds.armed){if(ty>.1){ds.armed=true;ds.run=true;SFX.boot()}else ty=pt=rl=yw=0}
  if(ds.run&&!DO.done)ds.t+=dt;if(land&&ty<=.1)pt=rl=yw=0;
  ds.vyaw+=(-yw*1.75-ds.vyaw)*Math.min(1,dt*6);ds.yaw+=ds.vyaw*dt;ds.px+=(pt-ds.px)*Math.min(1,dt*6);ds.pz+=(rl-ds.pz)*Math.min(1,dt*6);
  const s=Math.sin(ds.yaw),c=Math.cos(ds.yaw);let ax=(-s*ds.px+c*ds.pz)*6.4,az=(-c*ds.px-s*ds.pz)*6.4;
  if(lv.wind&&!land){ds.gust=.55+.45*Math.sin(ds.t*.5);ds.wx=1.5*ds.gust;ds.wz=.5*Math.sin(ds.t*.31);ax+=ds.wx;az+=ds.wz}
  ds.vx+=(ax-ds.vx*1.25)*dt;ds.vz+=(az-ds.vz*1.25)*dt;ds.vy+=((ty>0?ty*2.6:ty*2.3)-ds.vy)*Math.min(1,dt*4.5);
  const ox=ds.x,oy=ds.y,oz=ds.z;ds.x=clamp(ds.x+ds.vx*dt,-30,42);ds.z=clamp(ds.z+ds.vz*dt,-36,26);ds.y=Math.min(14,ds.y+ds.vy*dt);
  const ex=ds.pk&&ds.pk.st===1?.86:.36,g2=groundAt(ds.x,ds.z)+ex;ds.cool-=dt;
  if(ds.y<g2){if(oy>=g2-.35||groundAt(ds.x,ds.z)===groundAt(ox,oz)){const v=-ds.vy;if(v>1.95&&ds.cool<0){droneHit('Mendarat terlalu keras!');ds.vy=1.1}else ds.vy=0;ds.y=g2;ds.vx*=.8;ds.vz*=.8;ds.lv=v}else{ds.x=ox;ds.z=oz;ds.vx*=-.4;ds.vz*=-.4;if(ds.cool<0)droneHit('Awas dinding!')}}
  if(land&&!ty){ds.vx*=.7;ds.vz*=.7}
  const now=ds.y<=groundAt(ds.x,ds.z)+ex+.02;
  // tujuan tiap misi
  if(!DO.done){
    if(lv.id===2){if(!ds.ph){const inn=Math.abs(ds.y-5)<.85;ds.hold=inn?ds.hold+dt:Math.max(0,ds.hold-dt*2);ds.ring.material.color.set(inn?0xffd23f:0x3fd06a);ds.ring.scale.setScalar(1+(inn?Math.sin(D3.t*10)*.04:0));if(inn)dMsg(`Tahan… ${Math.min(3,ds.hold).toFixed(1).replace('.',',')} detik`,300);if(ds.hold>=3){ds.ph=1;DO.tick(0);DO.say('Bagus, stabil! Sekarang turun pelan-pelan sampai mendarat.','happy')}}
      else if(now&&ds.armed){DO.tick(1);const h=ds.hits,n=h===0?3:h===1?2:1;DO.win(n,'Mendarat dengan selamat.',n===3?'Halus sekali.':'Bintang 3: mendarat tanpa benturan. Lepas tuas sesaat sebelum menyentuh tanah.','Melayang itu dasar semua gerakan drone. Pilot sungguhan juga berlatih ini dulu.')}}
    if(lv.orb){ds.orb.forEach(o=>{if(!o.got&&Math.hypot(ds.x-o.p[0],ds.y-o.p[1],ds.z-o.p[2])<1.35){o.got=true;D3.s.remove(o.o,o.sh);SFX.ok();const[x,y]=G3.toScreen(...o.p,D3.cam);burst(x,y,{n:16,shape:'star',size:7,sp:240});const l=ds.orb.filter(q=>!q.got).length;floatText(x,y,'+1');if(!l){DO.tick(0);DO.say('Semua bola terkumpul! Pulang dan mendarat di landasan.','happy')}else dMsg(`${l} bola lagi`)}});
      if(ds.orb.every(o=>o.got)&&now&&Math.hypot(ds.x,ds.z-lv.start[2])<2.3){DO.tick(1);droneTime(lv,'Kamu sudah menguasai empat arah: maju, mundur, kiri, dan kanan.')}}
    if(lv.gate&&ds.idx<ds.gate.length){const g=ds.gate[ds.idx],rx=ds.x-g.x,rz=ds.z-g.z,c2=Math.cos(g.a),s2=Math.sin(g.a),lx=rx*c2-rz*s2,lz=rx*s2+rz*c2,sd=Math.sign(lz)||1;
      if(g.side!=null&&sd!==g.side&&Math.abs(lz)<1.4){if(Math.abs(lx)<1.8&&ds.y>g.y-1.65&&ds.y<g.y+1.7){ds.idx++;g.gl.visible=false;SFX.ok();const[x,y]=G3.toScreen(g.x,g.y,g.z,D3.cam);ring(innerWidth/2,y||innerHeight/2,'#ffd23f',90);dMsg(ds.idx<5?`Gerbang ${ds.idx} lewat!`:'Semua gerbang lewat!');if(ds.idx>=5){DO.tick(0);droneTime(lv,'Hebat! Memutar badan sambil maju adalah cara drone balap menikung.')}}}g.side=sd;
      ds.gate.forEach(q=>{const x=ds.x-q.x,z=ds.z-q.z,c3=Math.cos(q.a),s3=Math.sin(q.a),l=x*c3-z*s3,m=x*s3+z*c3;if(Math.abs(m)<.4&&Math.abs(Math.abs(l)-1.9)<.45&&ds.y<q.y+1.9&&ds.cool<0){ds.vx*=-.6;ds.vz*=-.6;ds.x=ox;ds.z=oz;droneHit('Kena tiang!')}})}
    if(lv.id===5){ds.bat-=dt*(land&&!ty?0:1);const p=ds.pk;if(p.st===0){const d=Math.hypot(ds.x+6,ds.z+2);if(d<1.1&&ds.y<1.35){p.st=1;ds.pkr.visible=false;DO.tick(0);SFX.snap();DO.say('Paket terangkat! Sekarang naik lebih tinggi dari atap, lalu ke landasan hijau di sekolah.','happy')}else if(d<2.4&&ds.y<4)dMsg('Turun pelan di atas kotak',400)}
      const over=p.st===1&&Math.hypot(ds.x-(RB.x-2),ds.z-RB.z)<1.8&&ds.y>RB.h&&ds.y<RB.h+2.6;$('dDrop').hidden=!over;if(over)dMsg('Tepat! Tekan LEPAS PAKET',300);
      if(ds.bat<=0){ds.run=false;ds.armed=false;if(!ds.dead){ds.dead=true;DO.fail('Baterai habis.','Terbang lurus menghemat baterai. Miringkan drone sedikit melawan angin supaya tidak terbawa.',['COBA LAGI',()=>DO.go(5)])}}}
  }
  if(ds.dead){ds.vy=Math.max(-1.5,ds.vy-dt*2)}
}
function droneDrop(){const p=ds.pk;if(!p||p.st!==1)return;p.st=2;p.v=0;$('dDrop').hidden=true;SFX.pick();setTimeout(()=>{DO.tick(1);const l=Math.round(ds.bat),n=l>=40&&ds.hits<=1?3:l>=18?2:1;DO.win(n,`Paket sampai. Sisa baterai ${l}%.`,n===3?'Hemat dan rapi.':'Bintang 3: sisa baterai 40% dan paling banyak 1 benturan.','Drone pengantar sungguhan juga harus melawan angin dan menghitung sisa baterai. Kamu lulus jadi pilot!')},750)}
function droneTime(lv,say){const t=Math.round(ds.t),h=ds.hits,n=t<=lv.t3&&h<=1?3:t<=lv.t2&&h<=3?2:1;DO.win(n,`Selesai dalam ${t} detik, ${h} benturan.`,n===3?'Cepat dan halus.':`Bintang 3: di bawah ${lv.t3} detik dan paling banyak 1 benturan.`,say)}
function droneHit(t){ds.hits++;ds.cool=1;SFX.bad();dMsg(t);ds.sk=.35;const[x,y]=G3.toScreen(ds.x,ds.y,ds.z,D3.cam);burst(x,y,{n:12,shape:'spark',col:['#ffd23f','#ff5a1f'],sp:260,g:200,life:.5})}
function droneFrame(dt,draw=true){if(!ds||!DO)return;D3.t+=dt;hubT+=dt;const lv=DO.cur,d=ds.d;
  if(lv.id===1){const T=ds.test,sp=T?Math.min(1,T.t/.6):DO.done?1:.1;d.props.forEach((p,i)=>{p.rotation.y-=ds.dir[i]*dt*(3+sp*38);p.visible=true;d.rot[i].visible=sp>.7});ds.arr.forEach((a,i)=>{a.visible=!T&&!DO.done;a.scale.z=ds.dir[i]>0?1:-1;a.rotation.y=-ds.dir[i]*D3.t*1.2;const c=ds.dir[i]>0?0xffd23f:0x7fe3ff;a.children.forEach(m=>m.material&&m.material.color.set(c))});if(T)droneTest(dt);
    if(DO.done){d.g.position.y=1+Math.sin(D3.t*2)*.06}if(draw){const a=DO.done?D3.t*.3:0;D3.cam.position.set(Math.sin(a)*3.4,3.7,3.6*Math.cos(a)+.2);D3.cam.lookAt(0,.25+d.g.position.y*.45,0);if(T||DO.done){if(!hum)humStart();humSet(1.1)}else if(hum)humStop();G3.render(D3.s,D3.cam)}return}
  droneFly(dt);const th=ds.armed?1:0;d.props.forEach((p,i)=>{p.rotation.y+=dt*34*th*(i%3?1:-1);d.rot[i].visible=!!th});
  d.g.position.set(ds.x,ds.y+(th?Math.sin(D3.t*3)*.02:0),ds.z);d.g.rotation.set(-ds.px*.38,ds.yaw,-ds.pz*.38);const gy=groundAt(ds.x,ds.z);ds.sh.position.set(ds.x,gy+(gy?.22:.18),ds.z);ds.sh.material.opacity=clamp(.34-ds.y*.02,.1,.34);
  if(ds.orb)ds.orb.forEach((o,i)=>{o.o.rotation.y+=dt*1.6;o.o.position.y=o.p[1]+Math.sin(D3.t*2+i)*.15});
  if(ds.gate)ds.gate.forEach((g,i)=>{g.gl.visible=i===ds.idx;g.gl.material.opacity=.2+Math.sin(D3.t*5)*.12});
  if(ds.pk){const p=ds.pk;if(p.st===1)p.g.position.set(ds.x,ds.y-.6,ds.z),p.g.rotation.y=ds.yaw;else if(p.st===2){p.v+=dt*9;p.g.position.y=Math.max(RB.h+.62,p.g.position.y-p.v*dt)}ds.sock.rotation.y=-Math.atan2(ds.wz,ds.wx||.1)+Math.sin(D3.t*4)*.08;ds.pkr.scale.setScalar(1+Math.sin(D3.t*4)*.08)}
  if(!draw)return;
  // kamera pengejar
  const s=Math.sin(ds.yaw),c=Math.cos(ds.yaw),asp=G3.host?G3.host.clientWidth/G3.host.clientHeight:1.6,ds2=asp<1.2?7.4:6,k=Math.min(1,dt*(lv.yaw?4.5:6));ds.cx+=(ds.x+s*ds2-ds.cx)*k;ds.cz+=(ds.z+c*ds2-ds.cz)*k;ds.cy+=(ds.y+2.5-ds.cy)*k;if(ds.sk>0)ds.sk-=dt;const q=ds.sk>0?Math.sin(ds.sk*70)*.12:0;D3.cam.position.set(ds.cx+q,Math.max(1,ds.cy),ds.cz);D3.cam.lookAt(ds.x-s*2.4,ds.y+.35,ds.z-c*2.4);sunAt(D3.s,ds.x,ds.z);
  $('dAlt').textContent=fmt(Math.max(0,ds.y-.36))+' m';$('dT').textContent=Math.floor(ds.t)+' dtk';if(lv.bat){const b=$('dBat'),v=clamp(ds.bat,0,100);b.style.width=v+'%';b.style.background=v<20?'#c92a26':v<45?'#ffc21a':'#3fd06a'}
  if(th&&!ds.dead){if(!hum)humStart();humSet(.7+Math.abs(ds.vy)*.12+Math.hypot(ds.vx,ds.vz)*.05)}else if(hum)humStop();
  G3.render(D3.s,D3.cam)}
window.__DRONE={in:dIn,s:()=>({x:ds.x,y:ds.y,z:ds.z,yaw:ds.yaw,vx:ds.vx,vy:ds.vy,vz:ds.vz,idx:ds.idx,hits:ds.hits,t:ds.t,bat:ds.bat,ph:ds.ph,pk:ds.pk&&ds.pk.st,orb:ds.orb&&ds.orb.map(o=>o.got),done:DO.done,res:DO.res.innerText.slice(0,110)}),step:(dt,n)=>{for(let i=0;i<n;i++)droneFrame(dt,false)},go:i=>{gS('drone').unlocked=5;DO.go(i)}};
