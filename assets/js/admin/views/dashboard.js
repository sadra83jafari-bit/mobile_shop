window.Views = window.Views || {};
Views.dashboard = {
  render(el) {
    const { esc, num, date, ic, PAY } = UI;
    Shell.setHeader("داشبورد", "به پنل مدیریت فروشگاه خوش آمدید");

    // میانبرها مطابق طرح مرجع؛ مدیریت برندها از منوی اصلی در دسترس است.
    const QUICK = [
      ["plus", "افزودن محصول", "#/products/new", "quick-add"],
      ["cart", "سفارشات", "#/orders", ""],
      ["calc", "حسابداری", "#/accounting", ""],
      ["user", "نظرات مشتریان", "#/reviews", ""],
      ["gear", "تنظیمات", "#/settings", ""],
    ];

    el.innerHTML = `
      <div class="dashboard-page">
        <section class="stats dashboard-stats" id="stats" aria-label="آمار فروشگاه">
          ${Array.from({length:4}, () => '<article class="stat stat-loading"><span></span><b></b><small></small></article>').join('')}
        </section>

        <div class="dashboard-section-head">
          <h2 class="section-title">مدیریت سریع</h2>
        </div>
        <nav class="quick dashboard-quick" aria-label="دسترسی سریع">
          ${QUICK.map(([i, t, h, cls]) => `<a class="${cls}" href="${h}">${ic(i)}<span>${t}</span></a>`).join("")}
        </nav>

        <section class="card dashboard-sales-chart" style="margin:18px 0;padding:20px"><h2 class="section-title">نمودار فروش ۳۰ روز اخیر</h2><div id="salesChart" style="display:flex;align-items:end;gap:6px;min-height:150px;overflow:auto"><span>در حال دریافت نمودار…</span></div></section>
        <div class="bottom dashboard-bottom">
          <section class="dashboard-recent">
            <h2 class="section-title">سفارشات اخیر</h2>
            <div class="orders-box dashboard-orders-box">
              <div class="dashboard-table-wrap">
                <table class="dashboard-orders-table">
                  <thead><tr><th>کد سفارش</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr></thead>
                  <tbody id="rows"><tr><td colspan="5"><div class="empty">در حال دریافت سفارش‌ها...</div></td></tr></tbody>
                </table>
              </div>
              <a class="see-all" href="#/orders">مشاهده همه</a>
            </div>
          </section>

          <section class="dashboard-store-section">
            <h2 class="section-title">اطلاعات فروشگاه</h2>
            <div class="dashboard-store" id="store">
              <div class="info info-loading"></div>
              <div class="info info-loading"></div>
              <div class="info info-loading"></div>
            </div>
          </section>
        </div>
      </div>`;

    const $ = (selector) => el.querySelector(selector);

    API.getStats()
      .then((s = {}) => {
        const values = [
          ["مشتریان", s.customers ?? 0, "کاربر ثبت نام شده"],
          ["تعداد محصولات", s.products ?? 0, "محصول ثبت شده"],
          ["مجموع فروش", s.sales ?? 0, "تومان"],
          ["سفارش ها", s.orders ?? 0, "سفارش ثبت شده"],
        ];
        $("#stats").innerHTML = values.map(([title, value, note]) =>
          `<article class="stat"><h3>${title}</h3><b>${num(value)}</b><small>${note}</small></article>`
        ).join("");
      })
      .catch(() => {
        $("#stats").innerHTML = `<div class="dashboard-load-error">${UI.empty("خطا در دریافت آمار فروشگاه")}</div>`;
      });

    API.getOrders({ limit: 5 })
      .then((result = {}) => {
        const items = Array.isArray(result.items) ? result.items : [];
        $("#rows").innerHTML = items.length
          ? items.map((o = {}) => {
              const [label, cls] = PAY[o.payment_status] || [o.payment_status || "نامشخص", ""];
              const customer = o.customer && o.customer.name ? o.customer.name : "مشتری";
              const products = Array.isArray(o.items) ? o.items : [];
              const amount = products.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0) + (Number(o.shipping_cost) || 0);
              return `<tr>
                <td><a class="dashboard-order-link" href="#/orders/${encodeURIComponent(o.id ?? "")}">#${esc(o.id ?? "—")}</a></td>
                <td>${esc(customer)}</td>
                <td>${num(amount)} تومان</td>
                <td class="${cls}">${esc(label)}</td>
                <td>${esc(date(o.created_at))}</td>
              </tr>`;
            }).join("")
          : `<tr><td colspan="5"><div class="empty">هنوز سفارشی ثبت نشده است</div></td></tr>`;
      })
      .catch(() => {
        $("#rows").innerHTML = `<tr><td colspan="5"><div class="empty">خطا در دریافت سفارش‌ها</div></td></tr>`;
      });


    API.getSalesChart(30).then((items=[]) => {
      const box = $("#salesChart");
      if (!box) return;
      const max = Math.max(1, ...items.map(x => Number(x.total)||0));
      box.innerHTML = items.length ? items.map(x => { const value=Number(x.total)||0; const h=Math.max(4,Math.round(value/max*120)); return `<div title="${esc(x.date)}: ${num(value)} تومان" style="flex:1;min-width:8px;height:${h}px;background:#b97847;border-radius:5px 5px 0 0"></div>`; }).join("") : '<span>در این بازه فروش پرداخت‌شده‌ای ثبت نشده است.</span>';
    }).catch(() => { const box=$("#salesChart"); if(box) box.textContent='دریافت نمودار فروش ناموفق بود.'; });

    API.getStore()
      .then((s = {}) => {
        const rows = [
          ["phone", "شماره تماس", s.phone || "ثبت نشده"],
          ["insta", "اینستاگرام", s.instagram ? "@" + s.instagram : "ثبت نشده"],
          ["pin", "آدرس", s.address || "ثبت نشده"],
        ];
        $("#store").innerHTML = rows.map(([icon, title, value]) =>
          `<div class="info"><span class="dashboard-info-icon">${ic(icon)}</span><div><strong>${title}</strong><span>${esc(value)}</span></div></div>`
        ).join("");
      })
      .catch(() => {
        $("#store").innerHTML = `<div class="dashboard-store-error">${UI.empty("خطا در دریافت اطلاعات فروشگاه")}</div>`;
      });
  },
};
