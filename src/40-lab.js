/* =====================================================================
   LAB LISTRIK — Elektronika Dasar (kurikulum Level 2)
   Simulasi rangkaian nyata: analisis simpul (hukum Ohm + Kirchhoff)
   ===================================================================== */
const COLS=7,ROWS=4,GX=c=>150+c*110,GY=r=>110+r*110;
const VF=2.0,RS_LED=15,R_BULB=60,R_MOTOR=30,R_BATT=.5,R_WIRE=.01;
const PT={
  wire:{n:'Kabel'},bulb:{n:'Lampu'},led:{n:'LED merah',pol:true},switch:{n:'Saklar'},motor:{n:'Motor DC',pol:true},
  res:{n:'Resistor'},batt:{n:'Baterai',pol:true}
};
const BANDS={100:['#7a4a1d','#1b1a17','#7a4a1d'],220:['#d8332f','#d8332f','#7a4a1d'],330:['#ff7a1a','#ff7a1a','#7a4a1d'],1000:['#7a4a1d','#1b1a17','#d8332f']};
const ohm=v=>v>=1000?(v/1000)+' kΩ':v+' Ω';
const LABLV=[
  {id:1,name:'Lampu Pertama',V:3,par:6,
   say:'Halo! Lampu ini belum menyala. Listrik butuh jalan melingkar dari + baterai, lewat lampu, kembali ke −. Sambungkan dengan kabel.',
   fixed:[['batt','v0_1'],['bulb','v3_1']],tray:{wire:8},
   goals:[{t:'Lampu menyala',f:c=>c.bulbs.length&&c.bulbs.every(b=>b.lit)}]},
  {id:2,name:'Saklar',V:3,par:5,
   say:'Sekarang pasang saklar di jalur, supaya lampu bisa dinyalakan dan dimatikan. Ketuk saklar untuk menekannya.',
   fixed:[['batt','v0_1'],['bulb','v3_1']],tray:{switch:1,wire:8},
   goals:[{t:'Saklar ON → lampu menyala',latch:1,f:c=>c.sw.length&&c.sw.every(w=>w.on)&&c.bulbs.every(b=>b.lit)},
          {t:'Saklar OFF → lampu padam',latch:1,after:0,f:c=>c.sw.length&&c.sw.every(w=>!w.on)&&c.bulbs.every(b=>!b.lit)}]},
  {id:3,name:'LED Aman',V:9,par:4,
   say:'Baterai 9 volt dan sebuah LED. LED hanya tahan arus sekitar 30 mA. Pilih resistor yang membuatnya terang tapi tidak putus.',
   fixed:[['batt','v0_1']],tray:{led:1,r100:1,r330:1,r1000:1,wire:8},
   goals:[{t:'LED menyala',f:c=>c.leds.some(l=>l.lit)},{t:'Arus LED 10–30 mA',f:c=>c.leds.some(l=>l.I>=.01&&l.I<=.03)}]},
  {id:4,name:'Dua Lampu',V:3,par:5,
   say:'Dua lampu, satu baterai. Keduanya harus menyala terang, sama terangnya dengan lampu tunggal.',
   fixed:[['batt','v0_1']],tray:{bulb:2,wire:10},
   goals:[{t:'Lampu A terang',f:c=>c.bulbs[0]&&c.bulbs[0].lit},{t:'Lampu B terang',f:c=>c.bulbs[1]&&c.bulbs[1].lit}]},
  {id:5,name:'Roda Robot',V:6,par:10,
   say:'Ini motor roda robot. Buat saklarnya mengendalikan motor, motor berputar maju, dan LED menyala sebagai tanda motor jalan.',
   fixed:[['batt','v0_1'],['motor','v5_1']],tray:{switch:1,led:1,r220:1,wire:12},
   goals:[{t:'Saklar ON → motor berputar maju',latch:1,f:c=>c.sw.length&&c.sw.every(w=>w.on)&&c.motors.every(m=>m.fwd)},
          {t:'LED menyala saat motor jalan',latch:1,f:c=>c.sw.every(w=>w.on)&&c.motors.every(m=>m.fwd)&&c.leds.some(l=>l.lit&&!l.burned)},
          {t:'Saklar OFF → motor diam',latch:1,after:0,f:c=>c.sw.length&&c.sw.every(w=>!w.on)&&c.motors.every(m=>!m.spin)}]}
];
let LB=LABLV[0],parts=[],pid=0,sim=null,armed=null,selPart=null,latched=[],labDone=false,penalty={burn:false,short:false},labT=0,flowPh=0,motorAng=0,lastSayT=0,revTimer=0,mood='idle';
function labS(){if(!S.lab)S.lab={unlocked:1,stars:{},lv:1};return S.lab}
function edgeNodes(e){const[k,rest]=[e[0],e.slice(1)],[c,r]=rest.split('_').map(Number);return k==='h'?[[c,r],[c+1,r]]:[[c,r],[c,r+1]]}
const nIdx=(c,r)=>r*COLS+c;
function allEdges(){const out=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(c<COLS-1)out.push('h'+c+'_'+r);if(r<ROWS-1)out.push('v'+c+'_'+r)}return out}
const EDGES=allEdges();
function edgeMid(e){const[[a,b],[c,d]]=edgeNodes(e);return[(GX(a)+GX(c))/2,(GY(b)+GY(d))/2]}
function partAt(e){return parts.find(p=>p.edge===e)}
function trayType(k){return k[0]==='r'&&k!=='res'?'res':k}
function trayVal(k){return k[0]==='r'?+k.slice(1):0}

/* ---------- solver ---------- */
function terminals(p){const[[a,b],[c,d]]=edgeNodes(p.edge);let A=nIdx(a,b),C=nIdx(c,d);if(p.flip)[A,C]=[C,A];return[A,C]}
function gauss(A,b){const n=b.length;for(let i=0;i<n;i++){let m=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[m][i]))m=k;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];const p=A[i][i]||1e-15;
  for(let k=i+1;k<n;k++){const f=A[k][i]/p;if(!f)continue;for(let j=i;j<n;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}}
  const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/(A[i][i]||1e-15)}return x}
function solve(){
  const N=COLS*ROWS,bt=parts.find(p=>p.type==='batt');if(!bt)return null;
  const[bp,bn]=terminals(bt),ledOn={};let V=Array(N).fill(0);
  const cond=p=>({wire:1/R_WIRE,res:1/(p.val||1000),bulb:1/R_BULB,motor:1/R_MOTOR,switch:p.on?1/R_WIRE:0}[p.type]);
  for(let it=0;it<16;it++){
    const A=Array.from({length:N},()=>Array(N).fill(0)),b=Array(N).fill(0);
    const st=(a,c,g)=>{A[a][a]+=g;A[c][c]+=g;A[a][c]-=g;A[c][a]-=g};
    for(const p of parts){const[a,c]=terminals(p);
      if(p.type==='batt'){const g=1/R_BATT;st(a,c,g);b[a]+=LB.V*g;b[c]-=LB.V*g;continue}
      if(p.type==='led'){if(p.burned||!ledOn[p.id])continue;const g=1/RS_LED;st(a,c,g);b[a]+=g*VF;b[c]-=g*VF;continue}
      const g=cond(p);if(g)st(a,c,g)}
    for(let i=0;i<N;i++)A[i][i]+=1e-9;
    for(let j=0;j<N;j++)A[bn][j]=0;A[bn][bn]=1;b[bn]=0;
    V=gauss(A,b);let ch=false;
    for(const p of parts)if(p.type==='led'&&!p.burned){const[a,c]=terminals(p),vd=V[a]-V[c];
      if(!ledOn[p.id]&&vd>VF+1e-4){ledOn[p.id]=true;ch=true}else if(ledOn[p.id]&&(vd-VF)/RS_LED<0){ledOn[p.id]=false;ch=true}}
    if(!ch)break;
  }
  const I={};
  for(const p of parts){const[a,c]=terminals(p),vd=V[a]-V[c];
    if(p.type==='batt')I[p.id]=(LB.V-vd)/R_BATT;
    else if(p.type==='led')I[p.id]=(!p.burned&&ledOn[p.id])?(vd-VF)/RS_LED:0;
    else I[p.id]=vd*(cond(p)||0)}
  return{V,I};
}
function ctxOf(){
  const I=id=>sim?sim.I[id]||0:0,by=t=>parts.filter(p=>p.type===t);
  return{
    bulbs:by('bulb').map(p=>({p,I:Math.abs(I(p.id)),lit:Math.abs(I(p.id))>.03})),
    leds:by('led').map(p=>({p,I:I(p.id),lit:I(p.id)>.003,burned:p.burned})),
    sw:by('switch').map(p=>({p,on:p.on})),
    motors:by('motor').map(p=>({p,I:I(p.id),spin:Math.abs(I(p.id))>.05,fwd:I(p.id)>.05}))};
}
function resolveAll(ev){
  sim=solve();
  // LED burn-out
  for(const p of parts)if(p.type==='led'&&!p.burned&&sim&&sim.I[p.id]>.035){const mA=Math.round(sim.I[p.id]*1000);p.burned=true;penalty.burn=true;nlFail();SFX.pop();{const[mx,my]=edgeMid(p.edge),[cx,cy]=svgC($('board'),mx,my);burst(cx,cy,{n:18,shape:'spark',col:['#ffd23f','#ff5a1f','#fff'],sp:300,g:250,life:.6});burst(cx,cy,{n:6,shape:'smoke',col:['#8f877a'],sp:30,g:-60,life:1.4,size:8})}
    say(`Duh, LED-nya putus! Arusnya ${mA} mA, padahal LED cuma tahan sekitar 30 mA. Tambah hambatan supaya arusnya kecil.`,'worry');sim=solve();ev=null}
  const bt=parts.find(p=>p.type==='batt'),bi=sim&&bt?sim.I[bt.id]:0;
  if(bi>1.5){if(!sim.short){SFX.sizzle();penalty.short=true;nlFail();say('Korsleting! Arus mengalir lewat kabel saja tanpa melewati lampu atau resistor. Baterai jadi panas. Lepas kabel pintasnya.','worry')}sim.short=true}
  checkGoals(ev);renderBoard();
}
/* ---------- goals ---------- */
function checkGoals(ev){
  if(labDone)return;const c=ctxOf();
  LB.goals.forEach((g,i)=>{const prereq=g.after==null||latched[g.after];const ok=prereq&&!(sim&&sim.short)&&g.f(c);
    if(g.latch){if(ok&&!latched[i]){latched[i]=true;SFX.ok()}}else latched[i]=ok});
  renderGoals();
  if(LB.goals.every((g,i)=>latched[i])){labWin();return}
  // contextual mentor reactions
  if(ev==='place'||ev==='flip'||ev==='toggle'){
    const L=c.leds.find(l=>!l.burned);
    if(LB.id===3&&L&&L.lit&&L.I<.01)say(`LED menyala, aman, tapi redup: ${fmtmA(L.I)}. Hambatannya terlalu besar. Coba nilai yang lebih kecil.`,'think');
    else if(LB.id===4&&c.bulbs.length===2&&c.bulbs.every(b=>b.I>.005&&!b.lit))say(`Dua lampu menyala redup, masing-masing ${fmtmA(c.bulbs[0].I)}. Kalau berbaris (seri), keduanya berbagi tegangan. Coba beri tiap lampu jalur sendiri ke baterai (paralel).`,'think');
    else if(c.bulbs.some(b=>b.lit)||c.leds.some(l=>l.lit)||c.motors.some(m=>m.spin))say(pickLine(),'happy');
  }
}
function fmtmA(i){return Math.round(Math.abs(i)*1000)+' mA'}
function pickLine(){const c=ctxOf();const m=c.motors.find(m=>m.spin);
  if(m&&!m.fwd)return'Motornya berputar mundur! Arah putaran motor DC ikut arah arus. Coba balik motornya, atau tukar sambungannya.';
  const b=c.bulbs.find(b=>b.lit);if(b)return`Menyala! Arus ${fmtmA(b.I)} mengalir lewat lampu. Titik-titik kuning itu arah arusnya, dari + ke −.`;
  const l=c.leds.find(l=>l.lit);if(l)return`LED menyala dengan arus ${fmtmA(l.I)}.`;
  return'Bagus, ada arus yang mengalir.'}
function revCheck(dt){
  // LED dipasang terbalik di rangkaian tertutup → beri petunjuk setelah jeda
  if(!sim||labDone)return;const L=parts.find(p=>p.type==='led'&&!p.burned);if(!L){revTimer=0;return}
  const[a,c]=terminals(L),vd=sim.V[a]-sim.V[c];
  if(vd<-1){revTimer+=dt;if(revTimer>1.6&&revTimer<1.6+dt*1.5)say('LED-nya tidak menyala. LED hanya mau dilewati arus satu arah: kaki panjang (+) menghadap ke + baterai. Ketuk LED, lalu Balik.','think')}else revTimer=0;
}
/* ---------- mentor (maskot IQ) ---------- */
function mascotSVG(m){
  const eyes={idle:'<path d="M44 52 q6 -8 12 0 M64 52 q6 -8 12 0"/>',happy:'<path d="M43 54 q7 -12 14 0 M63 54 q7 -12 14 0"/>',
    worry:'<path d="M44 48 l12 6 M76 48 l-12 6"/><circle cx="50" cy="56" r="2.5" fill="#1d2b5e"/><circle cx="70" cy="56" r="2.5" fill="#1d2b5e"/>',
    think:'<circle cx="50" cy="52" r="3.5" fill="#1d2b5e"/><circle cx="72" cy="50" r="3.5" fill="#1d2b5e"/>'}[m];
  const mouth={idle:'<path d="M53 62 q7 6 14 0"/>',happy:'<path d="M50 60 q10 12 20 0 z" fill="#1d2b5e"/>',worry:'<path d="M52 67 q8 -6 16 0"/>',think:'<path d="M54 65 h12"/>'}[m];
  return`<g class="${m==='happy'?'hop':''}"><line x1="60" y1="20" x2="60" y2="8" stroke="#1b1a17" stroke-width="3"/><circle cx="60" cy="7" r="6" fill="#ffc21a" stroke="#1b1a17" stroke-width="2.5"/>
  <rect x="22" y="20" width="76" height="62" rx="16" fill="#2b59c3" stroke="#1b1a17" stroke-width="3"/><rect x="31" y="30" width="58" height="44" rx="11" fill="#fff"/>
  <g fill="none" stroke="#1d2b5e" stroke-width="4" stroke-linecap="round">${eyes}${mouth}</g>
  <circle cx="16" cy="52" r="6" fill="#ffc21a" stroke="#1b1a17" stroke-width="2.5"/><circle cx="104" cy="52" r="6" fill="#ffc21a" stroke="#1b1a17" stroke-width="2.5"/>
  <rect x="34" y="86" width="52" height="40" rx="9" fill="#2b59c3" stroke="#1b1a17" stroke-width="3"/><rect x="46" y="94" width="28" height="18" rx="3" fill="#fff"/><text x="60" y="108" text-anchor="middle" font-family="Bungee,sans-serif" font-size="11" fill="#1d2b5e">IQ</text>
  <g class="${m==='happy'?'waving':''}"><path d="M86 100 l16 -16" stroke="#2b59c3" stroke-width="8" stroke-linecap="round"/><circle cx="104" cy="82" r="6" fill="#ffc21a" stroke="#1b1a17" stroke-width="2.5"/></g>
  <path d="M34 104 l-14 10" stroke="#2b59c3" stroke-width="8" stroke-linecap="round"/><circle cx="18" cy="116" r="6" fill="#ffc21a" stroke="#1b1a17" stroke-width="2.5"/></g>`}
function say(t,m='idle'){const b=$('bub');if(b.textContent===t&&mood===m)return;voc(t,m);b.textContent=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');mood=m;$('mascot').innerHTML=mascotSVG(m);lastSayT=labT}

/* ---------- drawing ---------- */
function partBody(p,lit){
  const t=p.type,I=sim?Math.abs(sim.I[p.id]||0):0;
  const leads='<line x1="-55" y1="0" x2="55" y2="0" stroke="#c9ccd1" stroke-width="4"/>';
  switch(t){
    case'wire':return`<line x1="-55" y1="0" x2="55" y2="0" stroke="#1b1a17" stroke-width="10" stroke-linecap="round"/><line x1="-55" y1="0" x2="55" y2="0" stroke="${p.col||'#d8332f'}" stroke-width="6" stroke-linecap="round"/>`;
    case'res':{const bd=BANDS[p.val]||BANDS[1000];return leads+`<rect x="-24" y="-10" width="48" height="20" rx="8" fill="#e8d3a6" stroke="#1b1a17" stroke-width="2.5"/>${bd.map((c,i)=>`<rect x="${-14+i*9}" y="-10" width="5" height="20" fill="${c}"/>`).join('')}<rect x="13" y="-10" width="4" height="20" fill="#c9a227"/><text x="0" y="28" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="15" fill="#fff" class="lblv">${ohm(p.val)}</text>`}
    case'bulb':{const k=Math.min(1,I/.05),glow=k>.05?`<circle r="${22+k*26}" fill="#ffe46b" opacity="${.18+k*.35}"/>`:'';
      return leads+glow+`<circle r="17" fill="${k>.05?`rgb(255,${Math.round(230+k*25)},${Math.round(120+k*60)})`:'#e9eef2'}" stroke="#1b1a17" stroke-width="2.5"/><path d="M-7 4 q3.5 -12 7 0 q3.5 -12 7 0" fill="none" stroke="${k>.05?'#ff7a1a':'#6b6f76'}" stroke-width="2.5"/>`}
    case'led':{if(p.burned)return leads+`<path d="M-10 -14 h12 a12 12 0 0 1 0 28 h-12z" fill="#3d3a33" stroke="#1b1a17" stroke-width="2.5"/><path d="M-4 -8 l6 6 -4 4 6 6" stroke="#8f877a" stroke-width="2" fill="none"/><g class="smk"><circle cx="2" cy="-20" r="7" fill="#8f877a" opacity=".6"/></g>`;
      const i=sim?(sim.I[p.id]||0):0,k=Math.min(1,i/.02),glow=i>.003?`<circle cx="2" r="${16+k*20}" fill="#ff3b30" opacity="${.2+k*.4}"/>`:'';
      return`<line x1="-55" y1="0" x2="-12" y2="0" stroke="#c9ccd1" stroke-width="4"/><line x1="14" y1="0" x2="55" y2="0" stroke="#c9ccd1" stroke-width="4"/>${glow}<path d="M-10 -14 h12 a12 12 0 0 1 0 28 h-12z" fill="${i>.003?'#ff5b4f':'#b3261e'}" stroke="#1b1a17" stroke-width="2.5"/><rect x="-14" y="-16" width="5" height="32" fill="#b3261e" stroke="#1b1a17" stroke-width="2"/><text x="-34" y="-10" text-anchor="middle" font-family="Bungee" font-size="16" fill="#ffd23f">+</text><text x="34" y="-10" text-anchor="middle" font-family="Bungee" font-size="16" fill="#9fb6ff">−</text>`}
    case'switch':return`<line x1="-55" y1="0" x2="-18" y2="0" stroke="#c9ccd1" stroke-width="4"/><line x1="18" y1="0" x2="55" y2="0" stroke="#c9ccd1" stroke-width="4"/><rect x="-26" y="-6" width="52" height="16" rx="3" fill="#3b4a5a" stroke="#1b1a17" stroke-width="2.5"/><circle cx="-18" cy="0" r="5" fill="#d9c27a" stroke="#1b1a17" stroke-width="2"/><circle cx="18" cy="0" r="5" fill="#d9c27a" stroke="#1b1a17" stroke-width="2"/><g transform="rotate(${p.on?0:-32} -18 0)"><rect x="-20" y="-5" width="42" height="8" rx="3" fill="${p.on?'#ffd23f':'#f3ead6'}" stroke="#1b1a17" stroke-width="2.5"/></g><text x="0" y="30" text-anchor="middle" font-family="Bungee" font-size="13" fill="${p.on?'#ffd23f':'#fff'}">${p.on?'ON':'OFF'}</text>`;
    case'motor':return leads+`<circle r="24" fill="#9aa5b0" stroke="#1b1a17" stroke-width="3"/><g id="rot${p.id}"><path d="M0 -18 L5 -4 L18 0 L5 4 L0 18 L-5 4 L-18 0 L-5 -4Z" fill="#ff5a1f" stroke="#1b1a17" stroke-width="2"/><circle r="4" fill="#1b1a17"/></g><text x="-34" y="-12" text-anchor="middle" font-family="Bungee" font-size="16" fill="#ffd23f">+</text><text x="34" y="-12" text-anchor="middle" font-family="Bungee" font-size="16" fill="#9fb6ff">−</text>`;
    case'batt':{const hot=sim&&sim.short;return`<rect x="-46" y="-22" width="92" height="44" rx="4" fill="${hot?'#d8332f':'#1b1a17'}" stroke="#1b1a17" stroke-width="3"/><rect x="-42" y="-18" width="58" height="36" fill="${hot?'#ff7a5c':'#ffc21a'}"/><rect x="16" y="-18" width="26" height="36" fill="#2b2925"/><rect x="-54" y="-7" width="8" height="14" fill="#c9ccd1" stroke="#1b1a17" stroke-width="2"/><text x="-13" y="7" text-anchor="middle" font-family="Bungee" font-size="17" fill="#1b1a17">${LB.V}V</text><text x="-62" y="-14" text-anchor="middle" font-family="Bungee" font-size="20" fill="#ffd23f">+</text><text x="60" y="-14" text-anchor="middle" font-family="Bungee" font-size="20" fill="#9fb6ff">−</text>`}
  }
}
function placed(p){
  const[[a,b],[c,d]]=edgeNodes(p.edge),mx=(GX(a)+GX(c))/2,my=(GY(b)+GY(d))/2,vert=p.edge[0]==='v';
  let rot=vert?90:0;if(p.flip)rot+=180;
  // keep text upright for vertical parts: simple approach — rotate body only
  return`<g class="pt${p.fixed?' fx':''}" data-id="${p.id}" transform="translate(${mx} ${my}) rotate(${rot})" style="cursor:pointer">${ex25(partBody(p),p.type==='wire'?3:p.type==='batt'||p.type==='motor'?11:7,true,rot)}<rect x="-55" y="-30" width="110" height="60" fill="transparent"/></g>`;
}
function renderBoard(withTray=true){
  const armedT=armed?trayType(armed):null;
  let s=`<defs><pattern id="pf" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="2" fill="#0d2a1c"/></pattern></defs>
  <rect width="900" height="560" fill="#0c2c1d"/><rect x="26" y="20" width="848" height="522" rx="10" fill="#0a2417"/><rect x="26" y="8" width="848" height="522" rx="10" fill="#1b5a3c" stroke="#2f8a5e" stroke-width="3"/><rect x="26" y="8" width="848" height="522" rx="10" fill="url(#pf)"/>
  <rect x="96" y="56" width="768" height="438" fill="none" stroke="#2f8a5e" stroke-width="3" stroke-dasharray="2 8"/>
  <text x="104" y="40" font-family="Bungee,sans-serif" font-size="16" fill="#8fd3ad">PAPAN RANGKAI · ${LB.name.toUpperCase()}</text>`;
  // empty edge slots
  for(const e of EDGES){if(partAt(e))continue;const[[a,b],[c,d]]=edgeNodes(e);
    s+=`<line x1="${GX(a)}" y1="${GY(b)}" x2="${GX(c)}" y2="${GY(d)}" stroke="${armedT?'#ffd23f':'#2f8a5e'}" stroke-width="${armedT?4:2}" stroke-dasharray="${armedT?'8 7':'3 9'}" opacity="${armedT?.85:.7}" data-e="${e}"/>`}
  // parts (wires first so components sit on top)
  const order=[...parts].sort((x,y)=>(x.type==='wire'?0:1)-(y.type==='wire'?0:1));
  s+=order.map(placed).join('');
  s+='<g id="flow"></g>';
  // pins
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)s+=`<ellipse cx="${GX(c)+4}" cy="${GY(r)+9}" rx="10" ry="6" fill="#0005"/><circle cx="${GX(c)}" cy="${GY(r)+4}" r="8" fill="#8a6a0b" stroke="#1b1a17" stroke-width="2.5"/><circle cx="${GX(c)}" cy="${GY(r)}" r="8" fill="#d9b44a" stroke="#1b1a17" stroke-width="2.5"/><circle cx="${GX(c)}" cy="${GY(r)}" r="3" fill="#1b1a17"/>`;
  s+=``;
  $('board').innerHTML=s;
  // keep labels readable on vertical parts
  $('board').querySelectorAll('.pt').forEach(g=>{const tr=g.getAttribute('transform');const m=/rotate\((\d+)\)/.exec(tr);const r=m?+m[1]:0;
    if(r)g.querySelectorAll('text').forEach(t=>{const x=+t.getAttribute('x'),y=+t.getAttribute('y');t.setAttribute('transform',`rotate(${-r} ${x} ${y})`)})});
  if(withTray)renderLabTray();
}
function renderLabTray(){
  const used={};parts.forEach(p=>{if(!p.fixed){const k=p.type==='res'?'r'+p.val:p.type;used[k]=(used[k]||0)+1}});
  const box='-60 -32 120 64';
  $('labTray').innerHTML=Object.entries(LB.tray).map(([k,n])=>{const left=n-(used[k]||0),t=trayType(k),fake={type:t,val:trayVal(k),id:'x',on:false};
    return`<button class="bin ${left?'':'empty'} ${armed===k?'armed':''}" data-k="${k}" aria-label="${PT[t].n}${t==='res'?' '+ohm(fake.val):''}, sisa ${left}"><svg viewBox="${box}">${partBody(fake)}</svg><span>${t==='res'?ohm(fake.val):PT[t].n}${left>1?' ×'+left:''}</span></button>`}).join('');
}
function renderGoals(){
  $('goals').innerHTML=LB.goals.map((g,i)=>`<li class="${latched[i]?'ok':''}"><i></i>${g.t}</li>`).join('');
}
function renderLabLvls(){
  const L=labS();
  $('labLvls').innerHTML=LABLV.map((l,i)=>{const st=L.stars[l.id]||0,lock=l.id>L.unlocked;
    return`<button data-l="${l.id}" style="--r:${[-1.5,1,-.5,1.5,-1][i]}deg" aria-current="${l.id===LB.id}" ${lock?'disabled':''}>${l.id}. ${l.name}<small>${lock?'TERKUNCI':miniStars(st)+nlTag('lab',l.id)}</small></button>`}).join('');
}
/* ---------- per-frame: current flow dots + motor ---------- */
function labFrame(dt){
  labT+=dt;flowPh+=dt;revCheck(dt);
  if(!sim)return;const fl=$('flow');if(!fl)return;let s='';
  for(const p of parts){const i=sim.I[p.id]||0;if(Math.abs(i)<.001)continue;
    const[a,c]=terminals(p),ax=GX(a%COLS),ay=GY(a/COLS|0),cx=GX(c%COLS),cy=GY(c/COLS|0);
    // conventional current inside element flows a→c when i>0 (battery: c→a outside? inside battery from − to +)
    let fx=ax,fy=ay,tx=cx,ty=cy;if((p.type==='batt')?i>0:i<0){fx=cx;fy=cy;tx=ax;ty=ay}
    const sp=Math.min(1.6,.35+Math.log10(1+Math.abs(i)*200)*.6),n=3;
    for(let k=0;k<n;k++){const u=((flowPh*sp)+k/n)%1;s+=`<circle cx="${(fx+(tx-fx)*u).toFixed(1)}" cy="${(fy+(ty-fy)*u).toFixed(1)}" r="4.5" fill="#ffe46b" stroke="#1b1a17" stroke-width="1.2"/>`}}
  fl.innerHTML=s;
  for(const p of parts)if(p.type==='motor'){const i=sim.I[p.id]||0;p.ang=(p.ang||0)+i*2400*dt;const r=document.getElementById('rot'+p.id);if(r)r.setAttribute('transform',`rotate(${p.ang})`)}
  const mot=parts.some(p=>p.type==='motor'&&Math.abs(sim.I[p.id]||0)>.05);
  if(mot&&!hum){humStart();humSet(.8)}else if(!mot&&hum)humStop();
}
/* ---------- interaction ---------- */
function bPt(cx,cy){const sv=$('board'),p=sv.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(sv.getScreenCTM().inverse())}
function nearestEdge(pt){let best=null,bd=1e9;for(const e of EDGES){const[mx,my]=edgeMid(e),d=Math.hypot(mx-pt.x,my-pt.y);if(d<bd){bd=d;best=e}}return bd<48?best:null}
function addPart(k,e,ev='place'){
  if(!e)return false;if(partAt(e)){labMsg('Celah itu sudah terisi. Pilih celah kosong di antara dua pin.',true);return false}
  const t=trayType(k),p={id:++pid,type:t,edge:e,val:trayVal(k),on:t==='switch'?false:true,flip:false,col:['#d8332f','#1b1a17','#2b59c3','#23804a'][pid%4]};
  parts.push(p);SFX.snap();if(t==='switch')labMsg('Saklar terpasang dalam posisi OFF. Ketuk saklar untuk menekannya.');
  const left=LB.tray[k]-parts.filter(q=>!q.fixed&&(q.type==='res'?'r'+q.val:q.type)===k).length;if(!left)armed=null;
  resolveAll(ev);return true;
}
function labMsg(t,bad){const f=$('labFact');f.textContent=t;f.style.color=bad?'#a3201c':'';if(bad){SFX.bad();f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}}
$('labTray').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.bin');if(!b||b.classList.contains('empty'))return;ac();closePop();
  const k=b.dataset.k,sx=e.clientX,sy=e.clientY;let moved=false,gh=null;b.setPointerCapture(e.pointerId);SFX.pick();
  const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;armed=k;gh=document.createElement('div');gh.className='ghost';gh.innerHTML=b.querySelector('svg').outerHTML;document.body.appendChild(gh);renderBoard(false);b.classList.add('armed')}
    if(gh){gh.style.left=ev.clientX+'px';gh.style.top=ev.clientY+'px'}};
  const up=ev=>{b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);
    if(gh){gh.remove();const r=$('board').getBoundingClientRect();armed=null;
      if(ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom){if(!addPart(k,nearestEdge(bPt(ev.clientX,ev.clientY))))renderBoard()}else renderBoard()}
    else{armed=armed===k?null:k;renderBoard();if(armed)labMsg('Sekarang ketuk celah kosong di papan (garis putus-putus kuning).')}};
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
});
$('labTray').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.bin')){e.preventDefault();const b=e.target.closest('.bin');if(b.classList.contains('empty'))return;
  const k=b.dataset.k,free=EDGES.find(x=>!partAt(x));armed=k;renderBoard();labMsg('Ketuk celah kosong di papan untuk memasang.')}});
$('board').addEventListener('pointerdown',e=>{
  ac();const g=e.target.closest('.pt');
  if(g&&!armed){openPop(+g.dataset.id,e);return}
  const pt=bPt(e.clientX,e.clientY);
  if(armed){const ed=nearestEdge(pt);if(ed){if(!partAt(ed))addPart(armed,ed);else{const q=partAt(ed);openPop(q.id,e)}}return}
  closePop();
});
function openPop(id,e){
  const p=parts.find(q=>q.id===id);if(!p)return;selPart=p;SFX.click();
  if(p.type==='switch'&&!p.fixed&&e&&e.detail!==-1){p.on=!p.on;SFX.sw();resolveAll('toggle')}
  const r=$('labMat').getBoundingClientRect(),[mx,my]=edgeMid(p.edge),x=mx/900*r.width,y=my/560*r.height;
  const i=sim?sim.I[p.id]||0:0,[a,c]=terminals(p),v=sim?Math.abs(sim.V[a]-sim.V[c]):0;
  const nm=p.type==='res'?'Resistor '+ohm(p.val):PT[p.type].n;
  const btn=[];
  if(p.type==='switch')btn.push(`<button class="go" data-a="sw">${p.on?'MATIKAN':'NYALAKAN'}</button>`);
  if((p.type==='led'||p.type==='motor')&&!p.burned&&!p.fixed)btn.push('<button data-a="flip">BALIK</button>');
  if(p.type==='motor'&&p.fixed)btn.push('<button data-a="flip">BALIK</button>');
  if(p.burned)btn.push('<button class="go" data-a="new">GANTI LED</button>');
  if(!p.fixed)btn.push('<button data-a="del">LEPAS</button>');
  const pp=$('pop2');pp.innerHTML=`<b>${nm}</b><div class="rd">${p.burned?'PUTUS':v.toFixed(1).replace('.',',')+' V · '+(Math.abs(i)>=1?Math.abs(i).toFixed(1).replace('.',',')+' A':Math.round(Math.abs(i)*1000)+' mA')}</div><div class="row">${btn.join('')}</div>`;
  pp.style.left=clamp(x,90,r.width-90)+'px';pp.style.top=Math.max(y-20,96)+'px';pp.hidden=false;
}
function closePop(){$('pop2').hidden=true;selPart=null}
$('pop2').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!selPart)return;const p=selPart,a=b.dataset.a;
  if(a==='sw'){p.on=!p.on;SFX.sw();resolveAll('toggle');{const[mx,my]=edgeMid(p.edge),[cx,cy]=svgC($('board'),mx,my);burst(cx,cy,{n:8,shape:'spark',col:['#9fe8ff','#fff'],sp:200,g:0,life:.3})}}
  if(a==='flip'){p.flip=!p.flip;SFX.snap();resolveAll('flip')}
  if(a==='new'){p.burned=false;SFX.snap();resolveAll('place')}
  if(a==='del'){parts=parts.filter(q=>q!==p);SFX.pick();closePop();resolveAll('del');return}
  openPop(p.id,{detail:-1});
});
$('labClear').onclick=()=>{parts=parts.filter(p=>p.fixed);closePop();armed=null;SFX.click();resolveAll('del');labMsg('Papan dikosongkan.')};
$('labLvls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SFX.click();loadLab(+b.dataset.l)});
$('labHub').onclick=()=>goScreen('hub');
/* ---------- level flow ---------- */
function loadLab(id){
  const L=labS();L.lv=id;save();LB=LABLV[id-1];parts=[];pid=0;latched=LB.goals.map(()=>false);labDone=false;penalty={burn:false,short:false};armed=null;closePop();humStop();
  for(const[t,e]of LB.fixed)parts.push({id:++pid,type:t,edge:e,fixed:true,on:true,flip:false});
  $('labRes').hidden=true;renderLabLvls();say(LB.say,'idle');labMsg('Seret komponen ke celah di antara dua pin, atau ketuk laci lalu ketuk celahnya.');resolveAll(null);
}
function labWin(){
  labDone=true;const L=labS(),wires=parts.filter(p=>p.type==='wire').length;
  let n=3;const why=[];if(penalty.burn||penalty.short){n--;why.push(penalty.burn?'ada LED yang putus':'sempat korsleting')}
  if(wires>LB.par){n--;why.push(`memakai ${wires} kabel (bintang 3: paling banyak ${LB.par})`)}
  const prevS=L.stars[LB.id]||0;if(prevS<n)L.stars[LB.id]=n;if(LB.id===L.unlocked&&L.unlocked<LABLV.length)L.unlocked++;save();grantXP(prevS,n);
  SFX.win();musDuck();setTimeout(SFX.stampS,350);setTimeout(()=>winBurst($('labRes')),10);say(['Rangkaianmu bekerja! Kamu baru saja memakai hukum Ohm seperti teknisi sungguhan.','Hebat! Saklar memutus dan menyambung jalan arus.','Pas! Resistor menahan arus supaya LED aman.','Paralel! Tiap lampu mendapat tegangan penuh dari baterai.','Robotmu siap jalan. Ini rangkaian yang sama dengan robot di kelas IQ Robotic.'][LB.id-1],'happy');
  const box=$('labRes');box.hidden=false;const next=LB.id<LABLV.length;
  box.innerHTML=`<div class="stamp">LULUS<svg viewBox="0 0 66 20">${[0,1,2].map(i=>`<path transform="translate(${4+i*21} 1)" d="M9 0l2.4 5.3 5.7.6-4.3 3.9 1.2 5.6L9 12.6 4 15.4l1.2-5.6L.9 5.9l5.7-.6z" fill="${i<n?'#c92a26':'none'}" stroke="#c92a26" stroke-width="1.6"/>`).join('')}</svg></div>
    <b>Tantangan ${LB.id} selesai.</b>${why.length?`<span class="tip">Bintang berkurang karena ${why.join(' dan ')}.</span>`:'<span class="tip">Rapi dan aman. Tiga bintang.</span>'}
    <div class="row" style="margin-top:10px;clear:both">${next?`<button class="go" id="labNext">TANTANGAN ${LB.id+1} ▸</button>`:'<button class="go" id="labHome">KEMBALI KE PLAZA</button>'}<button id="labAgain">ULANGI</button></div>`;
  if(innerWidth<900)box.scrollIntoView({block:'center',behavior:'smooth'});
  const nx=$('labNext');if(nx)nx.onclick=()=>loadLab(LB.id+1);const hm=$('labHome');if(hm)hm.onclick=()=>goScreen('hub');$('labAgain').onclick=()=>loadLab(LB.id);
  renderLabLvls();renderGoals();
}
function labEnter(){const L=labS();loadLab(Math.min(L.lv||1,L.unlocked))}
SFX.pop=()=>{noise(.12,.5,1800);tone(900,.06,'square',.05,-600)};
SFX.sizzle=()=>{noise(.7,.18,5000,0,'highpass')};
SFX.sw=()=>{tone(1800,.02,'square',.04);noise(.03,.2,4000)};
window.__LAB={place:(k,e)=>addPart(k,e),toggle:()=>{const p=parts.find(q=>q.type==='switch');if(p){p.on=!p.on;resolveAll('toggle')}},flip:t=>{const p=parts.find(q=>q.type===t&&!q.fixed)||parts.find(q=>q.type===t);p.flip=!p.flip;resolveAll('flip')},del:t=>{const i=parts.findIndex(q=>q.type===t&&!q.fixed);if(i>=0)parts.splice(i,1);resolveAll('del')},state:()=>({latched,labDone,I:sim&&parts.map(p=>[p.type,p.edge,+(sim.I[p.id]||0).toFixed(4),!!p.burned]),bub:$('bub').textContent,short:!!(sim&&sim.short)}),load:loadLab};

