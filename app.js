/* the Android app is detected from its user agent ("HookApp") or from the Capacitor bridge */
const IN_APP=/HookApp/.test(navigator.userAgent)||!!(window.Capacitor&&typeof Capacitor.isNativePlatform==='function'&&Capacitor.isNativePlatform());
if(IN_APP)document.documentElement.classList.add('inapp');
/* one way to call the API, on every page: the panel pages, admin.js (which the public pages load too) and the
   site all use this. It used to live inside admin-ui.js, so any page that loaded admin.js without the panel
   script threw "api is not defined" the moment it tried to save. */
async function api(route,method,body){
  try{const r=await fetch(route,{method:method||'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body||{})});let j={};try{j=await r.json()}catch(e){j={error:'Bad response'}}return{ok:r.ok,s:r.status,j:j}}
  catch(e){return{ok:false,s:0,j:{error:'Network error: '+e.message}}}
}
/* the panel pages carry their own bar: the site header (cart, account, language) is not shown there */
const ADM_ROUTE=/(^|\/)(store|orders|dashboard|accounts|coupons|shipping|log|support|finance|stock|portrait|watermark|reviews|requests|storybook|ads)\/?$/.test(location.pathname);
if(ADM_ROUTE)document.documentElement.classList.add('adm');
/* Google Apps Script mode: when config.js has a URL, every /api/ call is sent there */
if(window.HOOK_API){
  const real=window.fetch.bind(window);
  const sget=k=>{try{return sessionStorage.getItem(k)||localStorage.getItem(k)||''}catch(e){return ''}};
  const sset=(k,v,keep)=>{try{sessionStorage.removeItem(k);localStorage.removeItem(k);if(v)(keep===false?sessionStorage:localStorage).setItem(k,v)}catch(e){}};
  const vid=()=>{let v='';try{v=localStorage.getItem('hookvid')||''}catch(e){}if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);try{localStorage.setItem('hookvid',v)}catch(e){}}return v};
  window.fetch=async(u,o)=>{
    o=o||{};if(typeof u!=='string'||u.indexOf('/api/')!==0)return real(u,o);
    const m=(o.method||'GET').toUpperCase(),tok=sget('hooktok');
    if(u==='/api/me'&&!tok)return new Response(JSON.stringify({user:null}),{status:200});
    let body=null;
    if(o.body instanceof Blob)body=await new Promise(r=>{const f=new FileReader();f.onload=()=>r({b64:f.result.split(',')[1]});f.readAsDataURL(o.body)});
    else if(o.body){try{body=JSON.parse(o.body)}catch(e){}}
    if((u==='/api/track'||u==='/api/boot')&&body)body.vid=vid();
    const r=await real(window.HOOK_API,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({route:u,method:m,body:body,token:tok})});
    let j;try{j=await r.json()}catch(e){return new Response(JSON.stringify({error:'Bad response'}),{status:502})}
    if(j.token)sset('hooktok',j.token,body&&body.remember);
    if(u==='/api/logout'){sset('hooktok','');try{cart=[];localStorage.setItem('hookcart:guest','[]');localStorage.removeItem('hookcart');sessionStorage.removeItem('cartasked');renderCart()}catch(e){}}
    return new Response(JSON.stringify(j.d),{status:j.s||200});
  };
}
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ar=()=>document.documentElement.lang=='ar';
/* an English label starts with a capital letter: "piece" reads "Piece", "at least 8 characters" reads "At least 8
   characters". Arabic is left exactly as it was written. */
const cap1=v=>{const x=String(v==null?'':v);return x?x.charAt(0).toUpperCase()+x.slice(1):x};
const t=(en,a)=>ar()?a:cap1(en);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ERR={'Wrong username/email or password':'اليوزر أو الباسورد غلط','Too many attempts, wait 15 minutes':'محاولات كتير، استنى 15 دقيقة','Too many attempts, try later':'محاولات كتير، جرّب بعد شوية','Username or email already used':'اليوزر أو الإيميل مستخدم قبل كده','Username: 3-24 letters, numbers or _':'اليوزر من 3 لـ 24 حرف إنجليزي أو أرقام أو _','Invalid email':'الإيميل مش صح','Password must be at least 8 characters':'الباسورد لازم يكون 8 حروف على الأقل','Current password is wrong':'الباسورد الحالي غلط','New password must be at least 8 characters':'الباسورد الجديد لازم يكون 8 حروف على الأقل','Name is required':'الاسم مطلوب','Image is required':'الصورة مطلوبة','Only PNG, JPG or WEBP images':'الصور المسموح بيها PNG أو JPG أو WEBP بس','Invalid WhatsApp number':'رقم الواتساب مش صح','Coupon section':'الكوبون ده مش شغال على الأقسام اللي في سلتك','Coupon needs items':'الكوبون ده لسه محتاج حاجات أكتر في السلة','Write the governorate or the place you want it shipped to':'اكتب المحافظة أو المكان اللي عايز نشحن له','Address is required':'العنوان مطلوب','Choose the section the coupon works on':'اختار القسم اللي الكوبون بيشتغل عليه','Automatic coupon: how many pieces unlock it?':'الكوبون التلقائي: محتاج كام قطعة عشان يشتغل؟','Admin only':'للأدمن بس','Only the account owner can delete an order':'مسح الطلب متاح لصاحب الحساب بس','Only the account owner can delete a request':'مسح الطلب متاح لصاحب الحساب بس','Write the order number and the phone you ordered with':'اكتب رقم الطلب ورقم التليفون اللي طلبت بيه','Name is too short':'الاسم قصير أوي','Subject and message are required':'لازم تكتب العنوان والرسالة','Too many reports, try later':'بلاغات كتير، جرّب بعد شوية','Please sign in':'سجّل دخولك الأول','Wrong code':'الكود غلط','Session expired, sign in again':'الجلسة خلصت، سجّل دخول من الأول','Could not send the code, try again later':'معرفناش نبعت الكود، جرّب بعد شوية','Write a reply first':'اكتب الرد الأول','Bad request':'طلب غلط','Bad response':'رد غير متوقع من السيرفر','Too many orders':'طلبات كتير، جرّب بعد شوية','Google sign-in failed':'تسجيل الدخول بجوجل فشل، جرّب تاني','Google sign-in is not set up':'تسجيل الدخول بجوجل لسه متفعّلش','Video is too large (max 10 MB). Use a YouTube or Drive link.':'الفيديو كبير (الحد 10 ميجا). حط لينك يوتيوب أو درايف.','Only MP4 or WEBM videos':'الفيديو لازم يكون MP4 أو WEBM','Keep at least one section':'لازم يفضل قسم واحد على الأقل','Not allowed':'مش مسموحلك بالعملية دي','Translation is not available right now':'الترجمة مش متاحة دلوقتي','Enter the paid amount':'اكتب المبلغ المدفوع الأول','Invalid paid amount':'المبلغ المدفوع مش صح (لازم يكون من صفر لحد إجمالي الطلب)','Admin only':'للأدمن والفريق بس','Invalid coupon':'الكوبون غلط أو مش شغال','Coupon expired':'الكوبون انتهى أو خلص عدد استخدامه','Code already used':'الكود ده مستخدم قبل كده','Choose a governorate':'اختار المحافظة','Invalid phone':'رقم التليفون مش صح','Address is required':'العنوان مطلوب','Coupon code must be 3+ letters or numbers':'كود الكوبون لازم 3 حروف أو أرقام على الأقل','Discount value is required':'اكتب قيمة الخصم','End must be after start':'وقت الانتهاء لازم يبقى بعد وقت البداية','Not found':'مش موجود','Not enough stock':'المخزون مش كفاية','Add at least one item':'ضيف صنف واحد على الأقل','Add an item or write the amount':'ضيف صنف أو اكتب المبلغ','Coupon minimum':'الكوبون ده محتاج طلب أكبر','Write the details first':'اكتب تفاصيل طلبك الأول','Too many requests, try later':'طلبات كتير، جرّب بعد شوية'};
const errT=m=>{m=String(m||'');if(!ar())return m;if(ERR[m])return ERR[m];if(m.indexOf('Server error')===0)return 'خطأ في السيرفر'+m.slice(12);if(m.indexOf('Network error')===0)return 'مشكلة في الاتصال'+m.slice(13);return m};
const L=o=>o?(ar()?(o.ar||o.en):(o.en||o.ar))||'':'';
const fmtPhone=d=>/^20\d{10}$/.test(d)?`+20 ${d.slice(2,5)} ${d.slice(5,8)} ${d.slice(8)}`:'+'+d;
const pages=[['/-/','Home','الرئيسية'],['/-/services/','Services','خدماتنا'],['/-/portfolio/','Portfolio','أعمالنا'],['/-/shop/','Shop','المتجر'],['/-/contact/','Contact','كلمنا']];
const here=(()=>{let h=location.pathname.replace(/\/+$/,'').split('/').pop()||'index';h=h.replace(/\.html$/,'');return h+'.html'})();
/* the address bar keeps the real file name, so a refresh, a bookmark or a shared link always lands on a
   page that exists. The address is not rewritten to a shorter form any more. */
const post=(u,b)=>fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
let DB=null,ME=null;const hooks=[];
const onContent=fn=>{hooks.push(fn);if(DB)fn()};
const loadScript=s=>new Promise(r=>{const e=document.createElement('script');e.src=s;e.onload=e.onerror=r;document.head.appendChild(e)});

/* ---------- head, header, footer ---------- */
document.head.insertAdjacentHTML('beforeend','<link rel="icon" href="favicon.png"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;800;900&family=Sacramento&family=Aref+Ruqaa:wght@700&family=Silkscreen&display=swap">');
document.body.insertAdjacentHTML('afterbegin',`<div id="bar"></div><header><nav>
<a class="logo" href="/-/" aria-label="Hook"><img src="logo-cream.png" alt="Hook" height="38"></a>
<ul>${pages.map(([h,e,a])=>`<li><a href="${h}" data-ar="${a}" ${h===here?'aria-current="page"':''}>${e}</a></li>`).join('')}</ul>
<div class="tools"><button class="ibtn" id="lang" aria-label="Language">العربية</button>
<button class="ibtn" id="theme" aria-pressed="false" aria-label="Night mode"><svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
<a class="ibtn" id="acct" href="/-/login/" aria-label="Account"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></a>
<button class="ibtn cartbtn" id="cartbtn"><span data-ar="السلة">Cart</span> (<span id="cnt">0</span>)</button></div></nav></header>
<aside id="cart" aria-label="Cart"><button class="x" id="cx" aria-label="Close">×</button>
<h2 data-ar="السلة بتاعتك">Your cart</h2><ul id="items"></ul><div id="co"></div><div id="sum"></div><p id="tot" style="margin:6px 0 14px;font-weight:800;font-size:1.15rem"></p><p id="oerr" class="msg err"></p>
<button class="btn" id="order" data-ar="كمّل الطلب">Checkout</button><div id="odone"></div></aside>`);
document.body.insertAdjacentHTML('beforeend',`<footer><div class="wrap"><img class="flogo" src="logotag-cream.png" alt="Hook - Catch The Attention"><div class="fr"><div id="fcontact" data-k="contact"></div><div class="soc" id="soc" data-k="social"></div></div></div><p class="fnote"><span data-ar="© 2026 هوك. جميع الحقوق محفوظة.">© 2026 Hook. All rights reserved</span> <span data-ar="صنع الموقع بواسطة فريق هوك">Site by the Hook team</span></p></footer>`);

/* ---------- language ---------- */
function splitHero(){const h=document.querySelector('.hero h1');if(!h||reduce)return;const s=h.textContent;h.setAttribute('aria-label',s);h.innerHTML=s.split(' ').map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ')}
function applyTexts(){
  const l=ar()?'ar':'en',tx=(DB&&DB.texts)||{};
  document.querySelectorAll('[data-ar]').forEach(el=>{
    if(el.dataset.en===undefined)el.dataset.en=el.textContent;
    const o=tx[el.dataset.en],d=l=='ar'?el.dataset.ar:el.dataset.en;
    el.textContent=(o&&o[l])||d;
  });
}
let lastTx='';
function applyLang(l){
  const d=document.documentElement;d.lang=l;d.dir=l=='ar'?'rtl':'ltr';
  applyTexts();
  $('lang').textContent=l=='ar'?'EN':'العربية';
  try{localStorage.setItem('hooklang',l)}catch(e){}
  lastTx=JSON.stringify((DB&&DB.texts)||{});splitHero();if(DB)runHooks();
  document.dispatchEvent(new Event('langchange'));
}
$('lang').onclick=()=>applyLang(ar()?'en':'ar');

/* ---------- content ---------- */
/* every internal link is the clean address (/-/contact/), even when a button was saved as contact.html */
const linkFix=h=>{const v=String(h||'').trim();if(!v||/^(https?:|mailto:|tel:|sms:|whatsapp:|intent:|geo:|#)/i.test(v))return v;
  return v.replace(/^(?:\.\.?\/)*([A-Za-z0-9_-]+)\.html(\?|#|$)/, (m,p,q)=>'/-/'+p+'/'+(q||''));
};
function fillContact(c){
  /* the stored number can carry a zero after the country code (2001...) which WhatsApp does not accept:
     it is corrected here, once, for every link on the site */
  const num=String(c&&c.whatsapp||'').replace(/[^0-9]/g,'').replace(/^20(0)/,'20');
  const wa='https://wa.me/'+num;
  /* the footer carries the email only: the phone number is never printed on the site */
  $('fcontact').innerHTML=`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`;$('fcontact').removeAttribute('data-ed');
  document.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa;a.textContent=t('WhatsApp','واتساب')});
  document.querySelectorAll('[data-mail]').forEach(a=>{a.href='mailto:'+c.email;a.textContent=c.email});
}
function runHooks(){
  cart=cart.filter(i=>prod(i.id));
  document.querySelectorAll('[data-btn]').forEach(a=>{const b=DB.buttons&&DB.buttons[a.dataset.btn];if(b){a.textContent=L(b.label);a.href=linkFix(b.href)}});
  const k=JSON.stringify(DB.texts||{});if(k!==lastTx){lastTx=k;applyTexts();splitHero()}
  applyImages();fillSocial();fillContact(DB.contact);loadCart();renderCart();renderCheckout();hooks.forEach(f=>f());
}
async function jget(u){try{const r=await fetch(u);return r.ok?await r.json():null}catch(e){return null}}
const cacheDB=d=>{try{localStorage.setItem('hookdb',JSON.stringify(d))}catch(e){}};
/* ---------- copy fixes ----------
   A few typos live in the Apps Script content DB, not in these files, so they are corrected here every time
   the content is read. Each rule matches one whole string, never a piece of one, so text that is already
   correct is left alone and nothing is ever corrected twice. */
const FIXC={
  ar:{'\u0627\u0639\u0644\u0627\u0646\u0627\u062a \u0645\u0645\u0648\u0644\u0647':'\u0625\u0639\u0644\u0627\u0646\u0627\u062a \u0645\u0645\u0648\u0644\u0629','\u0627\u0639\u0644\u0627\u0646\u0627\u062a \u0645\u0645\u0648\u0644\u0629':'\u0625\u0639\u0644\u0627\u0646\u0627\u062a \u0645\u0645\u0648\u0644\u0629','\u0627\u0646\u0638\u0645\u0629 \u0627\u062f\u0627\u0631\u064a\u0629':'\u0623\u0646\u0638\u0645\u0629 \u0625\u062f\u0627\u0631\u064a\u0629'},
  en:{'prints':'Prints'}
};
const fixOne=(s,l)=>{
  if(typeof s!=='string')return s;
  const m=FIXC[l]&&FIXC[l][s];if(m)return m;
  if(l==='en'){
    const q=s.indexOf('\u061f')>=0?s.replace(/[ \t]*\u061f/g,'?'):s;
    return q.indexOf('we provide ')==0?'We provide '+q.slice(11):q;
  }
  return s;
};
const fixPair=o=>{if(o&&typeof o==='object'){if(typeof o.en==='string')o.en=fixOne(o.en,'en');if(typeof o.ar==='string')o.ar=fixOne(o.ar,'ar')}return o};
function fixCopy(d){
  if(!d||typeof d!=='object')return d;
  const tx=d.texts||{};Object.keys(tx).forEach(k=>{const v=tx[k];if(v&&typeof v==='object')fixPair(v);else if(typeof v==='string')tx[k]=fixOne(v,'en')});
  const c=d.categories||{};
  ['work','shop'].forEach(g=>(c[g]||[]).forEach(x=>{if(!x)return;fixPair(x.name);if(x.custom){fixPair(x.custom.title);fixPair(x.custom.note)}}));
  return d;
}
window.reloadContent=async()=>{DB=fixCopy((await jget('/api/content'))||DB);cacheDB(DB);runHooks()};

/* ---------- theme and sea depth color ---------- */
const PAL={light:[[255,81,46],[156,43,22],[29,29,27]],dark:[[0,85,80],[9,59,56],[12,18,17]]};
/* the color is worked out at most once per screen frame, so scrolling stays smooth on phones */
let painting=0;function paint(){if(painting)return;painting=requestAnimationFrame(()=>{painting=0;paintNow()})}
function paintNow(){
  /* the sea depth colour belongs to the sea pages. A panel page keeps the site colour from top to bottom, so
     the header (which takes --bg) never turns brown as the page scrolls */
  if(document.documentElement.classList.contains('adm')){window.DEPTH=0;const pb=document.getElementById('bar');if(pb)pb.style.transform='scaleX(0)';return}
  const m=Math.max(1,document.documentElement.scrollHeight-innerHeight),d=window.DEPTH=Math.min(1,Math.max(0,scrollY/m));
  const P=PAL[document.documentElement.dataset.theme||'light'],a=d<.5?P[0]:P[1],b=d<.5?P[1]:P[2],k=d<.5?d*2:(d-.5)*2;
  document.documentElement.style.setProperty('--bg',`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`);
  const deep=d>.5;if(document.body.classList.contains('deep')!==deep)document.body.classList.toggle('deep',deep);
  $('bar').style.transform=`scaleX(${d})`;
}
function setTheme(m){document.documentElement.dataset.theme=m;$('theme').setAttribute('aria-pressed',m=='dark');try{localStorage.setItem('hooktheme',m)}catch(e){}paintNow()}
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme=='dark'?'light':'dark');
addEventListener('scroll',paint,{passive:true});addEventListener('resize',paint);
new ResizeObserver(paint).observe(document.body);

/* ---------- governorates of Egypt ----------
   The delivery governorates and their fees are set in the panel. This is the full list of Egypt's governorates,
   kept for the pages that still show an old post order; checkout no longer offers a post office choice. */
const GOVS=[['cairo','Cairo','القاهرة'],['giza','Giza','الجيزة'],['alexandria','Alexandria','الإسكندرية'],['qalyubia','Qalyubia','القليوبية'],['sharqia','Sharqia','الشرقية'],['dakahlia','Dakahlia','الدقهلية'],['beheira','Beheira','البحيرة'],['monufia','Monufia','المنوفية'],['gharbia','Gharbia','الغربية'],['kafr-el-sheikh','Kafr El Sheikh','كفر الشيخ'],['damietta','Damietta','دمياط'],['port-said','Port Said','بورسعيد'],['ismailia','Ismailia','الإسماعيلية'],['suez','Suez','السويس'],['north-sinai','North Sinai','شمال سيناء'],['south-sinai','South Sinai','جنوب سيناء'],['faiyum','Faiyum','الفيوم'],['beni-suef','Beni Suef','بني سويف'],['minya','Minya','المنيا'],['asyut','Asyut','أسيوط'],['sohag','Sohag','سوهاج'],['qena','Qena','قنا'],['luxor','Luxor','الأقصر'],['aswan','Aswan','أسوان'],['red-sea','Red Sea','البحر الأحمر'],['new-valley','New Valley','الوادي الجديد'],['matrouh','Matrouh','مطروح']];
window.HOOK_GOVS=GOVS;
/* ---------- the ads bar ----------
   The pictures are set in the panel (order, an optional link each, and one switch for the whole bar). The bar
   sits on the home page right under the header: the first thing he sees, above the sea and the snow, and never
   in the panel. Its height is reserved before the pictures load, so nothing on the page jumps. */
let ADSTIMER=0,ADSIDX=0;
/* the pages the bar can be shown on. The home page is the only one on until he ticks another in the panel. */
const ADSPAGES=[['home','Home','الرئيسية'],['shop','Shop','المتجر'],['portfolio','Portfolio','البورتفوليو'],['services','Services','الخدمات'],['contact','Contact','تواصل'],['other','Other pages','باقي الصفحات']];
const ADS_DEF={home:true,shop:false,portfolio:false,services:false,contact:false,other:false};
const adsPageKey=()=>{const p=String(location.pathname||'').replace(/index\.html$/,'');
  if(/^(\/|\/-\/)$/.test(p))return 'home';
  const m=p.match(/^\/-\/([a-z0-9-]+)\//),k=m?m[1]:'';
  return ['shop','portfolio','services','contact'].indexOf(k)>=0?k:'other'};
/* the bar he set up in the panel: off when the switch is off, outside the dates he set, or after the visitor
   closed it in this visit */
let ADS_TO=0;
function adsAllowed(a){
  if(document.documentElement.classList.contains('adm'))return false;
  if(a.on===false)return false;
  if(a.close!==false){try{if(sessionStorage.getItem('adsclosed')==='1')return false}catch(e){}}
  const now=new Date(),f=a.from?new Date(a.from):null,t=a.to?new Date(a.to):null;
  if(f&&!isNaN(f)&&now<f)return false;
  if(t&&!isNaN(t)&&now>t)return false;
  return true;
}
/* what the visitor actually saw and clicked, counted per ad and sent once, in the background, so the numbers
   cost the page nothing */
let ADSEV=[],ADSSEEN=new Set(),ADST=0;
function adsFlush(){
  if(!ADSEV.length)return;
  const e=ADSEV;ADSEV=[];
  try{fetch('/api/adstat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({e:e}),keepalive:true}).catch(()=>{})}catch(err){}
}
function adsHit(i,k){
  ADSEV.push([i,k,1]);
  if(!ADST)ADST=setTimeout(()=>{ADST=0;adsFlush()},4000);
}
addEventListener('pagehide',adsFlush);addEventListener('visibilitychange',()=>{if(document.hidden)adsFlush()});

function renderAds(){
  const a=(DB&&DB.ads)||{},list=(a.list||[]).filter(x=>x&&(x.img||x.imgM));
  const old=document.getElementById('ads');
  clearTimeout(ADS_TO);
  if(!list.length||!adsAllowed(a)){if(old)old.remove();clearInterval(ADSTIMER);return}
  const wait=Math.max(0,Math.min(30,+a.delay||0));
  if(wait&&!old){ADS_TO=setTimeout(()=>{renderAds()},wait*1000);return}
  const narrow=innerWidth<760, src=x=>(narrow&&x.imgM)?x.imgM:x.img;
  const bar=old||document.createElement('div');
  /* the pages he ticked in the panel, and right under the header */
  const pages=Object.assign({},ADS_DEF,a.pages||{});
  if(!pages[adsPageKey()]){if(old)old.remove();clearInterval(ADSTIMER);return}
  if(!old){bar.id='ads';bar.className='ads';
    const hdr=document.querySelector('header');
    if(hdr)hdr.insertAdjacentElement('afterend',bar);else document.body.insertBefore(bar,document.body.firstChild)}
  /* the height he set in the panel, for the computer and for the phone */
  const sz=Object.assign({d:480,m:320},a.size||{});
  bar.style.setProperty('--ads-h',Math.round(+sz.d||480)+'px');
  bar.style.setProperty('--ads-hm',Math.round(+sz.m||320)+'px');
  if(ADSIDX>=list.length)ADSIDX=0;
  bar.innerHTML='<div class="adstrack">'+list.map((x,i)=>{
    const href=String(x.href||'').trim(),ext=/^https?:\/\//i.test(href);
    const u=esc(thumb(src(x),1600));
    /* the bar is exactly the picture's own shape: the picture fills it edge to edge, with nothing blurred
       behind it and nothing cut, because the bar's height follows the picture's ratio (see show below) */
    const img='<img src="'+u+'" alt="" loading="'+(i?'lazy':'eager')+'" decoding="async" onload="imgDone(this)" onerror="imgDone(this)">';
    return '<div class="adslide'+(i===ADSIDX?' on':'')+'">'+(href?'<a href="'+esc(linkFix(href))+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+img+'</a>':img)+'</div>'}).join('')+'</div>'
    +(list.length>1?'<div class="adsdots" role="tablist">'+list.map((x,i)=>'<button type="button" role="tab" data-adi="'+i+'" aria-selected="'+(i===ADSIDX)+'" aria-label="'+(i+1)+'"></button>').join('')+'</div>':'');
  /* a visitor who does not want the bar can close it; it stays closed for the rest of the visit */
  if(a.close!==false){
    const x=document.createElement('button');x.type='button';x.className='adsx';x.setAttribute('aria-label',t('Close','إغلاق'));x.textContent='×';
    x.onclick=e=>{e.preventDefault();e.stopPropagation();try{sessionStorage.setItem('adsclosed','1')}catch(err){}clearInterval(ADSTIMER);bar.remove()};
    bar.appendChild(x);
  }
  /* the bar takes the shape of the picture on screen: height = width ÷ that picture's own ratio, so the picture
     fills the bar completely with no blurred sides and nothing cut. If a picture never loads, the height he set
     in the panel is the fallback. */
  const shape=()=>{const tr=bar.querySelector('.adstrack'),sl=bar.querySelectorAll('.adslide')[ADSIDX],im=sl&&sl.querySelector('img');
    if(!tr||!im)return;
    const fit=()=>{const w=im.naturalWidth,h=im.naturalHeight;if(w&&h){tr.classList.remove('noratio');bar.style.setProperty('--ads-ar',(w/h).toFixed(4))}else tr.classList.add('noratio')};
    if(im.complete)fit();else im.addEventListener('load',fit,{once:true})};
  const show=i=>{ADSIDX=(i+list.length)%list.length;if(!ADSSEEN.has(ADSIDX)){ADSSEEN.add(ADSIDX);adsHit(ADSIDX,1)}bar.querySelectorAll('.adslide').forEach((s,n)=>s.classList.toggle('on',n===ADSIDX));bar.querySelectorAll('.adsdots button').forEach((d,n)=>d.setAttribute('aria-selected',String(n===ADSIDX)));shape()};
  let hover=false;
  bar.onmouseenter=()=>hover=true;bar.onmouseleave=()=>hover=false;
  bar.onclick=e=>{
    const ad=e.target.closest('.adslide a');
    if(ad){const sl=ad.closest('.adslide');const ix=list.findIndex((x,n)=>bar.querySelectorAll('.adslide')[n]===sl);if(ix>=0)adsHit(ix,2)}
    const d=e.target.closest('[data-adi]');if(!d)return;show(+d.dataset.adi);restart()};
  const every=Math.max(2,Math.min(30,+a.rotate||5))*1000;
  const restart=()=>{clearInterval(ADSTIMER);if(list.length>1)ADSTIMER=setInterval(()=>{if(!hover&&!document.hidden)show(ADSIDX+1)},every)};
  show(ADSIDX);restart();
}
onContent(renderAds);
let ADS_RZ=0;addEventListener('resize',()=>{clearTimeout(ADS_RZ);ADS_RZ=setTimeout(renderAds,250)});

/* ---------- a price of 0 means the item is not for sale ----------
   It is not a mistake in the data: a product, a size or a material with no price is one he does not sell yet, so
   nothing may be added to the cart with it and no price is ever printed as 0. */
const pPriced=(p)=>{
  if(!p)return false;
  if(p.kind==='system')return +p.price>0;
  if(+p.price>0)return true;
  const zs=(p.sizes||[]);
  return zs.some(z=>+z.p>0||Object.keys(z.pm||{}).some(k=>+z.pm[k]>0));
};
const pSoldOut=p=>!pPriced(p);
window.pSoldOut=pSoldOut;
/* the size he can pick: it has to carry a price of its own, or the product's own price */
const sizeSellable=(p,n)=>{if(!p)return true;const z=(p.sizes||[]).find(x=>x.n===n);if(!z)return true;
  if(+p.price>0)return true;
  return +z.p>0||Object.keys(z.pm||{}).some(k=>+z.pm[k]>0)};

/* ---------- the glass in a picture frame ----------
   A picture that does not fill its square leaves two bands at the sides. They are filled with a blurred copy of
   that same picture, so the frame looks like a sheet of glass over the photo instead of a white band. The picture
   address is handed to the frame here, once, and again whenever a card or a lazy picture arrives. */
function glassFrames(root){
  const box=root||document;
  const all=box.querySelectorAll?box.querySelectorAll('.pimg,.card.work a,.slide .im,.adthumb,.adsempty'):[];
  all.forEach(f=>{
    const im=f.querySelector('img');if(!im)return;
    const u=im.currentSrc||im.getAttribute('src')||'';if(!u||f.dataset.glass===u)return;
    f.dataset.glass=u;f.style.setProperty('--glass','url("'+u+'")');
  });
}
onContent(()=>glassFrames());
addEventListener('load',()=>glassFrames(),true);
document.addEventListener('DOMContentLoaded',()=>{glassFrames();setTimeout(glassFrames,1200)});
setInterval(glassFrames,2500);

/* ---------- sections, units, discounts ---------- */
const DEFCATS={work:[{id:'Design',name:{en:'Design',ar:'تصميم'}},{id:'Content',name:{en:'Content',ar:'محتوى'}},{id:'Media Buying',name:{en:'Media Buying',ar:'شراء إعلانات'}}],shop:[{id:'packages',name:{en:'Marketing packages',ar:'باقات التسويق'},type:'package'}]};
/* TWO lists of sections, kept apart: the shop list (the shop filter, the product form, the section discount)
   and the portfolio list (the tabs of the portfolio page, the project form). A section he adds from the shop
   page lives in the shop list only, and one he adds from the portfolio page lives in the work list only.
   Each list has its own order and its own hidden sections, and saving one never writes the other.
   An old product that sits on a portfolio section keeps it until he changes it himself. */
const catKey=c=>String((c&&c.name&&(c.name.en||c.name.ar))||'').trim().toLowerCase();
/* a section can be hidden without deleting anything: it stays in the panel, with its products or its projects,
   and comes back with one click in the same place in the order. Each list keeps its own hidden sections; the
   names are kept in the site data too, for a backend that does not store the flag on the section itself. */
const hiddenKeys=k=>{const T=(DB&&DB.texts)||{},own=T[k==='work'?'hiddenCatsWork':'hiddenCatsShop'],old=T['hiddenCats'];
  const src=(own&&(own.en!==undefined||own.ar!==undefined))?own:old;
  const v=String((src&&(src.en||src.ar))||'');return v?v.split('\n').map(x=>x.trim()).filter(Boolean):[]};
/* sections that ship hidden in this build: they stay out of the shop (and out of the portfolio) until he shows
   them from the panel, and the panel's own answer always wins over this list */
const HIDDEN_DEFAULT=['c631a4b6c'];
window.HOOK_HIDDEN_DEFAULT=HIDDEN_DEFAULT;
const catHidden=(c,k)=>{if(!c)return false;if(c.hidden===true)return true;if(c.hidden===false)return false;
  if(HIDDEN_DEFAULT.indexOf(c.id)>=0)return true;
  const q=catKey(c);return !!q&&hiddenKeys(k==='work'?'work':'shop').indexOf(q)>=0};
/* one section name was typed in the panel with an extra alef («بورتريهااات»). It is shown, and saved back
   with the next save, as «بورتريهات». Nothing else in the panel is touched. */
const NAME_FIX={'بورتريهااات':'بورتريهات'};
const nameFix=c=>{if(!c||!c.name||!c.name.ar)return c;const v=NAME_FIX[String(c.name.ar).trim()];return v?Object.assign({},c,{name:Object.assign({},c.name,{ar:v})}):c};
const cats=k=>{
  const own=(((DB&&DB.categories)||{})[k])||DEFCATS[k]||[];
  return own.map(c=>nameFix(Object.assign({subs:[],disc:null,type:'product',custom:{on:false,kind:'auto',title:{en:'',ar:''},note:{en:'',ar:''}}},c)));
};
const catById=(k,id)=>cats(k).filter(x=>x.id===id)[0]||null;
const catType=id=>(cats('shop').find(x=>x.id===id)||{}).type||'product';
const catName=(k,id)=>{const c=cats(k).find(x=>x.id===id);return c?L(c.name):''};
const pdef=p=>Object.assign({sub:'',qa:[],sizes:[],mats:[],long:{en:'',ar:''},benefits:[],specs:[],rentPrice:0,noCatDisc:false,spec:{en:'',ar:''},license:'buy',period:'month',demoUrl:'',demoUser:'',demoPass:'',kind:'product',unit:'item',pricing:'total',min:1,step:1,amount:0,disc:0,discType:'percent',discPrice:0,discEnds:'',cat:'packages',episodes:0,hours:0,desc:{en:'',ar:''},tag:{en:'',ar:''},per:{en:'',ar:''},items:[],img:'',imgs:[],sku:'',stock:null,sold:0,added:''},p);
const cur=()=>{const c=(DB&&DB.shipping&&DB.shipping.currency)||{};return t(c.en||'EGP',c.ar||'ج.م')};
const discOn=(p,now)=>{if(p.discEnds&&!(Date.parse(p.discEnds)>(now||Date.now())))return false;return p.discType==='price'?(+p.discPrice>0&&+p.discPrice<+p.price):+p.disc>0};
/* a discount on a whole section reaches every product of it that has no discount of its own and is not excluded */
const catOf=id=>cats('shop').find(x=>x.id===id)||null;
const catDisc=(cat,now)=>{const c=catOf(cat),d=c&&c.disc;if(!d||!(+d.value>0))return null;if(d.ends&&!(Date.parse(d.ends)>(now||Date.now())))return null;return d};
const withCat=p=>{if(p.noCatDisc||discOn(p))return p;const d=catDisc(p.cat);return d?Object.assign({},p,{discType:'percent',disc:+d.value,discEnds:d.ends||'',catDisc:1}):p};
const prod=id=>{const p=DB&&DB.products.find(x=>x.id===id);return p&&withCat(pdef(p))};
/* ---------- wall portraits (بورتريهات حائط) ----------
   Three materials are set once in the admin panel (name, a mockup photo, and where the photo sits on that
   mockup). Every portrait product then picks which of them it is sold in, and the product photo is drawn
   inside that spot, so the customer sees his own picture on the material before he orders it. */
const PT_IDS=['m1','m2','m3'];
/* the two mockups Mohamed sent ship with the site: a grey wall with a black frame over a blue sofa. The spot the
   picture goes in is in percent of the 800x800 template. m1 is the wooden frame, m2 the glass frame; the leather
   one has its place ready and waits for its photo. Every wall portrait uses them until he uploads another one in
   /-/portrait/, and the panel always wins over this list. */
const PT_BUILTIN={
  m1:{img:'img/mockup-wall-wood.jpg',area:[29.25,12.625,41.5,56.125]},
  m2:{img:'img/mockup-wall-glass.jpg',area:[31.875,15.125,36.25,51.25],glass:1},
  m3:{img:'img/mockup-leather-wood.jpg',area:[9,13,37,74],flat:1}
};
window.HOOK_PT_BUILTIN=PT_BUILTIN;
/* the three names Mohamed chose; he can change any of them in the panel, and the panel's name wins */
const PT_DEF=[{en:'Wood',ar:'خشب'},{en:'Glass',ar:'زجاج'},{en:'Leather',ar:'جلد'}];
const ptStd=id=>{const i=PT_IDS.indexOf(String(id||''))+1;if(!i)return null;
  const tx=(DB&&DB.texts)||{},im=(DB&&DB.images)||{},nm=tx['ptm'+i+'n']||{},ar=tx['ptm'+i+'a']||{},d=PT_DEF[i-1]||{en:'',ar:''};
  const a=String(ar.en||ar.ar||'').split(',').map(Number);
  const b=PT_BUILTIN['m'+i]||{img:'',area:null};
  return {id:'m'+i,en:nm.en||d.en||'',ar:nm.ar||d.ar||'',img:im['ptm'+i]||'',area:(a.length===4&&a[2]>0&&a[3]>0)?a:null,
    bimg:b.img||'',barea:b.area||null,glass:!!b.glass,flat:!!b.flat};};
/* the material's mockup (the same for every portrait product, set in the panel) and, separately, the photo
   this product has for that material: that photo is what the customer sees in the gallery when he picks it */
const matsOf=p=>((p&&p.mats)||[]).map(m=>{const st=ptStd(m.id)||{en:'',ar:'',img:'',area:null};return {id:m.id,en:m.en||st.en||'',ar:m.ar||st.ar||'',p:+m.p||0,img:st.img||'',area:st.area,bimg:st.bimg||'',barea:st.barea||null,glass:!!st.glass,flat:!!st.flat,photo:m.img||''};}).filter(m=>m.id);
/* the mockup a material is drawn on: the one from the panel, or the one that ships with the site */
const matMock=m=>m?{img:m.img||m.bimg||'',area:m.area||m.barea||null,glass:!!m.glass,flat:!!m.flat}:{img:'',area:null,glass:false,flat:false};
/* the spot on the mockup, as percentages, with a sane fallback */
const ptBox=m=>{const a=matMock(m).area;return (a&&a.length===4)?a:[12,12,76,76]};
/* the mockup is one physical frame in the photo, so the scene is drawn a little bigger for 40 x 60 and a little
   smaller for 20 x 30. The picture itself always fills the frame exactly, whatever the size. */
const ptScale=sz=>{const a=String(sz||'').match(/[0-9]+(?:\.[0-9]+)?/g);if(!a||a.length<2)return 1;
  const L=Math.max(+a[0],+a[1]);if(!(L>0))return 1;
  return Math.max(.86,Math.min(1.24,Math.round((1+.45*(L/40-1))*1000)/1000))};
const matById=(p,id)=>id?matsOf(p).filter(m=>m.id===id)[0]||null:null;
const matAdd=(p,id)=>{const m=matById(p,id);return m?(+m.p||0):0};
const matName=m=>m?((ar()?m.ar:m.en)||m.en||m.ar||''):'';
/* the price the shop typed for one size + one material. null means that combination is not sold. */
/* a cell with no price, or with 0 in it, means that size is not sold in that material: it is never shown and
   never printed as "0". A size whose cells are all 0 is not offered at all. */
const pmOf=(p,s,m)=>{if(!m)return null;const z=(p.sizes||[]).filter(x=>x.n===s)[0];if(!z||!z.pm)return null;const v=z.pm[m];
  if(v===null||v===undefined||v===''||!(+v>0))return null;return +v};
const hasMatrix=p=>!!((p.sizes||[]).some(z=>z.pm&&Object.keys(z.pm).length));
const matOk=(p,s,m)=>!m||!hasMatrix(p)||pmOf(p,s,m)!==null;
/* a size is offered only when at least one of its materials has a price */
const sizeOk=(p,s)=>!hasMatrix(p)||((p.sizes||[]).some(z=>z.n===s&&+z.p>0)||matsOf(p).some(m=>pmOf(p,s,m.id)!==null));
const matMin=p=>{let low=null;matsOf(p).forEach(m=>{(p.sizes||[]).forEach(z=>{const v=z.pm&&z.pm[m.id];if(v!==null&&v!==undefined&&v!==''&&(low===null||+v<low))low=+v})});return low};
const isPortrait=p=>!!(p&&p.mats&&p.mats.length);
const subName=(cat,sub)=>{const c=catOf(cat),s=c&&(c.subs||[]).find(x=>x.id===sub);return s?L(s.name):''};
/* options a customer can choose: a size (each size can have its own price) and, for systems sold both ways, buy or rent */
const hasOpts=p=>(p.sizes&&p.sizes.length>0)||(p.mats&&p.mats.length>0)||(p.kind==='system'&&p.license==='both');
const unitPrice=(p,base)=>{if(!discOn(p))return base;if(p.discType==='price')return base===+p.price?+p.discPrice:Math.round(base*p.discPrice/p.price*100)/100;return Math.round(base*(100-p.disc))/100};
const baseOf=(p,s,l,m)=>{
  const pm=pmOf(p,s,m);
  if(pm!==null)return pm;                       /* the size × material cell the shop set */
  let b=+p.price;
  if(p.sizes&&p.sizes.length){const z=p.sizes.find(x=>x.n===s)||p.sizes[0];if(+z.p>0)b=+z.p}
  if(p.kind==='system'&&p.license==='both'&&l==='rent')b=+p.rentPrice||b;
  return b+matAdd(p,m)};
const optPrice=(p,s,l,m)=>unitPrice(p,baseOf(p,s,l,m));
const sizeOf=(p,s)=>p.sizes&&p.sizes.length?((p.sizes.find(x=>x.n===s)||p.sizes[0]).n):'';
const licFor=(p,l)=>p.kind!=='system'?'':p.license==='both'?(l==='rent'?'rent':'buy'):p.license;
const effPrice=(p,now)=>!discOn(p,now)?p.price:(p.discType==='price'?+p.discPrice:Math.round(p.price*(100-p.disc))/100);
const discPct=(p,now)=>!discOn(p,now)?0:(p.discType==='price'?Math.round((1-p.discPrice/p.price)*100):p.disc);
const fm=n=>String(Math.round(n*100)/100);
const UN={piece:['piece','pieces','قطعة'],meter:['m','m','متر'],sheet:['sheet','sheets','ورقة']};
const unitTxt=(u,q)=>{const x=UN[u];return x?(ar()?x[2]:cap1(q==1?x[0]:x[1])):''};
const isPer=p=>p.pricing==='per'&&p.unit!=='item';
const lineTxt=(i)=>i.license?licOf(i)+(i.q>1?' × '+i.q:''):((i.pricing==='per'&&i.unit&&i.unit!=='item')?fm(i.q)+' '+unitTxt(i.unit,i.q):(i.q>1?'× '+i.q:''));
/* quantity price tiers: "10 pieces or more = 10% off", counted on all sizes of the product in the cart together */
const tierOf=(p,q)=>{let d=0;(p.tiers||[]).forEach(x=>{if(q>=+x.q&&+x.d>d)d=+x.d});return d};
const cartQ=id=>cart.filter(i=>i.id===id).reduce((a,i)=>a+(+i.q||0),0);
const tierTxt=p=>(p.tiers||[]).map(x=>x.q+'+ '+t('pcs','قطعة')+' -'+x.d+'%').join(' · ');
const lineTotal=(p,q,s,l,tq,m)=>{const d=tierOf(p,tq||q);return Math.round(optPrice(p,s,l,m)*(100-d)/100*q*100)/100};
/* stock of a size: a number when that size has its own stock, otherwise the product stock (null = no limit) */
const zStock=(p,s)=>{const z=s&&p.sizes&&p.sizes.find(x=>x.n===s);return z&&z.s!==null&&z.s!==undefined&&z.s!==''?+z.s:(p.stock===null||p.stock===undefined?null:+p.stock)};
const allOut=p=>p.sizes&&p.sizes.length&&p.sizes.every(z=>z.s!==null&&z.s!==undefined&&z.s!=='')?p.sizes.every(z=>+z.s<=0):(p.stock!==null&&p.stock!==undefined&&+p.stock<=0);
/* favorites stay on this phone / browser */
let FAV=[];try{FAV=JSON.parse(localStorage.getItem('hookfav'))||[]}catch(e){}
const isFav=id=>FAV.includes(id);
const starsHTML=(p,big)=>{const r=p&&p.rating;if(!r||!r.n)return '';const k=Math.round(r.avg);return '<div class="stars"'+(big?' style="font-size:1.1rem"':'')+' aria-label="'+r.avg+' / 5">'+'★'.repeat(k)+'☆'.repeat(5-k)+'<small>'+r.avg+' ('+r.n+')</small></div>'};
const favBtn=id=>'<button type="button" class="fav'+(isFav(id)?' on':'')+'" data-fav="'+esc(id)+'" aria-pressed="'+isFav(id)+'" aria-label="'+t('Favorite','المفضلة')+'"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></button>';
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.fav,i=FAV.indexOf(id);if(i>=0)FAV.splice(i,1);else FAV.push(id);try{localStorage.setItem('hookfav',JSON.stringify(FAV))}catch(x){}
  document.querySelectorAll('[data-fav="'+CSS.escape(id)+'"]').forEach(x=>{x.classList.toggle('on',i<0);x.setAttribute('aria-pressed',i<0)});document.dispatchEvent(new Event('favchange'))},true);
const licOf=i=>!i||!i.license?'':(i.license==='rent'?t('Rent','إيجار')+' ('+(i.period==='year'?t('yearly','سنوي'):t('monthly','شهري'))+')':t('One-time purchase','شراء لمرة واحدة'));
const licTxt=(p,l)=>{if(!p||p.kind!=='system')return '';if(p.license==='both'&&!l)return t('Buy or rent','شراء أو إيجار');const x=licFor(p,l);return licOf({license:x,period:x==='rent'?p.period:''})};
const perTxt=p=>p.period==='year'?t('year','سنة'):t('month','شهر');
function priceTxt(p,s,l,m){
  const e=optPrice(p,s,l,m),c=cur();
  if(p.kind==='system'){const x=licFor(p,l);return fm(e)+' '+c+(x==='rent'?' / '+perTxt(p):' · '+t('one-time','لمرة واحدة'))}
  if(isPer(p))return fm(e)+' '+c+' / '+unitTxt(p.unit,1);
  if(p.unit!=='item'&&p.amount)return fm(e)+' '+c+' · '+t('pack of ','عبوة ')+fm(p.amount)+' '+unitTxt(p.unit,p.amount);
  return fm(e)+' '+c+(L(p.per)?' · '+L(p.per):'');
}
const stepOf=p=>isPer(p)?(p.step||1):1,minOf=p=>isPer(p)?(p.min||1):1;

/* ---------- cart and checkout ---------- */
/* the cart is stored per account: 'guest' for a visitor, 'u:<username>' for a signed-in account.
   So a cart never carries over from one account to a signed-out session or to another account,
   and an unfinished cart comes back to the account that built it. */
let cart=[],CARTASK='';
const cartKey=()=>'hookcart:'+((ME&&ME.username)?('u:'+ME.username):'guest');
const readCart=k=>{try{return (JSON.parse(localStorage.getItem(k))||[]).filter(i=>i&&i.id&&+i.q>0)}catch(e){return []}};
function loadCart(){
  const k=cartKey();let own=readCart(k);
  /* the page runs this before the content arrives. With no products in memory every item looks like a product
     that no longer exists, and the cart was filtered to nothing and saved that way — which is exactly how a
     visitor's cart came back empty on the next page. Until the products are here the cart is left untouched. */
  if(!DB){cart=own;CARTASK='';return}
  /* a cart saved before the item lost its price must not carry it to the checkout */
  const keep=own.filter(i=>{const p=prod(i.id);return p&&pPriced(p)&&sizeSellable(p,i.s)});
  if(keep.length!==own.length){own=keep;try{localStorage.setItem(k,JSON.stringify(own))}catch(e){}}
  /* a visitor's cart becomes the account's cart when they sign in, once */
  if(ME&&ME.username){const g=readCart('hookcart:guest');if(g.length){
    /* whatever he picked before signing in comes into the account with him, merged, never dropped */
    g.forEach(it=>{const f=own.find(x=>x.id===it.id&&(x.s||'')===(it.s||'')&&(x.l||'')===(it.l||''));if(f)f.q=Math.round((f.q+it.q)*100)/100;else own.push(it)});
    try{localStorage.setItem(k,JSON.stringify(own));localStorage.removeItem('hookcart:guest')}catch(e){}
  }}
  cart=own;
  /* the saved cart comes back on its own and he carries on from where he stopped: no question is asked,
     and nothing in the cart is ever cleared for him. He removes what he does not want himself. */
  CARTASK='';
}
function startFresh(){cart=[];CP=null;AUTO=[];try{localStorage.setItem(cartKey(),'[]');localStorage.removeItem('hookcart')}catch(e){}renderCart();loadAuto()}
function keepCart(){renderCart()}
/* kept as an empty hook: the old "you have a saved cart" dialog is gone for good */
function askCart(){}

/* a person account is asked for its email the first time it opens the site. A bot account is never asked,
   and nothing is blocked until the email is saved. */
/* a temporary password from a forgotten-password request: the site asks for a new one on every page until he sets
   it, and there is no way past this dialog. The temporary password stops working the moment he saves. */
function mustPw(){
  if(!ME||!ME.must)return;
  if(document.getElementById('mustpw'))return;
  const d=document.createElement('dialog');d.id='mustpw';d.setAttribute('aria-modal','true');
  d.innerHTML='<form><h3>'+t('You have to change the password','لازم تغيّر الباسورد')+'</h3>'
   +'<p>'+t('You signed in with a temporary password. Set your own now, and the temporary one stops working.','إنت داخل بباسورد مؤقت. حدد باسوردك إنت دلوقتي، والمؤقت بيقف على طول.')+'</p>'
   +'<label><span>'+t('The new password','الباسورد الجديد')+'</span><input name="pw" type="password" autocomplete="new-password" minlength="8" required></label>'
   +'<label><span>'+t('Confirm the new password','تأكيد الباسورد الجديد')+'</span><input name="pw2" type="password" autocomplete="new-password" minlength="8" required></label>'
   +'<p class="hint">'+t('The password must be at least 8 characters.','الباسورد لازم يكون 8 حروف على الأقل.')+'</p>'
   +'<button class="btn" type="submit">'+t('Save and carry on','احفظ وكمّل')+'</button><p class="msg err" id="mustm"></p></form>';
  document.body.appendChild(d);
  /* closing it any other way only brings it back */
  d.addEventListener('cancel',e=>{e.preventDefault()});
  d.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    const m=d.querySelector('#mustm'),btn=d.querySelector('button[type=submit]');
    const pw=String(e.target.pw.value||''),pw2=String(e.target.pw2.value||'');
    if(pw.length<8){m.textContent=t('The password must be at least 8 characters.','الباسورد لازم يكون 8 حروف على الأقل.');return}
    if(pw!==pw2){m.textContent=t('The two passwords are not the same.','الباسورد مش متطابق في الخانتين.');return}
    btn.disabled=true;
    let r,j=null;try{r=await post('/api/account/pw',{pw:pw});j=await r.json()}catch(x){}
    btn.disabled=false;
    if(!j){m.textContent=t('Cannot reach the server.','مش قادر يتصل بالسيرفر.');return}
    if(!r.ok){m.textContent=t(j.error||'Error','حصلت مشكلة، جرّب تاني.');return}
    ME.must=false;try{const k=JSON.parse(localStorage.getItem('hookme')||'null');if(k){k.must=false;localStorage.setItem('hookme',JSON.stringify(k))}}catch(x){}
    d.close();d.remove();
  };
  d.showModal();
}
function askEmailIfNeeded(){
  if(!ME||!ME.username)return;
  if(ME.must){mustPw();return}
  if((ME.type||'person')!=='person')return;
  if(String(ME.email||'').trim())return;
  let d=document.getElementById('askmail');
  if(!d){d=document.createElement('dialog');d.id='askmail';document.body.appendChild(d)}
  d.innerHTML='<h3>'+t('Your email','إيميلك')+'</h3>'
   +'<p>'+t('Write your email to carry on. Your orders and invoices are sent to it.','اكتب إيميلك عشان تكمّل. طلباتك وفواتيرك بتتبعت عليه.')+'</p>'
   +'<label><span>'+t('Email','الإيميل')+'</span><input name="email" type="email" dir="ltr" required autocomplete="email"></label>'
   +'<p class="msg err" id="askmailm"></p><div class="row"><button class="btn" type="button" id="askmailsend">'+t('Save and carry on','حفظ وكمّل')+'</button></div>';
  const inp=d.querySelector('[name=email]'),msg=d.querySelector('#askmailm'),btn=d.querySelector('#askmailsend');
  const go=async()=>{
    const v=(inp.value||'').trim();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){msg.textContent=t('Write a correct email.','اكتب إيميل صح.');return}
    btn.disabled=true;msg.textContent='';
    try{
      const r=await post('/api/account/first-email',{email:v}),j=await r.json();
      if(!r.ok){msg.textContent=errT((j&&j.error)||'Error');btn.disabled=false;return}
      ME.email=(j&&j.email)||v;d.close();d.remove();
      document.dispatchEvent(new Event('auth'));
    }catch(e){msg.textContent=t('Could not save, try again.','مش قادر أحفظ، جرّب تاني.');btn.disabled=false}
  };
  btn.onclick=go;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});
  if(!d.open){try{d.showModal()}catch(e){d.setAttribute('open','')}}
  setTimeout(()=>{try{inp.focus()}catch(e){}},80);
}

function closeCartAsk(){const d=document.getElementById('cartask');if(d)d.remove()}
try{localStorage.removeItem('hookcart')}catch(e){}
loadCart();
const optLabel=(p,i)=>[i.s?t('Size','المقاس')+': '+'\u2066'+i.s+'\u2069':'',i.m?t('Material','الخامة')+': '+matName(matById(p,i.m)):'',p.kind==='system'?licTxt(p,i.l):''].filter(Boolean).join(' · ');
let CK={email:'',ship:true,name:'',phone:'',region:'',address:'',custom:false,place:'',pay:'transfer'},CP=null,AUTO=[];try{CK=Object.assign(CK,JSON.parse(localStorage.getItem('hookck'))||{})}catch(e){}
/* the post office is not offered at checkout any more: a draft saved before that still carries it is cleaned
   here, so nobody is held on a question the page does not ask. A post order already placed keeps its record. */
try{if(CK&&(CK.post||CK.postMode||CK.postGov||CK.region==='post')){
  CK.post=false;CK.postMode='';CK.postGov='';if(CK.region==='post')CK.region='';
  localStorage.setItem('hookck',JSON.stringify(CK))}}catch(e){}
const saveCK=()=>{try{localStorage.setItem('hookck',JSON.stringify(CK))}catch(e){}};
/* his deposit percentage, set in the admin settings, and the deposit rounded up to the next 5 EGP so it is never short */
const depPct=()=>{const p=+(((DB&&DB.pay)||{}).dep);return (p>0&&p<=100)?p:30};
const depRoundStep=()=>{const r=+((DB&&DB.shipping&&DB.shipping.depositRound));return (r>0&&r<=1000)?r:5};
const roundUp5=v=>{const st=depRoundStep();return Math.ceil((Math.round(v*100)/100)/st)*st};
function wmHTML(w,force){
  if(!w||!w.enabled||(!force&&w.mode!=='overlay'))return '';
  const item=w.type==='logo'?'<img src="logo-cream.png" alt="" draggable="false">':'<span>'+esc(w.text||'HOOK')+'</span>',st='--wo:'+Math.max(.05,w.opacity/100)+';--ws:'+(+w.size||16);
  if(w.position==='tile')return '<div class="wm wm-t" style="'+st+'" aria-hidden="true"><div>'+Array(60).fill('<i>'+item+'</i>').join('')+'</div></div>';
  return '<div class="wm wm-'+(w.position==='corner'?'k':'c')+'" style="'+st+'" aria-hidden="true"><i>'+item+'</i></div>';
}
/* inside the Android app the app itself hands every link that is not one of our pages to the phone:
   mailto: opens Gmail (or the mail app), tel: the dialer, wa.me WhatsApp, other sites their app or the browser.
   (the old code sent mail links to the Gmail WEBSITE, which opened in the external browser) */
window.ext=url=>{if(IN_APP)location.href=url;else window.open(url,'_blank')};
/* the photo formats the server can store; a phone may hand over HEIC, so say so plainly instead of a server error */
const imgOk=f=>!f||/^image\/(png|jpe?g|webp)$/i.test(String(f.type||''));
const imgBad=()=>t('This photo is in a format the shop cannot store. Choose a JPG or PNG photo (iPhone: Settings > Camera > Formats > Most Compatible).','الصورة دي بصيغة المتجر مش بيقدر يحفظها. اختار صورة JPG أو PNG (في الآيفون: الإعدادات > الكاميرا > الصيغ > الأكثر توافقًا).');
const thumb=(u,w)=>/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(String(u||''))?u+'=w'+w:u;

/* shows a soft shimmer until a product / project photo has loaded */
window.imgDone=i=>{const p=i.parentNode;if(p)p.classList.add('ld')};
const IMGN={n:0,t:0},eager=(k=9)=>{if(!IMGN.t){IMGN.t=1;setTimeout(()=>{IMGN.n=0;IMGN.t=0},0)}return IMGN.n++<k?'eager':'lazy'};
['https://lh3.googleusercontent.com','https://script.google.com','https://script.googleusercontent.com'].forEach(h=>{const l=document.createElement('link');l.rel='preconnect';l.href=h;if(h.indexOf('lh3')>0)l.crossOrigin='';document.head.appendChild(l)});
const bgv=u=>u?' style="--bg:url(\''+String(u).replace(/["'()\s\\]/g,c=>encodeURIComponent(c))+'\')"':'';
const isTeam=()=>!!ME&&(ME.role==='admin'||ME.role==='staff');
/* the same rule as the server: a permission carved out of an older one is covered by it, so an account
   made before it existed does not lose its menu. finance is new money data and is never inherited. */
const PERM_ALIAS={'stock.manage':['products.edit'],'reviews.manage':['products.edit']};
const can=p=>{if(!ME)return false;if(ME.role==='admin')return true;if(ME.role!=='staff')return false;const h=ME.perms||[];return h.includes(p)||(PERM_ALIAS[p]||[]).some(k=>h.includes(k))};
const PAGES=[['dashboard.view','/-/dashboard/','Dashboard','لوحة التحكم'],['orders.view','/-/orders/','Orders and invoices','الطلبات والفواتير'],['orders.view','/-/storybook/','Story orders','طلبات القصص'],['reports.reply','/-/support/','Problem reports','بلاغات المشاكل'],['requests.manage','/-/requests/','Custom requests and chat','الطلبات الخاصة والشات'],['coupons.manage','/-/coupons/','Coupons','الكوبونات'],['shipping.manage','/-/shipping/','Shipping','الشحن'],['stock.manage','/-/stock/','Stock','المخزون'],['products.edit','/-/portrait/','Portrait materials','خامات البورتريه'],['products.edit','/-/ads/','Ads','الإعلانات'],['stock.manage','/-/watermark/','Watermark','الواترمارك'],['reviews.manage','/-/reviews/','Reviews','الآراء'],['finance.view','/-/finance/','Finance','المالية'],['log.view','/-/log/','Activity log','السجل'],['accounts.view','/-/accounts/','Accounts and permissions','الحسابات والصلاحيات']];
const adminHome=u=>{const f=PAGES.find(p=>u&&(u.role==='admin'||(u.perms||[]).includes(p[0])));return f?f[1]:'/-/'};
const regions=()=>(DB&&DB.shipping&&DB.shipping.enabled&&DB.shipping.regions)||[];
/* how the shop does shipping: 'required' means every order is delivered, 'optional' lets the customer collect */
const shipMode=()=>((DB&&DB.shipping&&DB.shipping.mode)==='optional')?'optional':'required';
const shipReq=()=>shipMode()==='required';
const feeNow=()=>{if(!CK.ship)return 0;const g=regions().find(x=>x.id===CK.region);return g?+g.fee:0};
/* the two switches from the settings screen: free shipping over a limit, and an extra fee on top */
const shipCfg=()=>(DB&&DB.shipping)||{};
const goodsNetOf=c=>Math.max(0,Math.round((c.sub-c.disc-(c.auto||0))*100)/100);
const freeShipOn=c=>{const f=shipCfg().free||{};return !!(f.on&&+f.min>0&&CK.ship&&CK.region&&feeNow()>0&&goodsNetOf(c)>=+f.min)};
const extraFeeOf=c=>{const x=shipCfg().extra||{};if(!x.on)return 0;const v=+x.value||0;return Math.round((x.type==='percent'?goodsNetOf(c)*v/100:v)*100)/100};
const extraFeeName=()=>L((shipCfg().extra||{}).label)||t('Extra fee','رسوم إضافية');
const etaTxt=()=>L((shipCfg().eta))||t('3 to 5 working days','من 3 لـ 5 أيام عمل');
const cartItems=()=>cart.map(i=>({id:i.id,q:i.q,s:i.s||'',l:i.l||'',m:i.m||''}));
function calc(){const sub=Math.round(cart.reduce((x,i)=>x+lineTotal(prod(i.id),i.q,i.s,i.l,cartQ(i.id),i.m),0)*100)/100,disc=CP?Math.min(CP.amount,sub):0,auto=autoSum();
  const c={sub:sub,disc:disc,auto:auto,fee:feeNow(),extra:0,total:0};
  if(freeShipOn(c))c.fee=0;
  c.extra=extraFeeOf(c);
  c.total=Math.round((sub-disc-auto+c.fee+c.extra)*100)/100;
  return c}
function saveCart(){try{localStorage.setItem(cartKey(),JSON.stringify(cart))}catch(e){}renderCart();if(CP)recheck();loadAuto()}
/* the coupons that switch themselves on (for example: 3 stickers from a section = 10% off). The server decides. */
const autoSum=()=>CP?0:Math.round(AUTO.reduce((a,x)=>a+(+x.amount||0),0)*100)/100;
async function loadAuto(){
  if(!cart.length||!DB){AUTO=[];renderCart();if(typeof window.onCartChange==='function')window.onCartChange();try{document.dispatchEvent(new Event('cartchange'))}catch(e){}return}
  try{const r=await post('/api/coupon',{items:cartItems()}),j=await r.json().catch(()=>({}));AUTO=r.ok?(j.auto||[]):[]}catch(e){AUTO=[]}
  renderCart();if(typeof window.onCartChange==='function')window.onCartChange();try{document.dispatchEvent(new Event('cartchange'))}catch(e){}
}
function renderCart(){
  $('cnt').textContent=cart.length;if(!DB)return;
  const askRow='';
  /* when only the quantities changed, the rows are left in place and just their numbers are rewritten, so the
     thumbnails are never thrown away and re-fetched */
  const items=$('items'), sig=cart.map(i=>i.id).join('|');
  /* the row's words (the unit, the currency, the discount) are written in the language of the moment, so a
     language change rebuilds the rows instead of leaving the old words in place */
  if(items&&items.dataset.lang!==document.documentElement.lang){items.dataset.sig='';items.dataset.lang=document.documentElement.lang}
  const sameRows=items&&!askRow&&items.dataset.sig===sig&&items.children.length===cart.length;
  if(sameRows){
    [...items.children].forEach((li,n)=>{const i=cart[n],p=prod(i.id);if(!p)return;
      const q=isPer(p)?fm(i.q)+' '+unitTxt(p.unit,i.q):fm(i.q);
      const sp=li.querySelector('.qs span');if(sp)sp.textContent=q;
      const v=li.querySelector('[data-lineval]');if(v)v.textContent=fm(lineTotal(p,i.q,i.s,i.l,cartQ(i.id),i.m))+' '+cur();
    });
  } else {
  items.innerHTML=askRow+(cart.length?cart.map((i,n)=>{const p=prod(i.id),q=isPer(p)?fm(i.q)+' '+unitTxt(p.unit,i.q):fm(i.q);
    const ol=optLabel(p,i),td=tierOf(p,cartQ(i.id));
    return `<li class="cl"><div><b>${esc(L(p.name))}</b><br><small><bdi dir="auto">${esc(priceTxt(p,i.s,i.l,i.m))}${ol?' · '+esc(ol):''}${discOn(p)?' · -'+discPct(p)+'%':''}</bdi>${td?' · <b class="tierok">'+t('quantity -','خصم كمية -')+td+'%</b>':''}</small><div class="qs"><button type="button" data-q="${n}|-1" aria-label="-">−</button><span>${esc(q)}</span><button type="button" data-q="${n}|1" aria-label="+">+</button></div></div><span><b data-lineval>${fm(lineTotal(p,i.q,i.s,i.l,cartQ(i.id),i.m))} ${cur()}</b> <button class="x" data-rm="${n}" aria-label="Remove">×</button></span></li>`}).join(''):`<li>${t('Your cart is empty. Pick something from the shop.','السلة فاضية. اختار حاجة من المتجر.')}</li>`);
    items.dataset.sig=sig;
  }
  const c=calc(),row=(l,v)=>`<div class="sr"><span>${l}</span><b>${v}</b></div>`;
  $('sum').innerHTML=cart.length&&(c.disc||c.auto||c.fee||c.extra)?row(t('Subtotal','المجموع'),fm(c.sub)+' '+cur())+(c.disc?row(t('Coupon ','كوبون ')+esc(CP.code),'-'+fm(c.disc)+' '+cur()):'')+(c.auto?row('🎁 '+t('Automatic offer','عرض تلقائي')+' ('+esc(AUTO.map(x=>x.code).join(', '))+')','-'+fm(c.auto)+' '+cur()):'')+(CK.ship&&(c.fee||freeShipOn(c))?row(t('Shipping','الشحن'),c.fee?'+'+fm(c.fee)+' '+cur():'<b class="free">'+t('Free','مجاني')+'</b>'):'')+(c.extra?row(esc(extraFeeName()),'+'+fm(c.extra)+' '+cur()):''):'';
  $('tot').textContent=cart.length?`${t('Total','الإجمالي')}: ${fm(c.total)} ${cur()}`:'';
  $('order').style.display=cart.length?'':'none';$('co').style.display=cart.length?'':'none';
}
function renderCheckout(){
  if(!DB||!$('co'))return;
  /* delivery is the default state of an order; only an optional-shipping shop can switch it off */
  if(regions().length){if(shipReq())CK.ship=true}else CK.ship=false;
  if(ME){CK.email=CK.email||ME.email||'';CK.name=CK.name||ME.name||''}
  const n=cart.length;
  $('co').innerHTML='<div class="ck"><p class="hint" style="margin:0">'+t('Next: check your details, choose how you pay, then send the order on WhatsApp.','بعد كده: تراجع بياناتك، تختار طريقة الدفع، وتبعت الطلب على واتساب.')+'</p>'
   +(ME?'<p class="hint" style="margin:0">✓ '+t('Signed in as ','مسجّل دخول باسم ')+'<b>'+esc(ME.name||ME.username)+'</b></p>'
        :'<p class="hint" style="margin:0">'+t('You need an account to order, so your address and orders stay with you.','محتاج حساب عشان تحفظ عنوانك وطلباتك.')+'</p>')+'</div>';
  if($('order'))$('order').textContent=t('Checkout','كمّل الطلب');
}
const cpWhere=c=>!c||c.scope!=='cats'?'':(c.cats||[]).map(id=>{const k=cats('shop').filter(x=>x.id===id)[0];return k?L(k.name):''}).filter(Boolean).join('، ');
function cpUI(msg,err){const e=$('cpmsg');if(!e)return;e.className='msg'+(err?' err':'');e.textContent=msg||(CP?t('Coupon applied: ','الكوبون اتطبّق: ')+'-'+fm(Math.min(CP.amount,calc().sub))+' '+cur()+(cpWhere(CP)?' · '+t('on ','على ')+cpWhere(CP):''):'')}
let rt;function recheck(){clearTimeout(rt);rt=setTimeout(async()=>{if(!CP)return;try{const r=await post('/api/coupon',{code:CP.code,items:cartItems()}),j=await r.json();if(r.ok)CP=j;else{cpUI(ordErr(j),true);CP=null;if($('ck-coupon'))$('ck-coupon').value='';if($('ck-apply'))$('ck-apply').textContent=t('Apply','طبّق')}}catch(e){}renderCart();cpUI();if(typeof window.onCartChange==='function')window.onCartChange()},500)}
function ordErr(j){j=j||{};
  if(j.error==='Not enough stock')return t('Not enough stock for ','المخزون مش كفاية لـ ')+j.name+' ('+t('only ','المتاح ')+fm(j.left)+' '+t('left',' بس')+')';
  if(j.error==='Coupon minimum')return t('This coupon needs an order of at least ','الكوبون ده محتاج طلب بقيمة ')+fm(j.min)+' '+cur()+t('',' على الأقل');
  if(j.error==='Coupon needs items')return t('This coupon needs ','الكوبون ده محتاج ')+fm(j.need)+t(' pieces in the cart, and you have ',' قطعة في السلة وعندك ')+fm(j.have);
  if(j.error==='cod_deposit')return t('Upload the photo of the '+depPct()+'% deposit first.','ارفع صورة تحويل العربون '+depPct()+'% الأول.');
  if(j.error==='Coupon section')return t('This coupon only works on certain sections, and none of them is in your cart.','الكوبون ده بيشتغل على أقسام معيّنة ومفيش منها حاجة في سلتك.');
  return errT(j.error||'Error')}
$('co').addEventListener('input',e=>{const i=e.target.id,v=e.target.value;
  if(i==='ck-name')CK.name=v;else if(i==='ck-phone')CK.phone=v;else if(i==='ck-addr')CK.address=v;else if(i==='ck-email')CK.email=v;saveCK()});
$('co').addEventListener('change',e=>{const i=e.target.id;
  if(i==='ck-ship'){CK.ship=shipReq()?true:e.target.checked;saveCK();renderCheckout();renderCart()}
  if(i==='ck-region'){CK.region=e.target.value;saveCK();renderCart()}});
$('co').addEventListener('click',async e=>{
  if(e.target.id!=='ck-apply')return;
  if(CP){CP=null;renderCheckout();renderCart();return}
  const code=($('ck-coupon').value||'').trim();if(!code)return;
  e.target.disabled=true;cpUI(t('Checking...','بيتأكد...'));
  try{const r=await post('/api/coupon',{code,items:cartItems()}),j=await r.json();
    if(r.ok){CP=j;renderCheckout();renderCart()}else cpUI(ordErr(j),true)}catch(x){cpUI(t('Could not check the coupon.','معرفناش نتأكد من الكوبون.'),true)}
  e.target.disabled=false});
/* the words that ask for an account, in the site's own voice */
function askAccount(id,q,o){
  try{localStorage.setItem('hookpend',JSON.stringify({id:id,q:q,o:o||{},page:here}))}catch(e){}
  let d=$('accd');
  if(!d){d=document.createElement('dialog');d.id='accd';d.className='accd';document.body.appendChild(d);
    d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  const nx=encodeURIComponent(here);
  d.innerHTML='<button type="button" class="x" id="accx" aria-label="'+t('Close','إغلاق')+'">×</button>'
   +'<span class="script">'+t('One step first','خطوة الأول')+'</span>'
   +'<h3>'+t('Save your cart to your account','سلتك محفوظة في حسابك')+'</h3>'
   +'<p>'+t('With an account your cart, your address and your orders stay in one place, so the next order takes a minute. It also lets us send your invoice and follow your order with you.','بالحساب سلتك وعنوانك وطلباتك بيفضلوا في مكان واحد، فالطلب الجاي بياخد دقيقة. وكمان بنقدر نبعتلك الفاتورة ونتابع طلبك معاك.')+'</p>'
   +'<div class="row"><a class="btn" href="/-/login/?next='+nx+'">'+t('Sign in','تسجيل الدخول')+'</a><a class="btn ghost" href="/-/login/?next='+nx+'&new=1">'+t('Create an account','اعمل حساب جديد')+'</a></div>'
   +'<p class="hint">'+t('The item you picked is kept, and it goes into the cart the moment you are in.','الحاجة اللي اخترتها محفوظة، وهتنزل السلة أول ما تدخل.')+'</p>';
  $('accx').onclick=()=>d.close();
  d.showModal();
}
/* after signing in, the item the customer picked goes into the cart by itself */
document.addEventListener('auth',()=>{
  if(!ME)return;
  let p=null;try{p=JSON.parse(localStorage.getItem('hookpend')||'null')}catch(e){}
  if(!p||!p.id)return;
  try{localStorage.removeItem('hookpend')}catch(e){}
  if(!p.page||p.page===here)setTimeout(()=>addToCart(p.id,p.q,p.o||{}),60);
});
window.addToCart=(id,q,o)=>{const p=prod(id);if(!p)return;o=o||{};
  /* no price means it is not for sale: nothing goes into the cart, from any page */
  if(pSoldOut(p)||!sizeSellable(p,o.s)){alert(t('This item is not available right now.','الحاجة دي مش متاحة دلوقتي.'));return}q=Math.max(minOf(p),Math.round((+q||minOf(p))*100)/100);
  const s=sizeOf(p,o.s),l=p.kind==='system'&&p.license==='both'?(o.l==='rent'?'rent':'buy'):'';
  const m=isPortrait(p)?((matById(p,o.m)||{}).id||''):'';
  const f=cart.find(i=>i.id==id&&(i.s||'')===s&&(i.l||'')===l&&(i.m||'')===m),ownZ=x=>{const z=x&&p.sizes.find(y=>y.n===x);return !!z&&z.s!==null&&z.s!==undefined&&z.s!==''},left=zStock(p,s),own=ownZ(s),
    have=cart.filter(i=>i.id==id&&(own?i.s===s:!ownZ(i.s))).reduce((a,i)=>a+i.q,0);
  if(left!==null&&have+q>left){alert(left<=0?t('Out of stock','خلص من المخزون'):t('Only ','المتاح ')+fm(left)+t(' left',' بس'));return}
  f?f.q=Math.round((f.q+q)*100)/100:cart.push(Object.assign({id,q},s?{s}:{},l?{l}:{},m?{m}:{}));$('odone').innerHTML='';saveCart();$('cart').classList.add('open')};

/* the account ask belongs at the last step, just before the order is sent: everything he picked stays on
   the device, and signing in brings him straight back to the same checkout with the same cart */
/* a dialog opens focused on itself, not on its first button: the X does not get a focus ring before
   anyone reached it with the keyboard */
(()=>{try{const sm=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){sm.call(this);if(!this.hasAttribute('tabindex'))this.setAttribute('tabindex','-1');try{this.focus({preventScroll:true})}catch(e){}};}catch(e){}})();
window.askPay=function(){
  let d=document.getElementById('payd');
  if(!d){d=document.createElement('dialog');d.id='payd';d.className='accd';document.body.appendChild(d);
    d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  /* buying does not need an account: he chooses, and the line under both tells him what an account is for */
  d.innerHTML='<button type="button" class="x" id="payx" aria-label="'+t('Close','إغلاق')+'">×</button>'
   +'<span class="script">'+t('One step before you send','خطوة قبل ما تبعت')+'</span>'
   +'<h3>'+t('Create an account, or continue?','تحب تعمل حساب ولا تكمّل؟')+'</h3>'
   +'<p>'+t('Your cart is saved on this device either way, and the order reaches us the same.','سلتك محفوظة على الجهاز في الحالتين، والطلب بيوصلنا زي ما هو.')+'</p>'
   +'<div class="payrow">'
   +'<a class="btn" href="/-/login/?next=/-/checkout/&new=1">'+t('Create an account','اعمل حساب')+'</a>'
   +'<a class="btn ghost" href="/-/login/?next=/-/checkout/">'+t('Sign in','تسجيل الدخول')+'</a>'
   +'<button type="button" class="btn ghost" id="payguest">'+t('Continue without an account','كمّل من غير حساب')+'</button></div>'
   +'<p class="hint" style="margin-top:10px">'+t('Create an account if you want your details saved: your orders and your addresses come back with you next time.','سجّل حساب لو عايز بياناتك تتحفظ — طلباتك وعناوينك — وتلاقيها المرة الجاية.')+'</p>';
  d.querySelector('#payx').onclick=()=>d.close();
  d.querySelector('#payguest').onclick=()=>{d.close();window.GUEST=1;if(window.__resumeSubmit)window.__resumeSubmit()};
  d.showModal();
};
$('cartbtn').onclick=()=>$('cart').classList.toggle('open');
$('cx').onclick=()=>$('cart').classList.remove('open');
$('items').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.rkeep!==undefined){keepCart();return}
  if(b.dataset.rfresh!==undefined){startFresh();return}
  if(b.dataset.rm!==undefined){cart.splice(+b.dataset.rm,1);saveCart();return}
  if(b.dataset.q){const[n,d]=b.dataset.q.split('|'),it=cart[+n],p=prod(it.id),nq=Math.round((it.q+ +d*stepOf(p))*100)/100;if(nq<minOf(p))cart.splice(+n,1);else it.q=Math.min(nq,isPer(p)?100000:99);saveCart()}
};
function ckError(){
  if(!cart.length)return t('Your cart is empty.','السلة فاضية.');
  const em=(CK.email||'').trim(),okMail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
  if(CK.ship){
    if((CK.name||'').trim().length<2)return t('Please write your name.','اكتب اسمك.');
    if(((CK.phone||'').replace(/\D/g,'')).length<8)return t('Please write a valid phone number.','اكتب رقم تليفون صحيح.');
    if(CK.custom){if((CK.place||'').trim().length<3)return t('Write the governorate or the place you want it shipped to.','اكتب المحافظة أو المكان اللي عايز نشحن له.');}
    else if(!CK.region)return t('Please choose your governorate.','اختار المحافظة.');
    if((CK.address||'').trim().length<5)return t('Please write your full address.','اكتب العنوان بالتفصيل.');
    if(!okMail)return t('Please write your email, the invoice is sent there.','اكتب إيميلك، الفاتورة بتتبعت عليه.');
  }else if(shipReq()&&regions().length)return t('Delivery is required, so the address is needed.','التوصيل إجباري، فمحتاجين العنوان.');
  else{
    /* collecting from the branch: a name and a phone are all we need */
    if((CK.name||'').trim().length<2)return t('Please write your name.','اكتب اسمك.');
    if(((CK.phone||'').replace(/\D/g,'')).length<8)return t('Please write a valid phone number.','اكتب رقم تليفون صحيح.');
    if(em&&!okMail)return t('This email does not look right.','الإيميل ده شكله مش صح.');
  }
  return '';
}
$('order').onclick=()=>{
  const eb=$('oerr');eb.textContent='';
  if(!cart.length){eb.textContent=t('Your cart is empty.','السلة فاضية.');return}
  $('cart').classList.remove('open');location.href='/-/checkout/';
};
/* paying by hand: InstaPay or a mobile wallet, then the customer sends a photo of the transfer */
window.payBox=o=>{
  const P=DB&&DB.pay;if(!P||!P.on||!(P.instapay||P.wallet))return '';
  const row=(l,v)=>'<div class="payrow"><span>'+l+'</span><b dir="ltr">'+esc(v)+'</b><button type="button" class="btn ghost sm" data-copy="'+esc(v)+'">'+t('Copy','نسخ')+'</button></div>';
  return '<div class="paybox"><b>💳 '+t('Pay now and save time','ادفع دلوقتي ووفّر وقت')+' - '+fm(o.total)+' '+cur()+'</b>'+(P.instapay?row('InstaPay',P.instapay):'')+(P.wallet?row(t('Wallet (Vodafone Cash...)','محفظة (فودافون كاش...)'),P.wallet):'')
   +(L(P.note)?'<p>'+esc(L(P.note))+'</p>':'')
   +(ME&&o.id?(o.receipt?'<p class="msg">✓ '+t('Receipt sent. We will confirm the payment.','الإيصال اتبعت. هنأكد الدفع.')+'</p><p style="margin-top:8px"><button type="button" class="btn ghost sm" data-shot="'+esc(o.receipt)+'">🧾 '+t('View the payment photo','شوف صورة الدفع')+'</button> <button type="button" class="btn ghost sm" data-rcpt="'+esc(o.id)+'">'+t('Send a new photo','ابعت صورة تانية')+'</button></p><p class="msg" data-rmsg="'+esc(o.id)+'"></p>':'<button type="button" class="btn" data-rcpt="'+esc(o.id)+'">'+t('Send the transfer photo','ابعت صورة التحويل')+'</button><p class="msg" data-rmsg="'+esc(o.id)+'"></p>')
     :'<p class="msg">'+t('After you pay, send the transfer photo on WhatsApp with the order number.','بعد ما تدفع ابعت صورة التحويل على واتساب مع رقم الطلب.')+'</p>')+'</div>';
};
/* copying a number or an address: the clipboard API first, then the old selection trick,
   and if both are refused the button says so instead of pretending it copied */
async function copyText(v){
  try{await navigator.clipboard.writeText(v);return true}catch(x){}
  try{const ta=document.createElement('textarea');ta.value=v;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;inset-inline-start:0;opacity:0';
    document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,v.length);const ok=document.execCommand('copy');ta.remove();return ok}catch(x){return false}
}
document.addEventListener('click',async e=>{
  const cp=e.target.closest('[data-copy]');if(cp){e.preventDefault();const ok=await copyText(cp.dataset.copy);
    cp.textContent=ok?t('Copied','اتنسخ'):t('Copy it by hand','انسخه بإيدك');
    setTimeout(()=>cp.textContent=t('Copy','نسخ'),ok?1500:2600);return}
  const b=e.target.closest('[data-rcpt]');if(!b)return;const id=b.dataset.rcpt,m=document.querySelector('[data-rmsg="'+CSS.escape(id)+'"]');
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;
    if(!imgOk(f)){if(m){m.className='msg err';m.textContent=imgBad()}return}
    b.disabled=true;if(m){m.className='msg';m.textContent=t('Uploading...','بيرفع...')}
    try{if(!window.custUpload)await loadScript('custom.js');const fileId=await custUpload(f,true),r=await post('/api/account/receipt',{id,fileId}),j=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(errT(j.error||'Error'));b.remove();if(m)m.textContent='✓ '+t('Receipt sent. We will confirm the payment.','الإيصال اتبعت. هنأكد الدفع.')}
    catch(x){b.disabled=false;if(m){m.className='msg err';m.textContent=x.message}}};
  inp.click();
});

/* ---------- a payment photo opens in a viewer over the page ----------
   The bytes come from our own backend with the session in the request, so the photo is shown here instead of
   sending him to a Drive link the browser cannot open. If the file cannot be read, the viewer says so. */
window.hkShot=async function(id,name){
  if(!id)return;
  let ov=document.getElementById('shotov');
  if(!ov){
    ov=document.createElement('div');ov.id='shotov';
    ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(12,12,12,.88);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML='<div style="background:#fffdef;color:#1d1d1b;border-radius:16px;max-width:min(94vw,900px);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.45)">'
      +'<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(0,0,0,.12)"><b id="shotnm" style="flex:1;font-size:15px"></b><button type="button" id="shotx" aria-label="Close" style="border:0;background:#fe502d;color:#fff;border-radius:99px;width:34px;height:34px;font:inherit;font-weight:800;cursor:pointer">✕</button></div>'
      +'<div id="shotbd" style="padding:14px;overflow:auto;text-align:center;font:15px Rubik,system-ui,sans-serif"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click',ev=>{if(ev.target===ov||ev.target.id==='shotx')ov.remove()});
    document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){const o=document.getElementById('shotov');if(o)o.remove()}});
  }
  const nm=document.getElementById('shotnm'),bd=document.getElementById('shotbd');
  nm.textContent=name||t('Payment photo','صورة الدفع');
  bd.innerHTML='<p style="opacity:.7">'+t('Opening the photo...','بنفتح الصورة...')+'</p>';
  try{
    const r=await post('/api/receipt/get',{id:id}),j=await r.json();
    if(!r.ok||!j.data)throw new Error((j&&j.error)||'unreadable');
    const src='data:'+(j.mime||'application/octet-stream')+';base64,'+j.data;
    if(/^image\//i.test(j.mime||'')){
      bd.innerHTML='<img alt="" src="'+src+'" style="max-width:100%;max-height:66vh;border-radius:10px;display:block;margin:auto">'
        +'<p style="margin:12px 0 0"><a download="'+esc(j.name||'photo')+'" href="'+src+'" style="color:#005550;font-weight:700">'+t('Save the photo','حمّل الصورة')+'</a></p>';
    } else {
      bd.innerHTML='<p style="margin:4px 0"><b>'+esc(j.name||'')+'</b></p><p style="opacity:.7;margin:0 0 14px">'+esc(j.mime||'')+' · '+Math.max(1,Math.round((j.size||0)/1024))+' KB</p>'
        +'<p><a download="'+esc(j.name||'file')+'" href="'+src+'" style="display:inline-block;background:#fe502d;color:#fff;padding:12px 22px;border-radius:99px;text-decoration:none;font-weight:700">'+t('Download the file','حمّل الملف')+'</a></p>';
    }
  }catch(x){
    bd.innerHTML='<p style="color:#b3200a;font-weight:800;margin:4px 0">'+t('This photo cannot be opened.','الصورة دي مش بتتفتح.')+'</p>'
      +'<p style="opacity:.75;margin:0">'+t('It is saved on the server but it could not be read just now. Try again in a moment.','الصورة محفوظة على السيرفر بس مقدرناش نقراها دلوقتي. جرّب تاني بعد شوية.')+'</p>';
  }
};
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-shot]');if(!s)return;
  e.preventDefault();window.hkShot(s.dataset.shot,s.dataset.shotname||'');
});

/* ---------- photo viewer: opens a photo on the same page, with zoom in and out ---------- */
(()=>{
let Z={s:1,x:0,y:0},zp=new Map(),zd=0,zbox=null,zmv=false,zdown=null;
function zbuild(){
  zbox=document.createElement('div');zbox.className='zoom';zbox.hidden=true;zbox.setAttribute('role','dialog');zbox.setAttribute('aria-modal','true');
  zbox.innerHTML='<div class="zstage"><div class="zwrap"><img alt="" draggable="false"><div class="zlap" hidden></div><span class="zwm"></span></div></div><div class="ztools"><button type="button" data-z="out" aria-label="-">−</button><button type="button" data-z="reset" aria-label="Reset">1:1</button><button type="button" data-z="in" aria-label="+">+</button><button type="button" data-z="x" aria-label="Close">×</button></div><p class="zcap"></p>';
  document.body.appendChild(zbox);
  const st=zbox.querySelector('.zstage');
  zbox.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b){const a=b.dataset.z;if(a==='x')zclose();else if(a==='reset')zset(1,0,0);else zby(a==='in'?1.5:1/1.5,0,0);return}if((e.target===zbox||e.target===st)&&!zmv)zclose();zmv=false});
  st.addEventListener('wheel',e=>{e.preventDefault();const r=st.getBoundingClientRect();zby(e.deltaY<0?1.2:1/1.2,e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))},{passive:false});
  st.addEventListener('dblclick',e=>{const r=st.getBoundingClientRect();Z.s>1?zset(1,0,0):zby(2.5,e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))});
  st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);zp.set(e.pointerId,{x:e.clientX,y:e.clientY});zd=zdist();zmv=false;zdown={x:e.clientX,y:e.clientY}});
  st.addEventListener('pointermove',e=>{const o=zp.get(e.pointerId);if(!o)return;const n={x:e.clientX,y:e.clientY};if(zdown&&Math.hypot(n.x-zdown.x,n.y-zdown.y)>5)zmv=true;
    if(zp.size===1){if(Z.s>1){zset(Z.s,Z.x+n.x-o.x,Z.y+n.y-o.y)}}
    zp.set(e.pointerId,n);if(zp.size===2){const d=zdist();if(zd)zby(d/zd,0,0);zd=d}});
  /* after a pinch or a drag the next tap on the dark area closes, so the flag clears once the gesture is over */
  const up=e=>{zp.delete(e.pointerId);zd=0;if(!zp.size)setTimeout(()=>{zmv=false},60)};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
}
const zdist=()=>{const a=[...zp.values()];return a.length<2?0:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};
function zset(s,x,y){s=Math.min(6,Math.max(1,s));if(s===1){x=0;y=0}else{const lim=(s-1)*(zbox.querySelector('.zwrap').offsetWidth/2)+40,limy=(s-1)*(zbox.querySelector('.zwrap').offsetHeight/2)+40;x=Math.max(-lim,Math.min(lim,x));y=Math.max(-limy,Math.min(limy,y))}
  Z={s,x,y};const w=zbox.querySelector('.zwrap');w.style.transform='translate('+x+'px,'+y+'px) scale('+s+')';zbox.classList.toggle('zoomed',s>1)}
function zby(f,px,py){const s2=Math.min(6,Math.max(1,Z.s*f)),k=s2/Z.s;zset(s2,px-(px-Z.x)*k,py-(py-Z.y)*k)}
function zopen(url,name,wm){if(!zbox)zbuild();const w=zbox.querySelector('.zwrap'),img=w.querySelector('img'),lap=w.querySelector('.zlap');
  w.classList.remove('lap');lap.hidden=true;lap.replaceChildren();img.hidden=false;img.src=url;img.alt=name;
  zbox.querySelector('.zcap').textContent=name;zbox.querySelector('.zwm').innerHTML=wm?wmHTML(DB.watermark):'';zset(1,0,0);zbox.hidden=false;document.body.style.overflow='hidden'}
/* the laptop block opens in this same viewer. It is two layers (his laptop photo and the sticker he uploaded),
   so the whole block is cloned into the stage: pinch, wheel, drag and the reset button then work on it exactly
   as they do on a photo, and the watermark comes with the clone. */
function zopenLap(node,name){if(!zbox)zbuild();const w=zbox.querySelector('.zwrap'),img=w.querySelector('img'),lap=w.querySelector('.zlap');
  const c=node.cloneNode(true);c.removeAttribute('id');c.removeAttribute('role');c.removeAttribute('tabindex');c.removeAttribute('data-lap');
  const art=c.querySelector('#lmart');if(art)art.removeAttribute('id');
  lap.replaceChildren(c);lap.hidden=false;w.classList.add('lap');
  img.hidden=true;img.removeAttribute('src');img.alt='';
  zbox.querySelector('.zwm').innerHTML='';zbox.querySelector('.zcap').textContent=name||'';
  zset(1,0,0);zbox.hidden=false;document.body.style.overflow='hidden'}
function zclose(){if(zbox){zbox.hidden=true;document.body.style.overflow=''}}
document.addEventListener('keydown',e=>{if(!zbox||zbox.hidden)return;if(e.key==='Escape')zclose();else if(e.key==='+'||e.key==='=')zby(1.5,0,0);else if(e.key==='-')zby(1/1.5,0,0);else if(e.key==='0')zset(1,0,0)});

window.zopen=zopen;
document.addEventListener('click',e=>{
  if(e.target.closest('.edit,.eb'))return;
  const pl=e.target.closest('.lapmock[data-lap]');if(pl){zopenLap(pl,pl.dataset.name);return}
  const pz=e.target.closest('.pimg[data-zoom]');if(pz){zopen(pz.dataset.zoom,pz.dataset.name,true);return}
  const a=e.target.closest('a[data-view]');if(!a||a.dataset.video||document.body.classList.contains('textedit'))return;
  e.preventDefault();const im=a.querySelector('img');zopen(a.getAttribute('href'),im?im.alt:'',false);
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches)return;
  if(e.target.matches('.pimg[data-zoom]')){zopen(e.target.dataset.zoom,e.target.dataset.name,true);return}
  if(e.target.matches('.lapmock[data-lap]'))zopenLap(e.target,e.target.dataset.name)});
})();

/* ---------- slider (LTR and RTL) ---------- */
function slider(root,ms){
  const tr=root.querySelector('.track'),dots=root.querySelector('.dots'),play=root.querySelector('.play');
  const rtl=()=>document.documentElement.dir=='rtl',pos=()=>Math.abs(tr.scrollLeft);
  const st=()=>tr.firstElementChild?tr.firstElementChild.offsetWidth+parseFloat(getComputedStyle(tr).columnGap||0):1;
  const go=d=>{if(d>0&&pos()>=tr.scrollWidth-tr.clientWidth-6)tr.scrollTo({left:0});else if(d<0&&pos()<=6)tr.scrollTo({left:rtl()?-tr.scrollWidth:tr.scrollWidth});else tr.scrollBy({left:d*st()*(rtl()?-1:1)})};
  let on=!reduce,hov=false,timer;
  const tick=()=>{clearInterval(timer);if(on)timer=setInterval(()=>{if(!hov)go(1)},ms)};
  root.querySelector('.prev').onclick=()=>{go(-1);tick()};root.querySelector('.next').onclick=()=>{go(1);tick()};
  if(play){play.textContent=on?'❚❚':'▶';play.onclick=()=>{on=!on;play.textContent=on?'❚❚':'▶';tick()}}
  root.onmouseenter=root.onfocusin=()=>hov=true;root.onmouseleave=root.onfocusout=()=>hov=false;
  const mark=()=>{if(dots){const i=Math.round(pos()/st());[...dots.children].forEach((b,k)=>b.classList.toggle('on',k==i))}};
  root._refresh=()=>{if(dots){dots.innerHTML=[...tr.children].map((_,i)=>`<button aria-label="${i+1}"></button>`).join('');mark()}};
  if(dots){dots.onclick=e=>{const i=[...dots.children].indexOf(e.target);if(i>=0){tr.scrollTo({left:(rtl()?-1:1)*i*st()});tick()}};tr.addEventListener('scroll',mark,{passive:true})}
  root._refresh();tick();
}

/* ---------- effects ---------- */
function count(b){const n=+b.textContent;if(!n)return;const t0=performance.now();b._v=b.textContent;(function f(x){if(b.textContent!==b._v)return;const p=Math.min((x-t0)/1400,1);b._v=b.textContent=String(Math.round(n*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})(t0)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);el.classList.add('in');
  const b=el.classList.contains('stat')&&el.querySelector('b');if(b)count(b);setTimeout(()=>el.classList.remove('reveal','in'),1400)}),{threshold:.12});
function watch(){eyes();if(reduce)return;
  /* the scroll-in animation must never be the reason content stays hidden: no observer, no animation */
  if(!('IntersectionObserver' in window))return;document.querySelectorAll('main .card:not(.prod):not(.work):not(.rqi),main .panel,main h2,main .script,main .tabs,main .slider,main .lg,main form,.mq-wrap').forEach(el=>{if(el.dataset.w)return;el.dataset.w=1;el.classList.add('reveal');el.style.setProperty('--d',[...el.parentNode.children].indexOf(el)%5*.09+'s');io.observe(el)})}
/* the cards do not react to the pointer: no tilt, no proximity effect anywhere (he asked for it gone) */

/* fail open: whatever is on screen right now is shown even if the observer never fires */
function revealSweep(){try{document.querySelectorAll('.reveal:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight*1.25&&r.bottom>-40)el.classList.add('in')})}catch(e){}}
setTimeout(revealSweep,2500);addEventListener('scroll',()=>{if(!revealSweep.d){revealSweep.d=1;setTimeout(()=>{revealSweep.d=0;revealSweep()},400)}},{passive:true});

function typeTag(){const px=document.querySelector('.hero .pix');if(!px||reduce)return;const s=px.dataset.full||(px.dataset.full=px.textContent);px.textContent='';px.classList.add('typing');[...s].forEach((c,i)=>setTimeout(()=>px.textContent+=c,500+i*70))}

/* ---------- tracking ---------- */
window.trackView=id=>{try{const s=JSON.parse(sessionStorage.getItem('hv')||'[]');if(s.includes(id))return;s.push(id);sessionStorage.setItem('hv',JSON.stringify(s))}catch(e){}post('/api/track',{k:'view',id}).catch(()=>{})};
document.addEventListener('click',e=>{const a=e.target.closest('[data-view]');if(a)trackView(a.dataset.view)});

/* ---------- helpers: any text, images, social icons, password eye, video ---------- */
function autoMark(){
  const skip='script,style,textarea,input,select,option,button,svg,[data-btn],#fcontact,#soc,#mq,.track,#work,#shop,#tabs,#dash,#acc,#box,.abar,dialog,#cart,.hero .pix,.menu,[data-k]';
  document.querySelectorAll('main *, footer *').forEach(el=>{
    if(el.children.length||el.hasAttribute('data-ar')||el.closest(skip))return;
    const s=el.textContent.trim();if(s&&s.length<400)el.dataset.ar=s;
  });
}
function applyImages(){
  const im=(DB&&DB.images)||{};
  document.querySelectorAll('img').forEach(i=>{
    if(i.closest('[data-k],.menu,dialog,.abar,#acc,#box,#vd'))return;
    if(!i.dataset.o)i.dataset.o=i.getAttribute('src');
    const want=im[i.dataset.o]||i.dataset.o;if(i.getAttribute('src')!==want)i.src=want;
  });
}
const SOC={facebook:'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
instagram:'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
tiktok:'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'};
function fillSocial(){
  const s=(DB&&DB.social)||{};
  $('soc').innerHTML=['facebook','instagram','tiktok'].filter(k=>/^https:\/\//.test(s[k]||'')).map(k=>'<a href="'+esc(s[k])+'" target="_blank" rel="noopener" aria-label="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+SOC[k]+'"/></svg></a>').join('');
  $('soc').removeAttribute('data-ed');
}
const EYE='<svg viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYEX='<svg viewBox="0 0 24 24"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.1-5.9M9.9 5.2A10.4 10.4 0 0 1 12 5c7 0 11 7 11 7a19.7 19.7 0 0 1-3.2 4.2M1 1l22 22"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/></svg>';
function eyes(){
  document.querySelectorAll('input[type=password]:not([data-eye])').forEach(i=>{
    i.dataset.eye=1;const w=document.createElement('span');w.className='pw';i.replaceWith(w);w.appendChild(i);
    const b=document.createElement('button');b.type='button';b.className='eye';b.innerHTML=EYE;b.setAttribute('aria-label',t('Show password','إظهار الباسورد'));
    b.onclick=()=>{const show=i.type==='password';i.type=show?'text':'password';b.innerHTML=show?EYEX:EYE;b.setAttribute('aria-pressed',show);b.setAttribute('aria-label',show?t('Hide password','إخفاء الباسورد'):t('Show password','إظهار الباسورد'))};
    w.appendChild(b);
  });
}
window.openVideo=url=>{
  let d=$('vd');
  if(!d){d=document.createElement('dialog');d.id='vd';d.className='vd';d.innerHTML='<button class="vx" aria-label="Close">×</button><div id="vbox"></div>';document.body.appendChild(d);
    d.querySelector('.vx').onclick=()=>d.close();d.addEventListener('close',()=>{$('vbox').innerHTML=''});d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  const frame=/^https:\/\/(www\.youtube\.com\/embed|drive\.google\.com\/file)\//.test(url);
  $('vbox').innerHTML=frame?'<iframe src="'+esc(url)+'" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>':'<video src="'+esc(url)+'" controls autoplay playsinline></video>';
  d.showModal();
};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-video]');if(a){e.preventDefault();openVideo(a.dataset.video)}});

/* ---------- start ---------- */
const FALLBACK={whatsapp:'201120767519',email:'mm.Mido1270@gmail.com'};
const SHAPE=f=>!!(f&&Array.isArray(f.work)&&Array.isArray(f.clients)&&Array.isArray(f.products)&&f.buttons&&f.contact);
function showErr(m){if($('errbar'))return;const d=document.createElement('div');d.id='errbar';d.style.cssText='position:fixed;bottom:0;left:0;right:0;z-index:99;background:#b3200a;color:#fff;padding:8px 14px;font:13px/1.4 monospace;direction:ltr';d.textContent='Script error: '+m;document.body.appendChild(d)}
addEventListener('error',e=>{if(e.message)showErr(e.message)});addEventListener('unhandledrejection',e=>showErr(String((e.reason&&e.reason.message)||e.reason)));
let th='light',lang='en';try{th=localStorage.getItem('hooktheme')||'light';lang=localStorage.getItem('hooklang')||'en'}catch(e){}
autoMark();setTheme(th);applyLang(lang);fillContact(FALLBACK);fillSocial();typeTag();watch();
new MutationObserver(watch).observe(document.querySelector('main'),{childList:true,subtree:true});
/* the shop either loads or says it cannot: no seed products and no prices, just an honest card with a retry */
function offlineState(){
  const m=document.querySelector('main');if(!m)return;window.OFFLINE=1;
  m.innerHTML='<div class="wrap"><div class="card offbox"><div class="offico"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M2.5 8.6a15 15 0 0 1 19 0"/><path d="M5.8 12.3a10 10 0 0 1 12.4 0"/><path d="M9.1 15.9a5.4 5.4 0 0 1 5.8 0"/><circle cx="12" cy="19.4" r="1.1" fill="currentColor" stroke="none"/><path d="M3.2 3.2 20.8 20.8"/></svg></div><h2>'+t('No connection','مفيش اتصال')+'</h2>'
   +'<p>'+t('We could not reach the shop right now. Check your internet and try again.','معرفناش نوصل للمتجر دلوقتي. اتأكد من النت وجرّب تاني.')+'</p>'
   +'<button type="button" class="btn" id="offretry">'+t('Try again','جرّب تاني')+'</button></div></div>';
  /* the retry reloads this same page by its file name, so a clean URL like /shop never lands on a 404 */
  const b=document.getElementById('offretry');if(b)b.onclick=()=>{location.href=here+location.search};
}
(async()=>{
  const quiet=['/-/login/','/-/dashboard/','/-/account/'].includes(here);
  if(!quiet)post('/api/track',{k:'visit',p:'/'+here}).catch(()=>{});
  let c0=null;try{c0=JSON.parse(localStorage.getItem('hookdb'))}catch(e){}
  /* seed.js is for local development only: with a real API configured the shop never shows seed data */
  DB=SHAPE(c0)?fixCopy(c0):(window.HOOK_API?null:(SHAPE(window.SEED)?fixCopy(window.SEED):null));if(DB)runHooks();
  /* the saved copy is shown at once; the server sends the content again only when it changed since that copy */
  let v0='';try{v0=SHAPE(c0)&&localStorage.getItem('hookver')||''}catch(e){}
  let boot=null;try{const r=await post('/api/boot',v0?{v:v0}:{});if(r.ok)boot=await r.json()}catch(e){}
  if(boot&&boot.same&&SHAPE(c0)){ME=boot.user||null;window.BOOT_NOTIFS=boot.notifs||null}
  else if(boot&&SHAPE(boot.content)){DB=fixCopy(boot.content);cacheDB(DB);try{localStorage.setItem('hookver',boot.v||'')}catch(e){}runHooks();ME=boot.user||null;window.BOOT_NOTIFS=boot.notifs||null}
  else{
    const f=await jget('/api/content');
    if(SHAPE(f)){DB=fixCopy(f);cacheDB(DB);runHooks()}
    else{window.BACKEND_EMPTY=1;document.dispatchEvent(new Event('backend'));
      if(!DB){if(window.HOOK_API){offlineState();return}else if(SHAPE(window.SEED)){DB=fixCopy(window.SEED);runHooks()}else showErr('No content loaded. Make sure seed.js is uploaded next to index.html, and config.js has the Apps Script link.')}}
    let me=null;try{me=await jget('/api/me')}catch(e){}
    ME=me&&me.user||null;
  }
  if(ME){$('acct').href=isTeam()?adminHome(ME):'/-/login/';$('acct').title=ME.username}
  loadCart();window.AUTH_DONE=1;renderCheckout();try{renderCart();askCart()}catch(e){}try{askEmailIfNeeded()}catch(e){}document.dispatchEvent(new Event('auth'));
  if(ME)await loadScript('user.js?v=1.7');
  if(isTeam())loadScript('admin.js?v=1.7');
  /* the 3D background is the heaviest file: it loads only after the page is ready and the phone is idle,
     and inside the app only on the home page (store pages stay light and fast) */
  /* 600 KB of three.js for a decoration: it is skipped on phones (where the sea is a strip behind the text),
     on a slow or data-saving connection, and when the visitor asked for less motion */
  const slow=navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||''));
  const noSea=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!quiet&&!slow&&!noSea){const go=()=>loadScript('three.min.js').then(()=>loadScript('scene.js'));
    const idle=()=>('requestIdleCallback' in window)?requestIdleCallback(go,{timeout:2500}):setTimeout(go,600);
    document.readyState==='complete'?idle():addEventListener('load',idle,{once:true})}
})().catch(e=>showErr(e.message));
/* website only: a service worker keeps the site files and the product photos on the device, so the next visit opens at once
   (inside the app the files are already on the phone) */
if(!IN_APP&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* website only: when a finger or the mouse touches a link to one of our pages, the page starts loading before the click */
if(!IN_APP){const done=new Set();const pre=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;let u;try{u=new URL(a.href)}catch(x){return}
  if(u.origin!==location.origin||!/\.html$/.test(u.pathname)||done.has(u.pathname)||u.pathname===location.pathname)return;done.add(u.pathname);const l=document.createElement('link');l.rel='prefetch';l.href=u.pathname;document.head.appendChild(l)};
  document.addEventListener('pointerover',pre,{passive:true});document.addEventListener('touchstart',pre,{passive:true})}
/* notifications: checked every minute while the page is open and right away when you come back to it */
let NPOLL=0;document.addEventListener('auth',()=>{if(!ME||NPOLL)return;NPOLL=1;let last=0;const tick=async()=>{if(document.hidden||Date.now()-last<50000)return;last=Date.now();
  try{const r=await post('/api/account/notifs',{});if(!r.ok)return;const j=await r.json();document.dispatchEvent(new CustomEvent('notifs',{detail:j}))}catch(e){}};
  setInterval(tick,60000);document.addEventListener('visibilitychange',tick);setTimeout(()=>{last=Date.now()},0)});

/* a missing image shows its name instead of a blank space, and the bad path is logged */
document.addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG'||i.dataset.f||i.dataset.keep!==undefined)return;if(!i.dataset.r&&/=w\d+$/.test(i.getAttribute('src')||'')){i.dataset.r=1;i.src=i.getAttribute('src').replace(/=w\d+$/,'');return}if(i.dataset.o&&i.getAttribute('src')!==i.dataset.o){i.src=i.dataset.o;return}i.dataset.f=1;console.warn('Image not found:',i.src);const d=document.createElement('div');d.className='imgfail';d.textContent=i.alt||'';i.replaceWith(d)},true);

/* inside the app, links to our own pages stay inside the app, even when they are written as the full website address
   (for example https://name.github.io/repo/shop or a button link pasted from the browser) */
const OWN_HOSTS=[location.host].concat(window.HOOK_SITE_HOSTS||[]);
document.addEventListener('click',e=>{
  if(!IN_APP||e.defaultPrevented||e.button>0)return;
  const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.hasAttribute('download'))return;
  const raw=a.getAttribute('href');if(!raw||raw[0]==='#'||/^(mailto|tel|sms|whatsapp|intent|geo):/i.test(raw))return;
  let u;try{u=new URL(raw,location.href)}catch(x){return}
  if(!/^https?:$/.test(u.protocol)||OWN_HOSTS.indexOf(u.host)<0)return;
  let pg=u.pathname.replace(/\/+$/,'').split('/').pop()||'index';pg=pg.replace(/\.html$/,'')+'.html';
  if(u.host===location.host&&pg===here&&u.hash&&!u.search)return;
  e.preventDefault();location.href=pg+u.search+u.hash;
});
/* the app shows the same header menu, cart button and pages as the website (the app should look like the site) */
/* the phone's Back button: first it closes what is open on top (cart, a window, a zoomed photo),
   then it goes back one page. The app plugin (@capacitor/app) goes back in the page history and only closes
   the app on the first page. Every popup adds one step to the history, so Back closes it. */
if(IN_APP){
  const stack=[];let fromPop=false;
  const opened=close=>{stack.push(close);history.pushState({hkov:stack.length},'')};
  const closed=close=>{const i=stack.lastIndexOf(close);if(i<0)return;stack.splice(i,1);if(!fromPop&&history.state&&history.state.hkov)history.back()};
  addEventListener('popstate',()=>{const c=stack.pop();if(c){fromPop=true;try{c()}finally{fromPop=false}}});
  /* windows (<dialog>) */
  const sm=HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal=function(){const d=this,was=d.open;sm.apply(d,arguments);if(was)return;
    const c=()=>{if(d.open)d.close()};opened(c);d.addEventListener('close',()=>closed(c),{once:true})};
  /* the cart drawer and the photo viewer */
  const watchOpen=(el,isOpen,close)=>{let on=isOpen(el);new MutationObserver(()=>{const n=isOpen(el);if(n===on)return;on=n;if(n)opened(close);else closed(close)}).observe(el,{attributes:true,attributeFilter:['class','hidden']})};
  watchOpen($('cart'),e=>e.classList.contains('open'),()=>$('cart').classList.remove('open'));
  new MutationObserver((ms,o)=>{const z=document.querySelector('.zoom');if(z){o.disconnect();watchOpen(z,e=>!e.hidden,()=>{z.hidden=true;document.body.style.overflow=''})}}).observe(document.body,{childList:true});
}
/* a small mark in the footer of the Android app, so you can see the new build is installed */
if(IN_APP)setTimeout(()=>{const f=document.querySelector('footer');if(f&&!f.querySelector('.appflag')){const p=document.createElement('p');p.className='appflag';p.textContent='Hook app \u2713';f.appendChild(p)}},0);

/* ---------- right-click and drag on a photo are blocked ----------
   Only image targets are touched, so the browser's own menu still opens on text, in the editor's fields and
   everywhere the admin works, and the photo viewer keeps its clicks. A determined visitor can still reach the
   file through the page source or a screenshot: this closes the ordinary "save image as" path, nothing more. */
(()=>{
  const IMGISH='img,picture,svg,canvas,.pimg,.lapmock,.zlap,.wm,.gal,.pgal';
  document.addEventListener('contextmenu',e=>{
    const t=e.target;
    if(t&&t.nodeType===1&&t.closest(IMGISH))e.preventDefault();
  },true);
  document.addEventListener('dragstart',e=>{
    const t=e.target;
    if(t&&t.nodeType===1&&(t.tagName==='IMG'||t.closest('.pimg,.lapmock,.zlap,.gal')))e.preventDefault();
  },true);
})();

/* ---------- Christmas ----------
   Everything winter is added from here, so no page has to change: a snow canvas behind the content,
   a cap of ice on every heading, and a garland with baubles hanging over the headings of the public pages.
   The orange stays the page's colour: this only adds white, ice blue and a little green and red on top. */
const xmas=()=>{
  /* the normal build has no winter layer: config.js turns it on for the Christmas one */
  if(!window.HOOK_XMAS)return;
  /* app.js runs while the page is still being parsed, so the admin script tag is not in the document yet
     at this point. The check is therefore deferred to DOM ready, and the page name is checked as well,
     so the admin screens never get the snow, the garlands or the tree. */
  const root=document.documentElement;
  /* the panel pages are marked once, near the top of this file, with the same list the panel uses: the winter
     layer never reaches them, so the dashboard and every other admin page keep their normal colours */
  const ADMIN_PAGES=/^(store|orders|dashboard|accounts|coupons|shipping|log|support|finance|stock|portrait|watermark|reviews|requests|storybook)\.html$/;
  const adm=root.classList.contains('adm')||!!document.querySelector('script[src*="admin-ui"]')||ADMIN_PAGES.test((location.pathname.split('/').pop()||'/-/'));
  if(adm)return;
  root.classList.add('xm');
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const main=document.querySelector('main');
  if(!main)return;

  /* ---------- snow ----------
     Two depths on one canvas: small flakes far behind the content, a few big soft ones in front.
     It sits under the text (z-index 0, like the sea), so it never covers a word or a button. */
  const cv=document.createElement('canvas');cv.id='xmsnow';cv.setAttribute('aria-hidden','true');
  document.body.appendChild(cv);
  const cx2=cv.getContext('2d');
  let W=0,H=0,far=[],near=[],raf=0,prev=performance.now();
  const rnd=(a,b)=>a+Math.random()*(b-a);
  /* the flakes come in clearly different sizes, from fine dust to fat soft flakes, and they fall slowly */
  const flake=(near_)=>({x:rnd(-40,W+40),y:rnd(-H,H),r:near_?rnd(2.4,6.4):rnd(.6,2.5),
    vy:near_?rnd(15,29):rnd(7,17),vx:near_?rnd(-8,8):rnd(-12,12),
    a:near_?rnd(.06,.14):rnd(.3,.9),ph:rnd(0,6.28),sw:rnd(.4,1.3),dr:near_?rnd(.4,1):rnd(.15,.5)});
  function sizeSnow(){
    W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio||1);
    cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';
    cx2.setTransform(d,0,0,d,0,0);
    const n=Math.max(60,Math.min(150,Math.round(W*H/13000)));
    far=[];near=[];
    for(let i=0;i<n;i++)far.push(flake(false));
    for(let i=0;i<Math.max(6,Math.round(n/11));i++)near.push(flake(true));
    if(calm)draw(0,0);
  }
  function draw(dt,tm){
    cx2.clearRect(0,0,W,H);
    for(const f of far){
      f.y+=f.vy*dt;f.x+=(f.vx+Math.sin(tm*f.sw+f.ph)*9)*dt;
      if(f.y>H+8){f.y=-8;f.x=rnd(-40,W+40)}if(f.x>W+40)f.x=-40;if(f.x<-40)f.x=W+40;
      cx2.globalAlpha=f.a;cx2.fillStyle='#ffffff';
      cx2.beginPath();cx2.arc(f.x,f.y,f.r,0,6.2832);cx2.fill();
    }
    for(const f of near){
      f.y+=f.vy*dt;f.x+=(f.vx+Math.sin(tm*f.sw+f.ph)*12)*dt;
      if(f.y>H+20){f.y=-20;f.x=rnd(-40,W+40)}if(f.x>W+60)f.x=-60;if(f.x<-60)f.x=W+60;
      const g=cx2.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*2.6);
      g.addColorStop(0,'rgba(255,255,255,'+f.a+')');g.addColorStop(1,'rgba(255,255,255,0)');
      cx2.globalAlpha=1;cx2.fillStyle=g;
      cx2.beginPath();cx2.arc(f.x,f.y,f.r*2.6,0,6.2832);cx2.fill();
    }
    cx2.globalAlpha=1;
  }
  function loop(now){
    const dt=Math.min(.05,(now-prev)/1000);prev=now;
    if(!document.hidden)draw(dt,now/1000);
    raf=requestAnimationFrame(loop);
  }
  sizeSnow();
  addEventListener('resize',sizeSnow,{passive:true});
  if(!calm){raf=requestAnimationFrame(loop);document.addEventListener('visibilitychange',()=>{prev=performance.now()})}

  /* ---------- ice on the words ----------
     Every word of a heading gets a cap of ice resting on its tallest letters. The caps are measured from
     the words themselves, so they follow the line breaks, the language (Arabic or English) and the screen
     width, and they are rebuilt whenever any of those change. */
  const words=el=>{
    const out=[];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())){
      const s=n.nodeValue;if(!s||!s.trim())continue;
      const re=/\S+/g;let m;
      while((m=re.exec(s))){
        let r;try{const rg=document.createRange();rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);r=rg.getBoundingClientRect()}catch(e){continue}
        if(r.width>1&&r.height>1)out.push({x:r.left,y:r.top,w:r.width,t:m[0],n:n,i:m.index,L:m[0].length});
      }
    }
    return out;
  };
  /* how tall the tallest letter of this word is, and where its top sits inside the line */
  const probe=document.createElement('canvas').getContext('2d');
  const glyph=(word,st)=>{
    try{probe.font=(st.fontStyle||'normal')+' '+(st.fontWeight||'400')+' '+st.fontSize+' '+(st.fontFamily||'sans-serif')}catch(e){return null}
    let m;try{m=probe.measureText(word)}catch(e){return null}
    if(!m||!m.width)return null;
    const asc=m.fontBoundingBoxAscent||0,desc=m.fontBoundingBoxDescent||0;
    const fs=parseFloat(st.fontSize)||16,lh=parseFloat(st.lineHeight)||fs*1.2;
    const lead=Math.max(0,(lh-(asc+desc))/2);
    return {h:(m.actualBoundingBoxAscent||asc*.72),top:lead+asc-(m.actualBoundingBoxAscent||asc*.72)};
  };
  let obs=null,timer=0;
  function decorate(){
    if(obs)obs.disconnect();
    /* nothing is drawn on the words any more: no ice, no snow, no garland, no baubles. The falling
       snow in the background and the frozen blocks in the sea are the whole of the Christmas layer. */
    if(obs){obs.takeRecords();obs.observe(main,{childList:true,subtree:true,characterData:true})}
  }
  const later=()=>{clearTimeout(timer);timer=setTimeout(decorate,220)};
  obs=new MutationObserver(later);
  obs.observe(main,{childList:true,subtree:true,characterData:true});
  decorate();
  document.addEventListener('langchange',later);
  addEventListener('resize',later,{passive:true});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(later);
  addEventListener('load',later);
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',xmas,{once:true});
else xmas();
