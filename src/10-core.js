const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fmt=v=>v.toFixed(1).replace('.',',');

/* ================= SAVE ================= */
const KEY='iqr-park-v1',PKEY='iqr-park-pemain';let SKEY=KEY,PLY={active:'',list:[]};
try{PLY=Object.assign(PLY,JSON.parse(localStorage.getItem(PKEY)||'{}'))}catch(e){}
if(PLY.active&&PLY.list.some(p=>p.id===PLY.active))SKEY=KEY+':'+PLY.active;
const DEF={lv:1,unlocked:1,stars:{},parts:{},n:2,th:50,spd:140,rules:{2:{},3:{}},mem:false,cal:{},muted:false,seenHint:false};
let S;
function readSave(k){const d=JSON.parse(JSON.stringify(DEF));try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}}
S=readSave(SKEY);
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}};

/* ================= AUDIO (synth, no files) ================= */
let AC=null,master=null;
function ac(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination)}catch(e){return null}}
  if(AC.state==='suspended')AC.resume();
  master.gain.value=S.muted?0:1;return AC;
}
function tone(f,d,type='square',v=.06,slide=0,delay=0){
  const a=ac();if(!a||S.muted)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02);
}
function noise(d,v,freq,delay=0,type='bandpass'){
  const a=ac();if(!a||S.muted)return;const t=a.currentTime+delay,len=Math.ceil(a.sampleRate*d),b=a.createBuffer(1,len,a.sampleRate),ch=b.getChannelData(0);
  for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;f.Q.value=1.2;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t);
}
const SFX={
  pick(){tone(520,.05,'triangle',.07,120)},
  snap(){noise(.04,.35,3200);tone(140,.08,'square',.05,-50,.01)},
  bad(){tone(150,.12,'sawtooth',.05,-30);tone(120,.16,'sawtooth',.05,-30,.1)},
  click(){tone(880,.025,'square',.025)},
  tick(){tone(1400,.012,'square',.02)},
  boot(){[262,330,392,523].forEach((f,i)=>tone(f,.13,'square',.045,0,i*.08));noise(.3,.05,500,0,'lowpass')},
  step(){noise(.025,.05,700)},
  shutter(){noise(.42,.12,420);for(let i=0;i<7;i++)tone(90+i*4,.03,'square',.02,0,i*.055)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.08,0,i*.1));tone(1047,.4,'square',.03,0,.42)},
  fail(){nlFail();tone(330,.15,'square',.05,-120);tone(220,.3,'square',.05,-110,.14)},
  stampS(){noise(.08,.5,250,0,'lowpass');tone(80,.12,'sine',.2,-30)},
  ok(){tone(660,.07,'triangle',.06);tone(990,.12,'triangle',.06,0,.07)}
};
let hum=null;
function humStart(){const a=ac();if(!a||S.muted)return;humStop();const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.value=70;f.type='lowpass';f.frequency.value=600;g.gain.value=.025;o.connect(f);f.connect(g);g.connect(master);o.start();hum={o,g}}
function humSet(x){if(hum&&AC)hum.o.frequency.setTargetAtTime(55+x*150,AC.currentTime,.05)}
function humStop(){if(hum){try{hum.g.gain.setTargetAtTime(0,AC.currentTime,.03);hum.o.stop(AC.currentTime+.15)}catch(e){}hum=null}}
const SND_ON='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#1b1a17"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#1b1a17" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const SND_OFF='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#1b1a17"/><path d="M16 9l6 6M22 9l-6 6" stroke="#c92a26" stroke-width="2.4" stroke-linecap="round"/></svg>';
function sndUI(){document.querySelectorAll('[data-snd]').forEach(b=>{b.innerHTML=S.muted?SND_OFF:SND_ON;b.setAttribute('aria-pressed',String(!S.muted))})}
document.querySelectorAll('[data-snd]').forEach(b=>b.addEventListener('click',()=>{S.muted=!S.muted;save();ac();sndUI();SFX.click()}));
sndUI();
/* ================= MUSIK GENERATIF (tanpa file, tanpa lagu berhak cipta) ================= */
let musG=null,musTimer=null,musStep=0,musNext=0,musTheme=null,noiseBuf=null;
const MUSIC={
  // semua tema kunci mayor, progresi I–V–vi–IV yang riang
  plaza:{bpm:126,prog:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]],bass:[36,31,33,29],lv:.03,
    lead:[76,0,79,0,84,0,79,0,76,0,79,81,79,0,76,0, 74,0,79,0,83,0,79,0,74,0,76,79,76,0,74,0, 72,0,76,0,81,0,76,0,72,0,74,76,74,0,72,0, 72,0,77,0,81,0,79,77,76,0,74,0,72,74,76,79]},
  kota:{bpm:108,prog:[[60,64,67],[65,69,72],[60,64,67],[55,59,62]],bass:[36,41,36,31],lv:.02,
    lead:[72,0,0,0,76,0,0,0,79,0,0,0,76,0,0,0, 77,0,0,0,81,0,0,0,79,0,77,0,76,0,0,0, 72,0,0,0,76,0,79,0,84,0,0,0,79,0,0,0, 77,0,76,0,74,0,0,0,71,0,74,0,72,0,0,0]},
  drone:{bpm:116,prog:[[58,62,65],[65,69,72],[67,70,74],[63,67,70]],bass:[34,41,43,39],lv:.016,
    lead:[82,0,0,81,0,0,77,0,0,0,74,0,77,0,0,0, 81,0,0,84,0,0,81,0,0,0,77,0,72,0,0,0, 82,0,0,79,0,0,74,0,0,0,77,0,79,0,0,0, 75,0,79,0,82,0,0,0,81,0,79,0,77,0,0,0]},
  lf:{bpm:136,prog:[[67,71,74],[62,66,69],[64,67,71],[60,64,67]],bass:[43,38,40,36],lv:.022,
    lead:[79,0,83,0,86,0,83,0,79,0,0,0,81,83,0,0, 78,0,81,0,86,0,81,0,78,0,0,0,79,81,0,0, 76,0,79,0,83,0,79,0,76,0,79,0,81,0,83,0, 76,0,79,0,84,0,83,0,81,0,79,0,76,0,74,0]},
  lab:{bpm:112,prog:[[65,69,72],[60,64,67],[62,65,69],[58,62,65]],bass:[41,36,38,34],lv:.016,
    lead:[81,0,0,0,84,0,81,0,79,0,0,0,77,0,0,0, 79,0,0,0,84,0,79,0,76,0,0,0,72,0,0,0, 77,0,0,0,81,0,77,0,74,0,0,0,76,0,77,0, 74,0,0,0,77,0,74,0,70,0,72,0,74,0,77,0]},
  ai:{bpm:118,prog:[[64,68,71],[61,64,68],[57,61,64],[59,63,66]],bass:[40,37,33,35],lv:.016,
    lead:[83,0,0,80,0,0,76,0,78,0,80,0,0,0,0,0, 80,0,0,76,0,0,73,0,75,0,76,0,0,0,0,0, 76,0,78,0,80,0,81,0,80,0,78,0,76,0,0,0, 78,0,80,0,83,0,0,0,80,0,78,0,75,0,71,0]},
  logic:{bpm:122,prog:[[62,66,69],[57,61,64],[59,62,66],[55,59,62]],bass:[38,33,35,31],lv:.016,
    lead:[78,0,81,0,86,0,0,0,81,0,78,0,0,0,0,0, 76,0,81,0,85,0,0,0,81,0,76,0,0,0,0,0, 74,0,78,0,83,0,0,0,78,0,81,0,83,0,0,0, 74,0,79,0,83,0,81,0,79,0,78,0,76,0,74,0]}
};
const mf=m=>440*Math.pow(2,(m-69)/12);
function musInit(){const a=ac();if(!a)return null;if(!musG){musG=a.createGain();musG.gain.value=S.music===false?0:.55;musG.connect(a.destination);
  const len=a.sampleRate*.5,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;noiseBuf=b}return a}
function mtone(f,t,d,type,v,att=.006){const a=AC,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(musG);o.start(t);o.stop(t+d+.05)}
function mnoise(t,d,v,f,type){const a=AC,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(musG);s.start(t);s.stop(t+d+.02)}
function mkick(t,v){const a=AC,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+.1);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(musG);o.start(t);o.stop(t+.2)}
function musPlayStep(th,step,t,sp){
  const bar=Math.floor(step/16)%4,s=step%16,ch=th.prog[bar];
  // pad cerah (oktaf atas, sangat lembut)
  if(s===0)ch.forEach(n=>mtone(mf(n+12),t,sp*14,'sine',.012,.15));
  // bass memantul: akar dan oktaf bergantian tiap 1/8
  if(s%2===0)mtone(mf(th.bass[bar]+(s%4===2?12:0)),t,sp*1.6,'triangle',.1);
  // arpeggio berkilau 1/16 naik
  {const up=[0,1,2,3,2,1],n=ch[up[s%6]%3]+(up[s%6]===3?24:12);mtone(mf(n),t,sp*.9,'triangle',.014)}
  // melodi utama (square + sine supaya renyah tapi manis)
  const n=th.lead[step%64];if(n){mtone(mf(n),t,sp*1.7,'square',th.lv);mtone(mf(n+12),t,sp*1.2,'sine',th.lv*.6)}
  // drum: kick, tepuk tangan, shaker
  if(s===0||s===8||s===10)mkick(t,s===10?.12:.2);
  if(s===4||s===12){mnoise(t,.09,.08,1600,'bandpass');mnoise(t+.012,.07,.06,2200,'bandpass')}
  if(s%2===1)mnoise(t,.03,.022,9000,'highpass');
  if(s===14&&bar===3)[0,1,2].forEach(i=>mtone(mf(ch[i]+24),t+i*sp*.5,sp,'triangle',.02));
}
function musSchedule(){if(!AC||!musTheme)return;const th=MUSIC[musTheme],sp=60/th.bpm/4;
  while(musNext<AC.currentTime+.25){musPlayStep(th,musStep,musNext,sp);musNext+=sp;musStep++}}
function music(theme){if(!musInit())return;if(musTheme===theme)return;musTheme=theme;musStep=0;musNext=AC.currentTime+.08;if(!musTimer)musTimer=setInterval(musSchedule,40)}
function musDuck(sec=2.2){if(!musG||S.music===false)return;const t=AC.currentTime;musG.gain.cancelScheduledValues(t);musG.gain.setValueAtTime(musG.gain.value,t);musG.gain.linearRampToValueAtTime(.12,t+.15);musG.gain.linearRampToValueAtTime(.55,t+sec)}
const MUS_ON='<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#1b1a17" stroke-width="2.2" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#1b1a17"/><circle cx="17.5" cy="16" r="3" fill="#1b1a17"/></svg>';
const MUS_OFF='<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#8f877a" stroke-width="2.2" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#8f877a"/><circle cx="17.5" cy="16" r="3" fill="#8f877a"/><path d="M3 3l18 18" stroke="#c92a26" stroke-width="2.6" stroke-linecap="round"/></svg>';
function musUI(){document.querySelectorAll('[data-mus]').forEach(b=>{b.innerHTML=S.music===false?MUS_OFF:MUS_ON;b.setAttribute('aria-pressed',String(S.music!==false))})}
document.querySelectorAll('[data-mus]').forEach(b=>b.addEventListener('click',()=>{S.music=S.music===false;save();musInit();if(musG)musG.gain.setTargetAtTime(S.music===false?0:.55,AC.currentTime,.05);musUI();SFX.click()}));
musUI();

/* ================= PARTIKEL GLOBAL (lapisan di atas semua layar) ================= */
const pfc=$('fx'),pfx=pfc.getContext('2d');let PS=[],pdpr=1;
function pfxResize(){pdpr=Math.min(2,devicePixelRatio||1);pfc.width=innerWidth*pdpr;pfc.height=innerHeight*pdpr}
pfxResize();addEventListener('resize',pfxResize);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(x,y,o={}){if(RM)return;const n=o.n||16,cols=o.col||['#ffd23f','#ff5a1f','#fff'];
  for(let i=0;i<n;i++){const a=o.dir!=null?o.dir+(Math.random()-.5)*(o.spread||1.2):Math.random()*Math.PI*2,sp=(o.sp||220)*(.4+Math.random()*.8);
    PS.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||0),g:o.g==null?420:o.g,life:0,max:(o.life||.8)*(.6+Math.random()*.6),s:(o.size||5)*(.6+Math.random()*.8),c:cols[i%cols.length],sh:o.shape||'dot',r:Math.random()*6,vr:(Math.random()-.5)*10,drag:o.drag||1.6})}}
function ring(x,y,col='#ffd23f',R=60){if(RM)return;PS.push({x,y,vx:0,vy:0,g:0,life:0,max:.55,s:R,c:col,sh:'ring',r:0,vr:0,drag:0})}
function floatText(x,y,t,col='#ffd23f'){PS.push({x,y,vx:0,vy:-60,g:0,life:0,max:1.1,s:22,c:col,sh:'text',t,r:0,vr:0,drag:0})}
function starPathAt(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath()}
function pfxStep(dt){
  pfx.setTransform(pdpr,0,0,pdpr,0,0);pfx.clearRect(0,0,innerWidth,innerHeight);if(!PS.length)return;
  PS=PS.filter(p=>(p.life+=dt)<p.max);
  for(const p of PS){const k=1-p.life/p.max;p.vx*=1-Math.min(1,p.drag*dt);p.vy=p.vy*(1-Math.min(1,p.drag*dt))+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    pfx.globalAlpha=Math.min(1,k*1.6);pfx.fillStyle=p.c;pfx.strokeStyle=p.c;
    if(p.sh==='star'){pfx.save();pfx.translate(p.x,p.y);pfx.rotate(p.r);starPathAt(pfx,0,0,p.s);pfx.fill();pfx.lineWidth=1.5;pfx.strokeStyle='#1b1a17';pfx.stroke();pfx.restore()}
    else if(p.sh==='spark'){pfx.lineWidth=2.5;pfx.beginPath();pfx.moveTo(p.x,p.y);pfx.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);pfx.stroke()}
    else if(p.sh==='ring'){pfx.lineWidth=5*k;pfx.beginPath();pfx.arc(p.x,p.y,p.s*(1-k*.85)+6,0,7);pfx.stroke()}
    else if(p.sh==='text'){pfx.font='22px Bungee, sans-serif';pfx.textAlign='center';pfx.lineWidth=4;pfx.strokeStyle='#1b1a17';pfx.strokeText(p.t,p.x,p.y);pfx.fillText(p.t,p.x,p.y)}
    else if(p.sh==='smoke'){pfx.globalAlpha=k*.5;pfx.beginPath();pfx.arc(p.x,p.y,p.s*(2-k),0,7);pfx.fill()}
    else{pfx.beginPath();pfx.arc(p.x,p.y,p.s*k+.5,0,7);pfx.fill()}}
  pfx.globalAlpha=1;
}
/* 2.5D: salinan gelap bertumpuk di bawah gambar, jadi tampak punya tebal */
function ex25(inner,h=6,sh=true,rot=0){const u=inner.replace(/ id="[^"]*"/g,'').replace(/<text[\s\S]*?<\/text>/g,'').replace(/<(circle|rect)[^>]*opacity[^>]*>/g,''),a=rot*Math.PI/180,o=(x,y)=>`translate(${(x*Math.cos(a)+y*Math.sin(a)).toFixed(1)} ${(-x*Math.sin(a)+y*Math.cos(a)).toFixed(1)})`;
  let s=sh?`<g opacity=".28" style="filter:brightness(0)" transform="${o(h+2,h+5)}">${u}</g>`:'';s+='<g style="filter:brightness(.5)">';for(let i=h;i>=1;i-=2)s+=`<g transform="${o(0,i)}">${u}</g>`;return s+'</g>'+inner}
const elC=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function svgC(svg,x,y){const p=svg.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(svg.getScreenCTM());return[q.x,q.y]}
function canC(cv,x,y,w,h){const r=cv.getBoundingClientRect();return[r.left+x/w*r.width,r.top+y/h*r.height]}
function winBurst(box){setTimeout(()=>{const st=box.querySelector('.stamp');if(!st)return;const[x,y]=elC(st);burst(x,y,{n:22,shape:'star',size:9,sp:300,col:['#ffd23f','#ff5a1f','#fff'],life:1.1,g:380});ring(x,y,'#c92a26',70)},380)}

function miniStars(n){return`<svg width="48" height="14" viewBox="0 0 48 14" aria-label="${n} dari 3 bintang">${[0,1,2].map(i=>`<path transform="translate(${1+i*16} 0.5)" d="M6.5 0l1.8 4 4.3.4-3.2 2.9.9 4.2-3.8-2.2-3.8 2.2.9-4.2L.4 4.4l4.3-.4z" fill="${i<n?'#ff5a1f':'none'}" stroke="#1b1a17" stroke-width="1.2"/>`).join('')}</svg>`}
const STAR='<svg viewBox="0 0 20 20"><path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L1.4 7.8l6-.7z" fill="#ff5a1f" stroke="#1b1a17" stroke-width="1.6" stroke-linejoin="round"/></svg>';

/* ================= SCREEN SWITCH (rolling shutter) ================= */
let screen='hub';
const SCREENS=['hub','lf','lab','logic','ai','kota','drone','lampu','lengan','kode','agv','pabrik','profesor'];
const need3D=id=>['lf','kota','drone','logic','lampu','lengan','kode','agv','pabrik','profesor'].includes(id);
const TEMA={lampu:'kota',lengan:'lf',kode:'logic',agv:'drone',pabrik:'lf',profesor:'ai'};
function goScreen(to){if(!G3.ok&&need3D(to))return;if(to!=='hub'&&!(gameOf(to)||{}).open)return;
  const sh=$('shutter');SFX.shutter();sh.classList.add('down');vocStop();
  setTimeout(()=>{
    SCREENS.forEach(k=>$(k).hidden=to!==k);if(to!=='hub'&&intro.on){$('intro').hidden=true;intro.on=false}screen=to;humStop();vocStop();
    const sc=$(to);sc.classList.remove('enter');void sc.offsetWidth;if(to!=='hub')sc.classList.add('enter');music(to==='hub'?'plaza':MUSIC[TEMA[to]||to]?TEMA[to]||to:'plaza');
    if(to==='hub'){G3.mount($('hubc'));hubUI();hubReturn()}
    else{G3.unmount();(GM[to]?GM[to].enter:{lab:labEnter,ai:aiEnter,kota:kotaEnter}[to])()}
    setTimeout(()=>sh.classList.remove('down'),120);
  },430);
}
