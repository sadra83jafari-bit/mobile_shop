// ساخت چارچوب پنل (سایدبار، هدر) با جاوا اسکریپت
window.Shell = (function () {
  const { esc, ic } = UI;
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></symbol>
  <symbol id="i-cart" viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></symbol>
  <symbol id="i-calc" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/></symbol>
  <symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></symbol>
  <symbol id="i-insta" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
  <symbol id="i-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol>
  <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
  <symbol id="i-upload" viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></symbol>
  <symbol id="i-next" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
  <symbol id="i-prev" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></symbol>
  <symbol id="i-cal" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></symbol>
  <symbol id="i-edit" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></symbol>
</svg>`;
  const NAV = [
    ["dashboard", "داشبورد", "#/"],
    ["orders", "سفارشات", "#/orders"],
    ["products", "محصولات", "#/products"],
    ["brands", "برندها", "#/brands"],
    ["reviews", "نظرات مشتریان", "#/reviews"],
    ["users", "کاربران", "#/users"],
    ["accounting", "حسابداری", "#/accounting"],
    ["settings", "تنظیمات", "#/settings"],
    ["logout", "خروج", "#logout"],
  ];

  function mount(root) {
    const view = "";
    root.innerHTML =
      SPRITE +
      `<div class="layout">
      <aside class="sidebar" id="sidebar"><div class="logo">${esc(APP_CONFIG.BRAND || "")}</div><nav class="nav">
        ${NAV.map(([k, t, h]) => `<a href="${h}" data-nav="${k}" class="${k === view ? "active" : ""}">${t}</a>`).join("")}</nav></aside>
      <main class="main"><header class="topbar">
        <button class="menu-btn" id="menuBtn" aria-label="منو">${ic("menu")}</button>
        <div class="title"><h1 id="pageTitle"></h1><p id="pageSub"></p></div>
        <div class="admin"><div class="avatar">${ic("user")}</div><div><strong id="adminName"></strong><span>خوش آمدید</span></div></div>
      </header><div id="view"></div></main></div>`;
    root.querySelector(".nav").addEventListener("click", (e) => {
      if (e.target.dataset.nav === "logout") {
        e.preventDefault();
        localStorage.removeItem(APP_CONFIG.TOKEN_KEY);
        location.replace(APP_CONFIG.LOGIN_URL);
      }
    });
    root.querySelector("#menuBtn").onclick = () =>
      root.querySelector("#sidebar").classList.toggle("open");
    // اسم آخرین بار (کش) فوراً نمایش داده می‌شود تا چشمک نزند؛ بعد مقدار واقعی سرور جایگزین می‌شود
    let cachedName = '';
    try { cachedName = localStorage.getItem('mobile_shop_admin_name') || ''; } catch (_) {}
    setAdminName(cachedName);
    if (typeof API.getMe === 'function') API.getMe()
      .then((m) => { setAdminName(m.name || m.email || ''); })
      .catch((error) => { console.warn('دریافت پروفایل مدیر ناموفق بود:', error); });
    return root.querySelector("#view");
  }
  // crumbs: [[عنوان, لینک?], ...] — اگر نباشد، متن ساده نمایش داده می‌شود
  function setHeader(title, sub, crumbs) {
    document.getElementById("pageTitle").textContent = title;
    document.getElementById("pageSub").innerHTML = crumbs
      ? crumbs
          .map(([t, h]) => (h ? `<a href="${h}">${esc(t)}</a>` : esc(t)))
          .join(" &gt; ")
      : esc(sub || "");
    document.title = title + " | پنل مدیریت فروشگاه";
  }
  function setActive(name) {
    document
      .querySelectorAll("[data-nav]")
      .forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
    document.getElementById("sidebar").classList.remove("open");
  }
  // نمایش (و ذخیره در کش) نام مدیر در بالای پنل
  function setAdminName(name) {
    const value = String(name || '').trim();
    const node = document.getElementById("adminName");
    if (node) node.textContent = value || 'مدیر فروشگاه';
    try { if (value) localStorage.setItem('mobile_shop_admin_name', value); } catch (_) {}
  }
  return { mount, setHeader, setActive, setAdminName };
})();
