(function () {
  const { esc, num, date, ic, toggle, thumb } = UI;
  Views.reviews = {
    render(el) {
      Shell.setHeader("نظرات مشتریان", "", [
        ["داشبورد", "#/"],
        ["نظرات مشتری"],
      ]);
      const LIMIT = 4;
      let page = 1;
      el.innerHTML = `<div class="orders-box rev-box"><table><thead><tr><th>نظر</th><th>محصول</th><th>مشتری</th><th>تاریخ</th><th>عملیات</th></tr></thead>
      <tbody id="rows"></tbody></table></div><div class="pager-row"><small id="count"></small><nav class="pager" id="pager" aria-label="صفحه‌بندی نظرات"></nav></div>`;
      const rows = el.querySelector("#rows");
      async function load() {
        try {
          const { items, total } = await API.getReviews({ page, limit: LIMIT });
          const pages = Math.max(1, Math.ceil(total / LIMIT));
          if (page > pages) {
            page = pages;
            return load();
          }
          rows.innerHTML = items.length
            ? items
                .map(
                  (r) => `<tr>
          <td class="txt"><span>${esc(r.text)}</span></td>
          <td><div class="prod-cell">${thumb(r.product.image)}<div><b>${esc(r.product.name)}</b><small>کد ${esc(r.product.code)}</small></div></div></td>
          <td>${esc(r.customer.name)}</td><td>${date(r.created_at)}</td>
          <td><div class="ops">${toggle(`data-vis="${r.id}"`, r.visible, "نمایش", "مخفی")}<button class="btn-outline" data-detail="${r.id}" type="button">جزئیات</button><button class="btn-outline" data-detail="${r.id}" type="button">جزئیات</button><button class="del" data-del="${r.id}" aria-label="حذف">${ic("trash")}</button></div></td></tr>`,
                )
                .join("")
            : `<tr><td colspan="5">${UI.empty("نظری ثبت نشده است")}</td></tr>`;
          el.querySelector("#count").textContent =
            `نمایش ${num(items.length)} از ${num(total)} نظر`;
          el.querySelector("#pager").innerHTML = UI.pagination(page, pages);
        } catch (_) {
          rows.innerHTML = `<tr><td colspan="5">${UI.empty("خطا در دریافت نظرات")}</td></tr>`;
          el.querySelector("#count").textContent = "";
          el.querySelector("#pager").innerHTML = "";
        }
      }
      el.addEventListener("click", (e) => {
        const pg = e.target.closest("[data-page]");
        if (pg && !pg.disabled) {
          page = Number(pg.dataset.page);
          load();
        }
      });
      el.addEventListener("change", async (e) => {
        const id = e.target.dataset.vis;
        if (!id) return;
        const on = e.target.checked,
          lbl = e.target.parentNode.querySelector("b");
        try {
          await API.updateReview(id, { visible: on });
          lbl.textContent = on ? "نمایش" : "مخفی";
          lbl.className = on ? "st-paid" : "st-cancelled";
        } catch (_) {
          e.target.checked = !on;
          await UI.alert("تغییر وضعیت نظر انجام نشد.", { title: "خطا" });
        }
      });
      el.addEventListener("click", async (e) => {
        const detail = e.target.closest("[data-detail]");
        if (detail) { try { const r=await API.getReview(detail.dataset.detail); const item=r.data||r; await UI.alert(`نظر: ${item.comment||item.text||"—"}\nامتیاز: ${item.rating||"—"}\nوضعیت: ${item.status||"—"}`, {title:"جزئیات نظر"}); } catch(err) { await UI.alert(err.message||"دریافت جزئیات نظر ناموفق بود."); } }
        const d = e.target.closest("[data-del]");
        if (d && (await UI.confirm("این نظر حذف شود؟"))) {
          try {
            await API.deleteReview(d.dataset.del);
            load();
          } catch (_) {
            await UI.alert("حذف نظر انجام نشد.", { title: "خطا" });
          }
        }
      });
      load();
    },
  };
})();
