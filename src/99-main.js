let lastTs=0;
/* ================= MAIN LOOP ================= */
function frame(ts){
  const raw=lastTs?(ts-lastTs)/1000:.016,dt=Math.min(.05,raw);lastTs=ts;
  if(screen==='hub'){if(G3.ok){hubUpdate(dt);hubDraw();if(cardDirty){cardDirty=false;drawPortrait(pcv,pcx,pcv.clientHeight/96,rpg().ava)}}else hubT+=dt}
  else if(screen==='lab')labFrame(dt);
  else if(screen==='ai')aiFrame(dt);
  else if(screen==='kota')kotaFrame(dt);
  else if(GM[screen])GM[screen].frame(dt);
  if(G3.ok&&G3.host&&!document.hidden)G3.pace(raw);
  ptkTick(dt);garageFrame();pfxStep(dt);
  if(!window.__HOLD)requestAnimationFrame(frame);
}
function init(){sndUI();musUI();vocUI();
  if(G3.ok){buildPlaza();G3.mount($('hubc'))}hubUI();introStart();if(!G3.ok)alert3();requestAnimationFrame(frame)}
(document.fonts&&document.fonts.load?Promise.all(['16px Bungee','700 16px Kalam','600 16px Nunito','800 16px Nunito'].map(f=>document.fonts.load(f))).catch(()=>{}):Promise.resolve()).then(init);
window.__IQR={ptk:ptkBagian,get S(){return S},av,hub,G3,frame,go:t=>goScreen(t),name:n=>newPlayer(n),cert:id=>showCert(id),drawCert};
})();
