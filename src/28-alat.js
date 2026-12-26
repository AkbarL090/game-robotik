/* =====================================================================
   ALAT BERSAMA untuk game 3, 8, 9, 10, 11, 12
   regGame: daftar game dengan layar, waktu simulasi, kamera, dan panel isian
   ===================================================================== */
const GM={};
function regGame(id,levels,load,frame,tap){
  const o=GM[id]={id,X:null,sc:null,cam:null,t:0,q:[],v:{},on:null,act:null,lv:null,tries:0};
  o.after=(s,f)=>o.q.push([o.t+s,f]);
  o.scene=(sky,opt)=>{if(o.sc)o.sc.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material.map){m.material.map.dispose();m.material.dispose()}});o.sc=mkScene(sky,opt);return o.sc};
  // kamera: arah pandang tetap, mundur sendiri kalau layar sempit
  o.view=(p,l,ref=1.35)=>{const a=G3.host?G3.host.clientWidth/Math.max(1,G3.host.clientHeight):1.6,f=a<ref?ref/a:1;o.cam.position.set(l[0]+(p[0]-l[0])*f,l[1]+(p[1]-l[1])*f,l[2]+(p[2]-l[2])*f);o.cam.lookAt(l[0],l[1],l[2])};
  o.set=(k,v)=>{o.v[k]=v;if(o.on)o.on(k,v)};
  o.html=h=>{o.X.ctl.innerHTML=h};
  o.enter=()=>{
    if(!o.X){o.X=mkShell(id,levels,lv=>{o.q=[];o.t=0;o.v={};o.on=o.act=null;o.lv=lv;o.tries=0;o.X.hud.innerHTML='';o.cam=new T3.PerspectiveCamera(32,1,.1,120);load(lv,o)});
      const el=o.X.ctl;
      el.addEventListener('input',e=>{const t=e.target,k=t.dataset.f;if(!k||t.type!=='range')return;const b=t.parentNode.querySelector('b');if(b)b.textContent=t.value.replace('.',',')+(t.dataset.u||'');SFX.tick();o.set(k,+t.value)});
      el.addEventListener('change',e=>{const t=e.target;if(t.tagName==='SELECT'&&t.dataset.f){ac();SFX.snap();const v=t.value;o.set(t.dataset.f,v!==''&&!isNaN(+v)?+v:v)}});
      el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;ac();if(b.dataset.f){SFX.click();const v=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));o.set(b.dataset.f,v!==''&&!isNaN(+v)?+v:v)}else if(b.dataset.do&&o.act){if(b.dataset.do==='run')o.X.hush('Perhatikan baik-baik apa yang terjadi…','think');o.act(b.dataset.do,b)}});
      o.X.hud.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled&&o.act){ac();o.act(b.dataset.do,b)}});
      if(tap)G3.cv.addEventListener('pointerdown',e=>{if(screen===id&&o.sc){ac();tap(e,o)}})}
    musUI();sndUI();vocUI();o.X.enter()};
  o.frame=dt=>{if(!o.sc)return;o.t+=dt;hubT+=dt;for(let i=0;i<o.q.length;i++)if(o.q[i][0]<=o.t){const f=o.q.splice(i--,1)[0][1];f()}frame(dt,o);if(o.sc)G3.render(o.sc,o.cam)};
  return o}
/* ---------- isian panel ---------- */
const num=v=>String(v).replace('.',',');
const slid=(k,l,a,b,st,v,u='')=>`<label class="sld"><span>${l} <b>${num(v)}${u}</b></span><input type="range" min="${a}" max="${b}" step="${st}" value="${v}" data-f="${k}" data-u="${u}" aria-label="${l}"></label>`;
const opts=(k,l,a,v)=>`<div class="opt"><span>${l}</span><div>${a.map(([x,n])=>`<button data-f="${k}" data-v="${x}" aria-pressed="${x===v}">${n}</button>`).join('')}</div></div>`;
const tok=(k,a,v)=>`<select class="tok" data-f="${k}" aria-label="${k}">${v==null?'<option value="" selected disabled>?</option>':''}${a.map(x=>{const[y,n]=Array.isArray(x)?x:[x,x];return`<option value="${y}" ${y===v?'selected':''}>${n}</option>`}).join('')}</select>`;
const code=l=>`<div class="code">${l.map(x=>`<div class="ln" style="--in:${(x.match(/^ */)[0].length)}">${x.trim()}</div>`).join('')}</div>`;
const kw=t=>`<em>${t}</em>`;
const goBtn=(t,d='run',x='')=>`<button class="go big" data-do="${d}" ${x}>${t}</button>`;
const bintang=(n,a=2,b=4)=>n<=a?3:n<=b?2:1;
/* grafik garis kecil di layar 3D. s = [{c,d:[..]}], y0..y1 */
function plot(cv,s,o={}){const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;if(cv.width!==w*d){cv.width=w*d;cv.height=h*d}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const y0=o.y0||0,y1=o.y1||1,n=o.n||Math.max(2,...s.map(q=>q.d.length)),X=i=>6+i/(n-1)*(w-12),Y=v=>h-6-(clamp(v,y0,y1)-y0)/(y1-y0)*(h-12);
  g.strokeStyle='#ffffff40';g.lineWidth=1;(o.lines||[]).forEach(v=>{g.setLineDash([4,4]);g.beginPath();g.moveTo(6,Y(v));g.lineTo(w-6,Y(v));g.stroke();g.setLineDash([])});
  s.forEach(q=>{g.strokeStyle=q.c;g.lineWidth=2.5;g.lineJoin='round';g.beginPath();q.d.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));g.stroke()})}
/* tali/kabel dari titik ke titik dengan lengkung ke bawah */
function rope(a,b,c,r=.05,sag=.5,n=9){const g=new T3.Group(),P=[...Array(n+1)].map((_,i)=>{const k=i/n;return new T3.Vector3(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*sag,a[2]+(b[2]-a[2])*k)});
  for(let i=0;i<n;i++){const l=P[i].distanceTo(P[i+1]),m=cyl(r,r,l*1.06,c,0,0,0,8,.018);m.position.copy(P[i]).add(P[i+1]).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),P[i+1].clone().sub(P[i]).normalize());g.add(m)}return g}
/* mesin roda: kereta AGV yang dipakai di beberapa game */
function mkCart(col=0xffc21a){const g=new T3.Group();g.add(rbox(.9,.26,1.1,col,0,.3,0,.08,.03),box(.8,.06,.96,INK,0,.46,0,0),box(.5,.12,.06,0x9fe8ff,0,.3,-.56,.015));[-.42,.42].forEach(x=>[-.32,.32].forEach(z=>{const w=cyl(.16,.16,.1,INK,x,.16,z,14,0);w.rotation.z=Math.PI/2;g.add(w)}));const l=sph(.07,0xff5a1f,.32,.52,.4,.015);g.add(l);return g}
/* balok teks menghadap kamera */
function label3(t,w=1.2,h=.4,bg='#1b1a17',fg='#ffd23f'){return signPlane(w,h,(x,W2,H2)=>{x.fillStyle=bg;x.fillRect(0,0,W2,H2);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';fitText(x,t,W2/2,H2*.55,W2*.9,H2*.7)},120)}
const near3=(e,o,L,m=52)=>{let b=null;L.forEach(q=>{const p=G3.toScreen(q.x,q.y,q.z,o.cam),d=Math.hypot(p[0]-e.clientX,p[1]-e.clientY);if(d<m){m=d;b=q}});return b};
const boom=(o,x,y,z,k='star',n=14)=>{const[a,b]=G3.toScreen(x,y,z,o.cam);burst(a,b,{n,shape:k==='star'?'star':k,size:7,sp:220,col:k==='smoke'?['#8f877a','#5b5648']:['#ffd23f','#ff5a1f','#fff']})};
