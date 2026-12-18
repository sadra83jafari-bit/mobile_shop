/* پنجرهٔ مدیریت دسته‌بندی‌ها (افزودن / ویرایش / حذف) همراه با آپلود عکس
   - کشیدن و رها کردن یا کلیک برای انتخاب فایل، پیش‌نمایش، تغییر و حذف عکس
   - فقط JPG / PNG / WebP تا ۲ مگابایت (همان محدودیت بک‌اند) */
(function () {
  const { esc, ic } = UI;
  const MAX_BYTES = 2 * 1024 * 1024;
  const TYPES = ["image/jpeg", "image/png", "image/webp"];

  function open(onClose) {
    const m = document.createElement("div");
    m.className = "modal-back";
    document.body.appendChild(m);

    let cats = [];
    let editing = null; // دسته‌ای که در حال ویرایش است (null = افزودن)
    let name = "";
    let file = null; // فایل تازه انتخاب‌شده
    let preview = ""; // blob: آدرس پیش‌نمایش فایل تازه
    let removeOld = false; // کاربر عکس فعلی را حذف کرده است
    let busy = false;
    let error = "";
    let ok = "";

    const revoke = () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
      preview = "";
    };
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) close();
    };
    const close = () => {
      revoke();
      document.removeEventListener("keydown", onKey);
      m.remove();
      if (onClose) onClose();
    };
    document.addEventListener("keydown", onKey);

    const currentImage = () => {
      if (file) return preview;
      if (editing && editing.image && !removeOld) return API.categoryImageUrl(editing.image);
      return "";
    };
    const resetForm = () => {
      revoke();
      editing = null;
      name = "";
      file = null;
      removeOld = false;
      error = "";
    };

    function setFile(f) {
      error = "";
      ok = "";
      if (!f) return;
      if (!TYPES.includes(f.type)) {
        error = "فرمت عکس مجاز نیست؛ فقط JPG، PNG یا WebP.";
        return render();
      }
      if (f.size > MAX_BYTES) {
        error = "حجم عکس بیشتر از ۲ مگابایت است.";
        return render();
      }
      revoke();
      file = f;
      preview = URL.createObjectURL(f);
      removeOld = false;
      render();
    }

    function rowHtml(c) {
      const parent = c.parent_id ? cats.find((x) => x.id === Number(c.parent_id)) : null;
      const img = c.image ? API.categoryImageUrl(c.image) : "";
      return `<li class="cat-row ${editing && editing.id === c.id ? "is-editing" : ""}">
        <span class="cat-thumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : esc(String(c.name || "؟").trim().charAt(0))}</span>
        <span class="cat-meta"><b title="${esc(c.name)}">${esc(c.name)}</b>${parent ? `<small>زیرمجموعهٔ ${esc(parent.name)}</small>` : c.image ? "" : "<small>بدون عکس</small>"}</span>
        <span class="cat-ops">
          <button type="button" data-edit-cat="${c.id}" aria-label="ویرایش ${esc(c.name)}" title="ویرایش">${ic("edit")}</button>
          <button type="button" class="del" data-del="${c.id}" aria-label="حذف ${esc(c.name)}" title="حذف">${ic("trash")}</button>
        </span>
      </li>`;
    }

    function dropHtml() {
      const img = currentImage();
      if (img) {
        return `<div class="cat-drop has-img" id="catDrop">
          <img class="cat-preview" src="${esc(img)}" alt="پیش‌نمایش عکس دسته‌بندی">
          <div class="cat-drop-actions">
            <button type="button" data-pick>${ic("upload")} تغییر عکس</button>
            <button type="button" class="danger" data-remove-img>${ic("trash")} حذف عکس</button>
          </div>
        </div>`;
      }
      return `<div class="cat-drop" id="catDrop" tabindex="0" role="button" aria-label="انتخاب عکس دسته‌بندی">
        ${ic("upload")}
        <strong>عکس را اینجا بکشید یا کلیک کنید</strong>
        <small>JPG، PNG یا WebP — حداکثر ۲ مگابایت</small>
      </div>`;
    }

    function render() {
      m.innerHTML = `<div class="modal cat-modal" role="dialog" aria-modal="true" aria-label="دسته‌بندی‌ها">
        <button class="x" data-close aria-label="بستن">${ic("close")}</button>
        <h3 class="red">همه دسته‌بندی‌ها</h3>
        <ul class="cat-list">${cats.map(rowHtml).join("") || `<li class="cat-empty">${UI.empty("هنوز دسته‌بندی ثبت نشده")}</li>`}</ul>
        <div class="cat-form-head">
          <h3 class="red">${editing ? `ویرایش «${esc(editing.name)}»` : "افزودن دسته‌بندی جدید"}</h3>
          ${editing ? `<button type="button" class="cat-cancel" data-cancel-edit>انصراف از ویرایش</button>` : ""}
        </div>
        <label class="fld">نام دسته‌بندی<input id="cn" value="${esc(name)}" maxlength="120" placeholder="نام دسته‌بندی را وارد کنید..." autocomplete="off"></label>
        <div class="fld"><span>عکس دسته‌بندی <small class="cat-opt">(اختیاری)</small></span>${dropHtml()}</div>
        <input type="file" id="catFile" accept="image/jpeg,image/png,image/webp" hidden>
        <p class="cat-msg ${error ? "is-error" : ok ? "is-ok" : ""}" role="alert">${esc(error || ok)}</p>
        <button type="button" class="btn-red" id="saveCat" ${busy ? "disabled" : ""}>${busy ? "در حال ذخیره..." : editing ? "ذخیرهٔ تغییرات" : "افزودن دسته‌بندی"}</button>
      </div>`;
      const input = m.querySelector("#cn");
      if (input && !m.dataset.focused) {
        input.focus();
        m.dataset.focused = "1";
      }
    }

    async function load() {
      cats = await API.getCategories().catch(() => []);
      render();
    }

    async function save() {
      if (busy) return;
      const value = name.trim();
      if (!value) {
        error = "نام دسته‌بندی را وارد کنید.";
        ok = "";
        render();
        m.querySelector("#cn")?.focus();
        return;
      }
      busy = true;
      error = "";
      ok = "";
      render();
      try {
        if (editing) {
          await API.updateCategory(editing.id, {
            name: value,
            slug: editing.slug,
            image: file,
            removeImage: removeOld && !file,
          });
          ok = "تغییرات ذخیره شد.";
        } else {
          await API.addCategory(value, file);
          ok = "دسته‌بندی اضافه شد.";
        }
        resetForm();
        busy = false;
        await load();
      } catch (e) {
        busy = false;
        error = e?.message || "ذخیرهٔ دسته‌بندی انجام نشد.";
        render();
      }
    }

    m.addEventListener("click", async (e) => {
      if (e.target === m || e.target.closest("[data-close]")) return busy ? undefined : close();

      const edit = e.target.closest("[data-edit-cat]");
      if (edit) {
        const category = cats.find((c) => String(c.id) === edit.dataset.editCat);
        if (category) {
          resetForm();
          editing = category;
          name = category.name;
          ok = "";
          render();
          m.querySelector("#cn")?.focus();
        }
        return;
      }
      if (e.target.closest("[data-cancel-edit]")) {
        resetForm();
        ok = "";
        render();
        return;
      }
      const del = e.target.closest("[data-del]");
      if (del) {
        const category = cats.find((c) => String(c.id) === del.dataset.del);
        if (!category) return;
        const label = category.name || "دسته‌بندی";
        if (!(await UI.confirm(`«${label}» حذف شود؟ زیرمجموعه‌های آن هم حذف می‌شوند.`))) return;
        try {
          await API.deleteCategory(category.id);
          if (editing && editing.id === category.id) resetForm();
          error = "";
          ok = "دسته‌بندی حذف شد.";
          await load();
        } catch (err) {
          await UI.alert(err?.message || "حذف دسته‌بندی انجام نشد.", { title: "خطا" });
        }
        return;
      }
      if (e.target.closest("[data-remove-img]")) {
        if (file) {
          revoke();
          file = null;
        } else {
          removeOld = true;
        }
        ok = "";
        render();
        return;
      }
      if (e.target.closest("[data-pick]")) {
        m.querySelector("#catFile").click();
        return;
      }
      const zone = e.target.closest("#catDrop");
      if (zone && !zone.classList.contains("has-img")) {
        m.querySelector("#catFile").click();
        return;
      }
      if (e.target.closest("#saveCat")) save();
    });

    m.addEventListener("change", (e) => {
      if (e.target.id !== "catFile") return;
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      setFile(f);
    });
    m.addEventListener("input", (e) => {
      if (e.target.id === "cn") name = e.target.value;
    });
    m.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.id === "cn") {
        e.preventDefault();
        save();
      }
      if ((e.key === "Enter" || e.key === " ") && e.target.id === "catDrop") {
        e.preventDefault();
        m.querySelector("#catFile").click();
      }
    });
    m.addEventListener("dragover", (e) => {
      const zone = e.target.closest("#catDrop");
      if (!zone) return;
      e.preventDefault();
      zone.classList.add("is-over");
    });
    m.addEventListener("dragleave", (e) => {
      e.target.closest("#catDrop")?.classList.remove("is-over");
    });
    m.addEventListener("drop", (e) => {
      const zone = e.target.closest("#catDrop");
      if (!zone) return;
      e.preventDefault();
      zone.classList.remove("is-over");
      setFile(e.dataTransfer?.files?.[0]);
    });

    render();
    load();
  }

  window.CategoryModal = { open };
})();
