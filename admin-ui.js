/* Shared by every admin page (dashboard, orders, coupons, shipping, store, log, accounts) */
let ST=null,PAGE_PERM='',PAGE_DRAW=null;
const ago=s=>{try{const d=new Date(s);if(!d||isNaN(d))return '';const p=n=>String(n).padStart(2,'0'),h=d.getHours(),h12=h%12||12,AR=(typeof ar==='function')?ar():true;return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' \u00B7 '+p(h12)+':'+p(d.getMinutes())+(h<12?(AR?' \u0635':' AM'):(AR?' \u0645':' PM'))}catch(e){return ''}};
const day=s=>String(s||'').slice(0,10);
const kpi=(n,en,a)=>'<div class="card kpi"><b>'+n+'</b><span class="kl">'+t(en,a)+'</span></div>';
const tbl=(head,rows,cls)=>'<div class="scroll'+(cls?' '+cls:'')+'"><table><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.join('')+'</table></div>';
const empty=(en,a)=>'<p style="opacity:.7">'+t(en,a)+'</p>';
const ORD={new:['new','جديد'],post:['post','مستني تحديد الشحن'],confirmed:['confirmed','مؤكد'],out:['out','خرج للتوصيل'],done:['done','تم'],cancelled:['cancelled','ملغي']};
const CST={active:['Active','شغّال'],disabled:['Disabled','متوقف'],scheduled:['Scheduled','مجدول'],expired:['Expired','انتهى'],'used up':['Used up','خلص عدد الاستخدام']};
const PERM_TXT={
 'dashboard.view':['See the dashboard and statistics','يشوف الداشبورد والإحصائيات'],
 'orders.view':['See orders and invoices','يشوف الطلبات والفواتير'],
 'orders.manage':['Confirm orders, record payments, change status, cancel','يأكد الطلبات ويسجل الدفع ويغيّر الحالة ويلغي'],
 'products.edit':['Add and edit products, courses, stock, shop sections, watermark','يضيف ويعدّل المنتجات والكورسات والمخزون وأقسام المتجر والواترمارك'],
 'stock.manage':['Stock, shortages sheet and watermark','المخزون وورقة النواقص والواترمارك'],
 'reviews.manage':['Customer reviews: approve, delete, and whether writing one needs an account','آراء العملاء: الاعتماد والمسح وهل التقييم لازم تسجيل دخول'],
 'finance.view':['The money page: sales, cost of the goods, expenses and profit','صفحة المالية: المبيعات وتكلفة البضاعة والمصاريف والربح'],
 'finance.edit':['Add, edit and delete expenses and print batches','يضيف ويعدّل ويمسح المصاريف ودفعات الطباعة'],
 'portfolio.edit':['Add and edit projects, clients and portfolio sections','يضيف ويعدّل المشاريع والعملاء وأقسام الأعمال'],
 'content.edit':['Edit page texts, images, social links and contact info','يعدّل نصوص وصور الصفحات والسوشيال وبيانات التواصل'],
 'coupons.manage':['Create and manage coupons and their reports','يعمل ويدير الكوبونات وتقاريرها'],
 'shipping.manage':['Edit governorates and shipping fees','يعدّل المحافظات وتكلفة الشحن'],
 'reports.reply':['Read and reply to problem reports','يقرا بلاغات المشاكل ويردّ عليها'],
 'requests.manage':['Follow custom requests, update their progress and chat with customers','يتابع الطلبات الخاصة ويحدّث تقدمها ويشات مع العملاء'],
 'requests.files':['Download the files customers send with their requests','يقدر ينزّل ملفات الطلبات الخاصة'],
 'accounts.view':['See the accounts list (no changes)','يشوف قايمة الحسابات (من غير تعديل)'],
 'log.view':['See the activity log','يشوف سجل النشاط']};

/* the API shim is defined once, in app.js, so a page that loads admin.js without this file still has it */
/* the numbers every admin page needs take 3-4 s on their own: ask for them the moment the page starts,
   so they arrive while the site boot is still loading instead of after it */
let STATS_REQ=null;
function statsRequest_(){
  if(!STATS_REQ)STATS_REQ=fetch('/api/admin/stats').then(r=>({r:r})).catch(e=>({err:(e&&e.message)?e.message:String(e)}));
  return STATS_REQ;
}
async function loadStats(fresh){
  if(fresh)STATS_REQ=null;
  const got=await statsRequest_();
  if(got.err){ST=null;return {error:got.err}}
  const r=got.r;
  if(r.status===401||r.status===403){location.href='/-/login/';return null}
  if(!r.ok){ST=null;return {error:'HTTP '+r.status}}
  try{ST=await r.json()}catch(e){ST=null;return {error:'Bad response'}}
  return ST;
}
/* a page that could not load says so and gives him a button, instead of sitting on a dead screen */
const escTxt_=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function loadFail_(msg){
  return '<div class="card"><h3>'+t('This page did not load','الصفحة ما حملتش')+'</h3>'
    +'<p>'+t('The site did not answer. Check the connection and try again.','الموقع ما ردّش. اتأكد من النت وجرّب تاني.')+'</p>'
    +'<p style="opacity:.7;font-size:.85rem" dir="ltr">'+escTxt_(msg||'')+'</p>'
    +'<button type="button" class="btn" id="areload">'+t('Try again','جرّب تاني')+'</button></div>';
}
function adminNav(){
  const cur=(location.pathname.replace(/\/+$/,'').split('/').pop()||'index').replace(/\.html$/,'');
  return '<nav class="anav" aria-label="Admin">'+PAGES.filter(p=>can(p[0])).map(p=>'<a href="'+p[1]+'"'+(p[1].replace(/^.*\/([^\/]+)\/$/,'$1')===cur?' class="on" aria-current="page"':'')+'>'+t(p[2],p[3])+'</a>').join('')+'</nav>';
}
/* every admin page starts here: checks the permission, draws the menu, loads the numbers and calls render() */
function adminPage(perm,render,needsStats){
  PAGE_PERM=perm;PAGE_DRAW=render;
  /* the numbers start loading now, next to the site boot, so the page is not two waits in a row */
  if(needsStats!==false)statsRequest_();
  const start=async()=>{
    /* a page opened straight from a link can be drawn a moment before the account has arrived: wait for it
       instead of sending him to the login page on a slow first load */
    for(let i=0;i<16&&!ME;i++)await new Promise(r=>setTimeout(r,250));
    if(!isTeam()){location.href='/-/login/';return}
    if(!can(perm)){$('dash').innerHTML=adminNav()+'<div class="card"><h3>'+t('You do not have access to this page.','معندكش صلاحية للصفحة دي.')+'</h3><p><a class="btn" href="'+adminHome(ME)+'">'+t('Back','رجوع')+'</a></p></div>';return}
    $('dash').innerHTML=adminNav()+'<div class="card aloading" role="status" aria-live="polite"><p style="opacity:.8">'+t('Loading…','بنجهز الصفحة…')+'</p></div>';
    if(needsStats!==false){
      /* if the numbers do not arrive in a reasonable time the page says so and offers a retry, instead of
         sitting on the loading card for ever */
      const st=await Promise.race([loadStats(),new Promise(r=>setTimeout(()=>r({error:'timeout'}),12000))]);
      if(st===null)return;
      if(st&&st.error){
        $('dash').innerHTML=adminNav()+loadFail_(st.error);
        const rb=$('areload');if(rb)rb.onclick=()=>{STATS_REQ=null;start()};
        return;
      }
    }
    draw();
  };
  const draw=()=>{const box=document.createElement('div');box.innerHTML=adminNav();$('dash').replaceChildren(box.firstChild);const body=document.createElement('div');body.id='abody';$('dash').appendChild(body);
    /* a page that throws while drawing says so and offers a retry, instead of leaving an empty screen */
    try{render(body)}catch(e){$('dash').innerHTML=adminNav()+loadFail_((e&&e.message)?e.message:String(e));const rb=$('areload');if(rb)rb.onclick=()=>{STATS_REQ=null;start()}}};
  window.afterSave=async()=>{if(needsStats!==false)await loadStats(true);draw()};
  window.redraw=draw;
  document.addEventListener('langchange',()=>{if(ST||needsStats===false)draw()});
  if(window.AUTH_DONE)start();else document.addEventListener('auth',start,{once:true});
}
const lib=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Could not load '+src));document.head.appendChild(s)});

/* ---------- Excel ---------- */
async function saveXlsx(filename,sheets){
  await lib('vendor/xlsx.mini.min.js');
  const wb=XLSX.utils.book_new();
  sheets.forEach(([name,rows,widths])=>{
    const ws=XLSX.utils.aoa_to_sheet(rows);
    /* a filter arrow on every column of the header row, so he can filter and sort inside Excel */
    const nc=Math.max(1,...rows.map(r=>r.length));
    if(rows.length>1&&nc>=3)ws['!autofilter']={ref:XLSX.utils.encode_range({s:{r:0,c:0},e:{r:rows.length-1,c:nc-1}})};
    if(widths)ws['!cols']=widths.map(w=>({wch:w}));
    ws['!rows']=rows.map((r,i)=>({hpt:i===0?22:18}));
    XLSX.utils.book_append_sheet(wb,ws,name.slice(0,30));
  });
  wb.Workbook={Views:[{RTL:ar()}]};
  XLSX.writeFile(wb,filename);
}

/* ---------- invoice as a PDF (made in the browser, never sent to customers) ---------- */
function invoiceDom(o){
  const ex=o.extra||{},sh=ex.ship,lang=ex.lang||'en',T=(e,a)=>lang==='ar'?a:e,cu=T('EGP','ج.م'),un=u=>({piece:T('piece','قطعة'),meter:T('m','متر'),sheet:T('sheet','ورقة')}[u]||''),al=lang==='ar'?'right':'left',ot=lang==='ar'?'left':'right';
  const ql=i=>(i.pricing==='per'&&i.unit!=='item')?fm(i.q)+' '+un(i.unit):(i.q>1?'× '+i.q:'1'),td='padding:10px 8px;border-bottom:1px solid #e8e6dc;';
  const rows=o.items.map(i=>'<tr><td dir="auto" style="'+td+'text-align:'+al+'">'+esc(i.name)+(i.mat?'<br><small style="color:#888">'+esc(lang==='ar'?(i.mat.ar||i.mat.en):(i.mat.en||i.mat.ar))+'</small>':'')+(i.sku?'<br><small style="color:#888">'+esc(i.sku)+'</small>':'')+'</td><td style="'+td+'text-align:center">'+esc(ql(i))+'</td><td style="'+td+'text-align:center">'+fm(i.price)+'</td><td style="'+td+'text-align:'+ot+'">'+fm(i.q*i.price)+'</td></tr>').join('');
  const sm=(l,v,b)=>'<tr><td colspan="3" style="padding:6px 8px;text-align:'+ot+(b?';font-weight:800;font-size:18px':'')+'">'+l+'</td><td style="padding:6px 8px;text-align:'+ot+(b?';font-weight:800;font-size:18px':'')+'">'+v+'</td></tr>';
  const who=sh?[sh.name,sh.phone,L(sh.regionName)+' - '+sh.address,ex.email].filter(Boolean):[o.user||T('Guest','زائر'),ex.email].filter(Boolean);
  const paid=+ex.paid||0,pay=(o.status==='confirmed'||o.status==='done'||paid>0)?sm(T('Paid','المدفوع'),fm(paid)+' '+cu)+sm(T('Remaining','المتبقي'),fm(o.total-paid)+' '+cu,true):'';
  return '<div style="background:#fe502d;color:#fffdef;padding:26px 36px;display:flex;justify-content:space-between;align-items:center"><img src="logo-cream.png" style="height:46px" alt="Hook"><div style="text-align:'+ot+'"><div style="font-size:26px;font-weight:800">'+T('INVOICE','فاتورة')+'</div><div style="font-size:15px">'+esc(ex.inv||o.id)+'</div></div></div>'
   +'<div style="padding:28px 36px;font-size:14px;line-height:1.7"><div style="display:flex;justify-content:space-between;gap:20px;margin-bottom:22px"><div><b>'+T('Billed to','فاتورة إلى')+'</b><br>'+who.map(x=>esc(x)).join('<br>')+'</div><div style="text-align:'+ot+'"><b>'+T('Date','التاريخ')+'</b><br>'+esc(day(o.at))+'<br><b>'+T('Status','الحالة')+'</b><br>'+esc(T(...(ORD[o.status]||[o.status,o.status])))+'</div></div>'
   +'<table style="width:100%;border-collapse:collapse"><tr style="background:#fdfbee"><th style="'+td+'text-align:'+al+'">'+T('Item','الصنف')+'</th><th style="'+td+'">'+T('Qty','الكمية')+'</th><th style="'+td+'">'+T('Price','السعر')+'</th><th style="'+td+'text-align:'+ot+'">'+T('Total','الإجمالي')+'</th></tr>'+rows
   +sm(T('Subtotal','المجموع'),fm(ex.subtotal!=null?ex.subtotal:o.total)+' '+cu)+(ex.discount?sm(T('Coupon ','كوبون ')+esc((ex.coupon||{}).code||''),'- '+fm(ex.discount)+' '+cu):'')+(sh?sm(T('Shipping','الشحن')+(sh.region==='post'?' ('+(sh.post==='branch'?T('post office pickup','استلام من المكتب'):T('to the door','توصيل للباب'))+')':''),fm(sh.fee)+' '+cu):'')+((ex.extraFee&&+ex.extraFee>0)?sm(ex.extraLabel?((lang==='ar'?(ex.extraLabel.ar||ex.extraLabel.en):(ex.extraLabel.en||ex.extraLabel.ar))):T('Extra fee','رسوم إضافية'),fm(ex.extraFee)+' '+cu):'')+sm(T('Total','الإجمالي'),fm(o.total)+' '+cu,true)+pay+'</table>'
   +'<p style="margin-top:34px;color:#555;font-size:13px">'+T('Thank you for your order.','شكراً لطلبك.')+'<br>'+esc(DB.contact.email)+'</p></div>';
}
async function invoicePdf(o,btn){
  const old=btn.textContent;btn.disabled=true;btn.textContent='...';
  try{
    if(!window.html2canvas)await lib('vendor/html2canvas.min.js');if(!window.jspdf)await lib('vendor/jspdf.umd.min.js');
    const lang=(o.extra&&o.extra.lang)||'en',node=document.createElement('div');
    node.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;color:#1d1d1b;font-family:Rubik,Arial,sans-serif;direction:'+(lang==='ar'?'rtl':'ltr');node.innerHTML=invoiceDom(o);document.body.appendChild(node);
    await new Promise(r=>setTimeout(r,150));const cv=await html2canvas(node,{scale:2,backgroundColor:'#ffffff',useCORS:true});node.remove();
    const pdf=new window.jspdf.jsPDF({unit:'pt',format:'a4'}),W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight(),ih=cv.height*W/cv.width,img=cv.toDataURL('image/jpeg',.92);
    /* the top of every page is kept for a small band: the shop, the invoice number and the page, so a printed
       invoice that runs to two pages never loses who it belongs to */
    const inv=String((o.extra&&o.extra.inv)||o.id||''),band=34,per=H-band;
    const pages=Math.max(1,Math.ceil(ih/per));
    for(let n=0;n<pages;n++){
      if(n)pdf.addPage();
      pdf.addImage(img,'JPEG',0,band-n*per,W,ih);
      pdf.setFillColor(255,255,255);pdf.rect(0,0,W,band,'F');
      pdf.setDrawColor(226,224,214);pdf.setLineWidth(.6);pdf.line(28,band,W-28,band);
      pdf.setFontSize(9);pdf.setTextColor(60);
      pdf.text('Hook  ·  '+inv,W-28,20,{align:'right'});
      if(pages>1)pdf.text(t('Page','صفحة')+' '+(n+1)+' / '+pages,28,20,{align:'left'});
    }
    pdf.save(inv+'.pdf');
  }catch(e){alert(t('Could not make the PDF: ','معرفناش نعمل الـ PDF: ')+e.message)}
  btn.disabled=false;btn.textContent=old;
}

/* ---------- out for delivery: the status changes, and the email only goes if he ticks it ---------- */
function outDialog(o,done){
  const ex=o.extra||{},d=document.createElement('dialog');document.body.appendChild(d);
  d.innerHTML='<form><h3>'+t('Out for delivery','خرج للتوصيل')+' <span dir="ltr">'+esc(ex.inv||'')+'</span></h3>'
   +'<p>'+t('The order becomes out for delivery. Nothing is emailed unless you tick the box.','الطلب هيبقى خرج للتوصيل. مفيش إيميل بيتبعت غير لما تحدد العلامة.')+'</p>'
   +(ex.email?'<label class="chk"><input type="checkbox" name="send"><span>'+t('Email the customer that the order is out for delivery: ','ابعت للعميل إن الطلب خرج للتوصيل على الإيميل: ')+'<b dir="ltr">'+esc(ex.email)+'</b></span></label>'
            :'<p class="msg">'+t('This order has no email, so nothing will be emailed.','الطلب ده من غير إيميل، فمفيش حاجة هتتبعت.')+'</p>')
   +'<p class="msg err" id="om"></p><div class="row"><button class="btn" type="submit">'+t('Save','حفظ')+'</button><button class="btn ghost" type="button" id="oc">'+t('Cancel','إلغاء')+'</button></div></form>';
  const f=d.querySelector('form'),close=()=>{d.close();d.remove()};
  d.querySelector('#oc').onclick=()=>{close();done&&done(false)};
  d.addEventListener('cancel',()=>{d.remove();done&&done(false)});
  f.onsubmit=async e=>{e.preventDefault();
    const send=!!(f.send&&f.send.checked),b=f.querySelector('[type=submit]');b.disabled=true;
    const r=await api('/api/admin/orders/'+o.id,'PATCH',{status:'out',send:send});
    if(r.ok){close();done&&done(true)}else{b.disabled=false;d.querySelector('#om').textContent=errT(r.j.error||'Error')}};
  d.showModal();
}

/* ---------- confirm an order / record a payment ---------- */
function payDialog(o,confirming,done){
  const ex=o.extra||{},d=document.createElement('dialog'),paid0=+ex.paid||0;document.body.appendChild(d);
  d.innerHTML='<form><h3>'+(confirming?t('Confirm the order','تأكيد الطلب'):t('Record a payment','تسجيل دفع'))+' <span dir="ltr">'+esc(ex.inv||'')+'</span></h3>'
   +'<p>'+t('Order total','إجمالي الطلب')+': <b>'+fm(o.total)+' '+cur()+'</b></p>'
   +'<label><span>'+t('Amount paid so far','المبلغ المدفوع لحد دلوقتي')+'</span><input name="paid" type="number" min="0" max="'+o.total+'" step="any" value="'+paid0+'" required></label>'
   +'<p>'+t('Remaining','المتبقي')+': <b id="rem">'+fm(o.total-paid0)+'</b> '+cur()+'</p>'
   +(ex.email?'<label class="chk"><input type="checkbox" name="send" checked><span>'+(confirming?t('The customer gets the confirmation and the invoice by email: ','العميل هيوصله تأكيد الطلب والفاتورة على الإيميل: ')+'<b dir="ltr">'+esc(ex.email)+'</b>':t('Email the updated invoice to ','ابعت الفاتورة المحدّثة على ')+'<b dir="ltr">'+esc(ex.email)+'</b>')+'</span></label>':'<p class="msg">'+t('This order has no email, so nothing will be emailed.','الطلب ده من غير إيميل، فمفيش حاجة هتتبعت.')+'</p>')
   +'<p class="msg err" id="pm"></p><div class="row"><button class="btn" type="submit">'+t('Save','حفظ')+'</button><button class="btn ghost" type="button" id="pc">'+t('Cancel','إلغاء')+'</button></div></form>';
  const f=d.querySelector('form'),inp=f.paid;
  inp.oninput=()=>{d.querySelector('#rem').textContent=fm(Math.max(0,o.total-(+inp.value||0)))};
  const close=()=>{d.close();d.remove()};d.querySelector('#pc').onclick=()=>{close();done&&done(false)};d.addEventListener('cancel',()=>{d.remove();done&&done(false)});
  f.onsubmit=async e=>{e.preventDefault();
    /* the tick decides whether anything is emailed: unticked means no email at all, and the order still confirms */
    const send=!!(f.send&&f.send.checked),body={paid:inp.value,send:send};
    if(confirming)body.status='confirmed';else if(send)body.sendInvoice=true;
    const b=f.querySelector('[type=submit]');b.disabled=true;const r=await api('/api/admin/orders/'+o.id,'PATCH',body);
    if(r.ok){close();done&&done(true)}else{b.disabled=false;$('pm').textContent=errT(r.j.error||'Error')}};
  d.showModal();
}
