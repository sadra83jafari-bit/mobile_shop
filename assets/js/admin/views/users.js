(function () {
  const { esc, num, date, ic, toggle, STATUS } = UI;
  const toEn = (v) =>
    String(v)
      .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776)
      .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632);
  Views.users = {
    render(el, p) {
      return p.id ? detail(el, p.id) : list(el);
    },
  };

  function list(el) {
    Shell.setHeader("کاربران", "نمایش کاربران");
    const LIMIT = 5,
      st = { q: "", filter: "all", page: 1 };
    let fetchedUsers = [];
    el.innerHTML = `<section class="stats three" id="ustats"></section>
      <div class="bar-box"><div class="toolbar"><input type="search" id="q" placeholder="جست و جوی نام/ایمیل..." aria-label="جستجو"><select id="flt" aria-label="فیلتر کاربران">
        <option value="all">همه کاربران</option><option value="active">کاربران فعال</option><option value="inactive">کاربران غیرفعال</option><option value="new">ثبت نام جدید</option></select></div>
      <div class="orders-box"><table><thead><tr><th>نام و نام خانوادگی</th><th>ایمیل</th><th>شماره تماس</th><th>تاریخ ثبت نام</th><th>وضعیت</th><th>عملیات</th></tr></thead>
        <tbody id="rows"></tbody></table></div></div><div class="pager-row"><small id="count"></small><nav class="pager" id="pager" aria-label="صفحه‌بندی کاربران"></nav></div>`;
    const $ = (s) => el.querySelector(s);

    API.getUserStats()
      .then((s) => {
        $("#ustats").innerHTML = [
          ["کل کاربران", s.total, "all"],
          ["کاربران فعال", s.active, "active"],
          ["ثبت نام جدید", s.new, "new"],
        ]
          .map(
            ([t, v, f]) =>
              `<button type="button" class="stat ustat" data-filter="${f}"><h3>${t}</h3><b>${num(v)}</b><small>مشاهده</small></button>`,
          )
          .join("");
      })
      .catch(() => {
        $("#ustats").innerHTML = UI.empty("خطا در دریافت آمار");
      });

    async function load() {
      el.querySelectorAll("[data-filter]").forEach((b) =>
        b.classList.toggle("sel", b.dataset.filter === st.filter),
      );
      $("#rows").style.opacity = ".45";
      try {
        const result = await API.getUsers({ q: st.q, page: 1, limit: 100, is_active: st.filter === "active" ? 1 : st.filter === "inactive" ? 0 : undefined });
        fetchedUsers = result.items || [];
        const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
        const filtered = fetchedUsers.filter(u => {
          if (st.filter === "active") return u.active;
          if (st.filter === "inactive") return !u.active;
          if (st.filter === "new") { const d=new Date(String(u.created_at||'').replace(' ','T')); return !Number.isNaN(d.getTime()) && d >= monthStart; }
          return true;
        });
        const total = filtered.length;
        const pages = Math.max(1, Math.ceil(total / LIMIT));
        if (st.page > pages) st.page = pages;
        const items = filtered.slice((st.page-1)*LIMIT,st.page*LIMIT);
        $("#count").textContent = `نمایش ${num(items.length)} از ${num(total)} کاربر (از ${num(fetchedUsers.length)} کاربر دریافت‌شده)`;
        $("#pager").innerHTML = UI.pagination(st.page, pages);
        $("#rows").innerHTML = items.length
          ? items
              .map(
                (
                  u,
                ) => `<tr><td>${esc(u.name)}</td><td dir="ltr">${esc(u.email)}</td><td>${esc(u.phone)}</td><td>${date(u.created_at)}</td>
          <td>${toggle(`data-act="${u.id}"`, u.active, "فعال", "غیرفعال")}</td>
          <td><div class="ops"><a class="btn-outline" href="#/users/${u.id}">جزئیات</a><button class="del" data-del="${u.id}" aria-label="حذف">${ic("trash")}</button></div></td></tr>`,
              )
              .join("")
          : `<tr><td colspan="6">${UI.empty("کاربری پیدا نشد")}</td></tr>`;
      } catch (_) {
        fetchedUsers = [];
        $("#rows").innerHTML =
          `<tr><td colspan="6">${UI.empty("خطا در دریافت کاربران")}</td></tr>`;
        $("#count").textContent = "";
        $("#pager").innerHTML = "";
      }
      $("#rows").style.opacity = "";
    }
    let timer;
    $("#q").onkeydown = (e) => {
      if (e.key === "Enter") {
        clearTimeout(timer);
        st.q = toEn(e.target.value.trim());
        st.page = 1;
        load();
      }
    };
    $("#q").oninput = (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        st.q = toEn(e.target.value.trim());
        st.page = 1;
        load();
      }, 300);
    };
    $("#flt").onchange = (e) => {
      st.filter = e.target.value;
      st.page = 1;
      load();
    };
    el.addEventListener("click", async (e) => {
      const pg = e.target.closest("[data-page]"),
        f = e.target.closest("[data-filter]"),
        d = e.target.closest("[data-del]");
      if (pg && !pg.disabled) {
        st.page = Number(pg.dataset.page);
        load();
      }
      if (f) {
        st.filter = f.dataset.filter;
        $("#flt").value = st.filter;
        st.page = 1;
        load();
      }
      if (d && (await UI.confirm("این کاربر حذف شود؟"))) {
        try {
          await API.deleteUser(d.dataset.del);
          load();
        } catch (_) {
          await UI.alert("حذف کاربر انجام نشد.", { title: "خطا" });
        }
      }
    });
    el.addEventListener("change", async (e) => {
      const id = e.target.dataset.act;
      if (!id) return;
      const on = e.target.checked,
        lbl = e.target.parentNode.querySelector("b");
      try {
        await API.updateUser(id, { active: on });
        lbl.textContent = on ? "فعال" : "غیرفعال";
        lbl.className = on ? "st-paid" : "st-cancelled";
        const cached = fetchedUsers.find(u => String(u.id) === String(id)); if (cached) cached.active = on;
        load();
      } catch (_) {
        e.target.checked = !on;
        await UI.alert("تغییر وضعیت کاربر انجام نشد.", { title: "خطا" });
      }
    });
    load();
  }

  async function detail(el, id) {
    Shell.setHeader("کاربران", "نمایش کاربران");
    el.innerHTML = UI.empty("در حال بارگذاری...");
    let u;
    try {
      u = await API.getUser(id);
    } catch (_) {
      el.innerHTML = UI.empty("کاربر پیدا نشد");
      return;
    }
    const cell = (i, t, v) =>
      `<div>${ic(i)}<small>${t}</small><b>${esc(v)}</b></div>`;
    const row = (i, t, v, cls = "") =>
      `<p>${ic(i)}<span>${t}:</span><b class="${cls}">${esc(v)}</b></p>`;
    el.innerHTML = `<section class="card profile">
        <div class="avatar big">${ic("user")}</div>
        <div class="who"><h2>${esc(u.name)}</h2><span class="${u.active ? "st-paid" : "st-cancelled"}">${u.active ? "فعال" : "غیرفعال"}</span><small>عضویت از ${date(u.created_at)}</small></div>
        <div class="acts"><button class="btn-shadow" id="edit">${ic("edit")} ویرایش اطلاعات</button></div>
        <div class="strip">${cell("user", "نام و نام خانوادگی", u.name)}${cell("phone", "شماره تماس", u.phone)}${cell("mail", "ایمیل", u.email)}${cell("cal", "تاریخ ثبت نام", date(u.created_at))}</div>
      </section>
      <div class="two">
        <section class="card"><h3 class="sec">اطلاعات بیشتر</h3><div class="kv">
          ${row("user", "نام کامل", u.name)}${row("mail", "ایمیل", u.email)}${row("phone", "شماره تماس", u.phone)}
          ${row("pin", "آدرس", u.address)}${row("gear", "وضعیت حساب", u.active ? "فعال" : "غیرفعال", u.active ? "st-paid" : "st-cancelled")}</div></section>
        <section class="card"><div class="sec-head"><h3 class="sec">آخرین سفارشات</h3><a class="see-all" href="#/orders">مشاهده همه</a></div>
          <div class="orders-box"><table><thead><tr><th>شماره سفارش</th><th>تاریخ سفارش</th><th>وضعیت</th></tr></thead><tbody id="ord"></tbody></table></div></section>
      </div>`;
    const recentOrders = u.recent_orders || [];
    el.querySelector("#ord").innerHTML = recentOrders.length
      ? recentOrders.map(o => `<tr><td>#${esc(o.order_number)}</td><td>${date(o.order_date)}</td><td class="st-paid">${STATUS[o.status] || esc(o.status)}</td></tr>`).join("")
      : `<tr><td colspan="3">${UI.empty("سفارشی ثبت نشده است")}</td></tr>`;

    el.querySelector("#edit").onclick = () =>
      UI.dialog({
        title: "ویرایش اطلاعات",
        onSubmit: async (d) => {
          await API.updateUser(u.id, d);
          detail(el, id);
        },
        fields: [
          ["name", "نام و نام خانوادگی"],
          ["email", "ایمیل", "email"],
          ["phone", "شماره تماس"],
          ["address", "آدرس"],
        ].map(([name, label, type]) => ({
          name,
          label,
          type,
          value: name === "address" ? u.address : (name === "phone" ? u.phone : u[name]),
        })),
      });

  }
})();
