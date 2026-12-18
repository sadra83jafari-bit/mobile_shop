// ابزارهای مشترک — همه‌ی اعداد و تاریخ‌ها با ارقام انگلیسی نمایش داده می‌شوند
window.UI = (function () {
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const num = (n) =>
    new Intl.NumberFormat("en-US").format(n).replace(/,/g, ".");
  const date = (d) =>
    d
      ? new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(d))
      : "—";
  const time = (d) =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(d));
  const ic = (id) => `<svg class="ic"><use href="#i-${id}"/></svg>`;
  // برچسب‌های فارسی کدهای وضعیتی که بکند می‌فرستد
  const PAY = {
    paid: ["پرداخت شده", "st-paid"],
    pending: ["در انتظار پرداخت", "st-pending"],
  };
  const STATUS = {
    new: "جدید",
    confirmed: "تایید شده",
    shipped: "ارسال شده",
    cancelled: "لغو شده",
    completed: "تحویل داده شده",
  };
  const empty = (msg) => `<div class="empty">${msg}</div>`;
  const toggle = (attrs, on, onLabel, offLabel) =>
    `<label class="switch sm"><input type="checkbox" ${attrs} ${on ? "checked" : ""}><span class="track"></span><b class="${on ? "st-paid" : "st-cancelled"}">${on ? onLabel : offLabel}</b></label>`;
  const PH =
    '<svg viewBox="0 0 24 24" class="ph"><path d="M2 19l7-12 7 12zM13 19l4-6.5 5 6.5z"/></svg>';
  const thumb = (url) =>
    `<div class="thumb sm">${url ? `<img src="${esc(url)}" alt="">` : PH}</div>`;
  const pagination = (page, pages) => {
    const nums = [...new Set([1, page - 1, page, page + 1, pages])]
      .filter((n) => n >= 1 && n <= pages)
      .sort((a, b) => a - b);
    return (
      `<button data-page="${page - 1}" ${page <= 1 ? "disabled" : ""} aria-label="قبلی">${ic("next")}</button>` +
      nums
        .map(
          (n, i) =>
            (i && n - nums[i - 1] > 1
              ? '<span class="dots">······</span>'
              : "") +
            `<button data-page="${n}" class="${n === page ? "cur" : ""}" aria-current="${n === page ? "page" : "false"}">${n}</button>`,
        )
        .join("") +
      `<button data-page="${page + 1}" ${page >= pages ? "disabled" : ""} aria-label="بعدی">${ic("prev")}</button>`
    );
  };

  function message({
    title,
    text,
    confirmText,
    cancelText,
    danger = false,
  }) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;
      const overlay = document.createElement("div");
      overlay.className = "modal-back";
      overlay.innerHTML = `<section class="modal ui-message" role="alertdialog" aria-modal="true" aria-labelledby="uiMessageTitle" aria-describedby="uiMessageText">
        <h3 id="uiMessageTitle">${esc(title)}</h3>
        <p id="uiMessageText">${esc(text)}</p>
        <div class="ui-message-actions">${cancelText ? `<button type="button" class="ui-message-cancel">${esc(cancelText)}</button>` : ""}<button type="button" class="btn-red ui-message-accept ${danger ? "danger" : ""}">${esc(confirmText)}</button></div>
      </section>`;
      document.body.appendChild(overlay);
      let settled = false;
      const close = (accepted) => {
        if (settled) return;
        settled = true;
        overlay.removeEventListener("keydown", onKey);
        overlay.remove();
        if (previousFocus && previousFocus.isConnected) previousFocus.focus();
        resolve(accepted);
      };
      const onKey = (event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          close(false);
        }
      };
      overlay.addEventListener("keydown", onKey);
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) close(false);
      });
      overlay.querySelector(".ui-message-accept").onclick = () => close(true);
      const cancel = overlay.querySelector(".ui-message-cancel");
      if (cancel) cancel.onclick = () => close(false);
      (cancel || overlay.querySelector(".ui-message-accept")).focus();
    });
  }

  const confirm = (text, options = {}) =>
    message({
      title: options.title || "تایید عملیات",
      text,
      confirmText: options.confirmText || "حذف",
      cancelText: options.cancelText || "انصراف",
      danger: true,
    });
  const alert = (text, options = {}) =>
    message({
      title: options.title || "پیام",
      text,
      confirmText: options.confirmText || "متوجه شدم",
    });

  // پنجره‌ی فرم ساده: fields = [{name,label,type,value,textarea}]
  function dialog({ title, fields, submit = "ذخیره", onSubmit }) {
    const m = document.createElement("div");
    m.className = "modal-back";
    m.innerHTML = `<form class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><button type="button" class="x" data-close aria-label="بستن">${ic("close")}</button>
      <h3 class="red">${esc(title)}</h3>${fields
        .map(
          (f) =>
            `<label class="fld">${esc(f.label)}${
              f.textarea
                ? `<textarea name="${f.name}" rows="4">${esc(f.value)}</textarea>`
                : `<input name="${f.name}" type="${f.type || "text"}" value="${esc(f.value)}">`
            }</label>`,
        )
        .join("")}
      <p class="err" role="alert"></p><button class="btn-red" type="submit">${esc(submit)}</button></form>`;
    document.body.appendChild(m);
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    const close = () => {
      document.removeEventListener("keydown", onKey);
      m.remove();
    };
    document.addEventListener("keydown", onKey);
    m.addEventListener("click", (e) => {
      if (e.target === m || e.target.closest("[data-close]")) close();
    });
    m.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      const btn = m.querySelector(".btn-red");
      btn.disabled = true;
      try {
        await onSubmit(Object.fromEntries(new FormData(e.target)));
        close();
      } catch (_) {
        m.querySelector(".err").textContent = "انجام نشد، دوباره تلاش کنید";
        btn.disabled = false;
      }
    };
    m.querySelector("input,textarea").focus();
  }
  return {
    esc,
    num,
    date,
    time,
    ic,
    PAY,
    STATUS,
    empty,
    toggle,
    thumb,
    pagination,
    confirm,
    alert,
    dialog,
  };
})();
