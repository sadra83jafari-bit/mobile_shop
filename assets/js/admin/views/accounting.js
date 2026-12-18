/* حسابداری؛ صفحات مستقل درآمد و هزینه با استفاده از APIهای فعلی */
(function () {
  const { esc, num, ic } = UI;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  Views.accounting = { render(el, ctx={}) { render(el, ctx.section || 'overview'); } };
  async function render(el, section) {
    const detail = section === 'income' || section === 'expense';
    const title = section === 'income' ? 'درآمدها' : section === 'expense' ? 'هزینه‌ها' : 'حسابداری';
    Shell.setHeader(title, '', [['داشبورد','#/'],['حسابداری','#/accounting'], ...(detail ? [[title]] : [])]);
    el.innerHTML = `<section class="accounting-page">
      ${detail ? `<article class="accounting-total ${section==='income'?'income-total':'expense-total'}"><div><h2>${section==='income'?'کل درآمدها':'کل هزینه‌ها'}</h2><strong id="sectionSum">—</strong></div>${ic('calc')}</article><div class="accounting-section-head"><h2>${title}</h2><div class="accounting-actions"><button type="button" class="accounting-add ${section==='income'?'income-add':'expense-add'}" data-add="${section}">+ افزودن ${section==='income'?'درآمد':'هزینه'}</button>${section==='expense'?'<button type="button" class="accounting-add expense-add" data-add-shipping>+ ثبت هزینه ارسال</button>':''}</div></div>` :
      `<section class="accounting-summary"><article class="accounting-total income-total"><div><h2>کل درآمد</h2><strong id="incomeSum">—</strong></div>${ic('calc')}</article><article class="accounting-total expense-total"><div><h2>کل هزینه‌ها</h2><strong id="expenseSum">—</strong></div>${ic('calc')}</article><article class="accounting-total profit-total"><div><h2>سود خالص</h2><strong id="profitSum">—</strong></div>${ic('check')}</article></section><div class="accounting-shortcuts"><a href="#/accounting/income"><span>درآمدها</span><b>مشاهده درآمدها ←</b></a><a href="#/accounting/expense"><span>هزینه‌ها</span><b>مشاهده هزینه‌ها ←</b></a></div><section class="accounting-shipping-card"><div><h3>هزینه ارسال مشتری</h3><p>این مبلغ برای سفارش‌های جدید مشتریان محاسبه می‌شود؛ سفارش‌های قبلی تغییر نمی‌کنند.</p></div><form id="shippingCostForm"><label class="accounting-field">مبلغ ارسال (تومان)<input id="shippingCostInput" name="shipping_cost" type="number" min="0" step="1" required placeholder="مثلاً ۶۰۰۰۰"></label><button class="btn-red accounting-submit" type="submit">ذخیره هزینه ارسال</button><small id="shippingCostMessage" role="status"></small></form></section><div class="accounting-section-head"><h2>تراکنش‌های اخیر</h2><div class="accounting-actions"><button type="button" class="accounting-add income-add" data-add="income">+ ثبت درآمد</button><button type="button" class="accounting-add expense-add" data-add="expense">+ ثبت هزینه</button><button type="button" class="accounting-add expense-add" data-add-shipping>+ ثبت هزینه ارسال</button></div></div>`}
      <div class="bar-box"><div class="toolbar">${detail?'':`<select id="typeFilter"><option value="">همه تراکنش‌ها</option><option value="income">درآمد</option><option value="expense">هزینه</option><option value="refund">بازپرداخت</option></select>`}<input id="fromDate" type="text" placeholder="از تاریخ (1405-06-01)"><input id="toDate" type="text" placeholder="تا تاریخ (1405-06-30)"><button class="btn-outline" id="applyFilter">اعمال فیلتر</button></div></div><section class="orders-box accounting-table"><table><thead><tr><th>نوع</th><th>عنوان</th><th>مبلغ</th><th>تاریخ</th><th>عملیات</th></tr></thead><tbody id="accountingRows"><tr><td colspan="5">در حال دریافت اطلاعات…</td></tr></tbody></table></section><div class="accounting-note" id="accountingMessage">اطلاعات از API حسابداری دریافت می‌شود.</div>${!detail ? '<section class="accounting-note accounting-report-box"><b>گزارش فروش بازه‌ای</b><p>تاریخ‌ها را شمسی وارد کنید؛ گزارش فقط سفارش‌های پرداخت‌شده را در بازه انتخابی نمایش می‌دهد.</p><div class="toolbar"><input id="reportFrom" type="text" inputmode="numeric" placeholder="از تاریخ (۱۴۰۵-۰۱-۰۱)" aria-label="تاریخ شروع گزارش"><input id="reportTo" type="text" inputmode="numeric" placeholder="تا تاریخ (۱۴۰۵-۰۱-۳۱)" aria-label="تاریخ پایان گزارش"><button class="btn-outline" id="runSalesReport" type="button">دریافت گزارش</button></div><div id="salesReportSummary"></div><div id="salesReportResult" aria-live="polite"></div></section>' : ''}</section>`;
    const $ = q => el.querySelector(q); let rows=[];
    if($('#shippingCostForm')) {
      try { const setting=await API.getSetting('shipping_cost'); const value=setting?.value ?? setting?.data?.value ?? '0'; $('#shippingCostInput').value=String(value); }
      catch(err) { $('#shippingCostMessage').textContent=err.message||'دریافت مبلغ فعلی ارسال ناموفق بود.'; }
      $('#shippingCostForm').onsubmit=async e=>{e.preventDefault();const input=$('#shippingCostInput'),message=$('#shippingCostMessage'),btn=e.currentTarget.querySelector('[type=submit]');const amount=Number(input.value);if(!Number.isSafeInteger(amount)||amount<0||amount>100000000){message.textContent='مبلغ باید عدد صحیح بین صفر تا ۱۰۰٬۰۰۰٬۰۰۰ تومان باشد.';return;}btn.disabled=true;message.textContent='در حال ذخیره…';try{await API.updateShippingCost(amount);message.textContent='هزینه ارسال ذخیره شد و برای سفارش‌های جدید اعمال می‌شود.';}catch(err){message.textContent=err.message||'ذخیره هزینه ارسال ناموفق بود.';}finally{btn.disabled=false;}};
    }
    const money = v => `${num(Number(String(v ?? 0).replace(/[,.]/g,'')))} تومان`;
    async function load() {
      $('#accountingRows').innerHTML='<tr><td colspan="5">در حال دریافت اطلاعات…</td></tr>';
      try {
        const result = await API.getAccountingTransactions({type:detail?section:($('#typeFilter')?.value||''),from_date:$('#fromDate').value.trim(),to_date:$('#toDate').value.trim()});
        rows=result.items || [];
        // مجموع درآمد و هزینه از خود تراکنش‌های حسابداری خوانده می‌شود؛
        // آمار فروش سفارش‌ها به‌تنهایی جایگزین درآمدهای ثبت‌شده نیست.
        const sumByType = type => rows.filter(t=>t.type===type).reduce((sum,t)=>sum+Number(t.amount||0),0);
        const incomeTotal = result.total_income != null ? result.total_income : sumByType('income');
        const expenseTotal = result.total_expense != null ? result.total_expense : sumByType('expense');
        const incomeValue = Number(String(incomeTotal ?? 0).replace(/[,.\s]/g,'')) || 0;
        const expenseValue = Number(String(expenseTotal ?? 0).replace(/[,.\s]/g,'')) || 0;
        if (!detail) { $('#incomeSum').textContent=money(incomeValue); $('#expenseSum').textContent=money(expenseValue); $('#profitSum').textContent=money(incomeValue-expenseValue); }
        if(detail) $('#sectionSum').textContent=money(section==='income'?incomeValue:expenseValue);
        $('#accountingRows').innerHTML=rows.length?rows.map(t=>`<tr><td><span class="accounting-type ${t.type}">${t.type==='income'?'درآمد':t.type==='refund'?'بازپرداخت':'هزینه'}</span></td><td>${esc(t.title)}${t.category_name?`<small class="accounting-row-category">${esc(t.category_name)}</small>`:''}</td><td>${money(t.amount)}</td><td>${esc(t.date)}</td><td><div class="ops"><button class="btn-outline" data-edit="${t.id}">ویرایش</button><button class="del" data-delete="${t.id}" aria-label="حذف">${ic('trash')}</button></div></td></tr>`).join(''):`<tr><td colspan="5">${UI.empty('تراکنشی با این شرایط پیدا نشد')}</td></tr>`;
        $('#accountingMessage').textContent=`${num(rows.length)} تراکنش دریافت شد.`;
      } catch(err) { console.error(err); $('#accountingRows').innerHTML=`<tr><td colspan="5">${UI.empty('دریافت اطلاعات حسابداری ناموفق بود. دسترسی حسابداری و API را بررسی کنید.')}</td></tr>`; $('#accountingMessage').textContent=err.message || 'خطا در ارتباط با سرور'; }
    }
    async function openForm(type, old, shippingExpense=false) {
      const t=old||{type,title:shippingExpense?'هزینه ارسال سفارش‌ها':'',amount:'',date:today()};
      let categories=[];
      if(type==='expense') { try { categories=await API.getExpenseCategories(); } catch(err) { UI.alert(err.message||'دریافت دسته‌های هزینه ناموفق بود.'); return; } }
      const shippingCategory=categories.find(c=>String(c.name||'').includes('حمل و نقل'));
      const selectedCategory=old?.category_id ?? (shippingExpense?shippingCategory?.id:'');
      const overlay=document.createElement('div'); overlay.className='accounting-modal-back';
      overlay.innerHTML=`<form class="accounting-modal" role="dialog" aria-modal="true"><button class="accounting-close" type="button" aria-label="بستن">×</button><h3>${old?'ویرایش تراکنش':type==='income'?'افزودن درآمد':shippingExpense?'ثبت هزینه ارسال':'افزودن هزینه'}</h3><label class="accounting-field">عنوان<input name="title" required maxlength="120" value="${esc(t.title)}"></label><label class="accounting-field">مبلغ (تومان)<input name="amount" required type="number" min="1" step="1" value="${esc(t.amount)}"></label>${type==='expense'?`<label class="accounting-field">دسته هزینه<select name="category_id"><option value="">بدون دسته‌بندی</option>${categories.map(c=>`<option value="${Number(c.id)}" ${String(c.id)===String(selectedCategory)?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:''}<label class="accounting-field">تاریخ<input name="date" required value="${esc(t.date)}" placeholder="1405-06-07"></label>${old?'':`<input type="hidden" name="type" value="${type}">`}<p class="accounting-error" role="alert"></p><button class="btn-red accounting-submit" type="submit">ذخیره</button></form>`;
      document.body.appendChild(overlay); const close=()=>overlay.remove(); overlay.querySelector('.accounting-close').onclick=close; overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
      overlay.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;const data={title:f.elements.title.value.trim(),amount:Number(f.elements.amount.value),date:f.elements.date.value.trim(),type:old?old.type:f.elements.type.value,category_id:f.elements.category_id?.value||''};if(!data.title||!Number.isFinite(data.amount)||data.amount<=0||!data.date){f.querySelector('.accounting-error').textContent='همه فیلدها را با مقدار معتبر تکمیل کنید.';return;}const btn=f.querySelector('[type=submit]');btn.disabled=true;try{if(old)await API.updateAccountingTransaction(old.id,data);else await API.createAccountingTransaction(data);close();await load();}catch(err){f.querySelector('.accounting-error').textContent=err.message||'ذخیره انجام نشد.';btn.disabled=false;}};
    }
    el.addEventListener('click',async e=>{const add=e.target.closest('[data-add]'),shippingAdd=e.target.closest('[data-add-shipping]'),edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(add)await openForm(add.dataset.add);if(shippingAdd)await openForm('expense',null,true);if(edit){try{const detailRecord=await API.getAccountingTransaction(edit.dataset.edit);const raw=detailRecord.transaction||detailRecord.data||detailRecord;const t={...rows.find(x=>String(x.id)===edit.dataset.edit),...raw,id:Number(raw.id),type:raw.type||'expense',title:raw.title||raw.description||'',amount:Number(raw.amount||0),date:raw.transaction_date||raw.date||''};openForm(t.type,t);}catch(err){UI.alert(err.message||'دریافت جزئیات تراکنش ناموفق بود.');}}if(del){const t=rows.find(x=>String(x.id)===del.dataset.delete);if(t&&await UI.confirm(`تراکنش «${t.title}» حذف شود؟`)){try{await API.deleteAccountingTransaction(t.id);await load();}catch(err){UI.alert(err.message||'حذف تراکنش ناموفق بود.');}}}});
    $('#applyFilter').onclick=load;
    if($('#runSalesReport')) $('#runSalesReport').onclick=async()=>{
      const fromInput=$('#reportFrom').value.trim(),toInput=$('#reportTo').value.trim();
      const out=$('#salesReportResult'),summary=$('#salesReportSummary'),btn=$('#runSalesReport');
      const normalizeDigits=value=>String(value).replace(/[۰-۹٠-٩]/g,ch=>{
        const fa='۰۱۲۳۴۵۶۷۸۹', ar='٠١٢٣٤٥٦٧٨٩';
        const index=fa.indexOf(ch); return index>=0?String(index):String(ar.indexOf(ch));
      }).replace(/[/.]/g,'-').trim();
      const toGregorian=value=>{
        const normalized=normalizeDigits(value);
        const match=normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if(!match) throw new Error('تاریخ را با قالب سال-ماه-روز وارد کنید؛ مثال: ۱۴۰۵-۰۱-۱۵');
        const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]);
        if(month<1||month>12||day<1||day>31) throw new Error('تاریخ واردشده معتبر نیست.');
        if(year>=1900&&year<=2200){
          const date=new Date(Date.UTC(year,month-1,day));
          if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day) throw new Error('تاریخ میلادی معتبر نیست.');
          return `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        }
        if(year<1200||year>1600) throw new Error('سال باید شمسی یا میلادی معتبر باشد.');
        if(typeof Intl==='undefined'||!Intl.DateTimeFormat) throw new Error('تبدیل تاریخ شمسی در این مرورگر پشتیبانی نمی‌شود.');
        const formatter=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
        const start=Date.UTC(year+621,2,18);
        for(let offset=0;offset<370;offset++){
          const date=new Date(start+offset*86400000);
          const parts=formatter.formatToParts(date);
          const get=type=>Number(parts.find(part=>part.type===type)?.value);
          if(get('year')===year&&get('month')===month&&get('day')===day){
            return `${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;
          }
        }
        throw new Error('تاریخ شمسی واردشده معتبر نیست.');
      };
      const displayDate=value=>{
        const match=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})/);
        if(!match) return String(value||'—');
        const date=new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3])));
        return new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'UTC'}).format(date);
      };
      if(!fromInput||!toInput){out.textContent='تاریخ شروع و پایان را وارد کنید.';summary.innerHTML='';return;}
      let from,to;
      try{from=toGregorian(fromInput);to=toGregorian(toInput);if(from>to)throw new Error('تاریخ شروع نباید بعد از تاریخ پایان باشد.');}
      catch(error){out.textContent=error.message;summary.innerHTML='';return;}
      btn.disabled=true;btn.textContent='در حال دریافت…';out.textContent='در حال دریافت گزارش…';summary.innerHTML='';
      try{
        const report=await API.getAccountingReport(from,to);
        const data=Array.isArray(report)?report:(Array.isArray(report?.data)?report.data:(Array.isArray(report?.items)?report.items:[]));
        const totalOrders=data.reduce((sum,row)=>sum+Number(row.order_count||0),0);
        const totalSales=data.reduce((sum,row)=>sum+Number(row.total_sales||0),0);
        summary.innerHTML=`<div class="accounting-summary"><article class="accounting-total income-total"><div><h3>تعداد سفارش‌های پرداخت‌شده</h3><strong>${num(totalOrders)}</strong></div>${ic('shopping-bag')}</article><article class="accounting-total profit-total"><div><h3>مجموع فروش</h3><strong>${money(totalSales)}</strong></div>${ic('chart-no-axes-combined')}</article></div>`;
        if(!data.length){
          out.innerHTML='<p class="accounting-note">در این بازه سفارش پرداخت‌شده‌ای پیدا نشد.</p>';
        }else{
          out.innerHTML=`<div class="orders-box accounting-table"><table><thead><tr><th>تاریخ</th><th>تعداد سفارش</th><th>مجموع فروش</th></tr></thead><tbody>${data.map(row=>`<tr><td>${esc(displayDate(row.date))}</td><td>${num(Number(row.order_count||0))}</td><td>${money(row.total_sales)}</td></tr>`).join('')}</tbody><tfoot><tr><th>جمع کل</th><th>${num(totalOrders)}</th><th>${money(totalSales)}</th></tr></tfoot></table></div>`;
        }
      }catch(err){console.error(err);summary.innerHTML='';out.textContent=err.message||'دریافت گزارش ناموفق بود.';}
      finally{btn.disabled=false;btn.textContent='دریافت گزارش';}
    };
    await load();
  }
})();
