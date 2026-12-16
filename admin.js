(function(){
const ACTIONS={'/-/':[['+ Project','+ مشروع','work'],['+ Client','+ عميل','clients']],'/-/portfolio/':[['+ Project','+ مشروع','work'],['Sections','الأقسام','cats:work']],'/-/shop/':[['+ Product / course','+ منتج / كورس','products'],['⇪ Bulk upload','⇪ رفع كذا منتج','bulk'],['Sections','الأقسام','cats:shop'],['% Section discount','% خصم قسم','catdisc'],['Shipping','الشحن','ship']]};
/* the address bar can be /-/portfolio/ (a folder) or portfolio.html, so both spellings point at the same buttons */
const PAGE_ALIAS={'-.html':'/-/','index.html':'/-/','portfolio.html':'/-/portfolio/','shop.html':'/-/shop/'};
/* field: [path, 'EN|AR label', type, options] */
const STLAB={package:['Package','باقة'],product:['Product','منتج'],sticker:['Sticker','ستيكر'],software:['Software system','نظام برمجي'],course:['Course','كورس']};
function stLabel(ty){const x=STLAB[ty]||STLAB.product;return t(x[0],x[1])}
const FIELDS={
 work:[['cat','Section|القسم','select',()=>[['','—']].concat(cats('work').map(c=>[c.id,L(c.name)]))],['name.en','Name (EN)|الاسم (EN)'],['name.ar','Name (AR)|الاسم (AR)'],['desc.en','Description (EN)|الوصف (EN)','area'],['desc.ar','Description (AR)|الوصف (AR)','area'],['img','Cover image|صورة الغلاف','image'],['video','Video: YouTube or Drive link, or upload an MP4 (max 10 MB)|فيديو: لينك يوتيوب أو درايف، أو ارفع MP4 (لحد 10 ميجا)','video']],
 clients:[['name','Client name|اسم العميل'],['logo','Logo|اللوجو','image']],
 /* the 5th value is the group the field is shown under, so the form reads in clear blocks */
 products:[
  ['cat','Section|القسم','select',()=>cats('shop').map(c=>[c.id,L(c.name)+' · '+stLabel(c.type)]),'basic'],
  ['img','Photos — the first one is the cover|الصور — أول صورة هي الغلاف','gallery',0,'basic'],
  ['stick','Sticker image for the laptop view — a transparent PNG with no background|صورة الاستيكر للابتوب — PNG من غير خلفية','image',0,'basic'],
  ['sub','Sub-section (e.g. Anime, Movies, Memes)|القسم الفرعي (مثلاً أنمي، أفلام، ميمز)','select',()=>[],'basic'],
  ['name.en','Name (EN)|الاسم (EN)',0,0,'basic'],['name.ar','Name (AR)|الاسم (AR)',0,0,'basic'],
  ['license','How do you sell it?|بتبيعه إزاي؟','select',()=>[['buy',t('Buy only (one-time payment)','شراء بس (دفعة واحدة)')],['rent',t('Rent only (subscription)','إيجار بس (اشتراك)')],['both',t('Customer chooses: buy or rent','العميل يختار: شراء أو إيجار')]],'sell'],
  ['period','Rent is paid|الإيجار بيتدفع','select',()=>[['month',t('Every month','كل شهر')],['year',t('Every year','كل سنة')]],'sell'],
  ['unit','Sold by|بيتباع بـ','select',()=>[['item',t('One item / package','حاجة واحدة / باقة')],['piece',t('Piece','القطعة')],['meter',t('Meter','المتر')],['sheet',t('Sheet','الورقة')]],'sell'],
  ['pricing','Price type|نوع السعر','select',()=>[['total',t('Fixed total price (a pack)','سعر إجمالي ثابت (عبوة)')],['per',t('Price per piece / meter / sheet','سعر للقطعة / المتر / الورقة')]],'sell'],
  ['price','Price EGP|السعر بالجنيه','number',0,'sell'],
  ['rentPrice','Rent price EGP|سعر الإيجار بالجنيه','number',0,'sell'],
  ['amount','Units in one pack, e.g. 100 sheets|عدد الوحدات في العبوة، مثلاً 100 ورقة','number',0,'sell'],
  ['min','Minimum quantity|أقل كمية','number',0,'sell'],['step','Quantity step, e.g. 0.5 for half a meter|مقدار الزيادة، مثلاً 0.5 لنص متر','number',0,'sell'],
  ['per.en','Billing text (EN), e.g. per month|نص الدفع (EN)، مثلاً شهرياً',0,0,'sell'],['per.ar','Billing text (AR)|نص الدفع (AR)',0,0,'sell'],
  ['sku','Product code (SKU), you choose it|كود المنتج (SKU) إنت اللي بتحدده',0,0,'stock'],['stock','Stock quantity (empty = not tracked)|الكمية في المخزن (فاضي = من غير تتبع)','number',0,'stock'],
  ['demoUrl','Demo link, so the customer can try it|رابط التجربة عشان العميل يجرّب',0,0,'demo'],['demoUser','Demo username|اليوزر التجريبي',0,0,'demo'],['demoPass','Demo password|الباسورد التجريبي',0,0,'demo'],
  ['long.en','Full description (EN), shows on the details page|الوصف الكامل (EN) بيظهر في صفحة التفاصيل','area',0,'details'],['long.ar','Full description (AR)|الوصف الكامل (AR)','area',0,'details'],
  ['items.en','Features EN, one per line|المميزات EN، كل سطر ميزة','area',0,'details'],['items.ar','Features AR, one per line|المميزات AR، كل سطر ميزة','area',0,'details'],
  ['benefits.en','What it gives the customer EN, one per line|بيوفّر إيه للعميل EN، كل سطر حاجة','area',0,'details'],['benefits.ar','What it gives the customer AR, one per line|بيوفّر إيه للعميل AR، كل سطر حاجة','area',0,'details'],
  ['specs.en','Specifications EN, one per line as  Name: value|الخصائص EN، كل سطر بالشكل  الاسم: القيمة','area',0,'details'],['specs.ar','Specifications AR, one per line as  Name: value|الخصائص AR، كل سطر بالشكل  الاسم: القيمة','area',0,'details'],
  ['episodes','Course: number of episodes|الكورس: عدد الحلقات','number',0,'details'],['hours','Course: total hours|الكورس: عدد الساعات','number',0,'details'],
  ['discType','Discount type|نوع الخصم','select',()=>[['percent',t('Percent %','نسبة مئوية %')],['price',t('Fixed sale price','سعر محدد')]],'disc'],['disc','Discount % (0 = no discount)|الخصم % (0 = من غير خصم)','number',0,'disc'],['discPrice','Sale price EGP (must be lower than the price)|سعر العرض بالجنيه (لازم يكون أقل من السعر)','number',0,'disc'],
  ['discEnds','Discount ends at (empty = no countdown)|الخصم بينتهي في (فاضي = من غير عد تنازلي)','datetime',0,'disc'],
  ['noCatDisc','Section discount|خصم القسم','select',()=>[['false',t('Applies to this product','بيتطبّق على المنتج ده')],['true',t('Not on this product','مش على المنتج ده')]],'disc']],
 buttons:[['label.en','Label (EN)|النص (EN)'],['label.ar','Label (AR)|النص (AR)'],['href','Link|الرابط']],
 contact:[['email','Email|الإيميل'],['whatsapp','WhatsApp number with country code|رقم الواتساب بكود الدولة']],
 social:[['facebook','Facebook link|لينك فيسبوك'],['instagram','Instagram link|لينك إنستجرام'],['tiktok','TikTok link|لينك تيك توك']]};
const TITLE={work:['project','المشروع'],clients:['client','العميل'],products:['product or course','المنتج أو الكورس'],coupons:['coupon','الكوبون'],buttons:['button','الزر'],contact:['contact details','بيانات التواصل'],social:['social links','لينكات السوشيال']};
const SINGLE=['contact','social'];
const lab=s=>t(...s.split('|'));
const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
const setp=(o,p,v)=>{const k=p.split('.');k.slice(0,-1).forEach(x=>o=o[x]=o[x]||{});o[k[k.length-1]]=v};
const find=(kind,id)=>kind==='buttons'?DB.buttons[id]:SINGLE.includes(kind)?DB[kind]:DB[kind].find(x=>x.id===id);
const jj=r=>r.json().catch(()=>({}));
/* "10×10 cm = 25 / 40" -> {n:'10×10 cm', p:25, s:40};  "A4 = / 15" -> {n:'A4', p:0, s:15};  "A4" -> {n:'A4', p:0, s:''}
   (price 0 = the product price, stock empty = the product stock) */
const NUM=v=>+String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',','.');
const parseSizes=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.*?)\s*[=:]\s*([\d٠-٩.,]*)\s*(?:\/\s*([\d٠-٩.,]+))?\s*$/);return m&&(m[2]||m[3])?{n:m[1].trim(),p:NUM(m[2]||0)||0,s:m[3]?NUM(m[3]):''}:{n:x,p:0,s:''}}).filter(z=>z.n);
const sizesTxt=a=>(a||[]).map(z=>{const st=z.s!==null&&z.s!==undefined&&z.s!=='';return z.n+(+z.p>0||st?' = '+(+z.p>0?z.p:'')+(st?(+z.p>0?' ':'')+'/ '+z.s:''):'')}).join('\n');
/* "10 = 10%" -> {q:10, d:10} */
const parseTiers=s=>String(s||'').split('\n').map(x=>x.match(/([\d٠-٩]+)\s*\+?\s*[=:]\s*([\d٠-٩.,]+)\s*%?/)).filter(Boolean).map(m=>({q:NUM(m[1]),d:NUM(m[2])})).filter(x=>x.q>=2&&x.d>0);
const tiersTxt=a=>(a||[]).map(x=>x.q+' = '+x.d+'%').join('\n');
async function req(url,method,body){try{const r=await fetch(url,{method:method,headers:{'content-type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});return{ok:r.ok,j:await jj(r)}}catch(e){return{ok:false,j:{error:'Network error: '+e.message}}}}
const apply=async j=>{if(j&&j.content){DB=j.content;cacheDB(DB);runHooks()}else await reloadContent();if(window.afterSave)window.afterSave()};

/* images are shrunk before upload so saving is fast */
function shrink(file){
  if(!/^image\/(png|jpeg)$/.test(file.type)||file.size<500000)return Promise.resolve(file);
  return new Promise(res=>{const i=new Image(),u=URL.createObjectURL(file);
    i.onload=()=>{const k=Math.min(1,1600/Math.max(i.width,i.height));URL.revokeObjectURL(u);if(k===1&&file.size<1.5e6)return res(file);
      const c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>res(b||file),file.type,.85)};
    i.onerror=()=>res(file);i.src=u});
}
function drawMark(x,W,H,w,done){
  x.save();x.globalAlpha=Math.max(.05,w.opacity/100);const fs=Math.max(14,Math.round(Math.min(W,H)*w.size/100));
  const put=(draw,tile)=>{
    if(w.position==='tile'){const sx=tile.w*1.8,sy=tile.h*3.2;x.translate(W/2,H/2);x.rotate(-Math.PI/7);for(let yy=-H;yy<H;yy+=sy)for(let xx=-W,r=0;xx<W;xx+=sx,r++){draw(xx+(Math.round(yy/sy)%2?sx/2:0),yy)}}
    else if(w.position==='corner')draw(W-tile.w/2-fs*.6,H-tile.h/2-fs*.6);else{x.translate(W/2,H/2);x.rotate(-Math.PI/12);draw(0,0)}
    x.restore();done()};
  if(w.type==='logo'){const lg=new Image();lg.onload=()=>{const lw=Math.max(60,W*w.size/100*3.2),lh=lw*lg.height/lg.width;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=lw/18;put((px,py)=>x.drawImage(lg,px-lw/2,py-lh/2,lw,lh),{w:lw,h:lh})};lg.onerror=()=>{x.restore();done()};lg.src='logo-cream.png';return}
  x.font='800 '+fs+'px Rubik,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=Math.max(1.5,fs/12);
  const tw=x.measureText(w.text).width;put((px,py)=>{x.strokeText(w.text,px,py);x.fillText(w.text,px,py)},{w:tw,h:fs});
}
function burn(file){
  const w=DB.watermark;if(!w||!w.enabled||w.mode!=='burn'||!/^image\/(png|jpeg|webp)$/.test(file.type))return shrink(file);
  return new Promise(res=>{const i=new Image(),u=URL.createObjectURL(file);
    i.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);
      drawMark(x,c.width,c.height,w,()=>c.toBlob(b=>res(b||file),file.type==='image/png'?'image/png':'image/jpeg',.9))};
    i.onerror=()=>res(file);i.src=u});
}
/* every upload shows a card on the side: which file, and how far the batch has got.
   Apps Script answers one POST with no streaming, so a byte-by-byte percentage cannot be read from the
   browser; the card shows how many files of the batch are done and a moving bar for the one in flight. */
const upstack=document.createElement('div');upstack.className='upstack';document.body.appendChild(upstack);
function upCard(name,pos){
  const c=document.createElement('div');c.className='upcard ind';
  const b=document.createElement('b'),pc=document.createElement('span'),bar=document.createElement('i'),u=document.createElement('u'),sm=document.createElement('small');
  pc.className='pct';pc.textContent=pos&&pos.n>1?(pos.i+' / '+pos.n):'';
  bar.appendChild(u);sm.textContent=t('Uploading...','بيترفع...');
  b.textContent=name;c.append(b,pc,bar,sm);upstack.appendChild(c);
  return {done(good,txt){c.classList.remove('ind');c.classList.add(good?'ok':'bad');pc.textContent=good?'✓':'✕';
      u.style.width='100%';sm.textContent=txt||t('Uploaded','اترفع');setTimeout(()=>c.remove(),good?2400:7000)}};
}
/* every photo that goes up this session, so the side panel can show how far each one has got */
const UPLOADS=[];let PENDING=0;
/* photos picked in this session that have not been uploaded yet: local preview address -> the file itself */
const PICKED=new Map();
/* whether a picked photo gets the watermark, and picked videos: both wait on the device until save */
const PMARK=new Map(),VPICK=new Map();
/* the browser reports how many of the bytes have actually left the machine, so a real percentage exists for
   the transfer itself. What happens on the server after the bytes arrive cannot be measured from here, so
   that part is never drawn as a number: it is its own step with a spinner. */
function sendUpload(blob,onpct){
  return new Promise((res,rej)=>{
    const api=window.HOOK_API,xhr=new XMLHttpRequest();
    xhr.upload.onprogress=e=>{if(e.lengthComputable&&onpct)onpct(Math.min(1,e.loaded/e.total))};
    xhr.onerror=()=>rej(new Error(t('Network error','مشكلة في الاتصال')));
    xhr.onload=()=>{
      let j=null;try{j=JSON.parse(xhr.responseText)}catch(e){}
      if(!j)return rej(new Error(t('Bad response','رد غير متوقع من السيرفر')));
      const body=j.d||j;
      if((j.s||xhr.status)>=400||body.error)return rej(new Error(errT(body.error||'Bad response')));
      res(body);
    };
    if(api){
      const fr=new FileReader();
      fr.onerror=()=>rej(new Error(t('Could not read the file','معرفناش نقرا الملف')));
      fr.onload=()=>{
        const b64=String(fr.result).split(',')[1]||'';let tok='';
        try{tok=sessionStorage.getItem('hooktok')||localStorage.getItem('hooktok')||''}catch(e){}
        xhr.open('POST',api,true);xhr.setRequestHeader('content-type','text/plain;charset=utf-8');
        xhr.send(JSON.stringify({route:'/api/admin/upload',method:'POST',body:{b64:b64},token:tok}));
      };
      fr.readAsDataURL(blob);
    }else{xhr.open('POST','/api/admin/upload',true);xhr.send(blob)}
  });
}
/* one small corner stack for everything that happens in the background: each photo going up, and the save
   itself. It never covers the page and never holds the editor, so he can keep working while it runs. */
function toast(o){
  const c=document.createElement('div');c.className='upcard '+(o.kind||'ind');
  c.setAttribute('role','status');c.setAttribute('aria-live','polite');
  const b=document.createElement('b'),pc=document.createElement('span'),bar=document.createElement('i'),u=document.createElement('u'),sm=document.createElement('small');
  pc.className='pct';bar.appendChild(u);
  if(o.title)b.textContent=o.title;if(o.mark)pc.textContent=o.mark;if(o.note)sm.textContent=o.note;
  c.append(b,pc,bar,sm);upstack.appendChild(c);
  let timer=null;
  const api={
    ok(title,note){clearTimeout(timer);c.className='upcard ok';if(title)b.textContent=title;if(note!==undefined)sm.textContent=note;
      pc.textContent='\u2713';u.style.width='100%';timer=setTimeout(()=>c.remove(),3800);return api},
    bad(title,note,action){clearTimeout(timer);c.className='upcard bad';if(title)b.textContent=title;if(note)sm.textContent=note;
      pc.textContent='\u2715';u.style.width='100%';
      if(action){const btn=document.createElement('button');btn.type='button';btn.className='tact';btn.textContent=action.label;
        btn.onclick=()=>{c.remove();action.run()};c.append(btn)}
      timer=setTimeout(()=>c.remove(),15000);return api},
    close(){clearTimeout(timer);c.remove()}
  };
  return api;
}
/* the save of a product. Nothing appears while it is quick; if it takes long enough to notice, one small card
   says it is running. The "saved" card only comes after the server has taken it, and it goes on its own.
   A failure keeps what he typed and offers it straight back. */
function savingToast(){
  let card=null;
  const slow=setTimeout(()=>{card=toast({kind:'ind',title:t('Saving the edit','\u0628\u064a\u062d\u0641\u0638 \u0627\u0644\u062a\u0639\u062f\u064a\u0644'),note:t('In the background, keep working','\u0634\u063a\u0627\u0644 \u0641\u064a \u0627\u0644\u062e\u0644\u0641\u064a\u0629\u060c \u0643\u0645\u0651\u0644 \u0634\u063a\u0644\u0643')})},900);
  const saved=t('Saved. The edit is in.','\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u062a\u0639\u062f\u064a\u0644'),failed=t('The edit was not saved','\u0627\u0644\u062a\u0639\u062f\u064a\u0644 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634');
  return {
    ok(){clearTimeout(slow);if(card)card.ok(saved,'');else toast({kind:'ok',title:saved,mark:'\u2713'}).ok(saved,'')},
    bad(msg,draft){clearTimeout(slow);if(card)card.close();
      toast({kind:'bad',title:failed,mark:'\u2715',note:msg}).bad(failed,msg,
        draft?{label:t('Bring my data back','\u0631\u062c\u0651\u0639 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a'),run:draft}:null)}
  };
}
async function upImage(file,mark,pos){
  const rec={name:file.name||'image',pct:0,state:'run',msg:''};
  UPLOADS.push(rec);if(UPLOADS.length>40)UPLOADS.shift();PENDING++;
  const card=upCard(file.name||'image',pos);
  try{
    const body=await(mark?burn(file):shrink(file));
    let path='';
    try{path=(await sendUpload(body,p=>{rec.pct=Math.round(p*100)})).path||''}
    catch(err){
      /* nothing left the machine, so the browser's progress channel is the problem: send it the old way, no number */
      if(rec.pct===0){const r=await fetch('/api/admin/upload',{method:'POST',body:body}),j=await jj(r);if(!r.ok)throw new Error(errT(j.error||'Bad response'));path=j.path;rec.pct=100}
      else throw err;
    }
    if(!path)throw new Error(t('Bad response','رد غير متوقع من السيرفر'));
    rec.state='ok';rec.pct=100;card.done(true,t('Uploaded','اترفع'));return path;
  }catch(e){rec.state='bad';rec.msg=e.message||'';card.done(false,e.message||t('Upload failed, try again.','الرفع فشل، جرّب تاني.'));throw e}
  finally{PENDING--}
}
function poster(file){
  return new Promise(res=>{const v=document.createElement('video'),u=URL.createObjectURL(file);v.muted=true;v.playsInline=true;v.preload='metadata';
    v.onloadeddata=()=>{v.currentTime=Math.min(1,(v.duration||1)/2)};
    v.onseeked=()=>{try{const k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b),'image/jpeg',.85)}catch(e){res(null)}};
    v.onerror=()=>res(null);v.src=u;setTimeout(()=>res(null),8000)});
}

const dlocal=iso=>{const d=new Date(iso),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())};
const dlg=document.createElement('dialog');document.body.appendChild(dlg);dlg.addEventListener('close',()=>{dlg.className='';document.body.appendChild(upstack)});
function btn(cls,txt,type){const b=document.createElement('button');b.className=cls;b.type=type||'button';b.textContent=txt;return b}
/* automatic translation Arabic <-> English (Google Translate, through the Apps Script) */
let AUTOTR=true;try{AUTOTR=localStorage.getItem('hookautotr')!=='0'}catch(e){}
async function trCall(texts,from){const r=await req('/api/admin/translate','POST',{texts:texts,from:from});return r.ok&&Array.isArray(r.j.texts)?r.j.texts:null}
/* name ideas in English and Arabic, built from the photo's file name (or what you typed), the section type,
   the section and the sub-section. The missing language is filled by the translation. */
const TYPEW={sticker:['Sticker','استيكر'],package:['Package','باقة'],software:['System','نظام'],course:['Course','كورس'],product:['','']};
const isArTxt=s=>/[؀-ۿ]/.test(s);
const cleanBase=s=>String(s||'').replace(/\.[a-z0-9]{2,4}$/i,'').replace(/[_\-.]+/g,' ').replace(/\b(img|image|dsc|pxl|photo|copy|final|edit|whatsapp|screenshot)\b/gi,' ').replace(/\s+/g,' ').trim();
const titleCase=s=>s.toLowerCase().replace(/(^|\s)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
/* translates many names at once (15 per call); returns [{en,ar}] */
async function pairNames(bases){
  const out=bases.map(b=>isArTxt(b)?{en:'',ar:b}:{en:titleCase(b),ar:''});
  for(const from of ['en','ar']){
    const idx=out.map((o,i)=>i).filter(i=>from==='en'?!out[i].ar:!out[i].en);
    for(let k=0;k<idx.length;k+=15){const part=idx.slice(k,k+15),tr=await trCall(part.map(i=>from==='en'?out[i].en:out[i].ar),from);
      part.forEach((i,j)=>{const v=tr&&tr[j]?String(tr[j]).trim():'';if(from==='en')out[i].ar=v||out[i].en;else out[i].en=v?titleCase(v):out[i].ar})}
  }
  return out;
}
function nameIdeasFor(p,catId,subId){
  const c=catOf(catId)||{},ty=TYPEW[c.type]||TYPEW.product,s=(c.subs||[]).find(x=>x.id===subId),cn=c.name||{},ideas=[];
  const add=(e,a)=>{e=e.replace(/\s+/g,' ').trim();a=a.replace(/\s+/g,' ').trim();if(e&&a&&!ideas.some(x=>x.en===e))ideas.push({en:e,ar:a})};
  const hasT=w=>w&&p.en.toLowerCase().includes(w.toLowerCase());
  add(ty[0]&&!hasT(ty[0])?p.en+' '+ty[0]:p.en,ty[1]&&!p.ar.includes(ty[1])?ty[1]+' '+p.ar:p.ar);
  if(s)add(p.en+(ty[0]?' '+ty[0]:'')+' | '+(s.name.en||s.name.ar),(ty[1]?ty[1]+' ':'')+p.ar+' | '+(s.name.ar||s.name.en));
  if(cn.en||cn.ar)add((cn.en||cn.ar)+' – '+p.en,(cn.ar||cn.en)+' – '+p.ar);
  add(p.en,p.ar);
  return ideas.slice(0,4);
}
/* Arabic written in Latin letters the way it is typed on Egyptian phones */
const FRM={'ا':'a','أ':'a','إ':'e','آ':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'7','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'3','غ':'gh','ف':'f','ق':'2','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'o','ي':'y','ى':'a','ة':'a','ء':'','ؤ':'o','ئ':'e'};
function franco(s){let o='';for(const ch of String(s||''))o+=(ch in FRM)?FRM[ch]:ch;return o.replace(/[\u064B-\u0652\u0640]/g,'').replace(/\s+/g,' ').trim()}
/* what the photo itself gives us: its main colour and its shape. It does not read what is inside the photo. */
function imgFacts(file){
  return new Promise(res=>{if(!file||!/^image\//.test(file.type||''))return res(null);
    const i=new Image(),u=URL.createObjectURL(file);
    i.onload=()=>{URL.revokeObjectURL(u);const W=64,H=Math.max(1,Math.round(64*i.height/Math.max(1,i.width))),c=document.createElement('canvas');
      c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(i,0,0,W,H);
      let d;try{d=x.getImageData(0,0,W,H).data}catch(e){return res(null)}
      const bins={};let n=0,tr=0,tg=0,tb=0;
      for(let k=0;k<d.length;k+=4){if(d[k+3]<160)continue;const r=d[k],g=d[k+1],b=d[k+2];
        if(r>246&&g>246&&b>246)continue;if(r<10&&g<10&&b<10)continue;
        tr+=r;tg+=g;tb+=b;n++;const key=(r>>5)+'_'+(g>>5)+'_'+(b>>5);bins[key]=(bins[key]||0)+1}
      let best='',bn=0;Object.keys(bins).forEach(k=>{if(bins[k]>bn){bn=bins[k];best=k}});
      const b3=best?best.split('_').map(v=>+v*32+16):[tr/Math.max(1,n),tg/Math.max(1,n),tb/Math.max(1,n)];
      const ratio=i.width/Math.max(1,i.height);
      res({r:b3[0],g:b3[1],b:b3[2],ratio:ratio,square:ratio>=.85&&ratio<=1.18,wide:ratio>1.18,tall:ratio<.85});};
    i.onerror=()=>{URL.revokeObjectURL(u);res(null)};i.src=u});
}
/* the main colour, named in the three ways he writes names */
function colName(f){
  const r=f.r,g=f.g,b=f.b,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  if(d<26){const v=(r+g+b)/3;return v<70?{en:'Black',ar:'أسود',fr:'eswed'}:v>205?{en:'White',ar:'أبيض',fr:'abyad'}:{en:'Grey',ar:'رمادي',fr:'romady'}}
  let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=Math.round(h*60);if(h<0)h+=360;
  const C=[[15,{en:'Red',ar:'أحمر',fr:'a7mar'}],[40,{en:'Orange',ar:'برتقالي',fr:'borto2ali'}],[65,{en:'Yellow',ar:'أصفر',fr:'asfar'}],[160,{en:'Green',ar:'أخضر',fr:'a5dar'}],[195,{en:'Cyan',ar:'سماوي',fr:'samawy'}],[255,{en:'Blue',ar:'أزرق',fr:'azra2'}],[290,{en:'Purple',ar:'بنفسجي',fr:'bnfsagy'}],[330,{en:'Pink',ar:'بمبي',fr:'bimby'}],[360,{en:'Red',ar:'أحمر',fr:'a7mar'}]];
  for(const lim of C){if(h<=lim[0])return lim[1]}return C[0][1];
}
/* the questions the editor asks for each kind of product: the same kinds the customer's custom-request
   form uses (custom.js formKind), so a sticker is asked sticker questions and a system is asked system ones */
function pkind(c){
  const k=c&&c.custom&&c.custom.kind;
  if(k&&k!=='auto')return k;
  const s=(((c&&c.name&&c.name.en)||'')+' '+((c&&c.name&&c.name.ar)||'')).toLowerCase();
  if(c&&c.type==='sticker')return 'sticker';
  if(/website|web ?site|landing|\bsite\b|ويب|موقع/.test(s))return 'website';
  if(/print|طباع|مطبوع/.test(s))return 'print';
  if(/design|تصميم|جرافيك/.test(s))return 'design';
  if(c&&c.type==='software')return 'system';
  if(c&&c.type==='course')return 'course';
  return 'generic';
}
const PQ={
 sticker:[{k:'size',en:'Sticker size',ar:'مقاس الاستيكر'},
  {k:'material',en:'Material',ar:'الخامة',type:'sel',opts:[{en:'Vinyl, waterproof',ar:'فينيل مقاوم للمية'},{en:'Paper',ar:'ورق'},{en:'Transparent',ar:'شفاف'},{en:'Holographic',ar:'هولوجرام'}]},
  {k:'cut',en:'Cutting',ar:'القص',type:'sel',opts:[{en:'Cut to the shape',ar:'قص على الشكل'},{en:'Kiss cut on a sheet',ar:'قص على وش الورقة'},{en:'Square or round',ar:'مربع أو دايرة'}]},
  {k:'finish',en:'Finish',ar:'اللمعة',type:'sel',opts:[{en:'Matte',ar:'مط'},{en:'Glossy',ar:'لميع'},{en:'Laminated',ar:'مغلف'}]},
  {k:'pack',en:'How many in one pack',ar:'كام في الباكدج',type:'num'}],
 system:[{k:'does',en:'What the system does',ar:'النظام بيعمل إيه',type:'area'},
  {k:'for',en:'Who it is for',ar:'لمين النظام'},
  {k:'platform',en:'Runs on',ar:'بيشتغل على',type:'sel',opts:[{en:'Web (browser)',ar:'ويب (متصفح)'},{en:'Android app',ar:'تطبيق أندرويد'},{en:'Windows program',ar:'برنامج ويندوز'},{en:'Web and app',ar:'ويب وتطبيق'}]},
  {k:'users',en:'How many users',ar:'عدد المستخدمين',type:'num'},
  {k:'setup',en:'Delivery time',ar:'مدة التنفيذ'},
  {k:'support',en:'Support after delivery',ar:'الدعم بعد التسليم'}],
 website:[{k:'does',en:'What the site is for',ar:'الموقع هيعمل إيه',type:'area'},
  {k:'pages',en:'Pages',ar:'الصفحات'},
  {k:'built',en:'Built on',ar:'مبني على',type:'sel',opts:[{en:'Ready-made code like this site',ar:'كود جاهز زي الموقع ده'},{en:'WordPress',ar:'ووردبريس'},{en:'Shopify',ar:'شوبيفاي'},{en:'Custom built',ar:'مبني من الأول'}]},
  {k:'langs',en:'Languages',ar:'اللغات'},
  {k:'host',en:'Domain and hosting',ar:'الدومين والاستضافة'}],
 print:[{k:'size',en:'Size',ar:'المقاس'},
  {k:'paper',en:'Paper or material',ar:'الورق أو الخامة',type:'sel',opts:[{en:'Coated 130g',ar:'كوشيه 130 جم'},{en:'Coated 250g',ar:'كوشيه 250 جم'},{en:'Cardboard',ar:'كرتون'},{en:'Sticker paper',ar:'ورق استيكر'}]},
  {k:'sides',en:'Printed on',ar:'الطباعة على',type:'sel',opts:[{en:'One side',ar:'وجه واحد'},{en:'Two sides',ar:'وشين'}]},
  {k:'qty',en:'Minimum quantity',ar:'أقل كمية',type:'num'},
  {k:'finish',en:'Finishing',ar:'التشطيب',type:'sel',opts:[{en:'Matte',ar:'مط'},{en:'Glossy',ar:'لميع'},{en:'UV',ar:'يوفي'},{en:'Lamination',ar:'سلوفان'}]}],
 design:[{k:'type',en:'Kind of design',ar:'نوع التصميم',type:'sel',opts:[{en:'Logo',ar:'لوجو'},{en:'Social media designs',ar:'تصميمات سوشيال'},{en:'Packaging',ar:'تغليف'},{en:'Full brand identity',ar:'هوية كاملة'}]},
  {k:'get',en:'What the customer gets',ar:'العميل بياخد إيه'},
  {k:'rev',en:'Revisions included',ar:'عدد التعديلات',type:'num'},
  {k:'time',en:'Delivery time',ar:'مدة التسليم'}],
 course:[{k:'about',en:'What the course is about',ar:'الكورس عن إيه',type:'area'},
  {k:'level',en:'Level',ar:'المستوى',type:'sel',opts:[{en:'Beginner',ar:'مبتدئ'},{en:'Intermediate',ar:'متوسط'},{en:'Advanced',ar:'متقدم'}]},
  {k:'lang',en:'Language',ar:'اللغة',type:'sel',opts:[{en:'Arabic',ar:'عربي'},{en:'English',ar:'إنجليزي'}]},
  {k:'access',en:'Access period',ar:'مدة الوصول'},
  {k:'cert',en:'Certificate',ar:'شهادة',type:'sel',opts:[{en:'Yes',ar:'آه'},{en:'No',ar:'لأ'}]}],
 generic:[{k:'details',en:'Details',ar:'التفاصيل',type:'area'},
  {k:'get',en:'What the customer gets',ar:'العميل بياخد إيه'}]
};
function trToggle(){
  const w=document.createElement('label'),c=document.createElement('input'),s=document.createElement('span');w.className='chk trtog';c.type='checkbox';c.checked=AUTOTR;s.textContent=t('Translate automatically (Arabic ⇄ English)','ترجمة تلقائية (عربي ⇄ إنجليزي)');
  c.onchange=()=>{AUTOTR=c.checked;try{localStorage.setItem('hookautotr',AUTOTR?'1':'0')}catch(e){}};w.append(c,s);return w;
}
function autoPair(en,ar,multi,enBtnHost,arBtnHost){
  const auto=new WeakSet(),orig=new Map([[en,en.value],[ar,ar.value]]),timers=new Map(),ph=new Map([[en,en.placeholder],[ar,ar.placeholder]]);
  const run=async(src,dst,from,force)=>{
    const v=src.value.trim();if(!v)return;
    if(!force&&dst.value.trim()&&!auto.has(dst)&&dst.value!==orig.get(dst))return;
    dst.classList.add('trbusy');const parts=multi?v.split('\n'):[v],out=await trCall(parts,from);dst.classList.remove('trbusy');
    if(!out){dst.placeholder='⚠ '+t('Could not translate, write it yourself','معرفناش نترجم، اكتبه بنفسك');return}
    dst.placeholder=ph.get(dst)||'';dst.value=out.join(multi?'\n':' ');auto.add(dst);dst._tr=true;dst.dispatchEvent(new Event('input'));
  };
  [[en,ar,'en'],[ar,en,'ar']].forEach(([src,dst,from])=>{
    src.addEventListener('input',()=>{if(src._tr){src._tr=false;return}auto.delete(src);clearTimeout(timers.get(src));if(!AUTOTR)return;timers.set(src,setTimeout(()=>run(src,dst,from,false),900))});
  });
  const mkb=(host,src,dst,from)=>{if(!host)return;const b=document.createElement('button');b.type='button';b.className='trb';b.textContent='🌐';b.title=t('Translate this from the other language','ترجم ده من اللغة التانية');b.onclick=()=>run(src,dst,from,true);host.appendChild(b)};
  mkb(enBtnHost,ar,en,'ar');mkb(arBtnHost,en,ar,'en');
}
function editor(kind,id,seed){
  const rec=id||SINGLE.includes(kind)?find(kind,id):null,it=seed||rec,isNew=!rec;
  const form=document.createElement('form'),h=document.createElement('h3');
  h.textContent=(isNew?t('Add ','إضافة '):t('Edit ','تعديل '))+t(...TITLE[kind]);form.appendChild(h);
  form.appendChild(trToggle());
  const inputs={},GRP={basic:['1 · Basics','1 · الأساسيات'],sell:['2 · Price and how it is sold','2 · السعر وطريقة البيع'],stock:['3 · Code and stock','3 · الكود والمخزون'],demo:['4 · Demo so the customer can try it','4 · التجربة للعميل'],details:['5 · Details page','5 · صفحة التفاصيل'],disc:['6 · Discount','6 · الخصم']};let lastG='';
  FIELDS[kind].forEach(([p,l,type,opts,g])=>{
    if(g&&g!==lastG){lastG=g;const hh=document.createElement('h4');hh.className='fgrp';hh.dataset.g=g;hh.textContent=t(...GRP[g]);form.appendChild(hh)}
    const w=document.createElement('label'),s=document.createElement('span');s.textContent=lab(l);w.appendChild(s);if(g)w.dataset.g=g;
    let el;
    if(type==='select'){el=document.createElement('select');(typeof opts==='function'?opts():opts).forEach(o=>{const [v,l]=Array.isArray(o)?o:[o,o];const op=document.createElement('option');op.value=v;op.textContent=l;el.appendChild(op)})}
    else if(type==='area'){el=document.createElement('textarea');el.rows=3}
    else{el=document.createElement('input');if(type==='number'){el.type='number';el.min=0;el.step='any'}if(type==='datetime')el.type='datetime-local'}
    const src=it&&kind==='products'?pdef(it):it;let v=src?get(src,p):'';
    if(type==='datetime')v=v?dlocal(v):'';
    if(kind==='products'&&/^(items|benefits|specs)\./.test(p)){const [k,l2]=p.split('.');v=src?(src[k]||[]).map(x=>x[l2]).join('\n'):''}
    if(kind==='products'&&p==='sizes')v=src?sizesTxt(src.sizes):'';
    if(kind==='products'&&p==='tiers')v=src?tiersTxt(src.tiers):'';
    if(kind==='products'&&p==='noCatDisc')v=src&&src.noCatDisc?'true':'false';
    el.value=v==null?'':v;if(type==='select'&&el.selectedIndex<0&&el.options.length)el.selectedIndex=0;inputs[p]=el;w.appendChild(el);
    if(type==='image'){
      const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';
      const pv=document.createElement('img');pv.style.cssText='max-height:110px;max-width:100%;object-fit:contain;border-radius:12px;display:none';
      const show=()=>{pv.src=el.value;pv.style.display=el.value?'block':'none'};show();el.addEventListener('input',show);
      /* the photo stays on this device until save; the upload then runs in the background */
      f.onchange=()=>{const file=f.files[0];if(!file)return;el.dispatchEvent(new CustomEvent('picked',{detail:file}));
        const u=URL.createObjectURL(file);PICKED.set(u,file);PMARK.set(u,kind==='products'&&p!=='stick');el.value=u;show();
        msg.className='msg';msg.textContent=t('Photo ready, it uploads in the background when you press save','الصورة جاهزة، هتترفع في الخلفية لما تدوس حفظ')};
      w.append(f,pv);
    }
    if(type==='images'){
      /* a list of photos: upload as many as you like, remove one, or move one up to make it the cover */
      el=document.createElement('input');el.type='hidden';el.value=JSON.stringify(src&&src.imgs?src.imgs:[]);
      const list=document.createElement('div');list.className='imglist';
      const arr=()=>{try{return JSON.parse(el.value||'[]')}catch(e){return []}};
      const drawList=()=>{const a=arr();
        list.innerHTML=a.length?a.map((u,i)=>'<figure class="imgitem"><img src="'+esc(thumb(u,180))+'" alt=""><div class="imgctl"><button type="button" data-mv="'+i+'|-1" aria-label="up"'+(i===0?' disabled':'')+'>↑</button><button type="button" data-mv="'+i+'|1" aria-label="down"'+(i===a.length-1?' disabled':'')+'>↓</button><button type="button" class="del" data-x="'+i+'" aria-label="remove">×</button></div>'+(i===0?'<span class="cv">'+t('cover','الغلاف')+'</span>':'')+'</figure>').join(''):'<small class="hint">'+t('No extra photos yet.','لسه مفيش صور زيادة.')+'</small>';
      };
      list.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=arr();
        if(b.dataset.x!==undefined){a.splice(+b.dataset.x,1)}
        else if(b.dataset.mv){const[i,d]=b.dataset.mv.split('|').map(Number),j=i+d;if(j<0||j>=a.length)return;const x=a[i];a[i]=a[j];a[j]=x}
        el.value=JSON.stringify(a);drawList();el.dispatchEvent(new Event('input'))});
      drawList();
      const f=document.createElement('input');f.type='file';f.multiple=true;f.accept='image/png,image/jpeg,image/webp';
      f.onchange=()=>{const fs=[...f.files];if(!fs.length)return;const a=arr(),take=fs.slice(0,8-a.length);
        take.forEach(file=>{const u=URL.createObjectURL(file);PICKED.set(u,file);PMARK.set(u,true);a.push(u)});
        el.value=JSON.stringify(a.slice(0,8));drawList();
        if(!inputs.img.value&&a.length){inputs.img.value=a[0];inputs.img.dispatchEvent(new Event('input'))}
        msg.className='msg';msg.textContent=t('Photos ready, they upload in the background when you press save','الصور جاهزة، هتترفع في الخلفية لما تدوس حفظ');f.value=''};
      w.append(f,list);
    }
    if(type==='gallery'){
      /* one control for the whole gallery: the first photo is the cover. The hidden "img" input keeps
         the cover for the cards, the order emails and the watermark, and "imgs" holds the rest. */
      el.type='hidden';
      const MAXGAL=8;
      const hid=document.createElement('input');hid.type='hidden';hid.value=JSON.stringify(src&&src.imgs?src.imgs:[]);inputs.imgs=hid;
      const listEl=document.createElement('div');listEl.className='imglist gal';
      const read=()=>{const a=[],c=String(el.value||'').trim();if(c)a.push(c);let m=[];try{m=JSON.parse(hid.value||'[]')}catch(e){m=[]}(Array.isArray(m)?m:[]).forEach(u=>{if(u&&a.indexOf(u)<0)a.push(u)});return a};
      const drawG=()=>{
        const a=read();
        listEl.innerHTML=a.length?a.map((u,i)=>'<figure class="imgitem">'+(i===0?'<span class="cv">'+t('cover','الغلاف')+'</span>':'')+'<img src="'+esc(thumb(u,180))+'" alt="">'
          +'<div class="imgctl">'+(i>0?'<button type="button" data-cov="'+i+'" aria-label="'+t('Make it the cover','خليها الغلاف')+'" title="'+t('Make it the cover','خليها الغلاف')+'">★</button>':'')
          +'<button type="button" data-mv="'+i+'|-1" aria-label="'+t('Move it','حرّكها')+'"'+(i===0?' disabled':'')+'>↑</button>'
          +'<button type="button" data-mv="'+i+'|1" aria-label="'+t('Move it','حرّكها')+'"'+(i===a.length-1?' disabled':'')+'>↓</button>'
          +'<button type="button" class="del" data-x="'+i+'" aria-label="'+t('Remove','شيل')+'">×</button></div></figure>').join('')
          :'<small class="hint">'+t('No photos yet. Add one or more.','لسه مفيش صور. ضيف صورة أو أكتر.')+'</small>';
        const n=document.createElement('div');n.className='galcount';n.textContent=a.length?t('Photos','الصور')+': '+a.length+' / '+MAXGAL:'';listEl.appendChild(n);
      };
      const write=a=>{a=(a||[]).filter(Boolean).filter((x,i,z)=>z.indexOf(x)===i).slice(0,MAXGAL);el.value=a[0]||'';hid.value=JSON.stringify(a.slice(1));drawG()};
      listEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=read();
        if(b.dataset.x!==undefined){a.splice(+b.dataset.x,1)}
        else if(b.dataset.cov!==undefined){const u=a.splice(+b.dataset.cov,1)[0];a.unshift(u)}
        else if(b.dataset.mv){const q=b.dataset.mv.split('|').map(Number),i=q[0],d=q[1],j=i+d;if(j<0||j>=a.length)return;const x=a[i];a[i]=a[j];a[j]=x}
        else return;
        write(a);el.dispatchEvent(new Event('input'))});
      el.addEventListener('input',()=>{const a=read(),c=String(el.value||'').trim();if(c&&a[0]!==c)write([c].concat(a.filter(u=>u!==c)))});
      const f=document.createElement('input');f.type='file';f.multiple=true;f.accept='image/png,image/jpeg,image/webp';
      /* the photos stay on this device until he presses save: the dialog can close at once, and the panel on
         the side shows each photo's real progress while it goes up */
      f.onchange=()=>{const fs=[...f.files];if(!fs.length)return;
        const room=MAXGAL-read().length;
        if(room<=0){msg.className='msg err';msg.textContent=t('A product takes up to 8 photos.','المنتج بياخد 8 صور بالكتير.');f.value='';return}
        const take=fs.slice(0,room);f.value='';
        if(take[0])el.dispatchEvent(new CustomEvent('picked',{detail:take[0]}));
        const cur=read();
        take.forEach(file=>{const u=URL.createObjectURL(file);PICKED.set(u,file);PMARK.set(u,true);if(cur.indexOf(u)<0)cur.push(u)});
        write(cur);
        msg.className='msg';msg.textContent=t('Photos ready: ','الصور جاهزة: ')+take.length+' · '+t('they upload when you press save','هتترفع لما تدوس حفظ');
        if(fs.length>take.length){msg.className='msg err';msg.textContent=t('A product takes up to 8 photos.','المنتج بياخد 8 صور بالكتير.')}};
      drawG();
      w.append(el,hid,f,listEl);
    }
    if(type==='video'){
      const f=document.createElement('input');f.type='file';f.accept='video/mp4,video/webm';
      f.onchange=async()=>{const file=f.files[0];if(!file)return;
        if(file.size>10*1024*1024){msg.className='msg err';msg.textContent=t('This video is bigger than 10 MB. Upload it to YouTube or Google Drive and paste the link instead.','الفيديو أكبر من 10 ميجا. ارفعه على يوتيوب أو جوجل درايف وحط اللينك هنا.');f.value='';return}
        const vu=URL.createObjectURL(file);VPICK.set(vu,file);el.value=vu;
        msg.className='msg';msg.textContent=t('Video ready, it uploads in the background when you press save','الفيديو جاهز، هيترفع في الخلفية لما تدوس حفظ');
        if(!inputs.img.value){const pb=await poster(file);if(pb&&!inputs.img.value){const pu=URL.createObjectURL(pb);PICKED.set(pu,new File([pb],'cover.jpg',{type:'image/jpeg'}));PMARK.set(pu,false);inputs.img.value=pu;inputs.img.dispatchEvent(new Event('input'))}}};
      w.append(f);
    }
    form.appendChild(w);
  });
  Object.keys(inputs).filter(k=>k.endsWith('.en')&&inputs[k.slice(0,-3)+'.ar']).forEach(k=>{const base=k.slice(0,-3),a=inputs[k],b=inputs[base+'.ar'];autoPair(a,b,['items','benefits','specs'].includes(base),a.closest('label').querySelector('span'),b.closest('label').querySelector('span'))});
  /* declared here, outside the products block below, because the save handler reads it */
  let collectQA=null;
  if(kind==='products'){
    /* the form only shows what the chosen section needs: package, product, sticker, software system or course */
    const D=['discType','disc','discPrice','discEnds','noCatDisc'],B=['img','sub','name.en','name.ar'],LG=['long.en','long.ar'];
    const TF={
      package:B.concat(['price','per.en','per.ar','items.en','items.ar'],LG,D),
      product:B.concat(['unit','pricing','price','amount','min','step','sizes','tiers','sku','stock','items.en','items.ar'],LG,D),
      sticker:B.concat(['stick','price','min','step','sizes','tiers','sku','stock'],LG,D),
      software:B.concat(['license','period','price','rentPrice','demoUrl','demoUser','demoPass','items.en','items.ar','benefits.en','benefits.ar','specs.en','specs.ar'],LG,D),
      course:B.concat(['price','episodes','hours','items.en','items.ar'],LG,D)};
    const HINT={package:['A package: one fixed price, with its features list.','باقة: سعر ثابت وتحتها قايمة المميزات.'],product:['A product: sold by item, piece, meter or sheet, with stock and optional sizes.','منتج: بيتباع بالقطعة أو المتر أو الورقة، وفيه مخزون ومقاسات لو عايز.'],sticker:['A sticker: priced per piece, with its size or material, stock and optional sizes.','ستيكر: السعر للقطعة، مع المقاس أو الخامة والمخزون، ومقاسات لو عايز.'],software:['A software system: buy, rent or let the customer choose, with a demo link and a demo account, and a full details page.','نظام برمجي: شراء أو إيجار أو العميل يختار، ومعاه رابط وحساب تجريبي، وصفحة تفاصيل كاملة.'],course:['A course: episodes and hours.','كورس: عدد الحلقات والساعات.']};
    const show=(p,on)=>{const w=inputs[p]&&inputs[p].closest('label');if(w)w.style.display=on?'':'none'};
    const lab=(p,txt)=>{const sp=inputs[p]&&inputs[p].closest('label')&&inputs[p].closest('label').querySelector('span');if(sp)sp.textContent=txt};
    const hint=document.createElement('p');hint.className='hint';inputs['name.ar'].closest('label').after(hint);
    let sub0=it?pdef(it).sub:'';
    if(!it&&typeof sc!=='undefined'&&sc!=='all'&&cats('shop').some(c=>c.id===sc)){inputs.cat.value=sc;if(typeof ss!=='undefined'&&ss!=='all')sub0=ss}
    const fillSubs=()=>{const c=catOf(inputs.cat.value),subs=(c&&c.subs)||[],keep=inputs.sub.value||sub0;inputs.sub.innerHTML='<option value="">— '+t('none','من غير')+' —</option>'+subs.map(s=>'<option value="'+esc(s.id)+'">'+esc(L(s.name))+'</option>').join('');inputs.sub.value=subs.some(s=>s.id===keep)?keep:'';return subs.length};
    /* the questions this kind of product is asked; they change with the section and are saved with the product */
    const qaw=document.createElement('div');qaw.className='qaw';hint.after(qaw);
    const qaOld=(it&&pdef(it).qa)||[];
    const qaVals={};qaOld.forEach(x=>{if(x&&x.q&&x.v)qaVals[x.q.en||x.q.ar]=x.v});
    const qaSet=()=>PQ[pkind(catOf(inputs.cat.value))]||PQ.generic;
    const keepQA=()=>{[...qaw.querySelectorAll('[data-qk]')].forEach(el=>{
      const q=qaSet().find(x=>x.k===el.dataset.qk);if(!q)return;
      if(q.type==='sel'){const o=el.value===''?null:(q.opts||[])[+el.value];if(o)qaVals[q.en]={en:o.en,ar:o.ar};else delete qaVals[q.en]}
      else{const v=String(el.value||'').trim();if(v)qaVals[q.en]={en:v,ar:v};else delete qaVals[q.en]}})};
    const drawQA=()=>{
      keepQA();qaw.replaceChildren();
      const set=qaSet();if(!set.length)return;
      const h4=document.createElement('h4');h4.className='fgrp';h4.textContent=t('Questions for this kind of product','أسئلة النوع ده من المنتج');qaw.appendChild(h4);
      set.forEach(q=>{
        const w=document.createElement('label'),sp=document.createElement('span');sp.textContent=t(q.en,q.ar);
        let el;
        if(q.type==='area'){el=document.createElement('textarea');el.rows=2}
        else if(q.type==='sel'){el=document.createElement('select');
          el.innerHTML='<option value="">— '+t('choose','اختار')+' —</option>'+q.opts.map((o,i)=>'<option value="'+i+'">'+esc(t(o.en,o.ar))+'</option>').join('')}
        else{el=document.createElement('input');if(q.type==='num'){el.type='number';el.min=0;el.step='any'}}
        el.dataset.qk=q.k;
        const prev=qaVals[q.en]||qaVals[q.ar];
        if(prev){if(q.type==='sel'){const i=q.opts.findIndex(o=>o.en===prev.en||o.ar===prev.ar);el.value=i>=0?String(i):''}else el.value=ar()?(prev.ar||prev.en):(prev.en||prev.ar)}
        w.append(sp,el);qaw.appendChild(w);
      });
    };
    collectQA=()=>{
      keepQA();const out=[];
      qaSet().forEach(q=>{const v=qaVals[q.en]||qaVals[q.ar];if(v&&(v.en||v.ar))out.push({q:{en:q.en,ar:q.ar},v:{en:v.en||v.ar,ar:v.ar||v.en}})});
      return out;
    };
    const refresh=()=>{
      const ty=catType(inputs.cat.value),on=new Set(TF[ty]||TF.product),hasSubs=fillSubs();
      Object.keys(inputs).forEach(k=>{if(k!=='cat'&&k!=='imgs')show(k,on.has(k))});show('sub',hasSubs>0);
      hint.textContent=t(...(HINT[ty]||HINT.product));
      const dt=inputs.discType.value;if(on.has('discType')){show('disc',dt==='percent');show('discPrice',dt==='price')}
      const cd=catDisc(inputs.cat.value);show('noCatDisc',!!cd);if(cd)lab('noCatDisc',t('Section discount (-','خصم القسم (-')+cd.value+'%)');
      if(ty==='product'){const unit=inputs.unit.value,per=inputs.pricing.value==='per',multi=unit!=='item';show('pricing',multi);show('amount',multi&&!per);show('min',multi&&per);show('step',multi&&per);show('per.en',!multi);show('per.ar',!multi);lab('price',multi&&per?t('Price per unit (EGP)','السعر للوحدة (جنيه)'):t('Total price (EGP)','السعر الإجمالي (جنيه)'))}
      else if(ty==='sticker')lab('price',t('Price per sticker (EGP)','سعر الاستيكر الواحد (جنيه)'));
      else if(ty==='software'){const lc=inputs.license.value,rent=lc!=='buy',per_=inputs.period.value==='year'?t('per year','في السنة'):t('per month','في الشهر');show('period',rent);show('rentPrice',lc==='both');lab('rentPrice',t('Rent price ','سعر الإيجار ')+per_+' ('+t('EGP','جنيه')+')');lab('price',lc==='rent'?t('Rent price ','سعر الإيجار ')+per_+' ('+t('EGP','جنيه')+')':t('Buy price (EGP, one-time)','سعر الشراء (جنيه، مرة واحدة)'))}
      else if(ty==='course')lab('price',t('Course price (EGP)','سعر الكورس (جنيه)'));
      else lab('price',t('Price (EGP)','السعر (جنيه)'));
      drawQA();
      form.querySelectorAll(':scope>h4.fgrp').forEach(h=>{h.style.display=[...form.querySelectorAll('label[data-g="'+h.dataset.g+'"]')].some(l=>l.style.display!=='none')?'':'none'});
    };
    ['cat','unit','pricing','discType','license','period'].forEach(k=>inputs[k].addEventListener('change',refresh));inputs.sub.addEventListener('change',()=>{sub0=inputs.sub.value});refresh();
    /* name ideas in Arabic, English and Franco: from the section and its sub-section, the photo's file name,
       the photo's main colour and shape, and how the section's other products are named.
       It does not understand what is inside the photo: no image-recognition service is set up on the site,
       and the line under the chips says so. */
    const nb=document.createElement('div');nb.className='nameideas';inputs['name.ar'].closest('label').after(nb);
    const nrow=document.createElement('div');nrow.className='nrow';
    const sug=btn('btn ghost sm','\u{1F4A1} '+t('Suggest names','اقترح أسماء'));nrow.appendChild(sug);nb.appendChild(nrow);
    const chips=document.createElement('div');chips.className='chips';
    const frchips=document.createElement('div');frchips.className='chips frchips';
    const note=document.createElement('small');note.className='hint';
    note.textContent=t('Built from the section, the photo file name and its main colour, not from what is inside the photo.','مبنية على القسم واسم ملف الصورة ولونها الأساسي، مش على اللي جوّه الصورة.');
    nb.append(chips,frchips,note);
    let lastFile=null;
    const paint=ideas=>{
      chips.replaceChildren();frchips.replaceChildren();
      if(!ideas.length){chips.innerHTML='<small>'+t('Type a word in the name, or pick a photo first.','اكتب كلمة في الاسم أو اختار صورة الأول.')+'</small>';return}
      ideas.forEach(x=>{
        const b=btn('chip','');b.innerHTML='<b>'+esc(x.ar)+'</b><span dir="ltr">'+esc(x.en)+'</span>';
        b.title=t('Use this name','استخدم الاسم ده');
        b.onclick=()=>{inputs['name.ar'].value=x.ar;inputs['name.en'].value=x.en;chips.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b))};
        chips.appendChild(b);
      });
      const lb=document.createElement('div');lb.className='frlab';lb.textContent=t('Franco','فرنكو');
      frchips.appendChild(lb);
      ideas.forEach(x=>{
        const b=btn('chip fr','');b.innerHTML='<b dir="ltr">'+esc(x.fr)+'</b>';
        b.title=t('Put the Franco name in the English field','حط اسم الفرنكو في خانة الإنجليزي');
        b.onclick=()=>{inputs['name.en'].value=x.fr;frchips.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b))};
        frchips.appendChild(b);
      });
    };
    const suggest=async()=>{
      const typed=(inputs['name.en'].value||inputs['name.ar'].value||'').trim();
      if(!lastFile&&!typed){paint([]);return}
      chips.innerHTML='<small>'+t('Thinking of names...','بيفكر في أسماء...')+'</small>';frchips.replaceChildren();
      const facts=lastFile?await imgFacts(lastFile):null;
      const base=cleanBase(typed||(lastFile&&lastFile.name)||'');
      const cat=catOf(inputs.cat.value)||{},ty=TYPEW[cat.type]||TYPEW.product,cn=cat.name||{};
      const sub=(cat.subs||[]).find(x=>x.id===inputs.sub.value),sn=sub?sub.name:{};
      const col=facts?colName(facts):null;
      const shape=facts?(facts.square?{en:'Square',ar:'مربع'}:facts.wide?{en:'Wide',ar:'عرضي'}:{en:'Tall',ar:'طولي'}):null;
      const p=base?(await pairNames([base]))[0]:{en:'',ar:''};
      const core=p.ar||p.en||'',coreEn=p.en||p.ar||'';
      const ideas=[],push=(en,ar)=>{
        en=String(en||'').replace(/\s+/g,' ').trim();ar=String(ar||'').replace(/\s+/g,' ').trim();
        if(!en&&!ar)return;if(!en)en=ar;if(!ar)ar=en;
        if(ideas.some(x=>x.en.toLowerCase()===en.toLowerCase()||x.ar===ar))return;
        ideas.push({en:titleCase(en),ar:ar,fr:franco(ar)});
      };
      const T=[ty[0]||'',ty[1]||''];
      if(core&&col)push(T[0]+' '+coreEn+' '+col.en,T[1]+' '+core+' '+col.ar);
      if(core)push(T[0]+' '+coreEn,T[1]+' '+core);
      if(core&&(sn.en||sn.ar))push(T[0]+' '+coreEn+' '+(sn.en||sn.ar),T[1]+' '+core+' '+(sn.ar||sn.en));
      if(col&&(cn.en||cn.ar))push(T[0]+' '+(cn.en||cn.ar)+' '+col.en,T[1]+' '+(cn.ar||cn.en)+' '+col.ar);
      if(core&&shape)push(coreEn+' '+shape.en,core+' '+shape.ar);
      /* how the section's other products are named, so the new name sits with them */
      const sib=(DB.products||[]).filter(x=>x.cat===inputs.cat.value&&x.id!==id&&((x.name&&(x.name.ar||x.name.en))||''));
      const one=sib.map(x=>({en:(x.name.en||x.name.ar||''),ar:(x.name.ar||x.name.en||'')})).find(x=>{const w=x.ar.split(/\s+/).pop();return w&&core&&!core.includes(w)&&x.ar!==core});
      if(one&&core){push(coreEn+' '+one.en.split(/\s+/).pop(),core+' '+one.ar.split(/\s+/).pop())}
      if(!ideas.length)push((T[0]+' '+(cn.en||coreEn)).trim(),(T[1]+' '+(cn.ar||core)).trim());
      paint(ideas.slice(0,6));
    };
    sug.onclick=()=>suggest();
    inputs.img.addEventListener('picked',e=>{lastFile=e.detail&&e.detail.type?e.detail:null;if(!inputs['name.en'].value&&!inputs['name.ar'].value)suggest()});
  }
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';
  const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء'));no.onclick=()=>dlg.close();
  row.append(ok,no);
  if(it&&['work','clients','products'].includes(kind)){
    const del=btn('btn del',t('Delete','حذف'));
    del.onclick=async()=>{if(!confirm(t('Delete this item?','تحذف العنصر ده؟')))return;del.disabled=true;
      const r=await req(`/api/admin/${kind}/${id}`,'DELETE'),j=r.j;if(r.ok){await apply(j);dlg.close()}else{del.disabled=false;msg.textContent=errT(j.error||'Bad response')}};
    row.appendChild(del);
  }
  form.appendChild(row);
  form.onsubmit=async e=>{
    e.preventDefault();const data={};
    Object.entries(inputs).forEach(([p,el])=>{if(!(kind==='products'&&(/^(items|benefits|specs)\./.test(p)||p==='sizes'||p==='tiers')))setp(data,p,el.type==='datetime-local'?(el.value?new Date(el.value).toISOString():''):el.value)});
    if(kind==='products'){
      /* these six fields are not on the form any more: keep exactly what the product already has */
      const cur0=it?pdef(it):null;
      if(cur0){data.tag=cur0.tag||{en:'',ar:''};data.desc=cur0.desc||{en:'',ar:''};data.sizes=cur0.sizes||[];data.tiers=cur0.tiers||[];data.spec=cur0.spec||{en:'',ar:''}}
      else{data.sizes=[];data.tiers=[];data.spec={en:'',ar:''}}
      ['items','benefits','specs'].forEach(k=>{const en=inputs[k+'.en'].value.split('\n').map(s=>s.trim()).filter(Boolean),a=inputs[k+'.ar'].value.split('\n').map(s=>s.trim()).filter(Boolean);
        data[k]=Array.from({length:Math.max(en.length,a.length)},(_,i)=>({en:en[i]||a[i]||'',ar:a[i]||en[i]||''}))});
      data.noCatDisc=inputs.noCatDisc.value==='true';data.qa=collectQA?collectQA():[];
      try{data.imgs=inputs.imgs?JSON.parse(inputs.imgs.value||'[]'):[]}catch(e){data.imgs=[]}
    }
    const url=kind==='contact'?'/api/admin/contact':kind==='social'?'/api/admin/social':kind==='buttons'?`/api/admin/buttons/${id}`:`/api/admin/${kind}${id?'/'+id:''}`;
    const method=id||SINGLE.includes(kind)?'PUT':'POST';
    /* photos and videos picked in this form are still on the device. Saving never holds the page: the dialog
       closes at once, and the uploads and the save carry on in the background with a card on the side.
       If anything fails the card keeps what he typed and offers it back, so nothing is lost. */
    const pend=[];const scan=v=>{if(typeof v==='string'){(v.match(/blob:[^"\s,\]]+/g)||[]).forEach(u=>{if((PICKED.has(u)||VPICK.has(u))&&pend.indexOf(u)<0)pend.push(u)})}else if(v&&typeof v==='object')Object.values(v).forEach(scan)};
    scan(data);
    if(pend.length||kind==='products'){
      const draft=JSON.parse(JSON.stringify(data));
      dlg.close();
      const done=savingToast();
      try{
        const map={},nImg=pend.filter(u=>PICKED.has(u)).length;let k=0;
        for(const u of pend){
          if(PICKED.has(u)){k++;map[u]=await upImage(PICKED.get(u),!!PMARK.get(u),{i:k,n:nImg})}
          else{
            const file=VPICK.get(u),vc=upCard(file.name||'video');
            try{const r=await fetch('/api/admin/upload-video',{method:'POST',body:file}),j=await jj(r);if(!r.ok)throw new Error(errT(j.error||'Bad response'));vc.done(true,t('Uploaded','اترفع'));map[u]=j.video}
            catch(e){vc.done(false,(e&&e.message)||t('Upload failed, try again.','الرفع فشل، جرّب تاني.'));throw e}
          }
        }
        const sw=v=>typeof v==='string'?v.replace(/blob:[^"\s,\]]+/g,m=>map[m]||m):Array.isArray(v)?v.map(sw):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([a,b])=>[a,sw(b)])):v;
        const body=sw(data);
        if(kind==='products'){const all=[body.img].concat(body.imgs||[]).filter(Boolean);body.img=all[0]||'';body.imgs=all.slice(1)}
        const r2=await req(url,method,body),j2=r2.j;
        if(!r2.ok)throw new Error(errT(j2.error||'Error'));
        await apply(j2);
        pend.forEach(u=>{PICKED.delete(u);PMARK.delete(u);VPICK.delete(u);try{URL.revokeObjectURL(u)}catch(e){}});
        done.ok();
      }catch(err){
        done.bad(err&&err.message?err.message:String(err),()=>editor(kind,id,draft));
      }
      return;
    }
    ok.disabled=true;msg.className='msg';msg.textContent=t('Saving...','بيحفظ...');
    const r=await req(url,method,data),j=r.j;
    if(r.ok){await apply(j);dlg.close()}else{ok.disabled=false;msg.className='msg err';msg.textContent=errT(j.error||'Error')}
  };
  dlg.className=kind==='products'?'prodedit':'';dlg.replaceChildren(form);dlg.showModal();dlg.appendChild(upstack);
}

/* inside one shop section: its sub-sections (e.g. laptop stickers: Anime, Movies, Memes)
   and the "order your own" request customers can send in it */
function catMore(c){
  c.subs=c.subs||[];c.custom=c.custom||{on:false,title:{en:'',ar:''},note:{en:'',ar:''}};c.custom.title=c.custom.title||{en:'',ar:''};c.custom.note=c.custom.note||{en:'',ar:''};
  const d=document.createElement('details');d.className='catmore';const sm=document.createElement('summary');
  const sumTxt=()=>{sm.textContent=t('Sub-sections','الأقسام الفرعية')+' ('+c.subs.length+') · '+t('Custom orders','الطلبات الخاصة')+': '+(c.custom.on?t('on','شغالة'):t('off','مقفولة'))};sumTxt();d.appendChild(sm);
  const rows=document.createElement('div');rows.className='subrows';d.appendChild(rows);
  const drawS=()=>{rows.replaceChildren();c.subs.forEach((s,i)=>{const r=document.createElement('div');r.className='subrow';const a=document.createElement('input'),b=document.createElement('input'),x=btn('catx','×');a.placeholder=t('Sub-section (EN)','قسم فرعي (EN)');b.placeholder=t('Sub-section (AR)','قسم فرعي (AR)');b.dir='rtl';a.value=s.name.en||'';b.value=s.name.ar||'';a.oninput=()=>s.name.en=a.value;b.oninput=()=>s.name.ar=b.value;x.onclick=()=>{c.subs.splice(i,1);drawS();sumTxt()};r.append(a,b,x);rows.appendChild(r);autoPair(a,b,false)})};drawS();
  const add=btn('btn ghost sm',t('+ Sub-section','+ قسم فرعي'));add.onclick=()=>{c.subs.push({id:'',name:{en:'',ar:''}});drawS();sumTxt();rows.lastChild.querySelector('input').focus()};d.appendChild(add);
  const on=document.createElement('label');on.className='chk';const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!c.custom.on;const sp=document.createElement('span');sp.textContent=t('Customers can request their own here (their photos, their own system...)','العملاء يقدروا يطلبوا الخاص بيهم هنا (صورهم، نظام مخصوص...)');on.append(cb,sp);d.appendChild(on);
  const mk=(ph,obj,k,rtl)=>{const i=document.createElement('input');i.placeholder=ph;i.value=obj[k]||'';if(rtl)i.dir='rtl';i.oninput=()=>obj[k]=i.value;return i};
  const box=document.createElement('div');box.className='subrows';const t1=mk(t('Button title (EN), e.g. Make stickers from your photos','عنوان (EN)'),c.custom.title,'en'),t2=mk(t('Title (AR), e.g. اعمل استيكرات من صورك','العنوان (AR)، مثلاً: اعمل استيكرات من صورك'),c.custom.title,'ar',1),n1=mk(t('Short note (EN, optional)','ملاحظة قصيرة (EN، اختياري)'),c.custom.note,'en'),n2=mk(t('Short note (AR, optional)','ملاحظة قصيرة (AR، اختياري)'),c.custom.note,'ar',1);
  const r1=document.createElement('div');r1.className='subrow';r1.style.gridTemplateColumns='1fr 1fr';r1.append(t1,t2);const r2=r1.cloneNode();r2.append(n1,n2);box.append(r1,r2);autoPair(t1,t2,false);autoPair(n1,n2,false);d.appendChild(box);
  /* which questions the "order your own" form asks in this section */
  const kw=document.createElement('div');kw.className='subrows';const kwl=document.createElement('label');
  const kws=document.createElement('span');kws.textContent=t('The questions this section asks when a customer orders their own','الأسئلة اللي القسم ده بيسألها لما العميل يطلب الخاص بيه');
  const ksel=document.createElement('select');
  [['auto',t('Automatic (from the section type and name)','تلقائي (من نوع القسم واسمه)')],['sticker',t('Stickers: photos and how many of each','استيكرات: صور وكام من كل صورة')],['system',t('Software system: what it does and for what','نظام: بيعمل إيه وعايزه ليه')],['website',t('Website: pages, content, references','ويب سايت: صفحات، محتوى، أمثلة')],['print',t('Prints: what, how many, size, material','مطبوعات: إيه، كام، مقاس، خامة')],['design',t('Design: what, sizes, style','تصميم: إيه، مقاسات، ستايل')],['course',t('Course: what it is about','كورس: عن إيه')],['generic',t('Just the details','التفاصيل بس')]].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;ksel.appendChild(o)});
  ksel.value=c.custom.kind||'auto';ksel.onchange=()=>c.custom.kind=ksel.value;
  kwl.append(kws,ksel);kw.appendChild(kwl);d.appendChild(kw);
  const vis=()=>{box.style.display=cb.checked?'':'none';kw.style.display=cb.checked?'':'none'};cb.onchange=()=>{c.custom.on=cb.checked;vis();sumTxt()};vis();
  return d;
}
/* sections (categories) for the portfolio and the shop */
function catEditor(kind){
  const list=JSON.parse(JSON.stringify(cats(kind))),form=document.createElement('form'),h=document.createElement('h3'),box=document.createElement('div');
  h.textContent=kind==='shop'?t('Shop sections','أقسام المتجر'):t('Portfolio sections','أقسام الشغل');form.appendChild(h);box.className='catlist';form.appendChild(box);
  const note=document.createElement('p');note.style.cssText='opacity:.75;font-size:.9rem';note.textContent=kind==='shop'?t('Choose the type of each section (package, product, sticker, software system, course): the product form then shows only what that type needs. Deleting a section moves its products to the first section.','اختار نوع كل قسم (باقة، منتج، ستيكر، نظام برمجي، كورس): نموذج إضافة المنتج بيظهر بس اللي النوع ده محتاجه. ولو مسحت قسم، منتجاته بتروح لأول قسم.'):t('Deleting a section keeps its projects, they just show under All.','لو مسحت قسم، مشاريعه بتفضل موجودة وبتظهر في "الكل".');form.appendChild(note);
  const draw=()=>{box.replaceChildren();list.forEach((c,i)=>{
    const r=document.createElement('div');r.className='catrow';
    const en=document.createElement('input'),arb=document.createElement('input'),x=btn('catx','×');en.placeholder='English';arb.placeholder='العربي';arb.dir='rtl';en.value=c.name.en||'';arb.value=c.name.ar||'';
    en.oninput=()=>c.name.en=en.value;arb.oninput=()=>c.name.ar=arb.value;x.setAttribute('aria-label','Delete');x.onclick=()=>{list.splice(i,1);draw()};
    if(kind==='shop'){const ty=document.createElement('select');ty.setAttribute('aria-label','Type');Object.keys(STLAB).forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=stLabel(k);ty.appendChild(o)});ty.value=c.type||'product';c.type=ty.value;ty.onchange=()=>{c.type=ty.value};r.classList.add('typed');r.append(en,arb,ty,x);r.appendChild(catMore(c))}else r.append(en,arb,x);box.appendChild(r);autoPair(en,arb,false)})};
  form.insertBefore(trToggle(),box);draw();
  const add=btn('btn ghost',t('+ Add section','+ ضيف قسم'));add.onclick=()=>{list.push({id:'',name:{en:'',ar:''},type:'product'});draw()};form.appendChild(add);
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء'));no.onclick=()=>dlg.close();row.append(ok,no);form.appendChild(row);
  form.onsubmit=async e=>{e.preventDefault();ok.disabled=true;msg.className='msg';msg.textContent=t('Saving...','بيحفظ...');
    const r=await req('/api/admin/categories','PUT',{kind:kind,list:list}),j=r.j;
    if(r.ok){await apply(j);dlg.close()}else{ok.disabled=false;msg.className='msg err';msg.textContent=errT(j.error||'Error')}};
  dlg.replaceChildren(form);dlg.showModal();
}

/* bulk upload: choose many photos at once; each becomes a product. Name and code (SKU) come from the file name,
   the rest (price, stock, sizes...) you set once for all of them */
function bulkEditor(){
  const form=document.createElement('form'),h=document.createElement('h3');h.textContent=t('Bulk upload products','رفع منتجات كتير مرة واحدة');form.appendChild(h);
  const note=document.createElement('p');note.className='hint';note.textContent=t('Each photo becomes one product. Its name and product code come from the file name (e.g. naruto-01.png → code NARUTO-01). Set the options once for all of them.','كل صورة بتبقى منتج. الاسم وكود المنتج بيتاخدوا من اسم الملف (مثلاً naruto-01.png ← الكود NARUTO-01). حدد الاختيارات مرة واحدة للكل.');form.appendChild(note);
  const F={},add=(k,l,el)=>{const w=document.createElement('label'),s=document.createElement('span');s.textContent=l;w.append(s,el);form.appendChild(w);F[k]=el;return w};
  const sel=(opts)=>{const s=document.createElement('select');s.innerHTML=opts.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('');return s};
  const inp=(type,ph)=>{const i=document.createElement('input');if(type)i.type=type;if(type==='number'){i.min=0;i.step='any'}if(ph)i.placeholder=ph;return i};
  add('cat',t('Section','القسم'),sel(cats('shop').filter(c=>c.type!=='software'&&c.type!=='course').map(c=>[c.id,L(c.name)+' · '+stLabel(c.type)])));
  const subW=add('sub',t('Sub-section','القسم الفرعي'),sel([]));
  const fillSub=()=>{const c=catOf(F.cat.value),s=(c&&c.subs)||[];F.sub.innerHTML='<option value="">— '+t('none','من غير')+' —</option>'+s.map(x=>'<option value="'+esc(x.id)+'">'+esc(L(x.name))+'</option>').join('');subW.style.display=s.length?'':'none'};
  if(typeof sc!=='undefined'&&sc!=='all'&&cats('shop').some(c=>c.id===sc))F.cat.value=sc;F.cat.onchange=fillSub;fillSub();if(typeof ss!=='undefined'&&ss!=='all')F.sub.value=ss;
  const fl=inp('file');fl.multiple=true;fl.accept='image/png,image/jpeg,image/webp';add('files',t('Photos (choose many)','الصور (اختار كذا صورة)'),fl);
  const list=document.createElement('p');list.className='hint';form.appendChild(list);fl.onchange=()=>{list.textContent=fl.files.length?fl.files.length+' '+t('photos chosen','صورة متختارة'):''};
  const sw=document.createElement('label');sw.className='chk';const sn=document.createElement('input');sn.type='checkbox';sn.checked=true;const snt=document.createElement('span');
  snt.textContent=t('Suggested names in English and Arabic (e.g. naruto-01.png → "Naruto 01 Sticker" / "استيكر ناروتو 01")','أسماء مقترحة بالإنجليزي والعربي (مثلاً naruto-01.png ← "Naruto 01 Sticker" و"استيكر ناروتو 01")');sw.append(sn,snt);form.appendChild(sw);
  add('prefix',t('Code prefix (optional), e.g. ST-','بادئة للكود (اختياري)، مثلاً ST-'),inp('','ST-'));
  add('price',t('Price EGP (each)','السعر بالجنيه (للواحدة)'),inp('number'));
  add('stock',t('Stock quantity of each (empty = not tracked)','الكمية في المخزن لكل واحدة (فاضي = من غير تتبع)'),inp('number'));
  add('min',t('Minimum quantity','أقل كمية'),inp('number','1'));
  add('sizes',t('Sizes (optional): one per line as  size = price / stock','المقاسات (اختياري): كل مقاس في سطر بالشكل  المقاس = السعر / المخزون'),Object.assign(document.createElement('textarea'),{rows:3}));
  add('tiers',t('Quantity offers (optional): pieces = discount %, e.g. 10 = 10%','عروض الكمية (اختياري): عدد القطع = نسبة الخصم، مثلاً 10 = 10%'),Object.assign(document.createElement('textarea'),{rows:2}));
  add('spec.en',t('Size / material (EN)','المقاس / الخامة (EN)'),inp());add('spec.ar',t('Size / material (AR)','المقاس / الخامة (AR)'),inp());
  add('tag.en',t('Small label (EN)','ليبل صغير (EN)'),inp());add('tag.ar',t('Small label (AR)','ليبل صغير (AR)'),inp());
  add('disc',t('Discount % (0 = none)','الخصم % (0 = من غير)'),inp('number','0'));
  const bar=document.createElement('div');bar.className='bulkprog';bar.innerHTML='<i></i>';bar.style.display='none';form.appendChild(bar);
  const msg=document.createElement('p');msg.className='msg';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Upload all','ارفع الكل'),'submit'),no=btn('btn ghost',t('Close','إغلاق'));no.onclick=()=>dlg.close();row.append(ok,no);form.appendChild(row);
  const nameOf=f=>f.name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').replace(/\s+/g,' ').trim();
  const skuOf=f=>(F.prefix.value.trim()+f.name.replace(/\.[^.]+$/,'')).toUpperCase().replace(/\s+/g,'-').replace(/[^A-Z0-9_\-]/g,'').slice(0,30);
  form.onsubmit=async e=>{e.preventDefault();const files=[...fl.files];if(!files.length){msg.className='msg err';msg.textContent=t('Choose the photos first.','اختار الصور الأول.');return}
    dlg.close();const tb=toast({kind:'ind',title:t('Adding the products','بيضيف المنتجات'),note:t('In the background, keep working','شغال في الخلفية، كمّل شغلك')});
    ok.disabled=true;bar.style.display='';const items=[],fails=[];let names=null;
    if(sn.checked){msg.className='msg';msg.textContent=t('Making the English and Arabic names...','بيعمل الأسماء بالإنجليزي والعربي...');
      try{names=(await pairNames(files.map(f=>cleanBase(f.name)||nameOf(f)))).map(p=>nameIdeasFor(p,F.cat.value,'')[0]||p)}catch(x){names=null}}
    for(let i=0;i<files.length;i++){msg.className='msg';msg.textContent=t('Uploading ','بيرفع ')+(i+1)+' / '+files.length+' · '+files[i].name;bar.firstChild.style.width=Math.round(i/files.length*90)+'%';
      try{const img=await upImage(files[i],true),nm=nameOf(files[i]),pn=names&&names[i];
        items.push({cat:F.cat.value,sub:F.sub.value,name:pn?{en:pn.en,ar:pn.ar}:{en:nm,ar:nm},img,sku:skuOf(files[i]),price:F.price.value,stock:F.stock.value,min:F.min.value||1,step:1,unit:'piece',pricing:'per',sizes:parseSizes(F.sizes.value),tiers:parseTiers(F.tiers.value),spec:{en:F['spec.en'].value,ar:F['spec.ar'].value},tag:{en:F['tag.en'].value,ar:F['tag.ar'].value},disc:F.disc.value||0,discType:'percent'})}
      catch(x){fails.push(files[i].name)}}
    msg.textContent=t('Saving the products...','بيحفظ المنتجات...');let added=0,skipped=[],last=null;
    for(let i=0;i<items.length;i+=40){const r=await req('/api/admin/products/bulk','POST',{items:items.slice(i,i+40)});if(r.ok){added+=r.j.added||0;skipped=skipped.concat(r.j.skipped||[]);last=r.j}else{fails.push(errT(r.j.error||'Error'))}}
    bar.firstChild.style.width='100%';if(last)await apply(last);ok.disabled=false;
    msg.className='msg'+(fails.length||skipped.length?' err':'');
    msg.textContent=t('Added ','اتضاف ')+added+t(' products.',' منتج.')+(skipped.length?' '+t('Skipped (code already used): ','اتساب (الكود مستخدم قبل كده): ')+skipped.join(', '):'')+(fails.length?' '+t('Failed: ','فشل: ')+fails.join(', '):'');
    fl.value='';list.textContent='';
    if(fails.length||!added)tb.bad(t('Some products were not added','في منتجات ماتضافتش'),msg.textContent);else tb.ok(t('Added ','اتضاف ')+added+t(' products.',' منتج.'),'');
  };
  dlg.replaceChildren(form);dlg.showModal();
}
/* a discount on a whole section; untick the products that should keep their normal price */
function catDiscEditor(){
  const form=document.createElement('form'),h=document.createElement('h3');h.textContent=t('Discount on a whole section','خصم على قسم كامل');form.appendChild(h);
  const mk=(l,el)=>{const w=document.createElement('label'),s=document.createElement('span');s.textContent=l;w.append(s,el);form.appendChild(w);return el};
  const cs=mk(t('Section','القسم'),document.createElement('select'));cs.innerHTML=cats('shop').map(c=>'<option value="'+esc(c.id)+'">'+esc(L(c.name))+(c.disc&&c.disc.value?' (-'+c.disc.value+'%)':'')+'</option>').join('');
  if(typeof sc!=='undefined'&&sc!=='all'&&cats('shop').some(c=>c.id===sc))cs.value=sc;
  const val=mk(t('Discount % (0 = remove the section discount)','الخصم % (0 = شيل خصم القسم)'),Object.assign(document.createElement('input'),{type:'number',min:0,max:95,step:1}));
  const end=mk(t('Ends at (empty = no end)','بينتهي في (فاضي = من غير نهاية)'),Object.assign(document.createElement('input'),{type:'datetime-local'}));
  const lh=document.createElement('p');lh.className='hint';lh.textContent=t('Products in this section. Untick a product to keep it out of the discount. (A product with its own discount keeps its own.)','منتجات القسم ده. شيل العلامة من أي منتج عشان الخصم ميتطبقش عليه. (المنتج اللي ليه خصم خاص بيفضل على خصمه.)');form.appendChild(lh);
  const ex=document.createElement('div');ex.className='exlist';form.appendChild(ex);
  const fill=()=>{const c=catOf(cs.value)||{},d=c.disc||{};val.value=d.value||'';end.value=d.ends?dlocal(d.ends):'';
    const ps=DB.products.filter(p=>p.cat===cs.value);ex.innerHTML=ps.length?ps.map(p=>'<label><input type="checkbox" value="'+esc(p.id)+'"'+(p.noCatDisc?'':' checked')+'> '+esc(L(p.name))+(p.sku?' <small dir="ltr">'+esc(p.sku)+'</small>':'')+'</label>').join(''):'<p class="hint">'+t('No products in this section yet.','مفيش منتجات في القسم ده لسه.')+'</p>'};
  cs.onchange=fill;fill();
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء'));no.onclick=()=>dlg.close();row.append(ok,no);form.appendChild(row);
  form.onsubmit=async e=>{e.preventDefault();ok.disabled=true;msg.className='msg';msg.textContent=t('Saving...','بيحفظ...');
    const exclude=[...ex.querySelectorAll('input[type=checkbox]')].filter(i=>!i.checked).map(i=>i.value);
    const r=await req('/api/admin/catdisc','PUT',{cat:cs.value,value:val.value||0,ends:end.value?new Date(end.value).toISOString():'',exclude});
    if(r.ok){await apply(r.j);dlg.close()}else{ok.disabled=false;msg.className='msg err';msg.textContent=errT(r.j.error||'Error')}};
  dlg.replaceChildren(form);dlg.showModal();
}
/* shipping: governorates and what each one costs */
function shipEditor(){
  const sh=DB.shipping||{enabled:true,regions:[]},list=JSON.parse(JSON.stringify(sh.regions||[])),form=document.createElement('form'),h=document.createElement('h3'),box=document.createElement('div');
  h.textContent=t('Shipping: governorates and fees','الشحن: المحافظات والتكلفة');form.appendChild(h);
  const tip=document.createElement('p');tip.className='hint';tip.style.opacity='.75';tip.textContent=t('A customer whose governorate is not on the list can write his place at checkout. The order reaches you marked "custom shipping" with no fee, and you agree the price with him on WhatsApp.','العميل اللي محافظته مش في القايمة يقدر يكتب مكانه في صفحة الدفع. الطلب هيوصلك مكتوب عليه "شحن مخصوص" من غير سعر، وتتفقوا على التكلفة على واتساب.');form.appendChild(tip);
  const on=document.createElement('label');on.className='chk';const cb=document.createElement('input');cb.type='checkbox';cb.checked=sh.enabled!==false;const sp=document.createElement('span');sp.textContent=t('Offer shipping to customers','فعّل الشحن للعملاء');on.append(cb,sp);form.appendChild(on);
  /* required (always delivered) or optional (the customer may collect from the branch) */
  let mode=sh.mode==='optional'?'optional':'required';
  const mtitle=document.createElement('p');mtitle.className='hint';mtitle.style.opacity='.75';mtitle.textContent=t('Does every order get delivered, or can the customer collect from the branch?','كل طلب بيتوصّل، ولا العميل يقدر يستلم من الفرع؟');form.appendChild(mtitle);
  const mrow=document.createElement('div');mrow.className='payopts';
  const mkMode=(v,ttl,sub)=>{const l=document.createElement('label');l.className='payopt'+(mode===v?' on':'');const r=document.createElement('input');r.type='radio';r.name='shipmode';r.value=v;r.checked=mode===v;const s=document.createElement('span');const b=document.createElement('b');b.textContent=ttl;const sm=document.createElement('small');sm.textContent=sub;s.append(b,sm);l.append(r,s);r.onchange=()=>{mode=v;mrow.querySelectorAll('.payopt').forEach(x=>x.classList.toggle('on',x.querySelector('input').value===v))};return l};
  mrow.append(mkMode('required',t('Required: delivery always','إجباري: التوصيل دايماً'),t('Every order is delivered, and the shipping is always on the total.','كل طلب بيتوصّل، والشحن دايماً على الإجمالي.')),
    mkMode('optional',t('Optional: deliver or collect','اختياري: توصيل أو استلام'),t('The customer chooses delivery or collection from the branch. Collection has no shipping.','العميل يختار توصيل أو استلام من الفرع. الاستلام من غير شحن.')));
  form.appendChild(mrow);
  /* ---- Egyptian Post: the method he asked for on 14 Dec, now controlled from here ---- */
  const post=sh.post||{};
  const ptitle=document.createElement('p');ptitle.className='hint';ptitle.style.opacity='.75';
  ptitle.textContent=t('Egyptian Post: the customer chooses it at checkout and the shipping is set on the order after you review it.','البريد المصري: العميل بيختاره في صفحة الدفع، والشحن بيتحدد على الطلب بعد ما تراجعه.');
  form.appendChild(ptitle);
  const mkChk=(label,val)=>{const l=document.createElement('label');l.className='chk';const i=document.createElement('input');i.type='checkbox';i.checked=val;const sp2=document.createElement('span');sp2.textContent=label;l.append(i,sp2);form.appendChild(l);return i};
  const postOn=mkChk(t('Offer the Egyptian Post method at checkout','فعّل خيار البريد المصري في صفحة الدفع'),post.on!==false);
  const postBranch=mkChk(t('Let the customer pick it up from the post office','اسمح للعميل يستلم من مكتب البريد'),post.branch!==false);
  const postAsk=mkChk(t('Ask which governorate the post office is in','اسأل العميل المحافظة اللي فيها مكتب البريد'),post.askGov!==false);
  /* the words the customer reads under that option */
  const txtRow=(ph,val,dir)=>{const i=document.createElement('input');i.placeholder=ph;i.value=val||'';if(dir)i.dir=dir;form.appendChild(i);return i};
  const plabAr=txtRow('نص الخيار اللي العميل بيشوفه (عربي)',(post.label&&post.label.ar)||'','rtl');
  const plabEn=txtRow('Label in English',(post.label&&post.label.en)||'');
  const pnoteAr=txtRow('ملاحظة تحت الخيارين (عربي)',(post.note&&post.note.ar)||'','rtl');
  const pnoteEn=txtRow('Note under the two choices (English)',(post.note&&post.note.en)||'');
  box.className='catlist';form.appendChild(box);
  const draw=()=>{box.replaceChildren();list.forEach((c,i)=>{
    const r=document.createElement('div'),en=document.createElement('input'),arb=document.createElement('input'),fee=document.createElement('input'),x=btn('catx','×');r.className='catrow shiprow';
    en.placeholder='English';arb.placeholder='العربي';arb.dir='rtl';fee.type='number';fee.min=0;fee.step='any';fee.placeholder=t('Fee EGP','التكلفة');en.value=c.name.en||'';arb.value=c.name.ar||'';fee.value=c.fee==null?'':c.fee;
    en.oninput=()=>c.name.en=en.value;arb.oninput=()=>c.name.ar=arb.value;fee.oninput=()=>c.fee=fee.value;x.setAttribute('aria-label','Delete');x.onclick=()=>{list.splice(i,1);draw()};
    r.append(en,arb,fee,x);box.appendChild(r);autoPair(en,arb,false)})};
  form.insertBefore(trToggle(),box);draw();
  const add=btn('btn ghost',t('+ Add governorate','+ ضيف محافظة'));add.onclick=()=>{list.push({id:'',name:{en:'',ar:''},fee:''});draw();box.lastChild&&box.lastChild.querySelector('input').focus()};form.appendChild(add);
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء'));no.onclick=()=>dlg.close();row.append(ok,no);form.appendChild(row);
  form.onsubmit=async e=>{e.preventDefault();ok.disabled=true;msg.className='msg';msg.textContent=t('Saving...','بيحفظ...');
    const r=await req('/api/admin/shipping','PUT',{enabled:cb.checked,mode:mode,regions:list,
      postOn:postOn.checked,postBranch:postBranch.checked,postAskGov:postAsk.checked,
      postLabel:{ar:plabAr.value.trim(),en:plabEn.value.trim()},postNote:{ar:pnoteAr.value.trim(),en:pnoteEn.value.trim()}}),j=r.j;
    if(r.ok){await apply(j);dlg.close()}else{ok.disabled=false;msg.className='msg err';msg.textContent=errT(j.error||'Error')}};
  dlg.replaceChildren(form);dlg.showModal();
}
/* discount coupons (c = an existing coupon from the dashboard, or nothing for a new one) */
function couponEditor(c){
  const form=document.createElement('form'),h=document.createElement('h3'),inputs={};
  h.textContent=c?t('Edit coupon','تعديل الكوبون'):t('New coupon','كوبون جديد');form.appendChild(h);
  const F=[['code','Coupon code (letters and numbers)|كود الكوبون (حروف وأرقام)','text'],['type','Discount type|نوع الخصم','select',[['percent',t('Percent %','نسبة مئوية %')],['amount',t('Fixed amount EGP','مبلغ ثابت بالجنيه')]]],['value','Value (percent, or EGP)|القيمة (نسبة أو جنيه)','number'],
    ['maxUses','Max number of uses (0 = unlimited)|أقصى عدد استخدامات (0 = من غير حد)','number'],['minOrder','Minimum order EGP (0 = none)|أقل قيمة للطلب بالجنيه (0 = من غير حد)','number'],['starts','Starts at (empty = now)|بيبدأ في (فاضي = دلوقتي)','datetime-local'],['ends','Ends at (empty = never)|بينتهي في (فاضي = مبينتهيش)','datetime-local'],['note','Note for you|ملاحظة ليك','text'],['partner','Partner name (optional)|اسم الشريك (اختياري)','text'],['commission','Partner commission, % of net sales (0 = none)|عمولة الشريك، % من صافي المبيعات (0 = من غير)','number']];
  F.forEach(([k,l,type,opts])=>{const w=document.createElement('label'),s=document.createElement('span');s.textContent=lab(l);w.appendChild(s);let el;
    if(type==='select'){el=document.createElement('select');opts.forEach(([v,lb])=>{const o=document.createElement('option');o.value=v;o.textContent=lb;el.appendChild(o)})}
    else{el=document.createElement('input');el.type=type;if(type==='number'){el.min=0;el.step='any'}if(k==='code')el.dir='ltr'}
    let v=c?c[k]:(k==='type'?'percent':(k==='maxUses'||k==='minOrder'||k==='commission')?0:'');if((k==='starts'||k==='ends')&&v)v=dlocal(v);el.value=v==null?'':v;inputs[k]=el;w.appendChild(el);form.appendChild(w)});
  /* which sections the discount counts on */
  const sw=document.createElement('label');const ss=document.createElement('span');ss.textContent=t('Works on','بيشتغل على');const sel=document.createElement('select');
  [['all',t('All sections','كل الأقسام')],['cats',t('Chosen sections only','أقسام معيّنة بس')]].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;sel.appendChild(o)});
  sel.value=c&&c.scope==='cats'?'cats':'all';sw.append(ss,sel);form.appendChild(sw);
  const cbox=document.createElement('div');cbox.className='exlist';form.appendChild(cbox);
  const chosen=new Set((c&&c.cats)||[]);
  cbox.innerHTML=cats('shop').map(x=>'<label><input type="checkbox" value="'+esc(x.id)+'"'+(chosen.has(x.id)?' checked':'')+'> '+esc(L(x.name))+'</label>').join('');
  const paintScope=()=>{cbox.style.display=sel.value==='cats'?'':'none'};sel.onchange=paintScope;paintScope();
  /* a coupon that switches itself on when the cart has enough pieces of a section */
  const aw=document.createElement('label');aw.className='chk';const auto=document.createElement('input');auto.type='checkbox';auto.checked=!!(c&&c.auto&&c.auto.on);const aus=document.createElement('span');aus.textContent=t('Automatic: it applies by itself, the customer does not type a code','تلقائي: بيتطبق لوحده من غير ما العميل يكتب كود');aw.append(auto,aus);form.appendChild(aw);
  const abox=document.createElement('div');abox.className='subrows';
  const qw=document.createElement('label');const qs=document.createElement('span');qs.textContent=t('Unlocked when the cart has this many pieces','بيشتغل لما السلة فيها كام قطعة');
  const qn=document.createElement('input');qn.type='number';qn.min=1;qn.step=1;qn.value=(c&&c.auto&&c.auto.qty)||'';qw.append(qs,qn);
  const cw=document.createElement('label');const cs2=document.createElement('span');cs2.textContent=t('From which section','من أنهي قسم');
  const acat=document.createElement('select');acat.innerHTML='<option value="">'+t('Any of the sections above','أي قسم من اللي فوق')+'</option>'+cats('shop').map(x=>'<option value="'+esc(x.id)+'">'+esc(L(x.name))+'</option>').join('');acat.value=(c&&c.auto&&c.auto.cat)||'';
  cw.append(cs2,acat);abox.append(qw,cw);form.appendChild(abox);
  const paintAuto=()=>{abox.style.display=auto.checked?'':'none'};auto.onchange=paintAuto;paintAuto();
  if(auto.checked&&!inputs.code.value)inputs.code.placeholder=t('Leave it empty and we make one (AUTO01)','سيبه فاضي وإحنا نعمله كود (AUTO01)');
  const aw2=document.createElement('label');aw2.className='chk';const act=document.createElement('input');act.type='checkbox';act.checked=c?c.active!==false:true;const as=document.createElement('span');as.textContent=t('Active (customers can use it)','شغّال (العملاء يقدروا يستخدموه)');aw2.append(act,as);form.appendChild(aw2);
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء'));no.onclick=()=>dlg.close();row.append(ok,no);
  if(c){const del=btn('btn del',t('Delete','حذف'));del.onclick=async()=>{if(!confirm(t('Delete this coupon?','تحذف الكوبون ده؟')))return;const r=await req('/api/admin/coupons/'+c.id,'DELETE');if(r.ok){dlg.close();if(window.afterSave)afterSave()}else msg.textContent=errT(r.j.error||'Error')};row.appendChild(del)}
  form.appendChild(row);
  form.onsubmit=async e=>{e.preventDefault();const d={active:act.checked,scope:sel.value,cats:[...cbox.querySelectorAll('input:checked')].map(i=>i.value),autoOn:auto.checked,autoQty:qn.value,autoCat:acat.value};Object.entries(inputs).forEach(([k,el])=>{d[k]=el.type==='datetime-local'?(el.value?new Date(el.value).toISOString():''):el.value});
    ok.disabled=true;msg.className='msg';msg.textContent=t('Saving...','بيحفظ...');const r=await req(c?'/api/admin/coupons/'+c.id:'/api/admin/coupons',c?'PUT':'POST',d);
    if(r.ok){dlg.close();if(window.afterSave)afterSave()}else{ok.disabled=false;msg.className='msg err';msg.textContent=errT(r.j.error||'Error')}};
  dlg.replaceChildren(form);dlg.showModal();
}
window.couponEditor=couponEditor;window.shipEditor=shipEditor;window.adminEdit=(k,id)=>editor(k,id);

/* edit any text or image of the page: switch on "Edit page", then click it */
function textEditor(el){
  const key=el.dataset.en,tx=(DB.texts||{})[key]||{},form=document.createElement('form'),h=document.createElement('h3');
  h.textContent=t('Edit text','تعديل النص');form.appendChild(h);
  const mk=(lb,val,rtl)=>{const w=document.createElement('label'),s=document.createElement('span'),a=document.createElement('textarea');s.textContent=lb;a.rows=3;a.value=val;if(rtl)a.dir='rtl';w.append(s,a);form.appendChild(w);return a};
  form.appendChild(trToggle());const en=mk('English',tx.en||key),arb=mk('العربي',tx.ar||el.dataset.ar||'',true);autoPair(en,arb,false,en.previousSibling,arb.previousSibling);
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء')),rs=btn('btn del',t('Back to default','رجّعه للأصلي'));no.onclick=()=>dlg.close();
  const send=async body=>{ok.disabled=true;msg.className='msg';msg.textContent=t('Saving...','بيحفظ...');
    const r=await req('/api/admin/texts','PUT',body),j=r.j;
    if(r.ok){await apply(j);dlg.close()}else{ok.disabled=false;msg.className='msg err';msg.textContent=errT(j.error||'Error')}};
  form.onsubmit=e=>{e.preventDefault();send({key:key,en:en.value,ar:arb.value})};rs.onclick=()=>send({key:key,reset:true});
  row.append(ok,no,rs);form.appendChild(row);dlg.replaceChildren(form);dlg.showModal();
}
function imageEditor(img){
  const key=img.dataset.o,form=document.createElement('form'),h=document.createElement('h3');h.textContent=t('Change this image','تغيير الصورة دي');form.appendChild(h);
  const pv=document.createElement('img');pv.src=img.src;pv.style.cssText='max-width:100%;max-height:150px;background:#1d1d1b;border-radius:12px;padding:8px;margin-bottom:10px';form.appendChild(pv);
  const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';form.appendChild(f);
  const msg=document.createElement('p');msg.className='msg err';form.appendChild(msg);
  const row=document.createElement('div');row.className='row';const ok=btn('btn',t('Save','حفظ'),'submit'),no=btn('btn ghost',t('Cancel','إلغاء')),rs=btn('btn del',t('Back to default','رجّعها للأصلية'));no.onclick=()=>dlg.close();ok.disabled=true;let path='';
  let picked=null;
  f.onchange=()=>{const file=f.files[0];if(!file)return;picked=file;pv.src=URL.createObjectURL(file);msg.className='msg';msg.textContent='';ok.disabled=false};
  const send=async body=>{ok.disabled=true;const r=await req('/api/admin/images','PUT',body),j=r.j;
    if(r.ok){await apply(j);dlg.close()}else{msg.className='msg err';msg.textContent=errT(j.error||'Error')}};
  const bgSend=async()=>{dlg.close();const done=savingToast();
    try{const p=await upImage(picked,false);const r=await req('/api/admin/images','PUT',{key:key,url:p});if(!r.ok)throw new Error(errT(r.j.error||'Error'));await apply(r.j);done.ok()}
    catch(err){done.bad(err&&err.message?err.message:String(err),()=>imageEditor(img))}};
  form.onsubmit=e=>{e.preventDefault();if(picked)bgSend();else send({key:key,url:path})};rs.onclick=()=>send({key:key,reset:true});
  row.append(ok,no,rs);form.appendChild(row);dlg.replaceChildren(form);dlg.showModal();
}
document.addEventListener('click',e=>{
  if(!document.body.classList.contains('textedit')||e.target.closest('.abar,dialog'))return;
  const im=e.target.closest('img[data-o]');
  if(im){e.preventDefault();e.stopPropagation();imageEditor(im);return}
  const el=e.target.closest('[data-ar]');if(!el)return;
  e.preventDefault();e.stopPropagation();textEditor(el);
},true);

/* floating bar */
const needFor=k=>k.startsWith('cats:')?(k==='cats:shop'?'products.edit':'portfolio.edit'):k==='ship'?'shipping.manage':['products','bulk','catdisc'].includes(k)?'products.edit':'portfolio.edit';
const bar=document.createElement('div');bar.className='abar min';
function drawBar(){
  bar.replaceChildren();
  /* the bar folds into one small button: it is there when you need it and never sits on the page */
  const tg=btn('abartog','✎');tg.type='button';
  tg.setAttribute('aria-label',t('Editing tools','أدوات التعديل'));
  tg.setAttribute('aria-expanded',bar.classList.contains('min')?'false':'true');
  tg.title=t('Editing tools','أدوات التعديل');
  tg.onclick=()=>{const m=bar.classList.toggle('min');tg.setAttribute('aria-expanded',m?'false':'true');document.body.classList.toggle('abar-on',m)};
  bar.appendChild(tg);
  const b=document.createElement('b');b.textContent='✎ '+(ME.role==='admin'?t('Admin','الأدمن'):(ME.title||t('Team','الفريق')));bar.appendChild(b);
  (ACTIONS[here]||ACTIONS[PAGE_ALIAS[here]]||[]).filter(a=>can(needFor(a[2]))).forEach(([en,a,k])=>{const x=btn('',t(en,a));x.onclick=()=>k.startsWith('cats:')?catEditor(k.slice(5)):k==='ship'?shipEditor():k==='bulk'?bulkEditor():k==='catdisc'?catDiscEditor():editor(k);bar.appendChild(x)});
  if(can('content.edit')){
    const on=document.body.classList.contains('textedit'),tx=btn(on?'on':'',on?t('Done editing','خلّصت التعديل'):t('Edit page','تعديل الصفحة'));
    tx.onclick=()=>{document.body.classList.toggle('textedit');drawBar()};bar.appendChild(tx);
    const so=btn('',t('Social links','لينكات السوشيال'));so.onclick=()=>editor('social');bar.appendChild(so);
    const c=btn('',t('Contact info','بيانات التواصل'));c.onclick=()=>editor('contact');bar.appendChild(c);
  }
  const d=document.createElement('a');d.href=adminHome(ME);d.textContent=t('Admin pages','صفحات الإدارة');bar.appendChild(d);
  const o=btn('',t('Logout','خروج'));o.onclick=async()=>{await post('/api/logout',{});location.href='/-/'};bar.appendChild(o);
}
document.body.appendChild(bar);document.body.classList.add('abar-on');drawBar();document.addEventListener('langchange',drawBar);

/* per-item edit buttons */
function decorate(){
  document.querySelectorAll('[data-k]:not([data-ed])').forEach(el=>{
    el.dataset.ed=1;if(!can(el.dataset.k==='products'?'products.edit':'portfolio.edit'))return;const b=document.createElement('button');b.className='edit';b.type='button';b.textContent='✎';b.setAttribute('aria-label','Edit');
    b.onclick=e=>{e.preventDefault();e.stopPropagation();editor(el.dataset.k,el.dataset.id)};
    el.appendChild(b);
  });
  document.querySelectorAll('[data-btn]:not([data-ed])').forEach(el=>{
    el.dataset.ed=1;if(!can('content.edit'))return;const b=document.createElement('button');b.className='edit inl';b.type='button';b.textContent='✎';b.setAttribute('aria-label','Edit button');
    b.onclick=e=>{e.preventDefault();editor('buttons',el.dataset.btn)};el.insertAdjacentElement('afterend',b);
  });
}
let q;new MutationObserver(()=>{cancelAnimationFrame(q);q=requestAnimationFrame(decorate)}).observe(document.body,{childList:true,subtree:true});
decorate();
})();
