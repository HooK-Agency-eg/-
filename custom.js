/* Custom requests: the customer orders something made for him in a section
   (his own stickers from his photos, a system for his company, a website, prints, a design...).
   Every section asks its own questions, so the fields match what that section actually sells.
   After sending, the request shows in "My requests" with its progress and a chat with the Hook team. */
(function(){
/* photos are made smaller only when they are very big; PNG stays PNG so sticker transparency is kept */
function fitImage(file,max){
  max=max||2400;
  return new Promise(res=>{
    if(!/^image\/(png|jpeg|webp)$/.test(file.type))return res(null);
    const i=new Image(),u=URL.createObjectURL(file);
    i.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,max/Math.max(i.width,i.height));
      if(k===1&&file.size<4.5e6)return res(file);
      const c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
      c.toBlob(b=>res(b||file),file.type==='image/png'?'image/png':'image/jpeg',.9)};
    i.onerror=()=>res(null);i.src=u});
}
/* priv: the file is kept private (a payment photo) and we get its id back, not a public link */
/* a file of any type, sent as it is (no resizing, no re-encoding), kept private on the server */
window.custUploadFile=async file=>{
  const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result||'').split(',')[1]||'');r.onerror=no;r.readAsDataURL(file)});
  if(!b64)throw new Error(t('Could not read this file.','معرفناش نقرا الملف ده.'));
  const r=await fetch('/api/account/uploadfile',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({b64:b64,name:file.name||'file',mime:file.type||'application/octet-stream'})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(errT(j.error||'Bad response'));return j;
};
const MAXATT=10*1024*1024,MAXATTN=6;
const kbTxt=n=>n>=1048576?(Math.round(n/1048576*10)/10+' MB'):(Math.max(1,Math.round(n/1024))+' KB');
/* the checkout needs the same shrink step for a guest's payment photo */
window.fitImage=fitImage;
window.custUpload=async(file,priv)=>{
  const b=await fitImage(file);if(!b)throw new Error(t('Only PNG, JPG or WEBP images','الصور المسموح بيها PNG أو JPG أو WEBP بس'));
  /* the picture travels inside the JSON body, the same way every other call does, so the private flag
     reaches the server with it (a query string is not passed on to the Apps Script) */
  const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result||'').split(',')[1]||'');r.onerror=no;r.readAsDataURL(b)});
  if(!b64)throw new Error(t('Could not read this file.','معرفناش نقرا الملف ده.'));
  const r=await fetch('/api/account/upload',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({b64:b64,priv:priv?1:0})}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(errT(j.error||'Bad response'));return priv?j.id:j.path;
};

/* which questions this section asks: the kind saved in the admin wins, otherwise it comes from the
   section type and its name, so a section added later still asks the right things */
function formKind(c){
  const k=c&&c.custom&&c.custom.kind;
  if(k&&k!=='auto')return k;
  const s=(((c&&c.name&&(c.name.en||''))||'')+' '+((c&&c.name&&c.name.ar)||'')).toLowerCase();
  if(c&&c.type==='sticker')return 'sticker';
  if(/website|web ?site|landing|\bsite\b|ويب|موقع/.test(s))return 'website';
  if(/print|طباع|مطبوع/.test(s))return 'print';
  if(/design|تصميم|جرافيك/.test(s))return 'design';
  if(c&&c.type==='software')return 'system';
  if(c&&c.type==='course')return 'course';
  return 'generic';
}
const F=(k,q,type,extra)=>Object.assign({k:k,q:q,type:type||'text'},extra||{});
const FORMS={
  sticker:{title:{en:'Make stickers from your photos',ar:'اعمل استيكرات من صورك'},
    intro:{en:'Upload your photos or designs, then write how many stickers you want from each one.',ar:'ارفع صورك أو تصميماتك، وبعد الرفع اكتب عايز كام استيكر من كل صورة.'},
    fields:[F('photos',{en:'Your photos (you can choose many at once)',ar:'صورك (تقدر تختار كذا صورة مرة واحدة)'},'files'),
      F('details',{en:'Size, finish, cutting...',ar:'المقاس، الخامة، القص...'},'area',{main:1})]},
  system:{title:{en:'A system made for your business',ar:'نظام مخصوص لشغلك'},
    intro:{en:'Tell us what the system does and what you need it for, and add your company name and logo.',ar:'احكيلنا النظام بيعمل إيه وعايزه ليه، وضيف اسم شركتك واللوجو بتاعها.'},
    fields:[F('title',{en:'System name (optional)',ar:'اسم النظام (اختياري)'}),
      F('details',{en:'What should the system do? (screens, features, users...)',ar:'النظام المفروض يعمل إيه؟ (الشاشات، المميزات، المستخدمين...)'},'area',{main:1,req:1}),
      F('purpose',{en:'What do you need it for? (your business, the problem it solves)',ar:'عايزه ليه؟ (نوع شغلك، المشكلة اللي هيحلها)'},'area'),
      F('company',{en:'Company name',ar:'اسم الشركة'}),
      F('logo',{en:'Company logo',ar:'لوجو الشركة'},'logo')]},
  website:{title:{en:'A website built for you',ar:'ويب سايت مخصوص ليك'},
    intro:{en:'Tell us about the site: what it is for, the pages you want, and anything you already have.',ar:'احكيلنا عن الموقع: هيعمل إيه، الصفحات اللي عايزها، وأي حاجة عندك جاهزة.'},
    fields:[F('title',{en:'Site or brand name',ar:'اسم الموقع أو البراند'}),
      F('details',{en:'What is the site for? (your business, who visits it, what they should do)',ar:'الموقع هيعمل إيه؟ (شغلك، مين هيزوره، وعايزه يعمل إيه)'},'area',{main:1,req:1}),
      F('pages',{en:'The pages you want (home, shop, booking, contact...)',ar:'الصفحات اللي عايزها (الرئيسية، متجر، حجز، تواصل...)'},'area'),
      F('content',{en:'What do you already have?',ar:'عندك إيه جاهز؟'},'sel',{opts:[
        {v:'all',en:'Everything (texts, photos, logo)',ar:'كل حاجة (نصوص وصور ولوجو)'},
        {v:'some',en:'Some of it',ar:'بعضها'},
        {v:'none',en:'Nothing yet, help me',ar:'مفيش حاجة، ساعدوني'}]}),
      F('refs',{en:'Sites you like (optional)',ar:'مواقع عجبتك (اختياري)'}),
      F('files',{en:'Logo or photos you have',ar:'لوجو أو صور عندك'},'files')]},
  print:{title:{en:'Printing, made to order',ar:'مطبوعات على طلبك'},
    intro:{en:'Tell us what to print and how many, and send the file you have (or the idea and we design it).',ar:'قولنا عايز تطبع إيه وكام، وابعت الملف اللي عندك (أو الفكرة وإحنا نصممها).'},
    fields:[F('details',{en:'What do you want printed?',ar:'عايز تطبع إيه؟'},'area',{main:1,req:1}),
      F('qty',{en:'How many pieces?',ar:'كام قطعة؟'},'num'),
      F('size',{en:'Size',ar:'المقاس'}),
      F('material',{en:'Paper or material',ar:'الورق أو الخامة'}),
      F('sides',{en:'Printed on',ar:'الطباعة على'},'sel',{opts:[{v:'one',en:'One side',ar:'وجه واحد'},{v:'two',en:'Two sides',ar:'وشين'}]}),
      F('company',{en:'Company or brand name (optional)',ar:'اسم الشركة أو البراند (اختياري)'}),
      F('files',{en:'Your file or artwork (optional)',ar:'ملفك أو التصميم (اختياري)'},'files')]},
  design:{title:{en:'A design made for you',ar:'تصميم على طلبك'},
    intro:{en:'Tell us what you need designed, the sizes, and the style you have in mind. Add your logo or photos.',ar:'قولنا عايز تصمم إيه، والمقاسات، والستايل اللي في بالك. وضيف اللوجو أو الصور.'},
    fields:[F('details',{en:'What should we design?',ar:'نصمم إيه؟'},'area',{main:1,req:1}),
      F('size',{en:'Sizes or dimensions',ar:'المقاسات أو الأبعاد'}),
      F('company',{en:'Brand or company name',ar:'اسم البراند أو الشركة'}),
      F('style',{en:'The style you like (or designs you liked before)',ar:'الستايل اللي بتحبه (أو تصميمات عجبتك قبل كده)'},'area'),
      F('files',{en:'Logo or photos you have',ar:'لوجو أو صور عندك'},'files')]},
  course:{title:{en:'A course with Hook',ar:'كورس مع هوك'},
    intro:{en:'Tell us about the course you want, and who it is for.',ar:'احكيلنا عن الكورس اللي عايزه، ولمين.'},
    fields:[F('title',{en:'Course name (optional)',ar:'اسم الكورس (اختياري)'}),
      F('details',{en:'What is the course about?',ar:'الكورس عن إيه؟'},'area',{main:1,req:1}),
      F('company',{en:'Company or academy name',ar:'اسم الشركة أو الأكاديمية'})]},
  generic:{title:{en:'Order your own',ar:'اطلب اللي عايزه'},
    intro:{en:'Describe what you want and upload any photos that help us understand it.',ar:'اوصف اللي عايزه وارفع أي صور تساعدنا نفهمه.'},
    fields:[F('details',{en:'Details of what you want',ar:'تفاصيل اللي عايزه'},'area',{main:1,req:1}),
      F('files',{en:'Photos (optional)',ar:'صور (اختياري)'},'files'),
      F('company',{en:'Company or brand name (optional)',ar:'اسم الشركة أو البراند (اختياري)'})]}
};
const field=(lab,html)=>'<label><span>'+lab+'</span>'+html+'</label>';
const inp=(name,type,extra)=>'<input name="'+name+'" '+(type==='number'?'type="number" min="1" step="1" inputmode="numeric"':'')+(extra||'')+'>';

window.openRequest=catId=>{
  const c=catOf(catId);if(!c)return;
  let d=$('reqd');if(!d){d=document.createElement('dialog');d.id='reqd';document.body.appendChild(d)}
  if(!ME){
    d.innerHTML='<h3>'+t('Sign in first','سجّل دخولك الأول')+'</h3><p>'+t('You need an account so you can follow your request and chat with us about it.','محتاج حساب عشان تتابع طلبك وتتكلم معانا عليه.')+'</p><div class="row" style="margin-top:14px"><a class="btn" href="login.html?next='+encodeURIComponent('shop.html?cat='+catId)+'">'+t('Sign in / create account','دخول / حساب جديد')+'</a><button class="btn ghost" type="button" id="rqx">'+t('Close','إغلاق')+'</button></div>';
    d.querySelector('#rqx').onclick=()=>d.close();d.showModal();return;
  }
  const kind=formKind(c),form=FORMS[kind]||FORMS.generic;
  const title=L(c.custom&&c.custom.title)||L(form.title)||t('Order your own','اطلب اللي عايزه');
  const intro=L(c.custom&&c.custom.note)||L(form.intro)||'';
  let html='<form id="rqf"><h3>✦ '+esc(title)+'</h3><p class="hint">'+esc(L(c.name))+(intro?' · '+esc(intro):'')+'</p>';
  form.fields.forEach(f=>{
    const q=L(f.q);
    if(f.type==='files')html+='<label><span>'+esc(q)+'</span><input type="file" data-files="1" multiple accept="image/png,image/jpeg,image/webp"></label><div class="rqfiles" data-list="1"></div>';
    else if(f.type==='logo')html+='<label><span>'+esc(q)+'</span><input type="file" data-logo="1" accept="image/png,image/jpeg,image/webp"><img data-logoimg alt="" style="max-height:70px;display:none;margin-top:6px;border-radius:8px;background:#fff"></label>';
    else if(f.type==='area')html+=field(esc(q)+(f.req?' *':''),'<textarea name="'+f.k+'" rows="'+(f.main?5:3)+'" maxlength="4000"'+(f.req?' required':'')+'></textarea>');
    else if(f.type==='num')html+=field(esc(q),inp(f.k,'number'));
    else if(f.type==='sel')html+=field(esc(q),'<select name="'+f.k+'"><option value="">—</option>'+f.opts.map(o=>'<option value="'+esc(o.v)+'">'+esc(L(o))+'</option>').join('')+'</select>');
    else html+=field(esc(q)+(f.req?' *':''),inp(f.k,'text',(f.req?' required':'')+' maxlength="300"'));
  });
  html+='<label><span>'+t('Any other files (any format, up to 10 MB each, 6 files)','أي ملفات تانية (أي صيغة، 10 ميجا للملف، 6 ملفات كتير)')+'</span><input type="file" multiple data-att="1"></label><div class="rqfiles" data-attlist="1"></div>';
  html+=field(t('Phone (optional)','رقم التليفون (اختياري)'),'<input name="phone" inputmode="tel" dir="ltr" maxlength="20">');
  html+='<p class="msg" id="rqmsg"></p><div class="row"><button class="btn" id="rqok">'+t('Send request','ابعت الطلب')+'</button><button class="btn ghost" type="button" id="rqx">'+t('Cancel','إلغاء')+'</button></div></form>';
  d.innerHTML=html;
  d.querySelector('#rqx').onclick=()=>d.close();
  const msg=d.querySelector('#rqmsg'),say=(m,err)=>{msg.className='msg'+(err?' err':'');msg.textContent=m};
  /* the photos, each with how many pieces are wanted from it */
  const files=[],att=[];let logo=null;
  const drawAtt=()=>{d.querySelectorAll('[data-attlist]').forEach(box=>{box.innerHTML=att.map((a,i)=>'<div class="rqf"><div><b style="font-size:.85rem;word-break:break-all">'+esc(a.name)+'</b><br><small>'+esc(a.type||t('file','ملف'))+' · '+kbTxt(a.size)+'</small></div><button type="button" class="catx" data-arm="'+i+'" aria-label="Remove">×</button></div>').join('')})};
  d.querySelectorAll('input[data-att]').forEach(fl=>{fl.onchange=()=>{
    for(const f of [...fl.files]){
      if(att.length>=MAXATTN){say(t('6 files at most.','6 ملفات كتير.'),true);break}
      if(f.size>MAXATT){say(t('"'+f.name+'" is bigger than 10 MB. Send a smaller one.','"'+f.name+'" أكبر من 10 ميجا. ابعت نسخة أصغر.'),true);continue}
      att.push({file:f,name:f.name,size:f.size,type:f.type||''});
    }
    fl.value='';drawAtt()}});
  const perFile=form.fields.some(f=>f.k==='photos');
  const drawFiles=()=>{d.querySelectorAll('[data-list]').forEach(box=>{box.innerHTML=files.map((f,i)=>'<div class="rqf"><img src="'+f.url+'" alt=""><div><b style="font-size:.85rem;word-break:break-all">'+esc(f.file.name)+'</b>'+(perFile?'<br><small>'+t('How many?','العدد؟')+'</small>':'')+'</div>'+(perFile?'<input type="number" min="1" step="1" value="'+f.qty+'" data-i="'+i+'" aria-label="'+t('Quantity','الكمية')+'">':'')+'<button type="button" class="catx" data-rm="'+i+'" aria-label="Remove">×</button></div>').join('')})};
  d.querySelectorAll('input[data-files]').forEach(fl=>{fl.onchange=()=>{[...fl.files].slice(0,40-files.length).forEach(f=>files.push({file:f,url:URL.createObjectURL(f),qty:perFile?10:1}));fl.value='';drawFiles()}});
  d.addEventListener('input',e=>{const i=e.target.dataset.i;if(i!==undefined)files[+i].qty=Math.max(1,Math.round(+e.target.value||1))});
  d.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(r){files.splice(+r.dataset.rm,1);drawFiles()}
    const a=e.target.closest('[data-arm]');if(a){att.splice(+a.dataset.arm,1);drawAtt()}});
  const lg=d.querySelector('input[data-logo]');
  if(lg)lg.onchange=()=>{logo=lg.files[0]||null;const pv=d.querySelector('[data-logoimg]');if(logo){pv.src=URL.createObjectURL(logo);pv.style.display='block'}else pv.style.display='none'};
  d.querySelector('#rqf').onsubmit=async e=>{
    e.preventDefault();const f=e.target,ok=d.querySelector('#rqok');
    const main=form.fields.find(x=>x.main)||{k:'details'};
    if(main.req&&!(f[main.k]&&f[main.k].value.trim())){say(t('Write the details first.','اكتب التفاصيل الأول.'),true);return}
    if(!files.length&&!att.length&&!(f[main.k]&&f[main.k].value.trim())){say(t('Write the details or upload a file.','اكتب التفاصيل أو ارفع ملف.'),true);return}
    ok.disabled=true;
    try{
      const up=[];for(let i=0;i<files.length;i++){say(t('Uploading photo ','بيرفع الصورة ')+(i+1)+' / '+files.length+'...');up.push({img:await custUpload(files[i].file),qty:files[i].qty})}
      let lp='';if(logo){say(t('Uploading the logo...','بيرفع اللوجو...'));lp=await custUpload(logo)}
      const upAtt=[];for(let i=0;i<att.length;i++){say(t('Uploading ','بيرفع ')+att[i].name+' ('+(i+1)+' / '+att.length+')...');upAtt.push(await custUploadFile(att[i].file))}
      say(t('Sending...','بيتبعت...'));
      /* every answer goes with the request, so the team reads exactly what the customer filled in */
      const form_=[];form.fields.forEach(x=>{if(x.main)return;if(!f[x.k])return;const v=String(f[x.k].value||'').trim();if(!v)return;
        if(x.type==='sel'){const o=(x.opts||[]).find(o=>o.v===v);form_.push({q:x.q,a:o?o.en:v})}else form_.push({q:x.q,a:v})});
      const body={cat:catId,title:f.title?f.title.value:'',details:main.k&&f[main.k]?f[main.k].value:'',purpose:f.purpose?f.purpose.value:'',company:f.company?f.company.value:'',phone:f.phone.value,logo:lp,files:up,att:upAtt,form:form_};
      const r=await post('/api/account/request',body),j=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(errT(j.error||'Bad response'));
      location.href='requests.html#'+j.id;
    }catch(x){ok.disabled=false;say(x.message||t('Could not send, try again.','معرفناش نبعت، جرّب تاني.'),true)}
  };
  d.showModal();
};
})();
