/* ================= MAIN LOOP ================= */
function frame(ts){
  const raw=lastTs?(ts-lastTs)/1000:.016,dt=Math.min(.05,raw);lastTs=ts;
  if(screen==='hub'){if(G3.ok){hubUpdate(dt);hubDraw();if(cardDirty){cardDirty=false;drawPortrait(pcv,pcx,pcv.clientHeight/96,rpg().ava)}}else hubT+=dt}
  else if(screen==='lab')labFrame(dt);
  else if(screen==='logic'){lgFrame(dt);if(G3.ok)lg3Render(dt)}
  else if(screen==='ai')aiFrame(dt);
  else if(screen==='kota')kotaFrame(dt);
  else if(screen==='drone')droneFrame(dt);
  else if(GM[screen])GM[screen].frame(dt);
  else{
    if(running){const sub=10;for(let i=0;i<sub;i++){const res=simStep(robot,dt/sub);if(res){finishRun(res);break}}
      const tr=robot.trail;if(!tr.length||Math.hypot(robot.x-tr[tr.length-1][0],robot.y-tr[tr.length-1][1])>5)tr.push([robot.x,robot.y]);
      humSet((Math.abs(robot.wl)+Math.abs(robot.wr))/2*S.spd/200);teleUI();drawArena()}
    else if(fx){fx.t+=dt;drawArena();if(fx.t>1.2&&fx.k==='win')fx=null}
    else if(stage==='cal'&&!dragging&&Math.random()<.2)updMeters();
    if(G3.ok&&stage!=='build')lf3Render(dt);
  }
  if(G3.ok&&G3.host&&!document.hidden)G3.pace(raw);
  garageFrame();pfxStep(dt);
  if(!window.__HOLD)requestAnimationFrame(frame);
}
function init(){L=LEVELS[Math.min(S.lv,S.unlocked)-1];sndUI();musUI();vocUI();
  if(G3.ok){buildPlaza();G3.mount($('hubc'))}hubUI();introStart();if(!G3.ok)alert3();requestAnimationFrame(frame)}
(document.fonts&&document.fonts.load?Promise.all(['16px Bungee','700 16px Kalam','600 16px Nunito','800 16px Nunito'].map(f=>document.fonts.load(f))).catch(()=>{}):Promise.resolve()).then(init);
window.__IQR={get S(){return S},av,hub,G3,frame,go:t=>goScreen(t),name:n=>newPlayer(n),cert:id=>showCert(id),drawCert,simTest:(lv,cfg)=>{/* test hook */S.lv=lv;L=LEVELS[lv-1];Object.assign(S,cfg);buildTrack();robot=newRobot();let res=null,t=0;while(!res&&t<130){res=simStep(robot,.005);t+=.005}return{res,t:robot.t,plen,floorMin,lineMax,acc:robot.acc/path.length}}};
})();
