/* ---------- membangun plaza ---------- */
function paverTex(){const t=textTex(256,256,(g,w,h)=>{const R=rnd(7);g.fillStyle='#c3b799';g.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=32,r++)for(let x=-(r%2)*32;x<w;x+=64){const j=(R()*14-7)|0;g.fillStyle=`rgb(${219+j},${206+j},${178+j})`;g.fillRect(x+1.5,y+1.5,61,29)}});t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
function buildPlaza(){
  const s=hub.sc=mkScene(0xbfe6f5,{fog:[52,104],shadow:21});hub.cam=new T3.PerspectiveCamera(34,1,1,170);
  const fl=(w,d,c,x,z,y=0)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,d),typeof c==='object'?c:mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;s.add(m);return m};
  fl(220,220,0x86b45f,0,0,-.05);
  const pv=(w,d,x,z)=>{const t=paverTex();t.repeat.set(w/5,d/5);fl(w,d,new T3.MeshToonMaterial({map:t,gradientMap:G3.grad}),x,z,0)};
  pv(60,72,0,6);
  // jalan aspal: tiga jalan + jalan tengah
  const st=new T3.Group();STREET.forEach((z,i)=>{const zz=i?z:16.6;st.add(box(57,.04,3.6,0x57534b,0,.01,zz,0))});st.add(box(3.4,.045,38,0x57534b,0,.01,-1.5,0));
  STREET.forEach((z,i)=>{const zz=i?z:16.6;for(let x=-27;x<=27;x+=2.4)if(Math.abs(x)>2.2)st.add(box(1.1,.02,.14,0xffd23f,x,.045,zz,0))});for(let z=-17;z<16;z+=2.4)if(!STREET.some(q=>Math.abs(q-z)<2.2))st.add(box(.14,.02,1.1,0xffd23f,0,.05,z,0));
  // jalur ke pintu
  GAMES.forEach(g=>{if(g.open)for(let i=0;i<2;i++)st.add(box(.24,.02,.55,0xff5a1f,g.dx,.045,g.dz+.75+i*.8,0))});
  // tepi & pagar tanaman di sela gedung
  [[-13.9],[13.9],[-27.2],[27.2]].forEach(([x])=>ROWZ.forEach(z=>{st.add(rbox(1.7,1.1,5.6,0x4b8b3b,x,.55,z,.3,.05));[-1.6,0,1.6].forEach(q=>st.add(sph(.18,[0xff5a1f,0xffd23f,0xffffff][Math.abs((x*3+q*2)|0)%3],x,1.14,z+q,.02)))}));
  [[-29.4,6,.8,72],[29.4,6,.8,72]].forEach(([x,z,w,d])=>st.add(box(w,.5,d,0xd8cdb4,x,.25,z)));st.add(box(59.6,.5,.8,0xd8cdb4,0,.25,-29.6),box(59.6,.5,.8,0xd8cdb4,0,.25,41.6));
  const TR=[[-26,24],[-22,33],[-26,37.5],[26,24],[22,33],[26,37.5],[-12.5,37.8],[12.5,37.8],[-33,10],[-34,-8],[-33,-24],[33,10],[34,-8],[33,-24],[-20,-34],[-7,-35],[7,-34],[20,-35],[-34,30],[34,30],[-12,45],[6,46],[22,45],[-26,46]];TR.forEach((p,i)=>st.add(tree3(p[0],p[1],1+((i*7)%5)*.1)));
  // lampu taman & bangku
  [[-8,20.5],[8,20.5],[-8,34],[8,34],[-14,20.5],[14,20.5]].forEach(([x,z])=>st.add(cyl(.09,.13,3.2,INK,x,1.6,z,10,0),box(.9,.18,.5,INK,x,3.2,z,0),box(.7,.12,.4,0xffe9a8,x,3.06,z,0)));
  [[-13,27,1],[13,27,-1]].forEach(([x,z,k])=>st.add(box(.8,.14,2.8,0xa8683a,x,.6,z),box(.12,.8,2.8,0xa8683a,x-k*.4,1.05,z),box(.6,.55,.2,INK,x,.28,z-1,0),box(.6,.55,.2,INK,x,.28,z+1,0)));
  // lapangan patung + lintasan garis
  const disc=cyl(8.6,8.8,.12,0xe8dcc0,SQ.x,.06,SQ.z,48);st.add(disc);
  const R1=new T3.Mesh(new T3.RingGeometry(5.35,5.85,64),mat(INK));R1.rotation.x=-Math.PI/2;R1.position.set(SQ.x,.135,SQ.z);R1.receiveShadow=true;s.add(R1);
  st.add(cyl(2,2.2,.9,0xa8a091,0,.55,SQ.z,28),cyl(2.1,2.1,.18,0xc9c2b2,0,1.05,SQ.z,28));
  s.add(bake(st));
  const tag=signPlane(2,.6,(g,w,h)=>{g.fillStyle='#1b1a17';g.fillRect(0,0,w,h);g.fillStyle='#ffd23f';g.textAlign='center';g.textBaseline='middle';fitText(g,'IQROBOTIC',w/2,h*.54,w-16,h*.6)},130);tag.position.set(0,.55,SQ.z+2.16);s.add(tag);
  // patung maskot IQ
  const m=new T3.Group();[-.42,.42].forEach(x=>m.add(cyl(.24,.28,.8,0x2b59c3,x,.4,0,12)));m.add(rbox(1.7,1.4,1.1,0x2b59c3,0,1.4,0,.28),rbox(.9,.56,.12,0xffffff,0,1.45,.56,.05,.03),rbox(2.1,1.6,1.3,0x2b59c3,0,3,0,.36),rbox(1.66,1.15,.2,0xffffff,0,3,.64,.09,0));
  [-.38,.38].forEach(x=>m.add(sph(.15,0x1d2b5e,x,3.12,.76,0)));m.add(box(.5,.1,.08,0x1d2b5e,0,2.72,.76,0),cyl(.05,.05,.5,INK,0,4.05,0,8,0),sph(.18,0xffc21a,0,4.35,0,.04),sph(.22,0xffc21a,-1.14,3,0),sph(.22,0xffc21a,1.14,3,0));
  const a1=grp(cyl(.14,.14,.9,0x2b59c3,0,.45,0,10),sph(.22,0xffc21a,0,1,0));a1.position.set(.95,1.75,0);a1.rotation.z=-.7;const a2=grp(cyl(.14,.14,.9,0x2b59c3,0,-.45,0,10),sph(.22,0xffc21a,0,-1,0));a2.position.set(-.95,1.8,0);a2.rotation.z=-.35;
  m.add(a2);m.add(a1);m.position.set(0,1.14,SQ.z);s.add(m);hub.wave=a1;const iq=signPlane(.8,.46,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1d2b5e';g.textAlign='center';g.textBaseline='middle';g.font=`${h*.8}px Bungee`;g.fillText('IQ',w/2,h*.55)},140);iq.position.set(0,1.45,.63);m.add(iq);
  // robot kecil pengikut garis
  const lf=grp(box(.8,.22,.55,0xff5a1f,0,.26,0,.03),box(.3,.12,.34,0x1f6b4a,-.05,.42,0,0),box(.4,.26,.12,INK,-.05,.18,.34,0),box(.4,.26,.12,INK,-.05,.18,-.34,0),sph(.07,0xff3b30,.42,.26,.14,0),sph(.07,0xff3b30,.42,.26,-.14,0));s.add(lf);hub.lf=lf;
  GAMES.forEach(b=>{const k=mkBuilding(b);b.grp3=k;s.add(k)});
  // gerbang depan
  const gt=new T3.Group();[-5.6,5.6].forEach(x=>gt.add(box(.9,4.6,.9,0xff5a1f,x,2.3,0),box(1.2,.4,1.2,INK,x,4.7,0,0)));gt.add(box(12.4,1.5,.5,INK,0,4.2,0,0));const gk=bake(gt);gk.position.set(0,0,40);s.add(gk);hub.gate=gk;
  // drone patroli dan daun
  hub.dr=mkDrone(0x2b59c3);hub.dr.g.scale.setScalar(1.6);s.add(hub.dr.g);
  hub.leaf=new T3.InstancedMesh(new T3.CircleGeometry(.13,5),new T3.MeshBasicMaterial({color:0x8fc262,side:T3.DoubleSide}),26);hub.leafs=Array.from({length:26},(_,i)=>({x:(Math.random()-.5)*34,y:Math.random()*7,z:(Math.random()-.5)*26,p:i}));s.add(hub.leaf);
  hub.ring=new T3.Mesh(new T3.RingGeometry(.9,1.12,32),glowMat(0xffd23f,.9));hub.ring.rotation.x=-Math.PI/2;hub.ring.visible=false;s.add(hub.ring);
  hub.q=mk(new T3.ConeGeometry(.75,1.3,4),new T3.ConeGeometry(.95,1.6,4),0xffd23f,0,8,0);hub.q.rotation.x=Math.PI;s.add(hub.q);
  [[0x2b59c3,'bulat','bola'],[0x23804a,'kotak','baling'],[0xe39a00,'tv','ganda'],[0xc92a26,'kotak','petir']].forEach(([c,h,a],i)=>{const P=mkAvatar({body:'#'+c.toString(16).padStart(6,'0'),head:h,ant:a,move:i%2?'roda':'rantai'});P.g.scale.setScalar(.78);s.add(P.g);const n={P,x:[-10,10,-6,14][i],z:[18,18,30,-.5][i],tx:0,tz:0,wait:i,walk:0,say:0,moving:false,lane:[0,0,0,1][i],blink:2};n.tx=n.x;n.tz=n.z;n.el=document.createElement('div');n.el.className='npcb';$('hub').append(n.el);hub.npc.push(n)});
  setAvatar()}
function setAvatar(){if(!hub.sc)return;if(hub.me)hub.sc.remove(hub.me.g);hub.me=mkAvatar(rpg().ava);hub.sc.add(hub.me.g);$('avname').textContent=(rpg().name||'KAMU').toUpperCase()}
const TIPS=['Halo! Sudah coba terbang dengan drone?','LED butuh resistor, lho!','Robotku ikut garis hitam.','Tamat satu game, dapat sertifikat!','Kumpulkan semua bintang!','Kota Mini cocok untuk pemula.','Ulangi bikin program pendek.','Jangan lupa kalibrasi sensor!'];

/* ---------- jalan & tabrakan ---------- */
const zone=z=>z>ROWZ[0]?0:z>ROWZ[1]?1:2;
function blocked(x,z){if(x<HB.x0||x>HB.x1||z<HB.z0||z>HB.z1)return true;for(const r of ROWZ)if(Math.abs(x)>2.3&&z<r+BD/2+.9&&z>r-BD/2-.9)return true;return Math.hypot(x-SQ.x,z-SQ.z)<2.8}
function route(tx,tz){tx=clamp(tx,HB.x0+.3,HB.x1-.3);tz=clamp(tz,HB.z0+.3,HB.z1-.3);if(blocked(tx,tz)&&Math.abs(tx)>2.3)for(const r of ROWZ)if(Math.abs(tz-r)<BD/2+1)tz=r+BD/2+1.2;
  const a=zone(av.z),b=zone(tz),p=[];if(a!==b){const z0=clamp(av.z,STREET[a]-3,a?STREET[a]+3:99);if(Math.abs(av.x)>1.6)p.push([0,a?STREET[a]:Math.max(16.6,Math.min(z0,18))]);p.push([0,b?STREET[b]:16.8])}
  p.push([tx,tz]);return p}
function goToGame(id){const g=gameOf(id);av.path=route(g.dx,g.dz);av.auto=g.open?id:null}
function hubTap(e,first){ac();hideHint();const ray=G3.ray(e,hub.cam).ray;
  if(first){let best=null,bd=1e9;const bx=new T3.Box3(),v=new T3.Vector3();for(const g of GAMES){bx.min.set(g.x-BW/2,0,g.z-BD/2);bx.max.set(g.x+BW/2,g.H+3,g.z+BD/2+1);if(ray.intersectBox(bx,v)){const d=v.distanceTo(hub.cam.position);if(d<bd){bd=d;best=g}}}
    if(best){goToGame(best.id);hub.tap={x:best.dx,z:best.dz,t:0};return}}
  const p=G3.floor(e,hub.cam);if(p){av.auto=null;av.path=route(p.x,p.z);if(first)hub.tap={x:p.x,z:p.z,t:0}}}
if(G3.ok){let dn=false,lx=0,ly=0,ld=0;G3.cv.addEventListener('pointerdown',e=>{if(screen!=='hub'||intro.on)return;dn=true;lx=e.clientX;ly=e.clientY;hubTap(e,true)});
  G3.cv.addEventListener('pointermove',e=>{if(!dn||screen!=='hub')return;const n=performance.now();if(Math.hypot(e.clientX-lx,e.clientY-ly)>14&&n-ld>90){ld=n;hubTap(e,false)}});addEventListener('pointerup',()=>dn=false);addEventListener('pointercancel',()=>dn=false)}
addEventListener('keydown',e=>{if(screen!=='hub'||intro.on||document.querySelector('.modal:not([hidden])'))return;const k=e.key.toLowerCase();keys[k]=true;
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){hideHint();e.preventDefault()}
  if((k==='enter'||k===' '||k==='e')&&hub.near&&hub.near.open&&(document.activeElement===document.body||!document.activeElement)){e.preventDefault();enterBld(hub.near)}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function hideHint(){$('hint').classList.add('gone');if(!S.seenHint){S.seenHint=true;save()}}
$('penter').onclick=()=>{if(hub.near&&hub.near.open)enterBld(hub.near)};
function enterBld(b){if(!b.open||av.enter)return;if(b.id!=='lab'&&b.id!=='ai'&&!G3.ok&&(b.id==='kota'||b.id==='drone')){alert3();return}av.auto=null;av.path=[];av.enter={b,t:0,fired:false};SFX.ok();$('prompt').hidden=true;if(!G3.ok){screenPrev=b.id;av.enter=null;goScreen(b.id)}}
function alert3(){$('quest').innerHTML='<b>PERANGKAT INI BELUM MENDUKUNG 3D</b><span>Game Lab Listrik, Studio Logika, dan Bengkel Garis tetap bisa dimainkan dari PETA GAME.</span>';$('hint').classList.add('gone')}
function hubUI(){pcardUI();netSync();if(!G3.ok){$('medal').innerHTML=STAR+'<span>'+totalStars()+'/'+maxStars()+'</span>';alert3();return}const q=questTarget();$('quest').innerHTML=q?`<b>MISI BERIKUTNYA</b><span>${q.t}</span>`:'<b>SEMUA SELESAI</b><span>Kamu sudah menamatkan Level 1 sampai '+BUKA+'!</span>';
  $('medal').innerHTML=STAR+'<span>'+totalStars()+'/'+maxStars()+'</span>';if(hub.sc)GAMES.forEach(b=>b.sign&&b.sign.userData.redraw((x,w,h)=>drawSign(x,w,h,b)))}
function hubReturn(){hub.near=null;const b=gameOf(screenPrev);if(b){av.x=b.dx;av.z=b.dz+1.2;av.dir=0;av.path=[];hub.zoom=.62;hub.cx=av.x;hub.cz=av.z;if(hub.sc)[...Array(6)].forEach((_,i)=>setTimeout(()=>hubDust(),i*60))}av.enter=null}
function hubDust(){const[x,y]=G3.toScreen(av.x,.1,av.z,hub.cam);burst(x,y,{n:2,col:['#cdbf9e','#e8dcc0'],sp:46,size:4,g:-10,life:.5})}

/* ---------- pembuka ---------- */
function introStart(){let li=0;const w=t=>t.split(' ').map(q=>`<i class="wd">${[...q].map(c=>`<span style="--i:${li++}">${c}</span>`).join('')}</i>`).join('');$('t1').innerHTML=w('IQ ROBOTIK');$('t2').innerHTML=w('PARK');$('intro').hidden=false;introPlayers()}
function hubUpdate(dt){
  hubT+=dt;const t=hubT,s=hub.sc;if(!s)return;
  GAMES.forEach(b=>{b.tick&&b.tick(t,dt);b.grp3.visible=intro.on||!(b.z>av.z+3&&b.z<av.z+19)});// gedung yang menghalangi kamera disembunyikan
hub.wave.rotation.z=-.7+Math.sin(t*3)*.18;
  const la=-t*.55;hub.lf.position.set(SQ.x+Math.cos(la)*5.6,.12,SQ.z+Math.sin(la)*5.6);hub.lf.rotation.y=-la+Math.PI/2;
  hub.dr.g.position.set(Math.sin(t*.16)*20,8.5+Math.sin(t)*.4,10+Math.cos(t*.16)*17);hub.dr.g.rotation.y=t*.16-Math.PI/2+Math.PI;hub.dr.props.forEach(p=>p.rotation.y+=dt*32);
  const M=new T3.Matrix4(),E=new T3.Object3D();hub.leafs.forEach((l,i)=>{l.y-=dt*.7;l.x+=Math.sin(t+l.p)*dt*.7;if(l.y<0){l.y=6+Math.random()*3;l.x=(Math.random()-.5)*34;l.z=(Math.random()-.5)*26}E.position.set(hub.cx+l.x,l.y,hub.cz+l.z);E.rotation.set(t*1.6+l.p,t+l.p,0);E.updateMatrix();hub.leaf.setMatrixAt(i,E.matrix)});hub.leaf.instanceMatrix.needsUpdate=true;
  // robot warga
  hub.npc.forEach(n=>{n.wait-=dt;const d=Math.hypot(n.tx-n.x,n.tz-n.z);n.moving=d>.15;if(n.moving){n.x+=(n.tx-n.x)/d*1.9*dt;n.z+=(n.tz-n.z)/d*1.9*dt;n.walk+=dt*11;n.P.g.rotation.y=Math.atan2(n.tx-n.x,n.tz-n.z)}else if(n.wait<0){n.wait=2+Math.random()*4;n.tx=(Math.random()-.5)*48;n.tz=n.lane?STREET[1]+(Math.random()-.5)*2:16+Math.random()*2.4}
    n.blink-=dt;if(n.blink<-.12)n.blink=2+Math.random()*3;n.P.g.position.set(n.x,0,n.z);animAvatar(n.P,n,dt);const nr=Math.hypot(n.x-av.x,n.z-av.z)<9;if(n.say>0)n.say-=dt;else if(nr&&!intro.on&&Math.random()<dt*.1){n.say=3.4;n.el.textContent=TIPS[Math.random()*TIPS.length|0]}});
  hub.gate.visible=intro.on||av.z<17;
  if(intro.on){const k=t*.06;hub.cam.position.set(Math.sin(k)*46,27,8+Math.cos(k)*46);hub.cam.lookAt(0,0,4);sunAt(s,0,14);hub.me.g.position.set(av.x,0,av.z);return}
  // gerak pemain
  let dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),dz=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);av.moving=false;
  if(av.enter){const E2=av.enter;E2.t+=dt;av.x+=(E2.b.dx-av.x)*Math.min(1,dt*7);av.z+=(E2.b.dz-2.2-av.z)*Math.min(1,dt*4.5);av.dir=Math.PI;av.moving=true;av.walk+=dt*13;hub.zoom+=(.42-hub.zoom)*Math.min(1,dt*4);if(E2.t>.6&&!E2.fired){E2.fired=true;screenPrev=E2.b.id;goScreen(E2.b.id)}}
  else{hub.zoom+=(1-hub.zoom)*Math.min(1,dt*(intro.sweep>=0?1.6:3.2));
    if(dx||dz){av.path=[];av.auto=null}
    else if(av.path.length){const[p,q]=av.path[0],d=Math.hypot(p-av.x,q-av.z);if(d<.16){av.path.shift();if(!av.path.length&&av.auto){const g=gameOf(av.auto);if(Math.hypot(g.dx-av.x,g.dz-av.z)<1)enterBld(g)}}else{dx=(p-av.x)/d;dz=(q-av.z)/d;if(d<.4){dx*=.6;dz*=.6}}}
    if(dx||dz){const l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l}const sp=8.2*dt;let ok=false;for(const a of [0,.5,-.5,1,-1,1.5,-1.5]){const c=Math.cos(a),k=Math.sin(a),ex=dx*c-dz*k,ez=dx*k+dz*c;if(!blocked(av.x+ex*sp,av.z+ez*sp)){av.x+=ex*sp;av.z+=ez*sp;dx=ex;dz=ez;ok=true;break}}
      if(ok){av.moving=true;av.walk+=dt*13;const w=Math.atan2(dx,dz);let k=w-av.dir;k=Math.atan2(Math.sin(k),Math.cos(k));av.dir+=k*Math.min(1,dt*13);av.stepT-=dt;if(av.stepT<=0){av.stepT=.26;SFX.step();hubDust()}av.stuck=0}else{av.stuck=(av.stuck||0)+dt;if(av.stuck>.3){av.path=[];av.auto=null}}}}
  av.blink-=dt;if(av.blink<-.12)av.blink=2+Math.random()*3;
  hub.me.g.position.set(av.x,0,av.z);hub.me.g.rotation.y=av.dir;animAvatar(hub.me,av,dt);
  let nb=null;for(const g of GAMES)if(Math.hypot(av.x-g.dx,av.z-g.dz)<2.6)nb=g;
  if(nb!==hub.near&&!av.enter){hub.near=nb;const p=$('prompt');if(nb){p.hidden=false;$('pname').textContent=nb.n;$('pdesc').textContent=`Level ${nb.lv}${nb.kls?' · '+nb.kls:''} · ${nb.sub}${nb.open?(R=>R?` · Nilai ${R.v}`:'')(nlGame(nb)):' · masih terkunci'}`;p.classList.toggle('locked',!nb.open);$('penter').hidden=!nb.open;SFX[nb.open?'ok':'tick']()}else p.hidden=true}
  // kamera
  const asp=innerWidth/innerHeight,far=(asp<1?1.28:asp<1.4?1.1:1)*hub.zoom;hub.cx+=(clamp(av.x,-22,22)-hub.cx)*Math.min(1,dt*5);hub.cz+=(av.z-hub.cz)*Math.min(1,dt*5);
  if(intro.sweep>=0){intro.sweep+=dt;const k=Math.min(1,intro.sweep/1.9),e=1-Math.pow(1-k,3),c=hub.cam.position;const tx=hub.cx,ty=15.5*far,tz=hub.cz+18.5*far;c.set(c.x+(tx-c.x)*e*.14+0,c.y+(ty-c.y)*e*.14,c.z+(tz-c.z)*e*.14);if(k>=1&&Math.hypot(c.x-tx,c.y-ty,c.z-tz)<.4)intro.sweep=-1}
  else hub.cam.position.set(hub.cx,15.5*far,hub.cz+18.5*far);
  hub.cam.lookAt(hub.cx,1.2,hub.cz-2.2*far);sunAt(s,hub.cx,hub.cz-3);
  if(hub.tap){hub.tap.t+=dt;const k=hub.tap.t/.6;hub.ring.visible=k<1;hub.ring.position.set(hub.tap.x,.16,hub.tap.z);hub.ring.scale.setScalar(.5+k);if(k>=1)hub.tap=null}
  const q=questTarget();hub.q.visible=!!q;if(q){const g=gameOf(q.id);hub.q.position.set(g.x-3.9,g.H+3.2+Math.sin(t*4)*.3,g.z+BD/2);hub.q.rotation.y=t*2}}
function hubDraw(){if(!hub.sc)return;G3.render(hub.sc,hub.cam);const on=!intro.on&&!av.enter;
  const lab=(el,x,y,z,show)=>{const p=show?G3.toScreen(x,y,z,hub.cam):null;const v=p&&p[2]&&p[0]>-40&&p[0]<innerWidth+40&&p[1]>40&&p[1]<innerHeight;el.style.display=v?'':'none';if(v)el.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`};
  lab($('avname'),av.x,3.35,av.z,on);hub.npc.forEach(n=>lab(n.el,n.x,2.7,n.z,on&&n.say>0));
  const q=on?questTarget():null,ar=$('qarrow');if(q){const g=gameOf(q.id),p=G3.toScreen(g.x,3,g.z+3,hub.cam),W2=innerWidth,H2=innerHeight,out=p[0]<30||p[0]>W2-30||p[1]<70||p[1]>H2-30||!p[2];ar.style.display=out?'':'none';if(out){const vx=g.x-av.x,vz=g.dz-av.z,a=Math.atan2(vz,vx);ar.style.transform=`translate(${clamp(W2/2+Math.cos(a)*W2*.42,34,W2-34)}px,${clamp(H2/2+Math.sin(a)*H2*.36,110,H2-110)}px) rotate(${a}rad)`}}else ar.style.display='none'}
