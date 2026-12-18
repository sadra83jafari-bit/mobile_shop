(function () {
  window.Views = window.Views || {};
  Views.orders = {
    render(el, p) {
      return p.id ? detail(el, p.id) : list(el);
    },
  };

  const ORDER_TABS = [
    ["all", "همه"],
    ["paid", "پرداخت شده"],
    ["pending", "در انتظار پرداخت"],
    ["completed", "تکمیل"],
  ];
  const orderTotal = (o) => o.items.reduce((s, i) => s + i.price * i.qty, 0);

  function list(el) {
    const { esc, num, date, PAY } = UI;
    Shell.setHeader("سفارشات", "", [["داشبورد", "#/"], ["سفارشات"]]);
    const LIMIT = 5;
    let tab = "all", page = 1, allOrders = [];
    el.innerHTML = `<div class="tabs" id="tabs"></div><div class="orders-box"><table>
    <thead><tr><th>کد سفارش</th><th>مشتری</th><th>مبلغ</th><th>تاریخ ثبت</th><th>وضعیت پرداخت</th><th>عملیات</th></tr></thead>
    <tbody id="rows"></tbody></table></div><div class="pager-row"><small id="count"></small><nav class="pager" id="pager" aria-label="صفحه‌بندی سفارشات"></nav></div>`;
    const rows = el.querySelector("#rows");

    async function load() {
      try {
        // مسیر فعلی بک‌اند در index.php پارامترهای صفحه‌بندی را به تابع سفارش‌ها نمی‌دهد؛
        // بنابراین صفحه‌بندی و فیلتر وضعیت را روی حداکثر ۲۰ سفارش برگشتی انجام می‌دهیم.
        if (!allOrders.length) {
          const result = await API.getOrders({ page: 1, limit: 20 });
          allOrders = result.items || [];
        }
        const filtered = allOrders.filter(o => tab === "all" ||
          (tab === "paid" && o.payment_status === "paid") ||
          (tab === "pending" && ["unpaid", "pending"].includes(o.payment_status)) ||
          (tab === "completed" && o.status === "delivered"));
        const total = filtered.length;
        const counts = {all:allOrders.length,paid:allOrders.filter(x=>x.payment_status==='paid').length,pending:allOrders.filter(x=>['unpaid','pending'].includes(x.payment_status)).length,completed:allOrders.filter(x=>x.status==='delivered').length};
        const items = filtered.slice((page-1)*LIMIT,page*LIMIT);
        const pages = Math.max(1, Math.ceil(total / LIMIT));
        el.querySelector("#tabs").innerHTML = ORDER_TABS.map(
          ([k, t]) =>
            `<button type="button" data-tab="${k}" class="tab ${k === tab ? "active" : ""}">${t} (${num(counts[k] ?? 0)})</button>`,
        ).join("");
        rows.innerHTML = items.length
          ? items
              .map((o) => {
                const [label, cls] = PAY[o.payment_status] || [
                  o.payment_status,
                  "",
                ];
                return `<tr><td>#${o.id}</td><td>${esc(o.customer.name)}</td><td>${num(orderTotal(o) + o.shipping_cost)} تومان</td><td>${date(o.created_at)}</td>
          <td class="${cls}">${label}</td><td><a class="btn-outline" href="#/orders/${o.id}">جزئیات</a></td></tr>`;
              })
              .join("")
          : `<tr><td colspan="6">${UI.empty("سفارشی در این بخش وجود ندارد")}</td></tr>`;
        el.querySelector("#count").textContent =
          `نمایش ${UI.num(items.length)} از ${UI.num(total)} سفارش`;
        el.querySelector("#pager").innerHTML = UI.pagination(page, pages);
      } catch (e) {
        allOrders = [];
        rows.innerHTML = `<tr><td colspan="6">${UI.empty("خطا در دریافت سفارشات")}</td></tr>`;
        el.querySelector("#count").textContent = "";
        el.querySelector("#pager").innerHTML = "";
      }
    }
    el.addEventListener("click", (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) {
        tab = t.dataset.tab;
        page = 1;
        load();
      }
      const pg = e.target.closest("[data-page]");
      if (pg && !pg.disabled) {
        page = Number(pg.dataset.page);
        load();
      }
    });
    load();
  }

  async function detail(el, id) {
    const { esc, num, date, time, ic, PAY, STATUS } = UI;
    Shell.setHeader("سفارشات", "", [
      ["داشبورد", "#/"],
      ["سفارشات", "#/orders"],
      ["جزئیات"],
    ]);
    el.innerHTML = UI.empty("در حال بارگذاری...");
    let o;
    try {
      o = await API.getOrder(id);
    } catch (e) {
      el.innerHTML = UI.empty("سفارش پیدا نشد");
      return;
    }
    const sub = orderTotal(o),
      [payLabel, payCls] = PAY[o.payment_status] || [o.payment_status, ""];
    el.innerHTML = `<section class="order-card">
    <div class="order-head"><span>شماره سفارش: <b class="red">#${o.id}</b></span><span class="${payCls}">${payLabel}</span></div>
    <div class="info-cols">
      <div><h3>اطلاعات مشتری</h3><p>${ic("user")} ${esc(o.customer.name)}</p><p>${ic("phone")} ${esc(o.customer.phone)}</p></div>
      <div><h3>اطلاعات ارسال</h3><p>${ic("pin")} ${esc(o.address)}</p></div>
      <div><h3>اطلاعات سفارش</h3>
        <p>تاریخ ثبت: ${time(o.created_at)} - ${date(o.created_at)}</p><p>روش ارسال: <b>${esc(o.shipping_method)}</b></p>
        <p>وضعیت سفارش: <b class="st-paid">${STATUS[o.status] || esc(o.status)}</b></p>
        <p>تاریخ ارسال: ${o.shipped_at ? date(o.shipped_at) : "—"}</p></div>
    </div>
    <div class="orders-box items-box"><table>
      <thead><tr><th>محصول</th><th>قیمت</th><th>تعداد</th><th>جمع جز</th></tr></thead>
      <tbody>${o.items
        .map(
          (
            i,
          ) => `<tr><td>${esc(i.name)}<br><small>${esc(i.variant)}</small></td><td>${num(i.price)} تومان</td><td>${num(i.qty)}</td>
        <td class="red">${num(i.price * i.qty)} تومان</td></tr>`,
        )
        .join("")}</tbody></table></div>
    <div class="order-foot">
      <div class="status-box"><label for="st">تغییر وضعیت سفارش:</label>
        <select id="st"><option value="" selected disabled>انتخاب عملیات</option>
          <option value="cancelled">لغو سفارش</option>
          <option value="confirmed">تایید سفارش</option>
          <option value="shipped">ارسال سفارش</option>
        </select></div>
      <div class="sum-box"><p><span>جمع جز</span><span>${num(sub)} تومان</span></p><p><span>هزینه ارسال</span><span>${num(o.shipping_cost)} تومان</span></p>
        <p class="total"><span>مبلغ نهایی</span><b>${num(sub + o.shipping_cost)} تومان</b></p></div>
    </div></section>`;
    const set = async (status) => {
      try {
        await API.updateOrderStatus(o.id, status);
        detail(el, id);
      } catch (e) {
        await UI.alert("تغییر وضعیت سفارش انجام نشد.", { title: "خطا" });
      }
    };
    el.querySelector("#st").onchange = (e) => {
      const status = e.target.value;
      e.target.value = "";
      if (status) set(status);
    };
  }
})();
