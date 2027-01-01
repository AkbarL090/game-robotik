/* =====================================================================
   LINE FOLLOWER — Bengkel Garis
   ===================================================================== */
const LEVELS=[
  {id:1,name:'Oval Pertama',track:'oval',floor:'white',sensors:2,calib:false,memory:false,t3:9.5,t2:13.5,
   note:'Rakit robotmu, lalu ajari ia menyusuri garis hitam satu putaran penuh.'},
  {id:2,name:'Lantai Kayu',track:'wave',floor:'wood',sensors:2,calib:true,memory:false,t3:10,t2:14.5,
   note:'Lantai kayu lebih gelap dari kertas putih. Apakah sensormu masih bisa membedakan garis dan lantai?'},
  {id:3,name:'Siku 90°',track:'square',floor:'white',sensors:3,calib:false,memory:false,t3:11.5,t2:16.5,
   note:'Pasang sensor ketiga di tengah. Tikungan siku butuh belok tajam: coba satu roda mundur.'},
  {id:4,name:'Sirkuit Juara',track:'circuit',floor:'mat',sensors:3,calib:false,memory:true,t3:14,t2:20,
   note:'Di tikungan jepit, semua sensor kehilangan garis. Nyalakan ingatan supaya robot tahu harus belok ke mana.'}
];
const W=900,H=560,ac2=$('arena'),ctx=ac2.getContext('2d'),bench=$('bench');
let L=LEVELS[0],path=[],plen=0,trackImg=null,trackPix=null,floorMin=0,lineMax=0;
let stage='build',robot=null,running=false,ghost=null,result=null,fx=null;

/* ---------- tracks ---------- */
function resample(P,step){const C=[0];for(let i=1;i<=P.length;i++){const a=P[i-1],b=P[i%P.length];C.push(C[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const tot=C[P.length],n=Math.floor(tot/step),out=[];let j=0;
  for(let k=0;k<n;k++){const s=k*tot/n;while(C[j+1]<s)j++;const a=P[j],b=P[(j+1)%P.length],u=(s-C[j])/((C[j+1]-C[j])||1);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}
  return{pts:out,len:tot}}
function catmull(P,seg){const out=[],n=P.length;for(let i=0;i<n;i++){const p0=P[(i-1+n)%n],p1=P[i],p2=P[(i+1)%n],p3=P[(i+2)%n];
  for(let k=0;k<seg;k++){const t=k/seg,t2=t*t,t3=t2*t;out.push([0,1].map(d=>.5*((2*p1[d])+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3)))}}return out}
function fillet(P,r){const out=[],n=P.length;for(let i=0;i<n;i++){const a=P[(i-1+n)%n],v=P[i],b=P[(i+1)%n];
  const la=Math.hypot(v[0]-a[0],v[1]-a[1]),lb=Math.hypot(b[0]-v[0],b[1]-v[1]),p=[v[0]+(a[0]-v[0])/la*r,v[1]+(a[1]-v[1])/la*r],q=[v[0]+(b[0]-v[0])/lb*r,v[1]+(b[1]-v[1])/lb*r];
  for(let k=0;k<=10;k++){const t=k/10,u=1-t;out.push([u*u*p[0]+2*u*t*v[0]+t*t*q[0],u*u*p[1]+2*u*t*v[1]+t*t*q[1]])}}return out}
function genTrack(kind){
  let P=[],start;
  if(kind==='oval'){for(let i=0;i<720;i++){const t=i/720*Math.PI*2;P.push([450+300*Math.cos(t),280+175*Math.sin(t)])}start=[450,455]}
  else if(kind==='wave'){for(let i=0;i<900;i++){const t=i/900*Math.PI*2,r=1+.11*Math.sin(4*t);P.push([450+300*r*Math.cos(t),280+168*r*Math.sin(t)])}start=[450,450]}
  else if(kind==='square'){P=fillet([[150,100],[750,100],[750,300],[530,300],[530,460],[150,460]],18);start=[340,460]}
  else{P=catmull([[140,300],[160,120],[330,90],[455,260],[520,90],[790,110],[810,290],[760,470],[590,470],[470,330],[410,470],[180,470]],40);start=[150,330]}
  const r=resample(P,3);let pts=r.pts,bi=0,bd=1e9;pts.forEach((p,i)=>{const d=(p[0]-start[0])**2+(p[1]-start[1])**2;if(d<bd){bd=d;bi=i}});
  pts=pts.slice(bi).concat(pts.slice(0,bi));
  // run direction: for square go left-ward along bottom edge? keep natural order but ensure consistent
  return{pts,len:r.len,join:kind==='square'?'miter':'round'};
}
function buildTrack(){
  const T=genTrack(L.track);path=T.pts;plen=T.len;
  const oc=document.createElement('canvas');oc.width=W;oc.height=H;const g=oc.getContext('2d'),R=rnd(L.id*31);
  if(L.floor==='white'){g.fillStyle='#f2efe7';g.fillRect(0,0,W,H);g.strokeStyle='#e2ddd1';g.lineWidth=1;for(let x=30;x<W;x+=30){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=30;y<H;y+=30){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}
  else if(L.floor==='wood'){g.fillStyle='#8f6c46';g.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=70){g.fillStyle=R()>.5?'#93704a':'#8a6843';g.fillRect(0,y,W,70);
      g.strokeStyle='#86643f';g.lineWidth=1.5;for(let k=0;k<6;k++){const yy=y+8+R()*54;g.beginPath();g.moveTo(0,yy);for(let x=0;x<=W;x+=60)g.lineTo(x,yy+Math.sin(x*.01+k)*3);g.stroke()}
      g.fillStyle='#7a5a37';g.fillRect(0,y,W,2);const sx=R()*W;g.fillRect(sx,y,2,70)}}
  else{g.fillStyle='#a7b8a3';g.fillRect(0,0,W,H);g.strokeStyle='#97aa93';g.lineWidth=2;for(let x=45;x<W;x+=45){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=45;y<H;y+=45){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}
  g.strokeStyle='#151412';g.lineWidth=18;g.lineJoin=T.join;g.lineCap='round';g.beginPath();path.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();
  // start gate flags beside the line (not on it, so sensors aren't fooled)
  const a=heading(0),nx=Math.sin(a),ny=-Math.cos(a);
  [1,-1].forEach(s=>{for(let k=0;k<3;k++){g.fillStyle=k%2?'#ffffff':'#ff5a1f';g.fillRect(path[0][0]+nx*s*(16+k*7)-3.5,path[0][1]+ny*s*(16+k*7)-3.5,7,7)}});
  trackImg=oc;trackPix=g.getImageData(0,0,W,H).data;
  // measure true floor/line reflectance for calibration validation
  floorMin=100;lineMax=0;const R2=rnd(99);
  for(let i=0;i<1800;i++){const x=20+R2()*(W-40),y=20+R2()*(H-40);const d=distPath(x,y);if(d>15){floorMin=Math.min(floorMin,readRaw(x,y))}}
  for(let i=0;i<path.length;i+=4){lineMax=Math.max(lineMax,readRaw(path[i][0],path[i][1]))}
}
function heading(i){const a=path[i%path.length],b=path[(i+6)%path.length];return Math.atan2(b[1]-a[1],b[0]-a[0])}
function distPath(x,y){let m=1e9;for(let i=0;i<path.length;i+=2){const d=(path[i][0]-x)**2+(path[i][1]-y)**2;if(d<m)m=d}return Math.sqrt(m)}
function lum(x,y){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return 90;const i=(y*W+x)*4;return(trackPix[i]*.299+trackPix[i+1]*.587+trackPix[i+2]*.114)/2.55}
function readRaw(x,y){return(lum(x,y)+lum(x+2,y)+lum(x-2,y)+lum(x,y+2)+lum(x,y-2))/5}
function readSensor(x,y){return clamp(readRaw(x,y)+(Math.random()*3-1.5),0,100)}

/* ---------- robot config ---------- */
const OFFS={2:[12,-12],3:[16,0,-16]};
function slots(){
  const n=S.n,sx=n===2?[296,344]:[288,320,352];
  const s=[
    {id:'brain',k:'brain',x:320,y:205},{id:'bat',k:'bat',x:320,y:300},
    {id:'motorL',k:'motor',x:254,y:222},{id:'motorR',k:'motor',x:386,y:222},
    {id:'wheelL',k:'wheel',x:214,y:222,need:'motorL'},{id:'wheelR',k:'wheel',x:426,y:222,need:'motorR'},
    {id:'caster',k:'caster',x:320,y:345}];
  sx.forEach((x,i)=>s.push({id:'s'+i,k:'sensor',x,y:96}));
  return s;
}
const PARTS={
  brain:{n:'Papan otak',f:'Papan otak (mikrokontroler) membaca sensor ratusan kali per detik, lalu memerintah motor.'},
  bat:{n:'Baterai',f:'Baterai memberi energi untuk otak dan motor. Ditaruh rendah di belakang supaya robot stabil.'},
  motor:{n:'Motor DC',f:'Motor DC bergigi memutar roda. Tiap sisi punya motor sendiri, jadi kiri dan kanan bisa beda kecepatan.'},
  wheel:{n:'Roda',f:'Roda dipasang di poros motor. Belok terjadi kalau roda kiri dan kanan berputar beda kecepatan.'},
  caster:{n:'Roda bebas',f:'Roda bebas (caster) di belakang hanya menyangga. Ia ikut ke mana pun robot bergerak.'},
  sensor:{n:'Sensor IR',f:'Sensor IR memancarkan cahaya inframerah. Lantai terang memantulkan banyak, garis hitam menyerap.'}
};
function partSVG(k,lit){
  switch(k){
    case'brain':return`<rect x="-46" y="-32" width="92" height="64" fill="#1f6b4a" stroke="#0d3322" stroke-width="3"/><rect x="-16" y="-12" width="32" height="24" fill="#1b1a17"/>${[...Array(7)].map((_,i)=>`<rect x="${-36+i*10}" y="-28" width="5" height="7" fill="#d9c27a"/><rect x="${-36+i*10}" y="21" width="5" height="7" fill="#d9c27a"/>`).join('')}<circle cx="32" cy="-12" r="5" fill="${lit?'#7CFF6B':'#24402a'}" class="led"/><text x="0" y="5" text-anchor="middle" font-family="Bungee" font-size="10" fill="#ffd23f">IQ</text>`;
    case'bat':return`<rect x="-40" y="-15" width="80" height="30" fill="#1b1a17"/><rect x="-36" y="-11" width="34" height="22" fill="#2f6fb0"/><rect x="2" y="-11" width="34" height="22" fill="#2f6fb0"/><rect x="-36" y="-11" width="8" height="22" fill="#c7cdd3"/><rect x="28" y="-11" width="8" height="22" fill="#c7cdd3"/>`;
    case'motor':return`<rect x="-17" y="-27" width="34" height="54" fill="#f2c230" stroke="#8a6a0b" stroke-width="3"/><rect x="-11" y="-20" width="22" height="16" fill="#e0ab12"/><circle cx="0" cy="12" r="6" fill="#fff" stroke="#8a6a0b" stroke-width="2"/>`;
    case'wheel':return`<rect x="-12" y="-42" width="24" height="84" rx="5" fill="#1b1a17"/>${[...Array(9)].map((_,i)=>`<rect x="-12" y="${-38+i*9}" width="24" height="3" fill="#3d3a33"/>`).join('')}<rect x="-5" y="-14" width="10" height="28" fill="#f2c230"/>`;
    case'caster':return`<circle r="13" fill="#c7cdd3" stroke="#5b6670" stroke-width="3"/><circle cx="-4" cy="-4" r="4" fill="#fff"/>`;
    case'sensor':return`<rect x="-13" y="-16" width="26" height="32" fill="#1d3f8f" stroke="#0e2150" stroke-width="2"/><circle cx="0" cy="-6" r="5" fill="#e8f0ff"/><circle cx="0" cy="7" r="5" fill="#111"/><circle cx="9" cy="-12" r="2.5" fill="${lit?'#ff3b30':'#4a1512'}"/>`;
  }
}
function iconSVG(k){const box={brain:'-50 -36 100 72',bat:'-44 -24 88 48',motor:'-30 -30 60 60',wheel:'-46 -46 92 92',caster:'-22 -18 44 36',sensor:'-24 -20 48 40'}[k];return`<svg viewBox="${box}">${partSVG(k,false)}</svg>`}
const filled=id=>!!S.parts[id];
function robotReady(){return S.n===L.sensors&&slots().every(s=>filled(s.id))}
function remaining(k){return slots().filter(s=>s.k===k&&!filled(s.id)).length}
function ensureSensors(){
  if(S.n<L.sensors){const p=S.parts,o0=p.s0,o1=p.s1;S.n=3;p.s0=o0;p.s1=false;p.s2=o1;S.booted=false;save()}
}

/* ---------- bench (assembly) ---------- */
let dragK=null,ghostEl=null,lastPlaced=null;
function renderBench(withTray=true){
  const ready=robotReady(),booted=ready&&S.booted;
  let s=`<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#2f6a52" stroke-width="1"/></pattern></defs>
  <rect width="640" height="400" fill="#20483a"/><rect width="640" height="400" fill="url(#grid)"/>
  <g stroke="#3f8a6b" stroke-width="2"><path d="M0 40H640M0 360H640M40 0V400M600 0V400"/></g>
  <text x="18" y="390" font-family="Bungee" font-size="12" fill="#3f8a6b">MEJA RAKIT · DEPAN ROBOT ↑</text>
  <path d="M262 108 L378 108 L404 150 L404 318 L370 360 L270 360 L236 318 L236 150 Z" fill="#5c6f80" fill-opacity=".55" stroke="#b7c3cf" stroke-width="3"/>
  ${[[260,140],[380,140],[260,330],[380,330]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#20483a" stroke="#b7c3cf" stroke-width="2"/>`).join('')}
  <rect x="${S.n===2?272:262}" y="86" width="${S.n===2?96:116}" height="8" fill="#9aa5b0"/><rect x="314" y="92" width="12" height="20" fill="#9aa5b0"/>`;
  if(booted)s+=wires();
  slots().forEach(sl=>{
    if(filled(sl.id))s+=`<g transform="translate(${sl.x} ${sl.y})"><g class="${lastPlaced===sl.id?'snapin':''}">${ex25(partSVG(sl.k,booted),{wheel:10,motor:8,bat:8}[sl.k]||6)}</g></g>`;
    else{const lock=sl.need&&!filled(sl.need),want=dragK===sl.k&&!lock;
      const bb={brain:[96,68],bat:[84,34],motor:[38,58],wheel:[28,88],caster:[30,30],sensor:[30,36]}[sl.k];
      s+=`<g transform="translate(${sl.x} ${sl.y})" opacity="${lock?.3:1}"><rect x="${-bb[0]/2}" y="${-bb[1]/2}" width="${bb[0]}" height="${bb[1]}" fill="${want?'#ffd23f33':'none'}" stroke="${want?'#ffd23f':'#cfe8dc'}" stroke-width="${want?3:2}" stroke-dasharray="6 5"><animate attributeName="stroke-dashoffset" from="0" to="-22" dur="${want?.6:2}s" repeatCount="indefinite"/></rect></g>`}
  });
  bench.innerHTML=s;lastPlaced=null;
  if(withTray)renderTray();
  $('boot').disabled=!ready||booted;$('boot').textContent=booted?'ROBOT MENYALA ✓':'NYALAKAN ROBOT';
}
function wires(){
  const w=[['#d8332f',`M320 172 C320 140 ${S.n===2?296:288} 140 ${S.n===2?296:288} 112`],['#1b1a17',`M300 205 C280 205 272 222 270 222`],['#1b1a17',`M340 205 C360 205 368 222 370 222`],['#d8332f',`M320 285 L320 238`]];
  if(S.n===3)w.push(['#e9b40f','M320 172 L320 112']);
  w.push(['#2f6fb0',`M330 172 C330 140 ${S.n===2?344:352} 140 ${S.n===2?344:352} 112`]);
  return w.map((x,i)=>`<path class="wire" style="animation-delay:${i*.12}s" stroke="${x[0]}" d="${x[1]}"/>`).join('');
}
function renderTray(){
  const kinds=['brain','bat','motor','wheel','caster','sensor'];
  $('tray').innerHTML=kinds.map(k=>{const r=remaining(k);return`<button class="bin ${r?'':'empty'}" data-k="${k}" ${r?'':'aria-disabled="true"'} aria-label="${PARTS[k].n}, sisa ${r}">${iconSVG(k)}<span>${PARTS[k].n}${r>1?' ×'+r:''}</span></button>`}).join('');
}
function svgPoint(cx,cy){const p=bench.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(bench.getScreenCTM().inverse())}
function tryPlace(k,pt){
  // pt null => auto place
  let cand=slots().filter(s=>s.k===k&&!filled(s.id));
  if(!cand.length)return;
  const ready=cand.filter(s=>!s.need||filled(s.need));
  if(pt){
    const near=slots().map(s=>({s,d:Math.hypot(s.x-pt.x,s.y-pt.y)})).sort((a,b)=>a.d-b.d)[0];
    if(!near||near.d>70){SFX.click();return}
    const s=near.s;
    if(s.k!==k){factMsg(`Itu tempat untuk ${PARTS[s.k].n.toLowerCase()}.`,true);return}
    if(filled(s.id)){factMsg('Tempat itu sudah terisi.',true);return}
    if(s.need&&!filled(s.need)){factMsg('Pasang motor dulu. Roda menempel di poros motor.',true);return}
    place(s);return;
  }
  if(!ready.length){factMsg('Pasang motor dulu. Roda menempel di poros motor.',true);return}
  place(ready[0]);
}
function place(s){S.parts[s.id]=true;S.booted=false;lastPlaced=s.id;save();SFX.snap();factMsg(PARTS[s.k].f);renderBench()}
function factMsg(t,bad){const f=$('fact');f.textContent=t;f.style.color=bad?'#a3201c':'';if(bad){SFX.bad();f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}}
$('tray').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.bin');if(!b||b.classList.contains('empty'))return;ac();
  const k=b.dataset.k,sx=e.clientX,sy=e.clientY;let moved=false;b.setPointerCapture(e.pointerId);SFX.pick();
  const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;dragK=k;ghostEl=document.createElement('div');ghostEl.className='ghost';ghostEl.innerHTML=iconSVG(k);document.body.appendChild(ghostEl);renderBench(false);b.classList.add('want')}
    if(ghostEl){ghostEl.style.left=ev.clientX+'px';ghostEl.style.top=ev.clientY+'px'}};
  const up=ev=>{b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);
    if(ghostEl){ghostEl.remove();ghostEl=null;dragK=null;const r=bench.getBoundingClientRect();
      if(ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom)tryPlace(k,svgPoint(ev.clientX,ev.clientY));renderBench()}
    else tryPlace(k,null)};
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
});
$('tray').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.bin')){e.preventDefault();const b=e.target.closest('.bin');if(!b.classList.contains('empty'))tryPlace(b.dataset.k,null)}});
$('tray').addEventListener('click',e=>{if(e.detail===0){/* keyboard handled */}});
$('boot').onclick=()=>{S.booted=true;save();SFX.boot();renderBench();factMsg('Kabel tersambung. Robot hidup!');
  setTimeout(()=>{if(stage==='build')setStage(L.calib&&!S.cal[L.id]?'cal':'prog')},1300)};

/* ---------- calibration ---------- */
let seen={f:[100,0],l:[100,0]},dragging=false;
function renderCal(){
  $('th').value=S.th;$('thv').textContent=S.th;
  const names=S.n===2?['Kiri','Kanan']:['Kiri','Tengah','Kanan'];
  $('meters').innerHTML=names.map((n,i)=>`<div class="meter"><span>${n}</span><div class="mbar"><i id="mb${i}"></i><b id="mt${i}"></b></div><span class="mled" id="ml${i}"></span></div>`).join('');
  $('calMsg').textContent='Seret robot melintasi garis dan lantai. Amati angkanya.';$('calMsg').style.color='';
  updSeen();updMeters();
}
function updSeen(){$('seenF').textContent=seen.f[0]>seen.f[1]?'—':Math.round(seen.f[0])+'–'+Math.round(seen.f[1]);$('seenL').textContent=seen.l[0]>seen.l[1]?'—':Math.round(seen.l[0])+'–'+Math.round(seen.l[1])}
function updMeters(){
  if(!robot)return;const sp=sensorPos(robot);
  sp.forEach((p,i)=>{const v=readSensor(p[0],p[1]),on=v<S.th,mb=$('mb'+i);if(!mb)return;mb.style.width=v+'%';mb.style.background=on?'#c92a26':'#555';$('mt'+i).style.left=S.th+'%';$('ml'+i).classList.toggle('on',on);
    if(dragging){const d=distPath(p[0],p[1]);if(d>16){seen.f[0]=Math.min(seen.f[0],v);seen.f[1]=Math.max(seen.f[1],v)}else if(d<4){seen.l[0]=Math.min(seen.l[0],v);seen.l[1]=Math.max(seen.l[1],v)}}});
  if(dragging)updSeen();
}
$('th').oninput=e=>{S.th=+e.target.value;$('thv').textContent=S.th;save();updMeters();drawArena();SFX.tick()};
$('calOk').onclick=()=>{
  const m=$('calMsg');
  if(seen.f[0]>seen.f[1]||seen.l[0]>seen.l[1]){m.textContent='Belum cukup data. Seret robot sampai sensornya pernah di atas garis dan di atas lantai.';m.style.color='#a3201c';SFX.bad();return}
  if(S.th>=floorMin-2){m.textContent=`Ambang ${S.th} terlalu tinggi. Lantai terbaca serendah ${Math.round(floorMin)}, jadi lantai akan dikira garis.`;m.style.color='#a3201c';SFX.bad();return}
  if(S.th<=lineMax+2){m.textContent=`Ambang ${S.th} terlalu rendah. Garis terbaca setinggi ${Math.round(lineMax)}, jadi garis tidak terdeteksi.`;m.style.color='#a3201c';SFX.bad();return}
  S.cal[L.id]=true;save();SFX.ok();m.style.color='#1d6b3c';m.textContent=`Pas! Ambang ${S.th} berada di antara garis (≤${Math.round(lineMax)}) dan lantai (≥${Math.round(floorMin)}).`;
  setTimeout(()=>{if(stage==='cal')setStage('prog')},1400);
};
function canvasPt(e){if(G3.ok){const p=G3.floor(e,LF3.cam,.02);return p?[p.x*100+450,p.z*100+280]:[450,280]}const r=ac2.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
[ac2,G3.cv].forEach(cv=>{if(!cv)return;
  cv.addEventListener('pointerdown',e=>{if(screen!=='lf'||stage!=='cal')return;ac();dragging=true;try{cv.setPointerCapture(e.pointerId)}catch(x){}moveBot(e)});
  cv.addEventListener('pointermove',e=>{if(dragging)moveBot(e)});cv.addEventListener('pointerup',()=>{dragging=false});cv.addEventListener('pointercancel',()=>{dragging=false})});
function moveBot(e){const[x,y]=canvasPt(e),f=34;robot.x=clamp(x-Math.cos(robot.a)*f,10,W-10);robot.y=clamp(y-Math.sin(robot.a)*f,10,H-10);updMeters();drawArena()}

/* ---------- program (rules) ---------- */
function combos(n){const out=[];for(let i=0;i<1<<n;i++)out.push(Array.from({length:n},(_,k)=>i>>(n-1-k)&1));
  const order=n===2?['00','10','01','11']:['010','110','100','011','001','000','111','101'];return order.map(k=>k.split('').map(Number))}
const keyOf=b=>b.join('');
function rule(k){const R=S.rules[S.n]||(S.rules[S.n]={});if(!R[k])R[k]=[60,60];return R[k]}
function picto(bits){
  const n=bits.length,xs=n===2?[26,46]:[20,36,52],k=keyOf(bits);
  let line='';
  const band=x=>`<rect x="${x-6}" y="0" width="12" height="44" fill="#151412"/>`;
  const map2={'00':band(36),'10':band(26),'01':band(46),'11':'<rect x="0" y="22" width="72" height="12" fill="#151412"/>'};
  const map3={'010':band(36),'100':band(20),'001':band(52),'110':band(28),'011':band(44),'111':'<rect x="0" y="22" width="72" height="12" fill="#151412"/>','101':band(20)+band(52),'000':'<text x="36" y="20" text-anchor="middle" font-family="Bungee" font-size="16" fill="#b9a77f">?</text>'};
  line=(n===2?map2:map3)[k];
  return`<svg width="72" height="48" viewBox="0 0 72 48" aria-hidden="true"><rect width="72" height="48" fill="#fff"/>${line}<path d="M12 48 L16 34 H56 L60 48Z" fill="#ff5a1f" stroke="#1b1a17" stroke-width="2"/><rect x="${xs[0]-6}" y="26" width="${xs[n-1]-xs[0]+12}" height="5" fill="#9aa5b0"/>${xs.map((x,i)=>`<circle cx="${x}" cy="28" r="5" fill="${bits[i]?'#ff3b30':'#fff'}" stroke="#1b1a17" stroke-width="2"/>`).join('')}</svg>`;
}
function preview(Lv,Rv){
  let x=26,y=40,h=0;const pts=[[x,y]],SP=48,B=14;
  for(let i=0;i<35;i++){const dt=.02,v=SP*(Lv+Rv)/200,w=SP*(Lv-Rv)/100/B;h+=w*dt;x+=Math.sin(h)*v*dt;y-=Math.cos(h)*v*dt;pts.push([x,y])}
  const e=pts[pts.length-1],ax=Math.sin(h),ay=-Math.cos(h);
  const arrow=`M${e[0]+ax*6} ${e[1]+ay*6} L${e[0]-ay*4-ax*2} ${e[1]+ax*4-ay*2} L${e[0]+ay*4-ax*2} ${e[1]-ax*4-ay*2}Z`;
  return`<svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><rect width="52" height="52" fill="#22201c"/><path d="M${pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')}" stroke="#ffd23f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${arrow}" fill="#ffd23f"/><rect x="21" y="38" width="10" height="8" fill="#ff5a1f"/></svg>`;
}
function wordOf(v){return v>0?'maju '+v:v<0?'mundur '+(-v):'diam'}
function memOK(){return S.n===3&&(L.memory||S.unlocked>=4)}
function renderLfProg(){
  $('spd').value=S.spd;$('spdv').textContent=S.spd;
  $('rules').innerHTML=combos(S.n).map(b=>{const k=keyOf(b),r=rule(k);
    return`<div class="rule" id="r${k}"><div>${picto(b)}</div><div>
      <div class="wheel"><span>Kiri</span><input type="range" min="-100" max="100" step="10" value="${r[0]}" data-k="${k}" data-w="0" aria-label="Roda kiri saat sensor ${k}"><output>${wordOf(r[0])}</output></div>
      <div class="wheel"><span>Kanan</span><input type="range" min="-100" max="100" step="10" value="${r[1]}" data-k="${k}" data-w="1" aria-label="Roda kanan saat sensor ${k}"><output>${wordOf(r[1])}</output></div>
    </div><div class="pv">${preview(r[0],r[1])}</div></div>`}).join('');
  $('memoRow').hidden=!memOK();$('memo').checked=!!S.mem;
}
$('rules').addEventListener('input',e=>{const t=e.target;if(!t.dataset.k)return;const r=rule(t.dataset.k);r[+t.dataset.w]=+t.value;save();
  t.nextElementSibling.textContent=wordOf(+t.value);t.closest('.rule').querySelector('.pv').innerHTML=preview(r[0],r[1]);SFX.tick()});
$('spd').oninput=e=>{S.spd=+e.target.value;$('spdv').textContent=S.spd;save();SFX.tick()};
$('memo').onchange=e=>{S.mem=e.target.checked;save();SFX.click()};
$('toRun').onclick=()=>{setStage('run');startRun()};

/* ---------- simulation ---------- */
function newRobot(){const p=path[0],a=heading(0);return{x:p[0],y:p[1],a,wl:0,wr:0,tl:0,tr:0,t:0,idx:0,acc:0,ctl:0,bits:[],hist:[],trail:[],still:0,lastAct:null,lastKey:'',off:0}}
function sensorPos(r){const f=30,fx=Math.cos(r.a),fy=Math.sin(r.a),lx=Math.sin(r.a),ly=-Math.cos(r.a);return OFFS[S.n].map(o=>[r.x+fx*f+lx*o,r.y+fy*f+ly*o])}
function nearestIdx(r){let best=r.idx,bd=1e9;const N=path.length;for(let d=-50;d<=50;d++){const i=(r.idx+d+N)%N,p=path[i],q=(p[0]-r.x)**2+(p[1]-r.y)**2;if(q<bd){bd=q;best=i}}return[best,Math.sqrt(bd)]}
function simStep(r,dt){
  r.t+=dt;r.ctl-=dt;
  if(r.ctl<=0){r.ctl=.02;
    r.bits=sensorPos(r).map(p=>readSensor(p[0],p[1])<S.th?1:0);const k=keyOf(r.bits);
    let act=rule(k);
    if(r.bits.every(b=>!b)&&S.mem&&memOK()&&r.lastAct)act=r.lastAct;
    else if(r.bits.some(b=>b)&&!r.bits.every(b=>b)&&!(S.n===3&&k==='010'))r.lastAct=act;
    r.tl=act[0]/100;r.tr=act[1]/100;r.lastKey=k;r.hist.push(k);if(r.hist.length>40)r.hist.shift();
  }
  const kk=Math.min(1,dt/.09);r.wl+=(r.tl-r.wl)*kk;r.wr+=(r.tr-r.wr)*kk;
  const B=40,v=S.spd*(r.wl+r.wr)/2,w=S.spd*(r.wr-r.wl)/B;
  r.a-=w*dt;r.x+=Math.cos(r.a)*v*dt;r.y+=Math.sin(r.a)*v*dt;
  const[i,d]=nearestIdx(r),N=path.length;let dd=i-r.idx;if(dd>N/2)dd-=N;if(dd<-N/2)dd+=N;r.acc+=dd;r.idx=i;r.off=d;
  if(d>44)return'lost';
  if(r.acc<-N*.08)return'back';
  if(r.acc>=N*.995)return'done';
  if(r.t>120)return'time';
  if(Math.abs(v)<4&&Math.abs(w)<.3){r.still+=dt;if(r.still>2.5)return'stuck'}else if(Math.abs(v)<4){r.still+=dt*.5;if(r.still>5)return'spin'}else r.still=0;
  return null;
}
let raf=0,lastTs=0;
function startRun(){
  ac();stopRun();if(robot&&robot.trail.length>10)ghost=robot.trail.slice();robot=newRobot();running=true;result=null;fx=null;$('res').hidden=true;
  humStart();lastTs=0;
}
function stopRun(){running=false;humStop()}
function finishRun(res){
  running=false;humStop();const r=robot,box=$('res');box.hidden=false;
  if(res==='done'){
    const t=r.t,t3=L.t3,t2=L.t2,n=t<=t3?3:t<=t2?2:1;
    const prev=S.stars[L.id]||0;if(n>prev)S.stars[L.id]=n;if(L.id===S.unlocked&&S.unlocked<4)S.unlocked++;save();grantXP(prev,n);
    fx={k:'win',t:0};SFX.win();musDuck();setTimeout(SFX.stampS,350);setTimeout(()=>winBurst($('res')),10);{const[cx,cy]=canC(ac2,r.x,r.y,W,H);ring(cx,cy,'#23804a',70)}
    const nextOK=L.id<4;
    box.innerHTML=`<div class="stamp">LULUS<svg viewBox="0 0 66 20">${[0,1,2].map(i=>`<path transform="translate(${4+i*21} 1)" d="M9 0l2.4 5.3 5.7.6-4.3 3.9 1.2 5.6L9 12.6 4 15.4l1.2-5.6L.9 5.9l5.7-.6z" fill="${i<n?'#c92a26':'none'}" stroke="#c92a26" stroke-width="1.6"/>`).join('')}</svg></div>
      <b>Satu putaran dalam ${fmt(t)} detik.</b>${n<3?`<span class="tip">${n===2?'Bintang 3 butuh di bawah '+fmt(t3)+' detik. Naikkan tenaga motor, lalu atur belok supaya tidak terlempar.':'Bintang 2 butuh di bawah '+fmt(t2)+' detik. Coba tambah tenaga atau kurangi gerakan zig-zag di garis lurus.'}</span>`:'<span class="tip">Sempurna. Cepat dan tetap di jalur.</span>'}
      <div class="row" style="margin-top:10px;clear:both">${nextOK?`<button class="go" id="nextLv">LINTASAN ${L.id+1} ▸</button>`:`<button class="go" id="goHub">KEMBALI KE PLAZA</button>`}</div>`;
    if(innerWidth<900)box.scrollIntoView({block:'center',behavior:'smooth'});const nb=$('nextLv');if(nb)nb.onclick=()=>loadLevel(L.id+1);const gh=$('goHub');if(gh)gh.onclick=()=>goScreen('hub');
    renderLvls();
  }else{
    fx={k:'fail',t:0,x:r.x,y:r.y};SFX.fail();{const[cx,cy]=canC(ac2,r.x,r.y,W,H);burst(cx,cy,{n:14,col:['#bdb29c','#8f877a','#ff5a1f'],sp:160,g:300,life:.7})}
    const d=diagnose(res);if(innerWidth<900)setTimeout(()=>box.scrollIntoView({block:'center',behavior:'smooth'}),50);box.innerHTML=`<b>${d.what}</b><span class="tip">${d.tip}</span>${d.key?`<div class="row" style="margin-top:10px"><button class="go" id="fixRow">PERBAIKI ATURAN INI</button></div>`:''}`;
    const fr=$('fixRow');if(fr)fr.onclick=()=>{setStage('prog');const el=$('r'+d.key);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),2500)}};
  }
}
function dots(k){return k.split('').map(c=>c==='1'?'●':'○').join('')}
function diagnose(res){
  const r=robot,n=S.n,H=r.hist.slice(-30),cnt={};H.forEach(k=>cnt[k]=(cnt[k]||0)+1);
  const zero='0'.repeat(n),one='1'.repeat(n);
  if(res==='time')return{what:'Waktu habis.',tip:'Robot terlalu lambat atau berputar-putar. Cek aturan saat sensor tengah melihat garis: kedua roda sebaiknya maju.'};
  if(res==='back')return{what:'Robot berbalik arah.',tip:'Ada aturan yang membuat robot berputar terlalu jauh. Kurangi gerakan "mundur" pada roda.'};
  if((cnt[one]||0)>H.length*.6&&S.th>=floorMin-1)return{what:'Semua sensor menyala terus.',tip:'Lantai ikut terbaca sebagai garis, jadi robot tidak bisa membedakan arah. Atur ulang di tahap KALIBRASI.',key:null};
  if(res==='stuck'){const k=r.lastKey,a=rule(k);return{what:`Robot diam saat sensor ${dots(k)}.`,tip:'Pada aturan itu kedua roda diam. Beri setidaknya satu roda tenaga supaya robot bergerak.',key:k}}
  if(res==='spin'){const k=r.lastKey;return{what:`Robot berputar di tempat saat sensor ${dots(k)}.`,tip:'Roda kiri dan kanan saling melawan. Kalau itu sengaja, pastikan aturan lain membawa robot kembali maju.',key:k}}
  // lost: find culprit
  const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
  const nonzero=ks.filter(k=>k!==zero);
  const lostZero=(cnt[zero]||0)>H.length*.5;
  if(lostZero&&n===3){const a=rule(zero);
    if(memOK()){return{what:'Garis hilang dari semua sensor, lalu robot tersesat.',tip:S.mem?'Ingatan sudah aktif, tapi belok di tikungan masih kurang kuat. Perbesar selisih roda pada aturan ●○○ dan ○○●, atau kurangi tenaga.':'Saat ○○○ robot tidak tahu ke mana. Centang "ulangi gerakan terakhir" supaya robot terus berbelok ke arah garis terakhir terlihat.',key:S.mem?'100':null}}
    return{what:'Garis hilang dari semua sensor.',tip:`Saat ○○○ robot ${wordOf(a[0])===wordOf(a[1])?'lurus saja':'bergerak'} dan keluar. Biasanya ini terjadi karena belok sebelumnya kurang tajam. Perbesar selisih roda pada aturan ●○○ dan ○○●.`,key:'100'}}
  const k=nonzero[0]||r.lastKey,b=k.split('').map(Number),a=rule(k);
  const left=b[0]&&!b[n-1],right=b[n-1]&&!b[0];
  let tip;
  if(left&&a[0]>=a[1])tip=`Garis ada di sebelah kiri, tapi robot tidak belok kiri (kiri ${a[0]}, kanan ${a[1]}). Buat roda kiri lebih pelan dari roda kanan.`;
  else if(right&&a[1]>=a[0])tip=`Garis ada di sebelah kanan, tapi robot tidak belok kanan (kiri ${a[0]}, kanan ${a[1]}). Buat roda kanan lebih pelan dari roda kiri.`;
  else if(left||right)tip=`Arah beloknya sudah benar, tapi kurang tajam untuk tenaga ${S.spd}. Perbesar selisih kedua roda, atau turunkan tenaga motor.`;
  else if(n===2&&k==='00'&&a[0]!==a[1])tip='Saat garis di tengah (○○), robot seharusnya lurus. Samakan tenaga kedua roda.';
  else if(n===2&&k==='00'){const a1=rule('10'),a2=rule('01');return{what:'Robot keluar jalur di tikungan.',tip:'Saat garis di bawah sensor kiri (●○), robot harus belok kiri: roda kiri lebih pelan dari kanan. Atur juga kebalikannya untuk ○●.',key:a1[0]>=a1[1]?'10':a2[1]>=a2[0]?'01':'10'}}
  else tip='Lihat jejak oranye: di titik mana robot mulai melenceng? Ubah aturan untuk keadaan sensor di titik itu.';
  return{what:`Robot keluar jalur. Sensor terakhir: ${dots(k)}.`,tip,key:k};
}

/* ---------- arena drawing ---------- */
function drawRobot(r,ang){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(ang);
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(-26,-22,62,50);
  const ph=(r.t*S.spd*.25)%8;
  [[-27,r.wl],[19,r.wr]].forEach(([y,w])=>{ctx.fillStyle='#1b1a17';ctx.fillRect(-14,y,28,9);ctx.fillStyle='#3d3a33';for(let i=0;i<4;i++){const xx=-14+((i*8+ph*Math.sign(w||1))%28+28)%28;ctx.fillRect(xx,y,2,9)}});
  ctx.fillStyle='#5c6f80';ctx.beginPath();ctx.moveTo(-26,-18);ctx.lineTo(20,-18);ctx.lineTo(32,-8);ctx.lineTo(32,8);ctx.lineTo(20,18);ctx.lineTo(-26,18);ctx.closePath();ctx.fill();ctx.strokeStyle='#1b1a17';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#f2c230';ctx.fillRect(-8,-18,14,7);ctx.fillRect(-8,11,14,7);
  ctx.fillStyle='#1f6b4a';ctx.fillRect(-12,-10,22,20);ctx.fillStyle='#1b1a17';ctx.fillRect(-5,-5,9,10);
  ctx.fillStyle='#2f6fb0';ctx.fillRect(-24,-8,9,16);
  const lostNow=r.bits.length&&r.bits.every(b=>!b);
  ctx.fillStyle=fx&&fx.k==='fail'?'#ff3b30':lostNow&&running?'#ffb000':'#7CFF6B';ctx.beginPath();ctx.arc(6,-6,2.6,0,7);ctx.fill();
  ctx.fillStyle='#9aa5b0';const o=OFFS[S.n];ctx.fillRect(26,-o[0]-5,5,2*o[0]+10);
  ctx.restore();
  sensorPos(r).forEach((p,i)=>{ctx.beginPath();ctx.arc(p[0],p[1],5,0,7);ctx.fillStyle=r.bits[i]?'#ff3b30':'#1d3f8f';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#0e2150';ctx.stroke()});
}
function drawArena(){
  if(G3.ok){lf3Sync();return}
  if(!trackImg||!robot)return;
  ctx.drawImage(trackImg,0,0);
  if(ghost&&stage==='run'){ctx.strokeStyle='rgba(27,26,23,.25)';ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.beginPath();ghost.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.setLineDash([])}
  if(robot.trail.length){ctx.strokeStyle='rgba(255,90,31,.75)';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();robot.trail.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}
  let ang=robot.a;
  if(fx&&fx.k==='fail'){ang+=Math.min(fx.t,.8)*9;ctx.strokeStyle='#c92a26';ctx.lineWidth=5;const s=12;ctx.beginPath();ctx.moveTo(fx.x-s,fx.y-s);ctx.lineTo(fx.x+s,fx.y+s);ctx.moveTo(fx.x+s,fx.y-s);ctx.lineTo(fx.x-s,fx.y+s);ctx.stroke()}
  if(fx&&fx.k==='win')ang+=Math.sin(fx.t*24)*.25*Math.max(0,1-fx.t);
  if(stage==='cal'){ctx.fillStyle='rgba(27,26,23,.78)';ctx.fillRect(10,10,232,34);ctx.fillStyle='#ffd23f';ctx.font='15px Bungee';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText('SERET ROBOT DI SINI',22,28)}
  drawRobot(robot,ang);
  ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#1b1a17';ctx.font='18px Bungee, sans-serif';ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.fillText('IQROBOTIC',W-14,H-12);ctx.restore();
}
function teleUI(){
  const r=robot;$('tLeds').innerHTML=(r.bits.length?r.bits:Array(S.n).fill(0)).map(b=>`<i class="${b?'on':''}"></i>`).join('');
  const g=(el,v)=>{const h=Math.abs(v)*50;el.style.height=h+'%';el.style.bottom=v>=0?'50%':(50-h)+'%';el.style.background=v>=0?'#ffd23f':'#ff5a1f'};
  g($('gL'),r.wl);g($('gR'),r.wr);
  $('tTime').textContent=fmt(r.t);const p=clamp(Math.round(r.acc/path.length*100),0,100);$('tProg').textContent=p+'%';$('tBar').style.width=p+'%';
}

/* ---------- stage control ---------- */
const STEPS=[['build','RAKIT'],['cal','KALIBRASI'],['prog','PROGRAM'],['run','UJI']];
function renderSteps(){
  const showCal=L.calib||Object.keys(S.cal).length>0;
  $('steps').innerHTML=STEPS.filter(s=>s[0]!=='cal'||showCal).map(([k,n],i)=>`<button data-s="${k}" aria-current="${k===stage}" ${k!=='build'&&!(robotReady()&&S.booted)?'disabled':''}>${n}</button>`).join('');
}
$('steps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SFX.click();setStage(b.dataset.s);if(b.dataset.s==='run')teleUI()});
const lfUcap={};
function setStage(s){
  if(s!=='build'&&!(robotReady()&&S.booted))s='build';
  stopRun();stage=s;fx=null;
  $('pBuild').hidden=s!=='build';$('pCal').hidden=s!=='cal';$('pProg').hidden=s!=='prog';$('pRun').hidden=s!=='run';
  $('bench').toggleAttribute('hidden',s!=='build');$('arena').hidden=s==='build'||G3.ok;if(G3.ok){if(s==='build')G3.unmount();else G3.mount($('mat'))}$('lfTag').hidden=s!=='cal';
  if(s==='build'){renderBench();$('fact').style.color='';
    const miss=slots().filter(x=>!filled(x.id));$('fact').textContent=miss.length?(L.sensors===3&&miss.length===1&&miss[0].k==='sensor'?'Ada tempat kosong di tengah batang sensor. Pasang sensor ketiga.':'Seret komponen dari laci ke rangka, atau ketuk lacinya.'):'Semua terpasang. Nyalakan robotnya.'}
  if(s==='cal'){robot=newRobot();robot.x+=Math.sin(robot.a)*40;robot.y-=Math.cos(robot.a)*40;seen={f:[100,0],l:[100,0]};renderCal()}
  if(s==='prog'){robot=newRobot();renderLfProg()}
  if(s==='run'){if(!running){robot=robot&&robot.t>0?robot:newRobot()}$('res').hidden=true;teleUI()}
  renderSteps();drawArena();if(SLF[s]&&screen==='lf'&&!lfUcap[s]){lfUcap[s]=1;voc(SLF[s])}
}
function miniStars(n){return`<svg width="48" height="14" viewBox="0 0 48 14" aria-label="${n} dari 3 bintang">${[0,1,2].map(i=>`<path transform="translate(${1+i*16} 0.5)" d="M6.5 0l1.8 4 4.3.4-3.2 2.9.9 4.2-3.8-2.2-3.8 2.2.9-4.2L.4 4.4l4.3-.4z" fill="${i<n?'#ff5a1f':'none'}" stroke="#1b1a17" stroke-width="1.2"/>`).join('')}</svg>`}
function renderLvls(){
  $('lvls').innerHTML=LEVELS.map((l,i)=>{const st=S.stars[l.id]||0,lock=l.id>S.unlocked;
    return`<button data-l="${l.id}" style="--r:${[-1.5,1,-.5,1.5][i]}deg" aria-current="${l.id===L.id}" ${lock?'disabled aria-label="Terkunci"':''}>${l.id}. ${l.name}<small>${lock?'TERKUNCI':miniStars(st)+nlTag('lf',l.id)}</small></button>`}).join('');
}
$('lvls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SFX.click();loadLevel(+b.dataset.l)});
function loadLevel(id){
  S.lv=id;L=LEVELS[id-1];stopRun();ghost=null;ensureSensors();save();buildTrack();robot=newRobot();
  $('note').textContent=L.note;renderLvls();
  setStage(!(robotReady()&&S.booted)?'build':(L.calib&&!S.cal[L.id])?'cal':'prog');
}
function lfEnter(){loadLevel(Math.min(S.lv,S.unlocked))}
$('toHub').onclick=()=>goScreen('hub');
$('run').onclick=()=>{SFX.click();startRun()};
$('stopB').onclick=()=>{stopRun();SFX.click()};
$('fix').onclick=()=>{SFX.click();setStage('prog')};


/* ---------- lintasan 3D (100 px = 1 satuan) ---------- */
const LF3={sc:null};
function lf3Build(){const s=LF3.sc=mkScene(0x4a3f36,{shadow:7,hemi:1.5});LF3.cam=new T3.PerspectiveCamera(30,1,.1,60);
  const st=new T3.Group();st.add(box(24,.4,18,0x6b5644,0,-.62,0,0));for(let x=-11;x<=11;x+=2.2)st.add(box(.05,.02,18,0x54422f,x,-.41,0,0));
  st.add(box(9.5,.36,6.1,0xb8742d,0,-.2,0,.05));
  // peralatan di meja
  st.add(cyl(.1,.1,1.5,0xd8332f,-5.7,-.28,.4,12,.03),cyl(.035,.035,1.2,0xc7cdd3,-5.7,-.28,1.7,8,.02));st.children.slice(-2).forEach(m=>m.rotation.x=Math.PI/2);
  st.add(cyl(.5,.5,.3,0xffd23f,5.75,-.25,-1.4,24,.04),cyl(.24,.24,.32,0x6b5644,5.75,-.25,-1.4,18,0),box(.8,.3,.5,0x1b1a17,5.8,-.26,.8,0),box(.34,.24,.44,0x2f6fb0,5.62,-.24,.8,0),box(.34,.24,.44,0x2f6fb0,5.98,-.24,.8,0),box(.7,.12,1.1,0x1f6b4a,-5.8,-.34,-1.7,.03),box(.24,.12,.24,INK,-5.8,-.26,-1.7,0));
  s.add(bake(st));LF3.mat=new T3.MeshToonMaterial({gradientMap:G3.grad});const p=new T3.Mesh(new T3.PlaneGeometry(9,5.6),LF3.mat);p.rotation.x=-Math.PI/2;p.receiveShadow=true;s.add(p);
  // robot
  const r=LF3.r=new T3.Group();r.add(box(.6,.09,.36,0x5c6f80,.02,.12,0,.018),box(.24,.06,.2,0x1f6b4a,-.01,.2,0,.012),box(.1,.05,.1,INK,-.01,.25,0,0),box(.12,.12,.2,0x2f6fb0,-.21,.22,0,.012),box(.16,.1,.09,0xf2c230,-.01,.14,.17,0),box(.16,.1,.09,0xf2c230,-.01,.14,-.17,0),sph(.05,0xc7cdd3,-.22,.05,0,0));
  LF3.wh=[-.24,.24].map(z=>{const w=cyl(.13,.13,.08,INK,0,.13,z,18,.012);w.rotation.x=Math.PI/2;w.add(box(.16,.085,.05,0xf2c230,0,0,0,0),box(.05,.085,.16,0xf2c230,0,0,0,0));r.add(w);return w});
  LF3.led=sph(.035,0x7cff6b,.07,.26,-.06,0);LF3.led.material=glowMat(0x7cff6b).clone();r.add(LF3.led);LF3.bar=box(.05,.05,.44,0x9aa5b0,.32,.12,0,.012);r.add(LF3.bar);LF3.sen=[0,1,2].map(()=>{const m=new T3.Mesh(new T3.CylinderGeometry(.045,.045,.05,12),glowMat(0x1d3f8f).clone());m.castShadow=false;r.add(m);return m});r.scale.setScalar(1.15);s.add(r);
  const dot=(c,n)=>{const m=new T3.InstancedMesh(new T3.CircleGeometry(.03,8),new T3.MeshBasicMaterial({color:c}),n);m.count=0;m.frustumCulled=false;s.add(m);return m};LF3.tr=dot(0xff5a1f,900);LF3.gh=dot(0x8f877a,900);
  LF3.x=grp(box(.5,.05,.1,0xc92a26,0,0,0,.015),box(.1,.05,.5,0xc92a26,0,0,0,.015));LF3.x.rotation.y=Math.PI/4;LF3.x.visible=false;s.add(LF3.x)}
const _lfo=G3.ok?new T3.Object3D():null;
function lf3Dots(m,a){const st=Math.max(1,Math.ceil(a.length/900)),n=Math.min(900,Math.floor(a.length/st));_lfo.rotation.set(-Math.PI/2,0,0);for(let i=0;i<n;i++){const p=a[i*st];_lfo.position.set((p[0]-450)/100,.012,(p[1]-280)/100);_lfo.updateMatrix();m.setMatrixAt(i,_lfo.matrix)}m.count=n;m.instanceMatrix.needsUpdate=true}
function lf3Sync(){if(!trackImg||!robot)return;if(!LF3.sc)lf3Build();
  if(LF3.img!==trackImg){LF3.img=trackImg;if(LF3.tex)LF3.tex.dispose();LF3.tex=new T3.CanvasTexture(trackImg);LF3.tex.colorSpace=T3.SRGBColorSpace;LF3.tex.anisotropy=8;LF3.mat.map=LF3.tex;LF3.mat.needsUpdate=true}
  const r=robot;let a=r.a;if(fx&&fx.k==='fail')a+=Math.min(fx.t,.8)*9;if(fx&&fx.k==='win')a+=Math.sin(fx.t*24)*.25*Math.max(0,1-fx.t);
  LF3.r.position.set((r.x-450)/100,fx&&fx.k==='win'?Math.abs(Math.sin(fx.t*9))*.25*Math.max(0,1-fx.t):0,(r.y-280)/100);LF3.r.rotation.y=-a;
  const o=OFFS[S.n];LF3.bar.scale.z=(2*o[0]+12)/44;LF3.sen.forEach((m,i)=>{m.visible=i<o.length;if(i<o.length){m.position.set(.3/1.15,.13,-o[i]/100/1.15);m.material.color.set(r.bits[i]?0xff3b30:0x3f63c9)}});
  LF3.led.material.color.set(fx&&fx.k==='fail'?0xff3b30:running&&r.bits.length&&r.bits.every(b=>!b)&&S.n===3?0xffb000:0x7cff6b);
  lf3Dots(LF3.tr,stage==='run'?r.trail:[]);lf3Dots(LF3.gh,stage==='run'&&ghost?ghost:[]);LF3.x.visible=!!(fx&&fx.k==='fail');if(LF3.x.visible)LF3.x.position.set((fx.x-450)/100,.04,(fx.y-280)/100)}
function lf3Render(dt){if(!LF3.sc)lf3Sync();if(!LF3.sc)return;if(running&&robot){LF3.wh[0].rotation.y-=robot.wl*dt*14;LF3.wh[1].rotation.y-=robot.wr*dt*14}const asp=G3.host?G3.host.clientWidth/G3.host.clientHeight:1.6,f=Math.max(1,1.6/asp);LF3.cam.position.set(0,9.6*f,6.9*f);LF3.cam.lookAt(0,0,.12);G3.render(LF3.sc,LF3.cam)}
