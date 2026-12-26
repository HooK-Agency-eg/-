/* ===== Personalized children stories (قصص أطفال مخصصة) =====
   Used only by the stories section: the product page shows the child's form,
   the checkout carries the answers with the order, and the admin page turns an
   order into a book. No other kind of product touches this file.

   RULE, in the art, the story text and the image prompts alike: original
   characters only. No Disney, Marvel, DC, anime or any other licensed
   character, and no drawing that copies one. */
(function(){
'use strict';
var KEY='hookstory';
/* t(), esc(), L(), cart and prod live in app.js as top-level bindings: reach them by name,
   not through window, or the Arabic would silently fall back to English. */
var T=function(en,ar){return typeof t==='function'?t(en,ar):en};
var E=function(s){return typeof esc==='function'?esc(s):String(s==null?'':s)};
var L=function(v){return typeof Lx==='function'?Lx(v):((v&&v.ar)||v||'')};

function all(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function get(pid){return all()[pid]||null}
function set(pid,o){var a=all();a[pid]=o;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function del(pid){var a=all();delete a[pid];try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}

/* the photo is shrunk on the phone before it goes anywhere: max 1200px, jpeg */
function fit(file,cb,no){
  if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type||''))return no(T('Only a JPG, PNG or WEBP photo','صورة JPG أو PNG أو WEBP بس'));
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var m=1200,w=im.width,h=im.height;
      if(Math.max(w,h)>m){var k=m/Math.max(w,h);w=Math.round(w*k);h=Math.round(h*k)}
      var c=document.createElement('canvas');c.width=w;c.height=h;
      var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
      cb(c.toDataURL('image/jpeg',0.86));
    };
    im.onerror=function(){no(T('Could not read this photo.','معرفناش نقرا الصورة دي.'))};
    im.src=r.result;
  };
  r.onerror=function(){no(T('Could not read this photo.','معرفناش نقرا الصورة دي.'))};
  r.readAsDataURL(file);
}

/* ---------- the form on the product page ---------- */
function formHTML(p){
  var s=get(p.id)||{};
  var g=s.gender||'boy';
  return '<div class="sbform" id="sbform" style="margin-top:14px;border-top:1px solid rgba(0,0,0,.12);padding-top:14px">'
   +'<h3 style="margin:0 0 4px">🧒 '+T('Who is the story for?','القصة لمين؟')+'</h3>'
   +'<p class="hint" style="margin-bottom:10px">'+T('The child becomes the hero of the story, and their face is drawn in the pictures.','الطفل بيبقى بطل القصة، ووشه هو اللي بيرسم في الصور.')+'</p>'
   +'<label><span>'+T("Child's name",'اسم الطفل')+'</span><input id="sb-child" maxlength="24" autocomplete="off" value="'+E(s.child||'')+'" placeholder="'+T('e.g. Youssef','مثلاً: يوسف')+'"></label>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
     +'<label><span>'+T('Age','السن')+'</span><input id="sb-age" type="number" inputmode="numeric" min="1" max="10" value="'+E(s.age||'')+'" placeholder="5"></label>'
     +'<label><span>'+T('Boy or girl','ولد ولا بنت')+'</span><select id="sb-gender"><option value="boy"'+(g==='boy'?' selected':'')+'>'+T('Boy','ولد')+'</option><option value="girl"'+(g==='girl'?' selected':'')+'>'+T('Girl','بنت')+'</option></select></label>'
   +'</div>'
   +'<label><span>'+T('Dedication (required)','إهداء (مطلوب)')+'</span><textarea id="sb-ded" rows="2" maxlength="160" required aria-required="true" placeholder="'+T('e.g. For my hero Youssef, love Mama','مثلاً: لحبيبي يوسف، من ماما')+'">'+E(s.dedication||'')+'</textarea></label>'
   +'<p class="msg err" id="sb-dedmsg" style="display:none;margin:-2px 0 0">'+T('Write the dedication. It is printed inside the book.','اكتب الإهداء — ده اللي بيتطبع جوه الكتاب.')+'</p>'
   +'<label><span>'+T("Child's photo",'صورة الطفل')+'</span><input id="sb-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>'
   +'<p class="hint" style="margin-top:-4px">'+T('A clear photo, face to the camera. It stays private: it is never shown on the site.','صورة واضحة والوش قدام الكاميرا. الصورة بتفضل خاصة: عمرها ما بتظهر على الموقع.')+'</p>'
   +'<div id="sb-pbox">'+(s.photo?'<img src="'+E(s.photo)+'" alt="" style="width:74px;height:74px;object-fit:cover;border-radius:14px">':'')+'</div>'
   +'<p class="msg" id="sb-msg"></p>'
  +'</div>';
}

function bind(p){
  var ph=document.getElementById('sb-photo'),msg=document.getElementById('sb-msg'),box=document.getElementById('sb-pbox');
  var nm=document.getElementById('sb-child');
  if(nm)nm.addEventListener('change',function(){refreshPreview(p)});
  var dg=document.getElementById('sb-ded'),dgm=document.getElementById('sb-dedmsg');
  function dedOK(show){
    var ok=!!(dg&&dg.value.trim());
    if(dgm)dgm.style.display=(!ok&&show)?'block':'none';
    if(dg)dg.style.borderColor=(!ok&&show)?'#E23A16':'';
    return ok;
  }
  var gsel=document.getElementById('sb-gender');
  if(gsel)gsel.addEventListener('change',function(){
    var s=get(p.id)||{};
    s.gender=(gsel.value==='girl')?'girl':'boy';
    set(p.id,s);
    applyGender(p,s.gender);
    refreshPreview(p,true);
  });
  if(dg){
    dg.addEventListener('input',function(){dedOK(false)});
    dg.addEventListener('blur',function(){dedOK(true)});
    dg.addEventListener('change',function(){dedOK(true);refreshPreview(p)});
  }
  if(ph)ph.addEventListener('change',function(){
    var f=ph.files&&ph.files[0];if(!f)return;
    msg.className='msg';msg.textContent=T('Uploading the photo...','بنرفع الصورة...');
    fit(f,function(data){
      var b64=String(data).split(',')[1]||'';
      fetch('/api/receipt',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({b64:b64})})
        .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error((j&&j.error)||'Bad response');return j})})
        .then(function(j){
          var s=get(p.id)||{};s.photoId=j.id;s.photo=data;
          set(p.id,s);box.innerHTML='<img src="'+data+'" alt="" style="width:74px;height:74px;object-fit:cover;border-radius:14px">';
          msg.className='msg ok';msg.textContent='✓ '+T('Photo added','الصورة اترفعت');
          refreshPreview(p);
        })
        .catch(function(){msg.className='msg err';msg.textContent=T('The photo did not upload. Try again.','الصورة مترفعتش. جرّب تاني.')});
    },function(m){msg.className='msg err';msg.textContent=m});
  });
}

/* ---------- the answers, ready for the order ---------- */
function collect(){
  if(typeof cart==='undefined'||!cart)return [];
  var out=[];
  cart.forEach(function(i){
    var p=typeof prod==='function'?prod(i.id):null;
    if(!p||p.kind!=='storybook')return;
    var s=get(i.id)||{};
    out.push({pid:i.id,story:p.story||i.id,title:L(p.name),child:s.child||'',age:s.age||'',
      gender:s.gender||'boy',dedication:s.dedication||'',photoId:s.photoId||''});
  });
  return out;
}
function missing(){return collect().filter(function(x){return !x.child||!x.photoId||!x.dedication})}

/* the customer sees exactly what he gave, before he pays */
function checkoutHTML(){
  var list=collect();if(!list.length)return '';
  return '<section style="padding-top:0"><div class="wrap"><div class="card" id="sbsec">'
   +'<h3 style="margin-top:0">📖 '+T('Your story','قصتك')+'</h3>'
   +list.map(function(x){
     var s=get(x.pid)||{},photo=s.photo?'<img src="'+E(s.photo)+'" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px">':'<span style="width:64px;height:64px;border-radius:12px;background:rgba(0,0,0,.08);display:inline-block"></span>';
     return '<div style="display:flex;gap:12px;align-items:flex-start;margin:10px 0;flex-wrap:wrap">'+photo
      +'<div style="flex:1 1 200px;min-width:180px">'
      +'<b>'+E(x.title)+'</b>'
      +'<div style="font-size:.94rem;opacity:.85">'+T('For','لـ')+' <b>'+E(x.child||'—')+'</b>'+(x.age?' · '+E(x.age)+' '+T('years','سنة'):'')+' · '+(x.gender==='girl'?T('girl','بنت'):T('boy','ولد'))+'</div>'
      +(x.dedication?'<div style="font-size:.9rem;opacity:.8">'+T('Dedication','الإهداء')+': '+E(x.dedication)+'</div>':'<div class="msg err" style="margin:6px 0 0">'+T('The dedication is missing.','الإهداء ناقص.')+'</div>')
      +(x.child&&x.photoId?'':'<div class="msg err" style="margin:6px 0 0">'+T('The story details are not complete.','بيانات القصة ناقصة.')+'</div>')
      +'</div>'
      +'<a class="btn ghost sm" href="/-/product/?id='+encodeURIComponent(x.pid)+'">'+T('Edit','عدّل')+'</a>'
     +'</div>';
   }).join('')
   +'<p class="hint" style="margin-bottom:0">'+T('We make the book after the order, so the child\'s face and name are in it. It is ready in 3 to 5 days.','الكتاب بيتعمل بعد الطلب، عشان وش الطفل واسمه يبقوا جواه. بيبقى جاهز في ٣ لـ ٥ أيام.')+'</p>'
  +'</div></div></section>';
}
function drawCheckout(){
  var old=document.getElementById('sbsec');if(old){var sec=old.closest('section');if(sec)sec.remove()}
  var html=checkoutHTML();if(!html)return;
  var wrap=document.getElementById('cowrap');if(!wrap)return;
  var sec=wrap.closest('section');if(!sec)return;
  sec.insertAdjacentHTML('afterend',html);
}


/* ---------- the first four pages, shown before the order ---------- */
/* The pages are the real pages of the book, built by the same engine that makes
   the finished PDF. Before the photo they show a placeholder name; the moment
   the customer uploads the child's photo they are rebuilt with the child's name,
   age, dedication and photo in them. Four pages only: the rest stays closed. */
var PV={busy:false,timer:null};
/* every story is uploaded twice, a boy version and a girl version, and the customer's
   choice picks which one the four pages come from */
function previewBase(p,g){
  var gd=(g==='girl')?'girl':'boy';
  if(p.preview&&String(p.preview))return String(p.preview)+gd+'-';
  return 'img/stories/'+encodeURIComponent(p.story||p.id)+'/'+gd+'/preview-';
}
function curGender(p){var s=get(p.id)||{};return s.gender==='girl'?'girl':'boy'}
/* a story uploaded from the program carries its pages on the product itself
   (cover, then 4 boy pages, then 4 girl pages): a missing file in img/stories/ falls back to them */
function pvFallback(p,g,n){
  var im=(p&&Array.isArray(p.imgs))?p.imgs:[];
  if(im.length>=9){var set=(g==='girl')?im.slice(5,9):im.slice(1,5);return set[n-1]||''}
  if(im.length>=4)return im[n-1]||'';
  return '';
}
function pvFix(img,n){
  if(!img||img.getAttribute('data-fixed'))return;
  img.setAttribute('data-fixed','1');
  var p=prod(PID),u=pvFallback(p,curGender(p),n);
  if(u)img.src=u;
}
/* the four pages follow the boy / girl choice the moment it changes */
function applyGender(p,gd){
  var box=document.getElementById('sbprev');if(!box)return;
  var b=previewBase(p,gd);
  box.querySelectorAll('[data-pv]').forEach(function(img){
    var n=img.getAttribute('data-pv');
    img.removeAttribute('data-fixed');
    if(n)img.src=b+n+'.jpg';
  });
}
function previewHTML(p){
  var b=previewBase(p,curGender(p));
  var tile=function(n){return '<img data-pv="'+n+'" onerror="SB.pvFix(this,'+n+')" src="'+b+n+'.jpg" alt="" loading="lazy" style="width:100%;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.18);display:block">'};
  return '<div class="card pdsec" id="sbprev" style="margin-top:18px">'
   +'<h3 style="margin-top:0">👀 '+T('The first 4 pages','أول ٤ صفحات من الكتاب')+'</h3>'
   +'<p class="hint" style="margin-bottom:12px">'+T('This is the real book, not a mock-up. The pages inside it are made with the child\'s name and face after the order, and the book is ready in 3 to 5 days.','ده الكتاب نفسه مش تصميم. الصفحات اللي جواه بتتعمل باسم الطفل وصورته بعد الطلب، والكتاب بيبقى جاهز في ٣ لـ ٥ أيام.')+'</p>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px">'
     +tile(1)+tile(2)+tile(3)+tile(4)
     +'<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:12px;border:2px dashed rgba(0,0,0,.18);padding:14px 8px;min-height:120px;text-align:center">'
       +'<span style="font-size:1.6rem">🔒</span><b style="font-size:.92rem">'+T('8 more pages','٨ صفحات كمان')+'</b>'
       +'<span class="hint" style="margin:0;font-size:.82rem">'+T('inside the book','جوه الكتاب')+'</span>'
     +'</div>'
   +'</div>'
   +'<p class="msg" id="sbpmsg" style="margin:10px 0 0"></p>'
  +'</div>';
}
function setPreview(p,pages){
  var box=document.getElementById('sbprev');if(!box)return;
  box.querySelectorAll('[data-pv]').forEach(function(img,i){
    /* the pages come from the book service, so the address needs its origin:
       a bare /out/... would be asked of the shop itself */
    if(pages[i])img.src=BOOKAPI()+pages[i]+'?t='+Date.now();
  });
}
function refreshPreview(p,force){
  /* the fields on the page are the truth: the stash is only written when the
     customer adds the story, and the pages must update before that */
  var s=get(p.id)||{};
  var g=function(id,fb){var e=document.getElementById(id);
    return (e&&e.value!==undefined&&e.value!=='')?e.value:(fb||'')};
  var nm=String(g('sb-child',s.child)||'').trim(),
      ag=g('sb-age',s.age), gd=g('sb-gender',s.gender)||'boy', dd=g('sb-ded',s.dedication);
  if(!s.photoId||!nm||!BOOKAPI())return;
  if(PV.busy&&!force)return;
  clearTimeout(PV.timer);
  PV.timer=setTimeout(function(){
    PV.busy=true;
    var m=document.getElementById('sbpmsg');
    if(m){m.className='msg';m.textContent=T('Making the pages with your child...','بنعمل الصفحات بصور طفلك...')}
    fetch(BOOKAPI()+'/preview',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({story:p.story||p.id,name:nm,age:ag||'',gender:gd,
        dedication:dd||'',photoB64:s.photo||''})})
      .then(function(r){return r.json()})
      .then(function(j){
        PV.busy=false;
        if(!j.ok)throw new Error(j.error||'Error');
        setPreview(p,j.pages);
        var m2=document.getElementById('sbpmsg');
        if(m2){m2.className='msg ok';m2.textContent='✓ '+T('These are your child\'s pages.','دي صفحات طفلك.')}
      })
      .catch(function(e){
        PV.busy=false;
        var m3=document.getElementById('sbpmsg');
        if(m3){m3.className='msg err';m3.textContent=T('The preview did not update. ','المعاينة ماتحدّثتش. ')+e.message}
      });
  },600);
}
function BOOKAPI(){return window.HOOK_BOOK_API||''}

window.SB={get:get,set:set,del:del,formHTML:formHTML,bind:bind,collect:collect,missing:missing,pvFix:pvFix,
  drawCheckout:drawCheckout,checkoutHTML:checkoutHTML,
  previewHTML:previewHTML,refreshPreview:refreshPreview,previewGender:applyGender};
document.addEventListener('cartchange',drawCheckout);
})();
