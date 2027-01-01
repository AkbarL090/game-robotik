/* =====================================================================
   NILAI 0–100 untuk setiap tantangan dan setiap level
   3 bintang = 90–100, 2 bintang = 75–89, 1 bintang = 60–74; tiap kali gagal dikurangi 3 (tidak pernah
   turun ke rentang bintang di bawahnya). Tantangan tertentu (lomba, evaluasi) memberi nilai sendiri dari rubrik.
   Petunjuk yang dibeli (29-petunjuk.js) mengurangi nilai misi, paling rendah 60.
   Yang disimpan nilai TERBAIK. Predikat memakai istilah rubrik modul.
   ===================================================================== */
const PRED=v=>v>=85?'Mahir':v>=70?'Cukup':'Mulai berkembang';
const NLB={3:[100,90],2:[89,75],1:[74,60]};
let NF={k:'',n:0};
const nlLv=()=>screen==='lab'?LB.id:screen==='ai'?AL.id:gS(screen).lv;
function nlFail(){if(screen==='hub')return;const k=screen+':'+nlLv();if(NF.k!==k)NF={k,n:0};NF.n++;const G=S.gg||(S.gg={}),a=G[screen]||(G[screen]={}),i=nlLv();a[i]=Math.min(99,(a[i]||0)+1)}
function nlReset(){NF={k:'',n:0}}
const nlFails=()=>NF.k===screen+':'+nlLv()?NF.n:0;
function nlWin(stars,own){const g=screen,i=nlLv(),f=nlFails(),[a,b]=NLB[stars],p=ptkBiaya(g,i),v0=own?own.v:Math.max(b,a-3*f),v=Math.max(Math.min(v0,60),v0-p);ptkReset(g,i);if(!S.nl)S.nl={};const M=S.nl[g]||(S.nl[g]={}),old=M[i]||0;if(v>old)M[i]=v;nlReset();save();return{v,f,p:v0-v,best:Math.max(v,old),own}}
/* nilai satu tantangan; yang dimainkan sebelum ada nilai dihitung dari bintangnya (batas bawah) */
const nlOf=(g,i)=>{const s=(g.raw?g.raw():g.st())[i];if(!s)return null;const v=((S.nl||{})[g.id]||{})[i];return v||NLB[s][1]};
function nlGame(g){const a=Object.keys(g.st()).filter(i=>+i<=g.max).map(i=>nlOf(g,i)).filter(v=>v!=null);return a.length?{v:Math.round(a.reduce((x,y)=>x+y,0)/a.length),n:a.length}:null}
function nlAll(){const a=GAMES.filter(g=>g.open&&gameDone(g.id)).map(g=>nlGame(g).v);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0}
const nlTag=(id,i)=>{const v=nlOf(gameOf(id),i);return v==null?'':`<b class="nlt">${v}</b>`};
/* lencana nilai di kotak hasil layar yang sedang dibuka */
function nlShow(r){setTimeout(()=>{const box=document.querySelector(`#${screen} .res:not([hidden])`);if(!box||box.querySelector('.nil'))return;const d=document.createElement('div');d.className='nil';
  d.innerHTML=`<b>${r.v}</b><span>NILAI<em>${PRED(r.v)}</em>${r.best>r.v?`<small>Terbaikmu ${r.best}</small>`:r.own?'':`<small>${r.f?r.f+' kali belum berhasil':'Tanpa gagal'}</small>`}${r.p?`<small>Petunjuk −${r.p}. Ulangi untuk nilai penuh.</small>`:''}</span>${r.own&&r.own.rinci?`<ul>${r.own.rinci.map(([t,a,m])=>`<li>${t}<i>${a}/${m}</i></li>`).join('')}</ul>`:''}`;
  const row=box.querySelector('.row');box.insertBefore(d,row||null)},30)}
