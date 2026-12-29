(function(){
if(typeof THREE==='undefined')return;
let R;try{R=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch(e){return}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.setPixelRatio(Math.min(devicePixelRatio||1,(navigator.hardwareConcurrency||8)<=4?1:1.5));R.setClearColor(0x000000,0);
const cv=R.domElement;cv.id='sea';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,200);C.position.z=18;
S.add(new THREE.HemisphereLight(0xffffff,0x445555,1.05));
const DL=new THREE.DirectionalLight(0xffffff,.9);DL.position.set(5,8,10);S.add(DL);
let HH=6.55,HW=11;
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();HH=Math.tan(THREE.MathUtils.degToRad(20))*C.position.z;HW=HH*C.aspect}
size();addEventListener('resize',size);

/* ---------- materials and shapes ---------- */
const M=(c,e)=>new THREE.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:e,shininess:70});
const sph=new THREE.SphereGeometry(1,18,12),cone=new THREE.ConeGeometry(1,1,10),cyl=new THREE.CylinderGeometry(1,1,1,6);
const eye=new THREE.MeshPhongMaterial({color:0x1d1d1b,shininess:90});
const mk=(g,m,sc,p,r)=>{const x=new THREE.Mesh(g,m);x.scale.set(sc[0],sc[1],sc[2]);x.position.set(p[0],p[1],p[2]);if(r)x.rotation.set(r[0],r[1],r[2]);return x};
const eyes=(g,x,y,s)=>{g.add(mk(sph,eye,[s,s,s],[x,y,.4]),mk(sph,eye,[s,s,s],[x,y,-.4]))};
function tailOf(g,m,x,sc){const t=new THREE.Group();t.position.set(x,0,0);t.add(mk(cone,m,sc,[-sc[1]/2,0,0],[0,0,-Math.PI/2]));g.add(t);g.userData.tail=t}
/* 0 surface: small reef fish */
function sp0(){const g=new THREE.Group(),a=M(0xfffdef,.35),b=M(0xfe502d,.3);
  g.add(mk(sph,a,[1.3,.78,.5],[0,0,0]),mk(cone,b,[.35,.6,.1],[-.1,.75,0],[0,0,-.3]),mk(sph,b,[.2,.7,.52],[.35,0,0]));
  tailOf(g,b,-1.2,[.75,.9,.12]);eyes(g,.8,.2,.12);return g}
/* 1 mid water: long mint fish with stripes */
function sp1(){const g=new THREE.Group(),a=M(0x7fe0d0,.3),b=M(0x005550,.4);
  g.add(mk(sph,a,[2,.6,.5],[0,0,0]),mk(cone,b,[.3,.6,.08],[.1,.6,0],[0,0,-.2]),mk(cone,b,[.2,.4,.06],[-.7,.55,0],[0,0,-.3]));
  [-.3,.4].forEach(x=>g.add(mk(sph,b,[.12,.6,.52],[x,0,0])));
  tailOf(g,a,-1.9,[.9,1.1,.1]);eyes(g,1.4,.15,.1);return g}
/* 2 deep: angler with a glowing lure */
function sp2(){const g=new THREE.Group(),a=M(0xfe502d,.25),d=M(0x3a1a12,.1),glow=new THREE.MeshBasicMaterial({color:0xfffdef});
  g.add(mk(sph,a,[1.2,1.05,.95],[0,0,0]),mk(sph,d,[.85,.3,.7],[.55,-.5,0]),mk(cyl,d,[.04,.95,.04],[.5,1.15,0],[0,0,-.75]),mk(sph,glow,[.22,.22,.22],[.9,1.55,0]),mk(sph,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.25}),[.5,.5,.5],[.9,1.55,0]));
  tailOf(g,a,-1.1,[.5,.6,.12]);eyes(g,.65,.25,.18);return g}
/* 3 abyss: glowing jelly lantern */
function sp3(){const g=new THREE.Group(),m=new THREE.MeshPhongMaterial({color:0xfffdef,emissive:0xfffdef,emissiveIntensity:.8,transparent:true,opacity:.8,side:THREE.DoubleSide});
  g.add(mk(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),m,[1.1,.9,1.1],[0,0,0]));
  g.userData.tent=[];for(let i=0;i<5;i++){const a=i/5*Math.PI*2,x=Math.cos(a)*.55,z=Math.sin(a)*.55,p=new THREE.Group();p.position.set(x,0,z);p.add(mk(cyl,m,[.035,1.7,.035],[0,-.85,0]));g.add(p);g.userData.tent.push(p)}
  return g}
const ZS=[.3,.4,.52,.66],MAKE=[sp0,sp1,sp2,sp3];

/* ---------- five fish, each frozen inside a block of clear ice ----------
   The ice is a thin see-through box with its edges drawn, never a white slab: the fish sits inside it and reads
   through the ice. Every block is its own size, and the five start spread across the width in five bands so
   they never begin piled on top of each other. */
const ICE_N=5,cubes=[];
const iceM=new THREE.MeshPhongMaterial({color:0xd8f0f6,specular:0xffffff,shininess:150,transparent:true,opacity:.22,depthWrite:false});
const iceEdge=new THREE.LineBasicMaterial({color:0xc8ecf4,transparent:true,opacity:.5});
const boxG=new THREE.BoxGeometry(1,1,1),edgeG=new THREE.EdgesGeometry(boxG);
for(let i=0;i<ICE_N;i++){
  const s=.85+Math.random()*.7;                      /* a different size for every block */
  const g=new THREE.Group();
  const body=new THREE.Mesh(boxG,iceM);body.scale.set(1.6*s,.98*s,1.1*s);g.add(body);
  const ed=new THREE.LineSegments(edgeG,iceEdge);ed.scale.copy(body.scale);g.add(ed);
  /* the fish, small and still: frozen, so it never wags its tail */
  const f=MAKE[i%MAKE.length]();f.scale.setScalar(.3*s);f.position.set(0,0,.05);f.rotation.z=.07;f.rotation.y=.22;
  g.add(f);S.add(g);
  const band=(i+.5)/ICE_N*2-1;                       /* -0.8 … +0.8 across the screen */
  cubes.push({g,s,f,
    x:band*HW*.76+(Math.random()-.5)*HW*.14,
    y:(Math.random()*2-1)*HH*.6,
    z:-2.4+Math.random()*2.2,
    vx:(Math.random()<.5?-1:1)*(.2+Math.random()*.35),
    vy:(Math.random()-.5)*.22,
    rx:(Math.random()-.5)*.26,rz:(Math.random()-.5)*.26,
    ax:(Math.random()-.5)*.2,az:(Math.random()-.5)*.2,
    seed:Math.random()*100});
}

/* ---------- hook (small) ---------- */
const pivot=new THREE.Group(),hook=new THREE.Group();
const steel=new THREE.MeshPhongMaterial({color:0xe8eeee,specular:0xffffff,shininess:120,emissive:0x1f3030});
const pts=[[0,3.2,0],[0,.4,0],[0,-.8,0],[.35,-1.55,0],[1.1,-1.85,0],[1.75,-1.3,0],[1.7,-.5,0],[1.38,-.05,0]].map(p=>new THREE.Vector3(p[0],p[1],p[2]));
hook.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,.13,10,false),steel));
hook.add(mk(cone,steel,[.2,.55,.2],[1.38,.1,0],[0,0,.15]));
const ring=new THREE.Mesh(new THREE.TorusGeometry(.26,.07,10,24),steel);ring.position.y=3.45;hook.add(ring);
hook.position.y=-3.45;pivot.add(hook);
/* how much longer the rope gets when it hangs from the ads bar instead of the header */
const ROPE=2.6;

/* ---------- the Christmas tree (the Christmas build only) ----------
   It hangs from the same line as the hook: a rope from the ceiling, then a small tree with three green tiers,
   a warm star and a few baubles. It swings on its own rope, follows the pointer, sits on the opposite side of
   the screen from the hook (so in Arabic, where the hook moves to the left, the tree moves to the right),
   is a little smaller on the inner pages, and never reaches down over the headline. */
let tree=null,tpivot=null,tline=null,TREESC=1;
if(window.HOOK_XMAS){
  tpivot=new THREE.Group();S.add(tpivot);
  tline=mk(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.7}),[.022,80,.022],[0,40,0]);tpivot.add(tline);
  tree=new THREE.Group();
  const green=new THREE.MeshPhongMaterial({color:0x14795a,emissive:0x0b3f30,emissiveIntensity:.45,shininess:35});
  const trunkM=new THREE.MeshPhongMaterial({color:0x6b4326,emissive:0x2a1a0e,emissiveIntensity:.3,shininess:20});
  const gold=new THREE.MeshBasicMaterial({color:0xffd873});
  const orn=new THREE.MeshPhongMaterial({color:0xfe502d,emissive:0xfe502d,emissiveIntensity:.55,shininess:80});
  const cream=new THREE.MeshPhongMaterial({color:0xfffdef,emissive:0xfffdef,emissiveIntensity:.35,shininess:90});
  tree.add(mk(cyl,trunkM,[.11,.42,.11],[0,-1.62,0]));
  [[1.02,1.35,-.62],[.82,1.2,.22],[.6,1.05,.92]].forEach(function(t){tree.add(mk(cone,green,[t[0],t[1],t[0]],[0,t[2],0]))});
  /* the star on the very top, with a soft glow behind it */
  tree.add(mk(sph,gold,[.15,.15,.15],[0,1.62,0]));
  tree.add(mk(sph,new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.28}),[.4,.4,.4],[0,1.62,0]));
  /* baubles on the tiers, front and back so they read from any angle */
  [[.62,-.42,.55],[-.55,-.28,.5],[.4,.05,.62],[-.35,.22,.5],[.22,.62,.42],[-.5,-.7,.4]].forEach(function(b,i){
    const m=(i%2)?orn:cream;tree.add(mk(sph,m,[.11,.11,.11],[b[0],b[1],b[2]]));
    tree.add(mk(sph,m,[.09,.09,.09],[b[0]*.8,b[1],-b[2]]));
  });
  /* the short rope from the ceiling down to the star, so the tree reads as hanging from the line */
  tree.add(mk(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.75}),[.02,.62,.02],[0,1.98,0]));
  tree.position.y=-1.32;
  tpivot.add(tree);
}
const line=mk(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.7}),[.025,80,.025],[0,40,0]);pivot.add(line);
S.add(pivot);

/* ---------- pointer ---------- */
let mx=1e3,my=1e3,nx=0,ny=0;
/* how fast the pointer is going, in scene units a second: the push on a block of ice is that speed, so a slow
   drag nudges it and a quick flick throws it across the water */
const PV={x:0,y:0,ax:0,ay:0,t:0};
addEventListener('pointermove',e=>{
  const t=performance.now();
  nx=e.clientX/innerWidth*2-1;ny=-(e.clientY/innerHeight*2-1);mx=nx*HW;my=ny*HH;
  if(PV.t){const d=Math.max(.008,(t-PV.t)/1000);
    const vx=(mx-PV.x)/d,vy=(my-PV.y)/d;
    PV.ax=PV.ax*.4+vx*.6;PV.ay=PV.ay*.4+vy*.6}
  PV.x=mx;PV.y=my;PV.t=t;
});
document.addEventListener('pointerleave',()=>{mx=my=1e3});
addEventListener('touchend',()=>{mx=my=1e3});

/* ---------- the ceiling ----------
   The sea starts at the bottom edge of the bar above it: the ads bar when he has it on, the header when he does
   not. The hook and the tree hang from that line, the fish turn back at it, and nothing at all is drawn above
   it, so nothing ever swims up behind the picture. */
let CEILAD=0;      /* 1 while the ceiling is the ads bar, 0 when it is the header */
const GAP=16;      /* px of clear water between the bar above and the first thing the sea draws */
function ceilPx(){
  let t=0;CEILAD=0;
  const h=document.querySelector('header');
  if(h){const r=h.getBoundingClientRect();if(r.height)t=Math.min(innerHeight,r.bottom)}
  const a=document.getElementById('ads');
  if(a){const r=a.getBoundingClientRect();if(r.height){CEILAD=1;if(r.bottom>t)t=Math.min(innerHeight,r.bottom)}}
  /* a small gap: the hook hangs from the sea's own edge, not from the header line itself, so its ring never
     touches the bar (the header is see-through, and a ring right on the line reads as crossing it) */
  return Math.max(0,Math.min(innerHeight-90,t+GAP));
}

/* ---------- loop ---------- */
let last=performance.now(),raf=0,hx=HW*.62;
function frame(now){
  const dt=reduce?0:Math.min(.05,(now-last)/1000),tm=now/1000;last=now;
  const D=window.DEPTH||0,zone=Math.min(3,Math.floor(D*4));
  const narrow=C.aspect<.9,sc=narrow?.4:.5;
  pivot.scale.setScalar(sc);
  /* where the sea starts: the bar's bottom edge in screen pixels, and the same line in scene units */
  const CEIL=ceilPx(),CH=CEIL/innerHeight,topY=HH*(1-CH*2);
  /* with the ads bar on, the rope is longer and the hook hangs clearly lower under the picture. The bar is
     measured every frame, so turning it off puts the hook back on its own rope at once, without a reload. */
  const drop=CEILAD?ROPE:0;
  line.scale.y=80+drop;line.position.y=(80-drop)/2;hook.position.y=-3.45-drop;
  /* the fish keep their own full-screen heights and are squeezed into the sea under the bar when they are
     drawn, so the whole shoal fills that space instead of piling up against the picture. K is 1 with no bar. */
  const K=(HH+topY)/(2*HH);
  const tx=(document.documentElement.dir=='rtl'?-1:1)*HW*(narrow?.7:.62);hx+=(tx-hx)*(reduce?1:Math.min(1,dt*4));
  /* the hook hangs from that edge, not from the middle of the screen: scroll and it goes with the bar */
  pivot.position.set(hx,topY,0);
  pivot.rotation.z=Math.sin(tm*.9)*.07;hook.rotation.y=Math.sin(tm*.6)*.9+nx*.35;hook.rotation.x=-ny*.12;
  /* the tree: same ceiling, the other side of the screen, its own slow swing, smaller on the inner pages */
  if(tpivot){
    const inner=!/^\/-?\/?$/.test(location.pathname)&&location.pathname.indexOf('/-/')===0&&location.pathname!=='/-/';
    TREESC=narrow?.46:(inner?.56:.8);
    tpivot.position.set(-hx,topY,0);
    tpivot.rotation.z=Math.sin(tm*.7+.8)*.045+nx*.02;
    tree.scale.setScalar(TREESC);
    tree.rotation.y=Math.sin(tm*.35)*.35+nx*.25;
    tree.position.y=-1.32*TREESC;
  }
  /* the pointer speed dies away the moment the pointer stops moving */
  if(now-PV.t>140){PV.ax*=.7;PV.ay*=.7}
  const pmy=my>500?my:(HH-(my-topY)/K);
  /* the ice blocks: a slow float of their own, a push from the pointer that is as hard as the pointer is fast,
     a bounce off the top and the bottom, and a bounce plus a spin at the two sides. Nothing ever wraps around,
     so a block never jumps from one side of the screen to the other. */
  for(let ci=0;ci<cubes.length;ci++){
    const c=cubes[ci];
    c.vy+=Math.sin(tm*.5+c.seed)*.015*dt*60*.016;
    const dx=c.x-mx,dy=c.y-pmy,d=Math.hypot(dx,dy),RAD=4.4+c.s;
    if(d<RAD){
      const near=1-d/RAD, psp=Math.min(16,Math.hypot(PV.ax,PV.ay));
      const push=(2.2+psp*1.15)*near;
      c.vx+=dx/(d||1)*push*dt;c.vy+=dy/(d||1)*push*dt;
      c.az+=dx/(d||1)*push*dt*.5;c.ax-=dy/(d||1)*push*dt*.5;
    }
    /* a light shove apart, so two blocks never sit on top of each other */
    for(let cj=ci+1;cj<cubes.length;cj++){
      const o=cubes[cj],ox=c.x-o.x,oy=c.y-o.y,od=Math.hypot(ox,oy),md=1.5*(c.s+o.s);
      if(od<md&&od>.001){const k=(1-od/md)*2.4*dt,ux=ox/od,uy=oy/od;
        c.vx+=ux*k;c.vy+=uy*k;o.vx-=ux*k;o.vy-=uy*k}
    }
    const sp2=Math.hypot(c.vx,c.vy);if(sp2>7){c.vx*=7/sp2;c.vy*=7/sp2}
    c.x+=c.vx*dt;c.y+=c.vy*dt;
    const limX=Math.max(1.2,HW-1.35*c.s),limY=Math.max(1,HH-1.05*c.s);
    if(c.x>limX){c.x=limX;c.vx=-Math.abs(c.vx)*.68;c.az+=1.8}
    else if(c.x<-limX){c.x=-limX;c.vx=Math.abs(c.vx)*.68;c.az-=1.8}
    if(c.y>limY){c.y=limY;c.vy=-Math.abs(c.vy)*.68;c.ax+=1.3}
    else if(c.y<-limY){c.y=-limY;c.vy=Math.abs(c.vy)*.68;c.ax-=1.3}
    /* the spin: a little friction, and a slow settle so the ice never tumbles forever */
    const damp=1-Math.min(1,dt*.9);
    c.ax*=damp;c.az*=damp;c.rx+=c.ax*dt;c.rz+=c.az*dt;
    c.rx=Math.max(-.7,Math.min(.7,c.rx));c.rz=Math.max(-.7,Math.min(.7,c.rz));
    c.g.position.set(c.x,topY-(HH-c.y)*K,c.z);
    c.g.rotation.set(c.rx,Math.sin(tm*.3+c.seed)*.14,c.rz);
  }
  /* nothing is drawn above the ceiling: the hook's line and anything that overshoots stay behind the bar */
  R.setScissorTest(true);R.setScissor(0,0,innerWidth,Math.max(0,innerHeight-CEIL));
  R.render(S,C);
  if(!reduce&&!document.hidden)raf=requestAnimationFrame(frame);
}
const kick=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();kick()}});
if(reduce){addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick)}
kick();
})();
