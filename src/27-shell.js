/* =====================================================================
   KERANGKA GAME 3D: bar level, mentor, tujuan, hasil, sertifikat
   ===================================================================== */
const STAMP=n=>`<div class="stamp">LULUS<svg viewBox="0 0 66 20">${[0,1,2].map(i=>`<path transform="translate(${4+i*21} 1)" d="M9 0l2.4 5.3 5.7.6-4.3 3.9 1.2 5.6L9 12.6 4 15.4l1.2-5.6L.9 5.9l5.7-.6z" fill="${i<n?'#c92a26':'none'}" stroke="#c92a26" stroke-width="1.6"/>`).join('')}</svg></div>`;
function mkShell(id,levels,load){
  const el=$(id),st=()=>gS(id);
  el.innerHTML=`<header class="lfbar"><button class="back" data-hub aria-label="Kembali ke plaza">‹ PLAZA</button><nav class="lvls" aria-label="Pilih tantangan"></nav><button class="snd" data-voc aria-label="Suara pemandu"></button><button class="snd" data-mus aria-label="Musik"></button><button class="snd" data-snd aria-label="Suara"></button></header>
  <main class="lfmain"><section class="stagewrap"><div class="mat m3"><div class="hud3"></div></div></section><aside class="board"><div class="mentor"><svg viewBox="0 0 120 136" aria-hidden="true"></svg><div class="bub" role="status"></div></div><ul class="goals"></ul><div class="pane ctl"></div><div class="res" hidden role="status"></div></aside></main>`;
  const q=s=>el.querySelector(s),X={id,el,mat:q('.mat'),hud:q('.hud3'),ctl:q('.ctl'),res:q('.res'),cur:levels[0],done:false,goals:[]};
  X.say=(t,m='idle')=>{const b=q('.bub');if(b.textContent===t)return;voc(t,m);b.textContent=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');q('.mentor svg').innerHTML=mascotSVG(m)};
  X.hush=(t,m)=>{q('.bub').textContent=t;q('.mentor svg').innerHTML=mascotSVG(m)};
  X.goal=a=>{X.goals=a;q('.goals').innerHTML=a.map(g=>`<li class="${g.ok?'ok':''}"><i></i>${g.t}</li>`).join('')};
  X.tick=i=>{if(X.goals[i]&&!X.goals[i].ok){X.goals[i].ok=true;X.goal(X.goals);SFX.ok()}};
  X.tabs=()=>{const s=st();q('.lvls').innerHTML=levels.map((l,i)=>{const lock=l.id>s.unlocked;return`<button data-l="${l.id}" style="--r:${[-1.5,1,-.5,1.5,-1][i%5]}deg" aria-current="${l.id===X.cur.id}" ${lock?'disabled':''}>${l.id}. ${l.name}<small>${lock?'TERKUNCI':miniStars(s.stars[l.id]||0)+nlTag(id,l.id)}</small></button>`}).join('')};
  X.tabIn=()=>{const n=q('.lvls'),a=n.querySelector('[aria-current=true]');if(a)n.scrollLeft=a.offsetLeft-n.offsetLeft-24};
  X.go=i=>{const s=st();s.lv=i;save();nlReset();X.cur=levels[i-1];X.done=false;X.res.hidden=true;X.tabs();X.tabIn();load(X.cur)};
  X.enter=()=>{G3.mount(X.mat);const s=st();X.go(Math.min(s.lv||1,s.unlocked))};
  X.fail=(what,tip,btn)=>{SFX.fail();X.say(tip,'worry');X.res.hidden=false;X.res.innerHTML=`<b>${what}</b><span class="tip">${tip}</span>${btn?`<div class="row" style="margin-top:10px"><button class="go">${btn[0]}</button></div>`:''}`;if(btn)X.res.querySelector('button').onclick=()=>{X.res.hidden=true;btn[1]()};if(innerWidth<900)X.res.scrollIntoView({block:'nearest',behavior:'smooth'})};
  X.win=(n,head,tip,say,own)=>{if(X.done)return;X.done=true;const s=st(),i=X.cur.id,p=s.stars[i]||0,last=i>=levels.length;if(p<n)s.stars[i]=n;if(i===s.unlocked&&!last)s.unlocked++;save();SFX.win();musDuck();setTimeout(SFX.stampS,350);vocJ=.9;X.say(say,'happy');vocJ=0;
    X.res.hidden=false;X.res.innerHTML=`${STAMP(n)}<b>${head}</b><span class="tip">${tip}</span><div class="row" style="margin-top:10px;clear:both">${last?'<button class="go" data-h>KEMBALI KE PLAZA</button>':`<button class="go" data-n>${levels[i].name.toUpperCase()} ▸</button>`}<button data-a>ULANGI</button></div>`;
    winBurst(X.res);X.tabs();if(innerWidth<900)X.res.scrollIntoView({block:'center',behavior:'smooth'});grantXP(p,n,own);X.tabs()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if('hub' in b.dataset||'h' in b.dataset)goScreen('hub');else if(b.dataset.l){SFX.click();X.go(+b.dataset.l)}else if('n' in b.dataset){SFX.click();X.go(X.cur.id+1)}else if('a' in b.dataset){SFX.click();X.go(X.cur.id)}
    else if('mus' in b.dataset){S.music=S.music===false;save();musInit();if(musG)musG.gain.setTargetAtTime(S.music===false?0:.55,AC.currentTime,.05);musUI()}else if('snd' in b.dataset){S.muted=!S.muted;save();ac();sndUI();if(S.muted)vocStop()}});
  return X}
