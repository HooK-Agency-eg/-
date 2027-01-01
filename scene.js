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

/* ---------- 12 fish ---------- */
const fish=[];
for(let i=0;i<12;i++){
  const g=new THREE.Group(),v=MAKE.map(f=>{const x=f();g.add(x);x.scale.setScalar(.0001);return x});
  const f={g,v,s:[1,0,0,0],k:.85+Math.random()*.3,seed:Math.random()*100,dir:Math.random()<.5?-1:1,sp:.9+Math.random()*1.1,
    x:(Math.random()*2-1)*10,y:(Math.random()*2-1)*5,z:-3+Math.random()*5,vx:0,vy:0,y0:0,
    /* every fish has its own brain: how far it notices the cursor, how long it takes to react, which way it
       breaks, how hard it turns and how fast it bolts. Fixed when the shoal is made, so the shoal never
       reacts as one animal. */
    nr:4.6+Math.random()*3,dly:.04+Math.random()*.3,bias:(Math.random()*2-1)*.95,jit:0,
    turn:1.1+Math.random()*1.5,boost:1.7+Math.random()*2.3,pace:1,fear:0,seen:0};
  f.y0=f.y;f.vx=f.dir*f.sp;g.rotation.y=f.dir>0?0:Math.PI;S.add(g);fish.push(f);
}
/* two quick fish and two lazy ones, picked once and kept for the whole session */
{const order=fish.map((f,i)=>i).sort(()=>Math.random()-.5);
 order.slice(0,2).forEach(i=>{const f=fish[i];f.pace=1.35;f.turn*=1.6;f.boost*=1.3;f.nr+=.6});
 order.slice(2,4).forEach(i=>{const f=fish[i];f.pace=.62;f.turn*=.55;f.boost*=.5;f.nr-=.5})}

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
const line=mk(cyl,new THREE.MeshBasicMaterial({color:0xfffdef,transparent:true,opacity:.7}),[.025,80,.025],[0,40,0]);pivot.add(line);
S.add(pivot);

/* ---------- pointer ---------- */
let mx=1e3,my=1e3,nx=0,ny=0,mouseOn=false;   /* a real cursor, not a finger: touch keeps the old behaviour exactly */
/* the bite: one fish at a time, only for a cursor that has gone still, and never the same fish twice running */
let biter=-1,lastBiter=-1,biteT0=0,gripLeft=0,nextBite=0,nextBiteSet=0,dragD=0,pmx=1e3,pmy0=1e3,idleSince=performance.now();
function letgo(flip){
  if(biter<0)return;const f=fish[biter];
  f.bite=0;f.lunge=1;
  if(flip){f.vx=-f.vx*1.05+(Math.random()*2-1)*1.4;f.vy=Math.abs(f.vy)*.5+1.1;f.fear=.45}
  lastBiter=biter;biter=-1;dragD=0;nextBite=performance.now()/1000+40+Math.random()*25;
}
addEventListener('pointermove',e=>{mouseOn=(e.pointerType||'mouse')!=='touch';nx=e.clientX/innerWidth*2-1;ny=-(e.clientY/innerHeight*2-1);mx=nx*HW;my=ny*HH;if(mouseOn)idleSince=performance.now()});
document.addEventListener('pointerleave',()=>{mx=my=1e3;mouseOn=false;letgo(true)});
addEventListener('touchend',()=>{mx=my=1e3;mouseOn=false;letgo(true)});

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
  /* a biting fish tugs the hook line while it hangs on */
  const tug=biter<0?0:.18*Math.sin(tm*15)+((fish[biter]&&fish[biter].bite===2)?.1*Math.sin(tm*27):0);
  line.scale.y=80+drop+tug;line.position.y=(80-drop-tug)/2;hook.position.y=-3.45-drop-tug*1.3;
  /* the fish keep their own full-screen heights and are squeezed into the sea under the bar when they are
     drawn, so the whole shoal fills that space instead of piling up against the picture. K is 1 with no bar. */
  const K=(HH+topY)/(2*HH);
  const tx=(document.documentElement.dir=='rtl'?-1:1)*HW*(narrow?.7:.62);hx+=(tx-hx)*(reduce?1:Math.min(1,dt*4));
  /* the hook hangs from that edge, not from the middle of the screen: scroll and it goes with the bar */
  pivot.position.set(hx,topY,0);
  pivot.rotation.z=Math.sin(tm*.9)*.07;hook.rotation.y=Math.sin(tm*.6)*.9+nx*.35;hook.rotation.x=-ny*.12;
  const R2=3.3;
  /* ---------- one bite at a time ----------
     A fish only goes for the cursor when the cursor has gone still (4.5 s without a move) and the shoal has had
     its quiet gap (40 to 65 s, and never while another bite is running). It leaves the shoal, charges, snaps and
     hangs on: dragged along while the cursor moves, struggling and tugging the hook line, and it slips free at a
     random moment (3 to 10 s of struggle, quicker the more it has been dragged). Touch screens never bite:
     there is no cursor there. */
  const nowS=now/1000,fmyP=my>500?my:(HH+(my-topY)/K);
  if(!nextBiteSet){nextBiteSet=1;nextBite=nowS+12+Math.random()*8}
  if(biter>=0){
    dragD+=Math.hypot(mx-pmx,my-pmy0);pmx=mx;pmy0=my;
    gripLeft-=dt*(1+dragD*.35);
    const b=fish[biter];
    if(!mouseOn||my>500||gripLeft<=0)letgo(true);
    else if(b.bite===1){
      const ax=mx-b.x,ay=fmyP-b.y,ad=Math.hypot(ax,ay);
      b.vx+=(ax/(ad||1)*7.5-b.vx)*Math.min(1,dt*5);
      b.vy+=(ay/(ad||1)*7.5-b.vy)*Math.min(1,dt*5);
      if(ad<.55){b.bite=2;b.lunge=1.18;dragD=0;pmx=mx;pmy0=my}
      else if(nowS-biteT0>2.4)letgo(false);
    }
  }else if(mouseOn&&my<topY&&(now-idleSince)/1000>4.5&&nowS>=nextBite){
    let i=Math.floor(Math.random()*fish.length);
    if(i===lastBiter)i=(i+1+Math.floor(Math.random()*(fish.length-1)))%fish.length;
    biter=i;fish[i].bite=1;fish[i].lunge=1.1;biteT0=nowS;dragD=0;pmx=mx;pmy0=my;
    gripLeft=3+Math.random()*7;
  }
  /* TEMPORARY probe, removed in the next publish: marks the page while a fish is attached so a screenshot can be timed to the bite */
  {const bp=biter>=0?'1':'';if(document.documentElement.dataset.bite!==bp)document.documentElement.dataset.bite=bp}
  for(const f of fish){
    f.v.forEach((v,i)=>{f.s[i]+=((i==zone?1:0)-f.s[i])*Math.min(1,dt*3);const k=f.s[i];v.visible=k>.02;v.scale.setScalar(Math.max(.0001,ZS[i]*f.k*k*(f.lunge||1)))});
    const cruise=f.sp*(zone==3?.45:zone==2?.8:1)*f.pace;
    f.vx+=(f.dir*cruise-f.vx)*Math.min(1,dt*.8);
    f.vy+=((Math.cos(tm*.7+f.seed)*.5+(f.y0-f.y)*.3)-f.vy)*Math.min(1,dt*1.2);
    /* the pointer, put back into the fish's own coordinates so a touch still lands on the fish */
    if(f.bite>0){
      if(f.bite===2){
        /* hung on: springs toward the cursor, hangs a little behind it, and struggles against the pull */
        const tx=mx-(mx>=f.x?.55:-.55),ty=fmyP-.3;
        f.vx+=((tx-f.x)*16-f.vx*4.5)*dt+Math.sin(tm*23+f.seed)*7*dt;
        f.vy+=((ty-f.y)*16-f.vy*4.5)*dt+Math.cos(tm*19+f.seed)*7*dt;
      }
      const bs=Math.hypot(f.vx,f.vy);if(bs>9){f.vx*=9/bs;f.vy*=9/bs}
      f.x+=f.vx*dt;f.y+=f.vy*dt;
      f.g.position.set(f.x,topY-(HH-f.y)*K,f.z);
      f.g.rotation.y=mx>=f.x?0:Math.PI;
      f.g.rotation.z=Math.sin(tm*17+f.seed)*.28+Math.max(-.6,Math.min(.6,(f.y-fmyP)*.12));
      for(let i=0;i<3;i++){const tl=f.v[i].userData.tail;if(tl)tl.rotation.y=Math.sin(tm*22+f.seed)*.8}
      continue;
    }
    const pmy=my>500?my:(HH-(my-topY)/K);
    const dx=f.x-mx,dy=f.y-pmy,d=Math.hypot(dx,dy);
    /* the same cursor, but at the height it is really drawn at: the fish are squeezed under the bar by K, so
       the flee below has to undo that squeeze the other way round or it would look for the cursor in the
       wrong half of the screen */
    const fdx=f.x-mx,fdy=f.y-fmyP,fd=Math.hypot(fdx,fdy);
    if(d<R2){const k=(1-d/R2)*34*dt;f.vx+=dx/(d||1)*k;f.vy+=dy/(d||1)*k}
    /* ---------- every fish keeps its distance from the cursor, in its own way ----------
       Each one notices the cursor at its own radius (4.6 to 7.6, well outside R2) and after its own short
       pause, so the shoal never turns as one animal. Inside its radius it steers instead of being shoved:
       the away direction turned by its own fixed bias plus a small random kick picked at each startle, at its
       own turn rate and its own speed boost. Two fish are quick, two are lazy, the rest in between, all fixed
       for the session. Fear rises quickly when the cursor comes close and fades slowly once it is gone, so a
       fish eases back to its normal swim with no jump, no shake and no panic dash. The R2 push above is
       untouched and still catches a cursor that lands on a fish; the 9 speed cap below still applies.
       mouseOn keeps touch screens on exactly the old motion. */
    const near=mouseOn&&fd<f.nr;
    f.seen=near?f.seen+dt:0;
    const scare=near&&f.seen>=f.dly?1-fd/f.nr:0;
    if(scare>0&&f.fear<.06)f.jit=(Math.random()*2-1)*.55;   /* a fresh break angle each time it is startled */
    f.fear+=(scare-f.fear)*Math.min(1,dt*(scare>f.fear?5:1.5));
    if(f.fear>.01&&fd>1e-3){
      const a=Math.atan2(fdy,fdx)+f.bias+f.jit,ux=Math.cos(a),uy=Math.sin(a);
      const sp2=cruise+f.boost*f.fear,steer=Math.min(1,dt*f.turn*(1.2+f.fear));
      f.vx+=(ux*sp2-f.vx)*steer;
      f.vy+=(uy*sp2-f.vy)*steer;
    }
    const sp=Math.hypot(f.vx,f.vy);if(sp>9){f.vx*=9/sp;f.vy*=9/sp}
    if(Math.abs(f.vx)>3)f.dir=Math.sign(f.vx);
    f.x+=f.vx*dt;f.y+=f.vy*dt;
    if(f.x>HW+3)f.x=-HW-3;else if(f.x<-HW-3)f.x=HW+3;
    if(f.y>HH-.6){f.y=HH-.6;f.vy=-Math.abs(f.vy)}else if(f.y<-HH+.6){f.y=-HH+.6;f.vy=Math.abs(f.vy)}
    f.g.position.set(f.x,topY-(HH-f.y)*K,f.z);
    const ty=f.vx>=0?0:Math.PI;let dr=ty-f.g.rotation.y;if(dr>Math.PI)dr-=2*Math.PI;if(dr<-Math.PI)dr+=2*Math.PI;
    f.g.rotation.y+=dr*Math.min(1,dt*7);f.g.rotation.z=Math.max(-.5,Math.min(.5,f.vy*.09*(f.vx>=0?1:-1)));
    const run=Math.min(2.5,sp/2+.6);
    for(let i=0;i<3;i++){const tl=f.v[i].userData.tail;if(tl)tl.rotation.y=Math.sin(tm*7*run+f.seed)*.5}
    const j=f.v[3];if(j.visible){j.scale.y=ZS[3]*f.k*f.s[3]*(1+Math.sin(tm*2+f.seed)*.12);j.userData.tent.forEach((p,n)=>p.rotation.z=Math.sin(tm*2+n+f.seed)*.25)}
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
