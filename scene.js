(function(){
if(typeof THREE==='undefined')return;
let R;try{R=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch(e){return}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* the admin screens keep the plain sea: no tree and no ice there. The snow is gated the same way in app.js,
   and the page name is checked too, so a panel page that has not put its script in yet is still caught. */
const XADM=document.documentElement.classList.contains('adm')||!!document.querySelector('script[src*="admin-ui"]')||/(^|\/)(store|orders|dashboard|accounts|coupons|shipping|log|support|finance|stock|portrait|watermark|reviews|requests|storybook)\/?$/.test(location.pathname);
/* the winter layer is the christmas build only: config.js sets window.HOOK_XMAS to 1 for that build
   and 0 for the normal one, so the tree, the ice and the snow all come and go together. */
const XMAS=window.HOOK_XMAS===1;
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

/* ---------- ice ----------
   Every fish sits inside its own block of ice. The block is a child of the fish, so the fish and the ice
   always move as one body: the fish can no longer swim out of it, and the block is what the pointer hits.
   One block per species, built once and shared, sized to that species (BB is its half width, half height
   and half depth in the fish's own units). The block fades in and out with the species as the sea gets deeper. */
const ICE=new THREE.MeshPhongMaterial({color:0xdff3ff,emissive:0x6aa8c8,emissiveIntensity:.2,specular:0xffffff,shininess:240,
  transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
const EDGEL=new THREE.LineBasicMaterial({color:0xe8f8ff,transparent:true,opacity:.45});
const BB=[[1.78,1.16,.92],[2.5,.9,.92],[1.56,1.78,.95],[1.4,1.86,1.55]];
const BOX=BB.map(b=>new THREE.BoxGeometry(b[0]*2,b[1]*2,b[2]*2)),EDG=BOX.map(g=>new THREE.EdgesGeometry(g));
/* the block's own frozen look: a paler core so the fish reads as locked inside, not floating in front */
const COREM=new THREE.MeshBasicMaterial({color:0xeaf7ff,transparent:true,opacity:.1,depthWrite:false});
const CORE=BB.map(b=>new THREE.BoxGeometry(b[0]*.88,b[1]*.88,b[2]*.88));
const BUBM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false});
const SNOWM=new THREE.MeshPhongMaterial({color:0xffffff,emissive:0xe6f4ff,emissiveIntensity:.5,shininess:60});

/* ---------- five blocks, each a different size ---------- */
const fish=[];
for(let i=0;i<5;i++){
  const g=new THREE.Group(),v=MAKE.map((f,si)=>{const x=f();g.add(x);x.scale.setScalar(.0001);
    if(!XADM&&XMAS){
      const ice=new THREE.Mesh(BOX[si],ICE);ice.renderOrder=4;ice.rotation.set(.3,0,.13);x.add(ice);
      const ed=new THREE.LineSegments(EDG[si],EDGEL);ed.renderOrder=5;ed.rotation.set(.3,0,.13);x.add(ed);
      const co=new THREE.Mesh(CORE[si],COREM);co.renderOrder=3;co.rotation.set(.3,0,.13);x.add(co);
      x.userData.ice=ice;x.userData.ed=ed;x.userData.co=co;
      /* three pockets of air caught in the ice, so the block reads as frozen water and not as a pane of glass */
      for(let b=0;b<3;b++){const bub=new THREE.Mesh(sph,BUBM);
        bub.scale.setScalar(.045+b*.018);bub.position.set((b-1)*BB[si][0]*.45,((b*7)%3-1)*BB[si][1]*.4,(b%2?.3:-.3));
        bub.renderOrder=6;x.add(bub)}
    }
    return x});
  /* where a block may start: inside the part of the sea this screen actually shows. On a phone the sea is only
     a few world units wide, so a block dropped at ±10 starts off the screen and drifts in slowly (or never
     inside a short visit) — which is why the phone showed no ice at all. */
  const RX=Math.min(10,Math.max(1.2,HW*.85)),RY=Math.min(5,Math.max(.8,HH*.75));
  const f={g,v,s:[1,0,0,0],k:.42+Math.random()*.58,seed:Math.random()*100,dir:Math.random()<.5?-1:1,sp:.9+Math.random()*1.1,
    x:(Math.random()*2-1)*RX,y:(Math.random()*2-1)*RY,z:-3+Math.random()*5,vx:0,vy:0,y0:0,rot:0,spin:0,R:1};
  /* a random place, but not on top of a block that is already there */
  for(let t=0;t<30;t++){
    let clash=false;
    for(let q=0;q<fish.length;q++){
      const o=fish[q];
      if(Math.hypot(o.x-f.x,o.y-f.y)<2.4*(f.R+o.R)*.5){clash=true;break}
    }
    if(!clash)break;
    f.x=(Math.random()*2-1)*RX;f.y=(Math.random()*2-1)*RY;
  }
  f.y0=f.y;f.vx=f.dir*f.sp*.35;g.rotation.y=f.dir>0?0:Math.PI;S.add(g);fish.push(f);
}

/* ---------- the hook, and the christmas tree hanging from it ----------
   The tree hangs on the hook and the whole thing is one pendulum: angle, angular speed and angular
   acceleration, driven by gravity, damped by the water, nudged by a light current and hit by the pointer. */
const pivot=new THREE.Group(),hook=new THREE.Group();
const steel=new THREE.MeshPhongMaterial({color:0xe8eeee,specular:0xffffff,shininess:120,emissive:0x1f3030});
const pts=[[0,3.2,0],[0,.4,0],[0,-.8,0],[.35,-1.55,0],[1.1,-1.85,0],[1.75,-1.3,0],[1.7,-.5,0],[1.38,-.05,0]].map(p=>new THREE.Vector3(p[0],p[1],p[2]));
hook.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,.13,10,false),steel));
hook.add(mk(cone,steel,[.2,.55,.2],[1.38,.1,0],[0,0,.15]));
const ring=new THREE.Mesh(new THREE.TorusGeometry(.26,.07,10,24),steel);ring.position.y=3.45;hook.add(ring);
hook.position.y=-3.45;pivot.add(hook);
/* how much longer the rope gets when it hangs from the ads bar instead of the header */
const ROPE=2.6;
const line=mk(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.7}),[.025,80,.025],[0,40,0]);pivot.add(line);
S.add(pivot);

/* the tree hangs on the hook on every page that draws the hook. The home page has the big empty hero, so
   there it hangs low and full size; the other pages are full of copy and controls, so there it hangs from
   the top corner and smaller, clear of the page's own content */
const HOME=/\/$|\/index\.html$/.test(location.pathname);
const TREE_ON=!XADM&&XMAS;
const TREE=new THREE.Group();TREE.position.set(1.05,-1.92,0);TREE.scale.setScalar(1.5);TREE.visible=TREE_ON;if(TREE_ON)hook.add(TREE);
/* ---------- the tree ----------
   A conifer built from tiers of branches. Every tier is a cone with a needle texture plus a ring of needle
   sprays around its rim, so the silhouette is ragged like a real tree instead of a smooth plastic cone.
   The baubles are glass spheres with a metal cap and a highlight, the lights are bulbs with a glow sprite,
   and a warm light sits inside the branches so the tiers shade into each other. It hangs on the hook and
   swings with the pendulum. */
function tex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const needle=tex((x,w,h)=>{
  x.fillStyle='#0b5f39';x.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
    const px=Math.random()*w,py=Math.random()*h,dir=Math.random()<.5?1:-1;
    const a=dir*(.6+Math.random()*.9),g=60+Math.random()*120;
    x.strokeStyle='rgba('+(8+Math.random()*34|0)+','+(g|0)+','+(38+Math.random()*54|0)+','+(.16+Math.random()*.6)+')';
    x.lineWidth=.5+Math.random()*.9;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*6,py+Math.sin(a)*6);x.stroke();
  }
},128,128);
const glowT=tex((x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
  g.addColorStop(0,'rgba(255,246,220,1)');g.addColorStop(.3,'rgba(255,214,140,.6)');g.addColorStop(1,'rgba(255,190,90,0)');
  x.fillStyle=g;x.fillRect(0,0,w,h)},64,64);
const pine=(c,e)=>new THREE.MeshPhongMaterial({color:c,map:needle,bumpMap:needle,bumpScale:.05,emissive:e,
  emissiveIntensity:.3,specular:0x3a7a56,shininess:22});
const P1=pine(0x1f9c62,0x0a3d26),P2=pine(0x13764a,0x072c1c);
const bark=new THREE.MeshPhongMaterial({color:0x5b3a24,emissive:0x1d1109,specular:0x120a05,shininess:8});
const gold=new THREE.MeshPhongMaterial({color:0xffd166,emissive:0xffb703,emissiveIntensity:.75,specular:0xffffff,shininess:180});
const metalM=new THREE.MeshPhongMaterial({color:0xd9c27a,emissive:0x2e230c,specular:0xffffff,shininess:200});
const ballM=c=>new THREE.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.18,specular:0xffffff,shininess:340});
const BM=[ballM(0xd7263d),ballM(0xf2b21a),ballM(0x3f9fd6),ballM(0xfff3d6)];
/* the cord the tree hangs by, and the star at its top */
TREE.add(mk(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.75}),[.022,.55,.022],[0,-.27,0]));
const star=new THREE.Mesh(new THREE.OctahedronGeometry(.3,0),gold);star.position.set(0,-.62,0);star.scale.set(1,.9,.5);TREE.add(star);
const starGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffe6a8,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));
starGlow.position.set(0,-.62,0);starGlow.scale.setScalar(1.5);TREE.add(starGlow);
/* five tiers of branches, top to bottom, then the trunk */
const snowM=new THREE.MeshPhongMaterial({color:0xffffff,emissive:0xd8ecfa,emissiveIntensity:.35,specular:0xffffff,shininess:90});
const TIERS=[[.48,.92,-1.02],[.66,.98,-1.55],[.84,1.02,-2.08],[1.02,1.06,-2.64],[1.2,1.1,-3.18]];
TIERS.forEach((t,i)=>{
  const c=new THREE.Mesh(new THREE.ConeGeometry(t[0],t[1],18,1),i%2?P2:P1);
  c.position.y=t[2];c.rotation.y=i*.5;TREE.add(c);
  /* the ragged edge: short needle sprays leaning out and down from the rim of every tier */
  const n=9+i*3;
  for(let k=0;k<n;k++){
    const a=k/n*Math.PI*2+i*.7;
    const sp=new THREE.Mesh(new THREE.ConeGeometry(.08,.62,5),i%2?P1:P2);
    sp.position.set(Math.cos(a)*t[0]*.82,t[2]-t[1]*.28,Math.sin(a)*t[0]*.82);
    sp.rotation.set(0,-a,-Math.PI*.66);TREE.add(sp);
  }
  /* a little snow caught on the outer branches */
  const m=5+i*2;
  for(let k=0;k<m;k++){const a=k/m*Math.PI*2+i*.9;
    const sn=new THREE.Mesh(sph,snowM);sn.scale.set(.1+i*.012,.05+i*.006,.1+i*.012);
    sn.position.set(Math.cos(a)*t[0]*.86,t[2]-t[1]*.34,Math.sin(a)*t[0]*.86);TREE.add(sn)}
});
TREE.add(mk(cyl,bark,[.12,.62,.12],[0,-3.5,0]));
/* a warm light inside the branches, so the tiers shade into each other instead of reading flat */
const treeLight=new THREE.PointLight(0xffd9a0,.85,7);treeLight.position.set(.25,-2.1,1.15);TREE.add(treeLight);
/* baubles: glass sphere, metal cap, a highlight, hung by a thread */
const BAUB=[];
[[-.42,-1.35,.34,0],[.4,-1.5,-.3,1],[-.66,-2.2,.42,2],[.7,-2.3,-.35,0],[0,-2.62,.66,1],[-.9,-3.0,-.2,0],[.95,-3.05,.25,2],[.15,-3.3,-.6,1]]
  .forEach(b=>{
    const g2=new THREE.Group();g2.position.set(b[0],b[1],b[2]);TREE.add(g2);
    const s=new THREE.Mesh(new THREE.SphereGeometry(.19,18,14),BM[b[3]]);g2.add(s);BAUB.push(s);
    const cap=new THREE.Mesh(cyl,metalM);cap.scale.set(.075,.09,.075);cap.position.y=.19;g2.add(cap);
    const hi=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));
    hi.scale.setScalar(.042);hi.position.set(-.075,.085,.14);g2.add(hi);
    const str=new THREE.Mesh(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.28}));
    str.scale.set(.006,.17,.006);str.position.y=.36;g2.add(str);
  });
/* the lights: a bulb with a soft glow around it, spiralling down the tree */
const LIGHTS=[];
for(let i=0;i<13;i++){
  const a=i/13*Math.PI*2+i*.32,y=-1.15-i*.155,r=.48+i*.055;
  const bulb=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:i%3?0xffe6a8:0xfff2cc,transparent:true,opacity:.95}));
  bulb.position.set(Math.cos(a)*r,y,Math.sin(a)*r);bulb.scale.setScalar(.048);TREE.add(bulb);LIGHTS.push(bulb);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:i%3?0xffd98a:0xfff0c0,transparent:true,
    opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
  gl.position.copy(bulb.position);gl.scale.setScalar(.34);TREE.add(gl);LIGHTS.push(gl);
}

/* ---------- pointer ----------
   nx,ny are the pointer in screen fractions, mx,my the same point in the scene's units at z=0,
   px,py the raw pixels (the tree is hit-tested in pixels), pvx,pvy how fast the pointer is moving. */
let mx=1e3,my=1e3,nx=0,ny=0,px=1e3,py=1e3,pvx=0,pvy=0,pt=0,has=false;
addEventListener('pointermove',e=>{
  const now=performance.now(),dtm=Math.max(.008,Math.min(.25,(now-pt)/1000));pt=now;
  nx=e.clientX/innerWidth*2-1;ny=-(e.clientY/innerHeight*2-1);
  const wx=nx*HW,wy=ny*HH;
  if(has){const ax=(wx-mx)/dtm,ay=(wy-my)/dtm;pvx+=(Math.max(-45,Math.min(45,ax))-pvx)*.55;pvy+=(Math.max(-45,Math.min(45,ay))-pvy)*.55}
  else{pvx=pvy=0;has=true}
  mx=wx;my=wy;px=e.clientX;py=e.clientY;
},{passive:true});
const away=()=>{mx=my=1e3;px=py=1e3;pvx=pvy=0;has=false};
document.addEventListener('pointerleave',away);
addEventListener('touchend',away);
addEventListener('pointercancel',away);

/* ---------- the ceiling ----------
   The sea starts at the bottom edge of the bar above it: the ads bar when he has it on, the header when he does
   not. The hook and the tree hang from that line, the fish turn back at it, and nothing at all is drawn above
   it, so nothing ever swims up behind the picture. */
let CEILAD=0;      /* 1 while the ceiling is the ads bar, 0 when it is the header */
function ceilPx(){
  let t=0;CEILAD=0;
  const h=document.querySelector('header');
  if(h){const r=h.getBoundingClientRect();if(r.height)t=Math.min(innerHeight,r.bottom)}
  const a=document.getElementById('ads');
  if(a){const r=a.getBoundingClientRect();if(r.height){CEILAD=1;if(r.bottom>t)t=Math.min(innerHeight,r.bottom)}}
  return Math.max(0,Math.min(innerHeight-90,t));
}

/* ---------- loop ---------- */
let last=performance.now(),raf=0,hx=HW*.62;
/* pendulum state: th is the angle of the whole hanging line, thv how fast it is turning */
let th=0,thv=0,THMAX=.42;
function frame(now){
  const dt=reduce?0:Math.min(.05,(now-last)/1000),tm=now/1000;last=now;
  const D=window.DEPTH||0,zone=Math.min(3,Math.floor(D*4));
  /* the whole sea is sized from the viewport, so the fish, the block and the tree keep the same
     proportions at 390 as they do at 1440, and are re-measured on resize and on orientation change */
  const VS=Math.max(.56,Math.min(1.25,Math.sqrt(innerWidth*innerHeight/(1440*900))));
  /* on a phone the fish and the block of ice around them are drawn bigger, because at 390 wide they read as
     small specks. Everything that depends on the size follows the same factor (f.R below), so the pointer
     physics, the collisions and the edges of the sea stay exactly in step with what the eye sees. */
  const narrow=C.aspect<.9,narrowW=innerWidth<700,KSC=VS*(narrowW?1.22:1);let sc=narrow?.4:.5;
  pivot.scale.setScalar(sc);
  /* where the sea starts: the bar's bottom edge in screen pixels, and the same line in scene units */
  const CEIL=ceilPx(),CH=CEIL/innerHeight,topY=HH*(1-CH*2);
  /* the bar's own extra rope: longer line, hook lower, the tree hanging under it */
  /* on a phone the whole hanging line is drawn a quarter shorter, so the bigger tree still ends above the
     buttons and the headline instead of lying across them */
  const drop=CEILAD?ROPE*(innerWidth<700?.44:1):0;
  line.scale.y=80+drop;line.position.y=(80-drop)/2;hook.position.y=-3.45-drop;
  /* on a phone the tree is smaller and hangs a little higher, so it sits above the headline instead of on it */
  /* on a phone the tree is drawn bigger and hung lower, so it reads as a whole tree under the header instead of
     a small piece of one: about a fifth of the screen width, and 50px lower down the page */
  const tsc=(HOME?1.5:.98)*Math.max(.72,Math.min(1,VS))*(narrowW?1.3:1)*(narrowW?1.2:1);
  if(Math.abs(TREE.scale.x-tsc)>.001)TREE.scale.setScalar(tsc);
  /* the sea is only the part of the screen under the picture: if the hook, the rope and the tree do not fit in
     it, the whole hanging thing is drawn smaller so that they do, and the tree is never cut by the bottom edge */
  if(CEILAD&&XMAS){const need=(3.45+ROPE+1.92+3.5*tsc)*sc,fit=Math.max(.55,Math.min(1,(topY+HH)/need));
    if(fit<1){sc*=fit;pivot.scale.setScalar(sc)}}
  const CL=1.92+(TREE_ON?2.4*tsc:0)+3.45+(narrowW?1.9:0),LEN=CL*sc;
  /* the hook and the tree must never run past the side of the screen: the resting place is worked out
     from how far the hook, the tree and the swing actually reach, so on a narrow screen it simply
     stands further in instead of hanging off the edge. The swing itself is smaller on a phone. */
  THMAX=narrow?.2:.42;
  const reach=TREE_ON?(1.05+1.2*tsc)*sc:1.78*sc;
  const swing=Math.sin(TREE_ON?THMAX:.07)*LEN;
  const room=Math.max(0,HW-reach-swing-.14);
  const tx=(document.documentElement.dir=='rtl'?-1:1)*Math.min(HW*(narrow?.74:.62),room);
  hx+=(tx-hx)*(reduce?1:Math.min(1,dt*4));
  /* the hook and the tree hang from the bottom edge of the bar above them: the ads bar on a page that has it,
     the header on the pages without one, so the tree is always inside the sea and never behind the picture */
  pivot.position.set(hx,HH*(1-CH*2)+(window.pageYOffset||document.documentElement.scrollTop||0)*(2*HH/innerHeight),0);/* the hook and the tree belong to the top of the page, not to the screen: they ride up with the scroll and leave the screen with the hero, while the sea and the fish stay behind the page */
  hook.rotation.y=Math.sin(tm*.6)*.9+nx*.35;hook.rotation.x=-ny*.12;

  /* the pendulum: gravity pulls it back to the middle, the water damps it, a slow current pushes it around */
  let acc=-(9.8/LEN)*Math.sin(th)-1.15*thv+Math.sin(tm*.5)*.05+Math.sin(tm*1.17+2)*.025;
  if(!TREE_ON)acc=0;
  /* the pointer: it hits the tree, and how hard it hits is how fast the pointer is moving when it gets there */
  if(has&&TREE_ON){
    const swx=(px/innerWidth*2-1)*HW,swy=(.5-py/innerHeight)*2*HH;      /* pointer in scene units */
    const cx=hx+Math.sin(th)*(CL+drop)*sc,cy=pivot.position.y-Math.cos(th)*(CL+drop)*sc;
    const rx=(swx-cx)/(1.5*tsc*sc),ry=(swy-cy)/(2.6*tsc*sc),inside=rx*rx+ry*ry;
    if(inside<1){
      const push=(1-inside)*1.7;
      acc+=pvx*push/(LEN*.9);
      if(Math.abs(pvx)<.6)acc+=(swx-cx)*push*.9;
    }
  }
  thv+=acc*dt;th+=thv*dt;
  if(th>THMAX){th=THMAX;thv=Math.min(0,thv)*.5}else if(th<-THMAX){th=-THMAX;thv=Math.max(0,thv)*.5}
  pivot.rotation.z=TREE_ON?th:Math.sin(tm*.9)*.07;
  /* the lights breathe and the star turns, both at a speed that does not depend on the screen */
  for(let i=0;i<LIGHTS.length;i++)LIGHTS[i].material.opacity=.55+Math.sin(tm*2.1+i*.7)*.35;
  star.rotation.y=tm*.9;

  const T20=Math.tan(THREE.MathUtils.degToRad(20));
  for(const f of fish){
    /* a fish nearer the camera sees a smaller screen than one further away, so the wall it bounces off
       is worked out from its own depth: nothing ever leaves the view, at any depth */
    const hz=T20*(18-f.z),wz=hz*C.aspect,hzTop=hz*(1-CH*2);   /* the ceiling at this block's own depth */
    f.v.forEach((v,i)=>{f.s[i]+=((i==zone?1:0)-f.s[i])*Math.min(1,dt*3);const k=f.s[i];
      v.visible=k>.02;v.scale.setScalar(Math.max(.0001,ZS[i]*f.k*k*KSC))});
    /* the block the pointer can hit: the one belonging to the species that is showing now */
    f.R=Math.hypot(BB[zone][0],BB[zone][1])*ZS[zone]*f.k*.96*KSC;
    /* ice floats: a very slow drift, and water drag that brings every push to a stop */
    const drift=f.dir*.22;
    f.vx+=(drift-f.vx)*Math.min(1,dt*.45);
    f.vy+=((Math.cos(tm*.45+f.seed)*.18+(f.y0-f.y)*.04)-f.vy)*Math.min(1,dt*.5);
    /* the pointer, put back into the block's own coordinates: the sea is drawn squeezed under the bar, so the
       screen height is undone with the same factor the blocks were drawn with */
    const pmx=nx*wz,pmy=hz-(hzTop-(ny*hz))/(1-CH),kv=wz/HW;
    const dx=f.x-pmx,dy=f.y-pmy,d=Math.hypot(dx,dy);
    /* how close the pointer is, in blocks: 0 means it is right on top of the centre */
    /* the pointer does not have to land exactly on the ice: within two block widths it already leans on it,
       so a pass across the sea shoves the block instead of slipping between them */
    const touching=has&&d<f.R*2.05;
    const nearPtr=has&&d<f.R*3.2;
    if(touching){
      /* the direction away from the pointer. If the pointer sits exactly on the centre there is no
         direction to take, so the block uses its own fixed angle instead of jumping anywhere */
      let nx2,ny2;
      if(d>.0004){nx2=dx/d;ny2=dy/d}else{const a=f.seed*2.399;nx2=Math.cos(a);ny2=Math.sin(a)}
      /* it is eased out of the pointer a little at a time, never snapped: a snap is the teleport */
      const pen=Math.max(0,f.R*2-d),step=Math.min(pen,f.R*.16);
      f.x+=nx2*step;f.y+=ny2*step;
      const pvx2=pvx*kv,pvy2=pvy*kv;
      const closing=(f.vx-pvx2)*nx2+(f.vy-pvy2)*ny2;
      if(closing<0){const j=Math.min(6,-1.25*closing);f.vx+=j*nx2;f.vy+=j*ny2;
        const tang=(pvx2*-ny2+pvy2*nx2);f.spin+=tang*.05;
        if(-closing>2)f.spin+=(Math.random()-.5)*1.2}
      /* a resting pointer still leans on it, so a slow touch nudges instead of doing nothing */
      f.vx+=nx2*.35;f.vy+=ny2*.35;
    }
    /* a fast pass close to the ice drags it along: the block answers the pointer even when the pointer does
       not land on it, which is what a hand moving across the hero expects to see */
    if(!touching&&nearPtr){
      const fall=1-d/(f.R*3.2),pvx3=pvx*kv,pvy3=pvy*kv,psp=Math.hypot(pvx3,pvy3);
      if(psp>1.2){
        const kk=fall*fall*Math.min(1,psp*.12)*dt*2.6;
        f.vx+=pvx3*kk;f.vy+=pvy3*kk;
        f.spin+=(pvx3*-dy/(d||1)+pvy3*dx/(d||1))*fall*dt*.8;
      }
    }
    const sp=Math.hypot(f.vx,f.vy);if(sp>16){f.vx*=16/sp;f.vy*=16/sp}
    if(Math.abs(f.vx)>2.4)f.dir=Math.sign(f.vx);
    f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.rot+=f.spin*dt;f.spin*=Math.max(0,1-dt*1.4);
    if(f.rot>.75){f.rot=.75;f.spin=-Math.abs(f.spin)*.4}else if(f.rot<-.75){f.rot=-.75;f.spin=Math.abs(f.spin)*.4}
    /* left and right: it leaves one side and comes back on the other, it never bounces and never piles up */
    const edge=f.R+1.2;
    /* it only leaves one side and comes back on the other when nothing is holding it: wrapping a block
       the pointer is touching is the other half of the teleport he saw */
    if(!nearPtr){
      if(f.x>wz+edge)f.x=-wz-edge;else if(f.x<-wz-edge)f.x=wz+edge;
    }
    /* top and bottom: it hits the wall and comes back, softer each time */
    if(f.y>hz-f.R){f.y=hz-f.R;f.vy=-Math.abs(f.vy)*.62;f.spin+=f.vx*.02}
    else if(f.y<-hz+f.R){f.y=-hz+f.R;f.vy=Math.abs(f.vy)*.62;f.spin-=f.vx*.02}
    const ty=f.vx>=0?0:Math.PI;let dr=ty-f.g.rotation.y;if(dr>Math.PI)dr-=2*Math.PI;if(dr<-Math.PI)dr+=2*Math.PI;
    f.g.rotation.y+=dr*Math.min(1,dt*7);
    /* the block tips as it is pushed, on top of the slow tumble it already has */
    f.g.rotation.z=Math.max(-.85,Math.min(.85,f.rot+Math.max(-.3,Math.min(.3,f.vy*.02*(f.vx>=0?1:-1)))));
    /* the block floats wherever it likes, including behind the words: the page's text is drawn over it */
    f.g.position.set(f.x,hzTop-(hz-f.y)*(1-CH),f.z);
    const run=Math.min(2.5,sp/2+.6);
    for(let i=0;i<3;i++){const tl=f.v[i].userData.tail;if(tl)tl.rotation.y=Math.sin(tm*7*run+f.seed)*.5}
    const j=f.v[3];if(j.visible){j.scale.y=ZS[3]*f.k*f.s[3]*(1+Math.sin(tm*2+f.seed)*.12);j.userData.tent.forEach((p,n)=>p.rotation.z=Math.sin(tm*2+n+f.seed)*.25)}
  }
  /* nothing is drawn above the ceiling: the hook's line and any block that overshoots stay behind the bar */
  R.setScissorTest(true);R.setScissor(0,0,innerWidth,Math.max(0,innerHeight-CEIL));
  R.render(S,C);
  if(!reduce&&!document.hidden)raf=requestAnimationFrame(frame);
}
const kick=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();kick()}});
if(reduce){addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick)}
kick();
/* the hero and the shop pages can be long: the tree keeps swinging while the page is open, but a hidden
   tab is not redrawn, and a page that is scrolled far away from the top costs nothing extra */
})();
