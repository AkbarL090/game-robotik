/* =====================================================================
   G3 — mesin 3D bersama (three.js). Gaya: warna rata 3 tingkat + garis tinta.
   Satu kanvas WebGL dipindah-pindah antar layar.
   ===================================================================== */
const T3=window.THREE,INK=0x1b1a17;
const G3={ok:false,cv:null,r:null,host:null,ratio:1,slow:0};
(()=>{
  if(!T3)return;
  try{
    const cv=document.createElement('canvas');cv.id='gl';
    G3.r=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
    G3.r.shadowMap.enabled=true;G3.r.shadowMap.type=T3.PCFShadowMap;
    G3.cv=cv;G3.ok=true;G3.ratio=Math.min(1.75,devicePixelRatio||1);
    const d=new Uint8Array([120,190,255]);G3.grad=new T3.DataTexture(d,3,1,T3.RedFormat);G3.grad.minFilter=G3.grad.magFilter=T3.NearestFilter;G3.grad.needsUpdate=true;
  }catch(e){console.warn('[IQR] 3D tidak tersedia',e.message)}
})();
const _mats={};
function mat(c,o){const k=c+(o?JSON.stringify(o):'');return _mats[k]||(_mats[k]=new T3.MeshToonMaterial(Object.assign({color:c,gradientMap:G3.grad},o||{})))}
function glowMat(c,op){const k='g'+c+(op||'');return _mats[k]||(_mats[k]=new T3.MeshBasicMaterial(Object.assign({color:c},op!=null?{transparent:true,opacity:op,depthWrite:false}:{})))}
const inkMat=()=>_mats.ink||(_mats.ink=new T3.MeshBasicMaterial({color:INK,side:T3.BackSide}));
function mk(geo,ink,c,x,y,z,o){const m=new T3.Mesh(geo,typeof c==='object'?c:mat(c,o));m.position.set(x||0,y||0,z||0);m.castShadow=m.receiveShadow=true;
  if(ink){const e=new T3.Mesh(ink,inkMat());e.userData.ink=true;m.add(e)}return m}
/* balok, silinder, bola, kerucut; ol = tebal garis tinta (0 = tanpa garis) */
function box(w,h,d,c,x,y,z,ol=.05,o){return mk(new T3.BoxGeometry(w,h,d),ol?new T3.BoxGeometry(w+ol*2,h+ol*2,d+ol*2):null,c,x,y,z,o)}
function rbox(w,h,d,c,x,y,z,r=.12,ol=.05,o){return mk(new T3.RoundedBoxGeometry(w,h,d,2,r),ol?new T3.RoundedBoxGeometry(w+ol*2,h+ol*2,d+ol*2,2,r+ol):null,c,x,y,z,o)}
function cyl(rt,rb,h,c,x,y,z,seg=18,ol=.05,o){return mk(new T3.CylinderGeometry(rt,rb,h,seg),ol?new T3.CylinderGeometry(rt+ol,rb+ol,h+ol*2,seg):null,c,x,y,z,o)}
function sph(r,c,x,y,z,ol=.05,o){return mk(new T3.SphereGeometry(r,18,12),ol?new T3.SphereGeometry(r+ol,18,12):null,c,x,y,z,o)}
function half(r,c,x,y,z,ol=.05,o){return mk(new T3.SphereGeometry(r,20,10,0,Math.PI*2,0,Math.PI/2),ol?new T3.SphereGeometry(r+ol,20,10,0,Math.PI*2,0,Math.PI/2):null,c,x,y,z,o)}
/* prisma segitiga (atap pelana): lebar w, tinggi h, panjang d sepanjang z */
function prismGeo(w,h,d){const a=w/2,b=d/2,A=[-a,0,b],B=[a,0,b],C=[0,h,b],D=[-a,0,-b],E=[a,0,-b],F=[0,h,-b];
  const t=[A,B,C, E,D,F, B,E,F,B,F,C, D,A,C,D,C,F, D,E,B,D,B,A];const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(t.flat()),3));g.computeVertexNormals();return g}
function prism(w,h,d,c,x,y,z,ol=.05,o){const e=ol?prismGeo(w+ol*5,h+ol*3.2,d+ol*2):null;if(e)e.translate(0,-ol,0);return mk(prismGeo(w,h,d),e,c,x,y,z,o)}
function grp(...ch){const g=new T3.Group();ch.flat().forEach(c=>c&&g.add(c));return g}
/* satukan banyak mesh diam jadi sedikit mesh (ringan untuk tablet) */
function bake(g){
  g.updateMatrixWorld(true);const inv=new T3.Matrix4().copy(g.matrixWorld).invert(),sol=[],ink=[],rest=[];
  g.traverse(m=>{if(!m.isMesh)return;const M=new T3.Matrix4().multiplyMatrices(inv,m.matrixWorld);
    if(m.material.map||m.material.transparent||m.isInstancedMesh||m.userData.keep){rest.push([m,M]);return}
    let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);q.applyMatrix4(M);
    if(m.userData.ink){ink.push(q);return}
    const n=q.attributes.position.count,a=new Float32Array(n*3),c=m.material.color;for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}q.setAttribute('color',new T3.BufferAttribute(a,3));sol.push(q)});
  const out=new T3.Group();
  if(sol.length){const m=new T3.Mesh(T3.mergeGeometries(sol),_mats.vc||(_mats.vc=new T3.MeshToonMaterial({vertexColors:true,gradientMap:G3.grad})));m.castShadow=m.receiveShadow=true;out.add(m)}
  if(ink.length)out.add(new T3.Mesh(T3.mergeGeometries(ink),inkMat()));
  rest.forEach(([m,M])=>{const c=m.clone(false);M.decompose(c.position,c.quaternion,c.scale);out.add(c)});
  out.position.copy(g.position);out.quaternion.copy(g.quaternion);return out}
/* papan tulisan */
function textTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t}
function signPlane(W2,H2,draw,px=110){const t=textTex(Math.round(W2*px),Math.round(H2*px),draw);const m=new T3.Mesh(new T3.PlaneGeometry(W2,H2),new T3.MeshBasicMaterial({map:t}));m.userData.redraw=d=>{const c=t.image;d(c.getContext('2d'),c.width,c.height);t.needsUpdate=true};return m}
function fitText(g,t,x,y,max,size,font='Bungee'){let s=size;do{g.font=`${s}px ${font}, sans-serif`;s-=1}while(g.measureText(t).width>max&&s>8);g.fillText(t,x,y)}
/* adegan standar: langit, matahari berbayang */
function mkScene(sky,o={}){const s=new T3.Scene();s.background=new T3.Color(sky);if(o.fog)s.fog=new T3.Fog(sky,o.fog[0],o.fog[1]);
  s.add(new T3.HemisphereLight(0xffffff,o.gnd||0xd9c8a8,o.hemi||1.55));const d=new T3.DirectionalLight(0xfff3dc,o.sun||2.1);d.position.set(-7,14,9);d.castShadow=true;
  const R=o.shadow||12;Object.assign(d.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:60});d.shadow.mapSize.set(1536,1536);d.shadow.bias=-.0006;d.shadow.normalBias=.04;d.shadow.camera.updateProjectionMatrix();s.add(d,d.target);s.userData.sun=d;return s}
function sunAt(s,x,z){const d=s.userData.sun;d.position.set(x-7,14,z+9);d.target.position.set(x,0,z)}
G3.mount=el=>{if(!G3.ok||G3.host===el)return;el.prepend(G3.cv);G3.host=el;G3.w=0};
G3.unmount=()=>{if(G3.cv&&G3.cv.parentNode)G3.cv.remove();G3.host=null};
G3.size=cam=>{const w=G3.host?G3.host.clientWidth:1,h=G3.host?G3.host.clientHeight:1;if(w!==G3.w||h!==G3.h||G3.pr!==G3.ratio){G3.w=w;G3.h=h;G3.pr=G3.ratio;G3.r.setPixelRatio(G3.ratio);G3.r.setSize(Math.max(1,w),Math.max(1,h),false)}
  const a=Math.max(1,w)/Math.max(1,h);if(cam.aspect!==a){cam.aspect=a;cam.updateProjectionMatrix()}};
G3.render=(s,c)=>{if(!G3.host)return;G3.size(c);G3.r.render(s,c);G3.lastCam=c};
/* turunkan mutu sendiri kalau perangkat kewalahan */
G3.pace=dt=>{if(dt>.034)G3.slow++;else G3.slow=Math.max(0,G3.slow-1);if(G3.slow>70){G3.slow=0;if(G3.ratio>1)G3.ratio=Math.max(1,G3.ratio-.35);else if(G3.r.shadowMap.enabled){G3.r.shadowMap.enabled=false;Object.values(_mats).forEach(m=>m.needsUpdate=true)}else if(G3.ratio>.7)G3.ratio=.7}};
const _v=G3.ok?new T3.Vector3():null,_rc=G3.ok?new T3.Raycaster():null,_pl=G3.ok?new T3.Plane(new T3.Vector3(0,1,0),0):null;
/* titik dunia → piksel layar, dan sebaliknya (ke bidang lantai) */
G3.toScreen=(x,y,z,cam=G3.lastCam)=>{if(!cam||!G3.host)return[innerWidth/2,innerHeight/2];_v.set(x,y,z).project(cam);const r=G3.cv.getBoundingClientRect();return[r.left+(_v.x+1)/2*r.width,r.top+(1-_v.y)/2*r.height,_v.z<1]};
G3.ray=(e,cam)=>{const r=G3.cv.getBoundingClientRect();_rc.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return _rc};
G3.floor=(e,cam,y=0)=>{_pl.constant=-y;const p=new T3.Vector3();return G3.ray(e,cam).ray.intersectPlane(_pl,p)};
/* pohon, kerucut, awan kecil */
function tree3(x,z,s=1){return grp(cyl(.22,.3,1.5,0x7a5230,x,.75*s,z,8),mk(new T3.IcosahedronGeometry(1.25*s,1),new T3.IcosahedronGeometry(1.31*s,1),0x4b8b3b,x,2.3*s,z),mk(new T3.IcosahedronGeometry(.85*s,1),new T3.IcosahedronGeometry(.91*s,1),0x6ba84a,x+.55*s,3.1*s,z+.3*s))}
function cone3(x,z,s=1){return grp(box(.7*s,.1*s,.7*s,INK,x,.05*s,z,0),cyl(.05*s,.28*s,.8*s,0xff5a1f,x,.5*s,z,12,.03),cyl(.17*s,.21*s,.16*s,0xffffff,x,.5*s,z,12,0))}
