/* تنظیمات اطلاعات فروشگاه و رمز عبور */
(function () {
  const fields = [
    ["name", "نام و نام خانوادگی", "مدیر فروشگاه", true],
    ["phone", "شماره تماس", "مثال: 0912...", true],
    ["instagram", "آیدی اینستاگرام", "@ example"],
    ["telegram", "آیدی تلگرام", "@ example"],
    ["rubika", "آیدی روبیکا", "@ example"],
    ["whatsapp", "آیدی واتساپ", "@ example"],
  ];

  Views.settings = {
    render(el) {
      Shell.setHeader("تنظیمات", "مدیریت تنظیم حساب کاربری");
      el.innerHTML = `<section class="settings-page">
        <div class="settings-tabs tabs" role="tablist" aria-label="تنظیمات حساب">
          <button class="tab active" id="accountTab" type="button" role="tab" aria-selected="true" aria-controls="accountPanel" data-settings-tab="account">اطلاعات حساب</button>
          <button class="tab" id="passwordTab" type="button" role="tab" aria-selected="false" aria-controls="passwordPanel" data-settings-tab="password">تغییر رمز عبور</button>
          <button class="tab" id="adminsTab" type="button" role="tab" aria-selected="false" aria-controls="adminsPanel" data-settings-tab="admins">دسترسی ادمین</button>
        </div>
        <div class="settings-panel" id="accountPanel" role="tabpanel" aria-labelledby="accountTab">
          <form class="settings-card" id="settingsForm">
            <div class="settings-fields">${fields
              .map(
                ([name, label, placeholder, required]) =>
                  `<label class="settings-field" for="setting-${name}">${label}<input id="setting-${name}" name="${name}" type="${name === "phone" ? "tel" : "text"}" placeholder="${placeholder}" ${required ? "required" : ""} autocomplete="${name === "name" ? "name" : name === "phone" ? "tel" : "off"}"></label>`,
              )
              .join("")}
              <label class="settings-field settings-wide" for="setting-address">آدرس فروشگاه<textarea id="setting-address" name="address" rows="3" placeholder="آدرس فروشگاه"></textarea></label>
              <label class="settings-field settings-wide" for="setting-neshan">لینک آدرس فروشگاه در نشان<input id="setting-neshan" name="neshan" type="url" dir="ltr" inputmode="url" autocomplete="off" maxlength="500" pattern="https://[^ ]+" title="لینک باید با https:// شروع شود" placeholder="https://nshn.ir/..."><small class="settings-hint">حتما آدرس کپی شده از برنامه را وارد کنید.</small></label>
              <label class="settings-field settings-wide" for="setting-balad">لینک آدرس فروشگاه در بلد<input id="setting-balad" name="balad" type="url" dir="ltr" inputmode="url" autocomplete="off" maxlength="500" pattern="https://[^ ]+" title="لینک باید با https:// شروع شود" placeholder="https://balad.ir/..."><small class="settings-hint">حتما آدرس کپی شده از برنامه را وارد کنید.</small></label>
              <div class="settings-field settings-wide settings-location">
                <span>عکس موقعیت فروشگاه</span>
                <div class="location-uploader">
                  <div class="location-preview" id="locationPreview"><img id="locationPreviewImg" alt="پیش‌نمایش موقعیت فروشگاه" hidden><span class="location-preview-empty" id="locationPreviewEmpty">عکسی انتخاب نشده</span></div>
                  <div class="location-actions">
                    <input type="file" id="setting-location-image" accept="image/jpeg,image/png,image/webp" hidden>
                    <div class="location-buttons">
                      <button class="btn-shadow" type="button" id="locationPick">انتخاب عکس</button>
                      <button class="btn-outline location-remove" type="button" id="locationRemove" hidden>حذف عکس</button>
                    </div>
                    <small class="settings-hint">یک اسکرین‌شات از محل مغازه در نشان یا بلد آپلود کنید. فقط JPG، PNG یا WEBP و حداکثر ۳ مگابایت. عکس با زدن «ذخیره تغییرات» ثبت می‌شود.</small>
                  </div>
                </div>
              </div>
            </div>
            <div class="settings-footer"><p class="settings-status" id="settingsStatus" role="status" aria-live="polite"></p><button class="btn-red" type="submit">ذخیره تغییرات</button></div>
          </form>
          <form class="settings-card" id="adminProfileForm" style="margin-top:18px">
            <h3>پروفایل مدیر</h3>
            <div class="settings-fields">
              <label class="settings-field">نام مدیر<input name="name" required maxlength="60"></label>
              <label class="settings-field">ایمیل مدیر<input name="email" type="email" required dir="ltr"></label>
              <label class="settings-field">شماره موبایل مدیر<input name="mobile" type="tel" required dir="ltr"></label>
            </div>
            <div class="settings-footer"><p class="settings-status" id="adminProfileStatus" role="status" aria-live="polite"></p><button class="btn-red" type="submit">ذخیره پروفایل مدیر</button></div>
          </form>
        </div>
        <div class="settings-panel" id="passwordPanel" role="tabpanel" aria-labelledby="passwordTab" hidden>
          <form class="settings-card" id="passwordForm">
            <div class="settings-fields">
              <label class="settings-field" for="currentPassword">رمز عبور فعلی<input id="currentPassword" name="current_password" type="password" required autocomplete="current-password" placeholder="رمز عبور فعلی را وارد کنید"></label>
              <label class="settings-field" for="newPassword">رمز عبور جدید<input id="newPassword" name="new_password" type="password" required minlength="12" autocomplete="new-password" placeholder="رمز عبور جدید را وارد کنید"></label>
              <label class="settings-field" for="confirmPassword">تکرار رمز عبور جدید<input id="confirmPassword" name="password_confirmation" type="password" required minlength="12" autocomplete="new-password" placeholder="رمز عبور جدید را تکرار کنید"></label>
            </div>
            <div class="settings-footer"><p class="settings-status" id="passwordStatus" role="status" aria-live="polite"></p><button class="btn-red" type="submit">ذخیره تغییرات</button></div>
          </form>
        </div>
        <div class="settings-panel" id="adminsPanel" role="tabpanel" aria-labelledby="adminsTab" hidden>
          <section class="settings-admin-panel">
            <div class="settings-admin-toolbar"><h2>مدیریت دسترسی ادمین‌ها</h2><button class="settings-admin-add" id="addAdmin" type="button">+ افزودن ادمین</button></div>
            <div class="orders-box settings-admin-table"><table><thead><tr><th>#</th><th>نام</th><th>شماره تماس</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody id="adminRows"><tr><td colspan="5">در حال بارگذاری...</td></tr></tbody></table></div>
            <p class="settings-status" id="adminListStatus" role="status" aria-live="polite"></p>
          </section>
        </div>
      </section>`;

      const panels = {
        account: el.querySelector("#accountPanel"),
        password: el.querySelector("#passwordPanel"),
        admins: el.querySelector("#adminsPanel"),
      };
      el.querySelector(".settings-tabs").addEventListener("click", (event) => {
        const tab = event.target.closest("[data-settings-tab]");
        if (!tab) return;
        Object.entries(panels).forEach(([name, panel]) => {
          const selected = name === tab.dataset.settingsTab;
          panel.hidden = !selected;
          const control = el.querySelector(`[data-settings-tab="${name}"]`);
          control.classList.toggle("active", selected);
          control.setAttribute("aria-selected", String(selected));
        });
      });

      const accountForm = el.querySelector("#settingsForm");
      const accountStatus = el.querySelector("#settingsStatus");

      // --- عکس موقعیت فروشگاه ---
      const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
      const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
      const imageInput = el.querySelector("#setting-location-image");
      const previewImg = el.querySelector("#locationPreviewImg");
      const previewEmpty = el.querySelector("#locationPreviewEmpty");
      const removeBtn = el.querySelector("#locationRemove");
      let savedImage = "";       // مسیر عکس ذخیره‌شده روی سرور
      let pendingFile = null;    // عکس تازه‌انتخاب‌شده که هنوز ذخیره نشده
      let removeImage = false;   // درخواست حذف عکس فعلی
      let previewUrl = "";
      function showImage(src) {
        previewImg.hidden = !src;
        previewEmpty.hidden = !!src;
        removeBtn.hidden = !src;
        if (src) previewImg.src = src; else previewImg.removeAttribute("src");
      }
      function setImageStatus(text, isError) {
        accountStatus.textContent = text || "";
        accountStatus.classList.toggle("error", !!isError);
      }
      el.querySelector("#locationPick").addEventListener("click", () => imageInput.click());
      imageInput.addEventListener("change", () => {
        const file = imageInput.files && imageInput.files[0];
        if (!file) return;
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { imageInput.value = ""; setImageStatus("فقط عکس JPG، PNG یا WEBP مجاز است.", true); return; }
        if (file.size > MAX_IMAGE_BYTES) { imageInput.value = ""; setImageStatus("حجم عکس باید حداکثر ۳ مگابایت باشد.", true); return; }
        setImageStatus("");
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(file);
        pendingFile = file; removeImage = false;
        showImage(previewUrl);
      });
      removeBtn.addEventListener("click", () => {
        imageInput.value = ""; pendingFile = null;
        removeImage = !!savedImage;
        showImage("");
      });
      API.getStore()
        .then((data) => {
          fields.forEach(([name]) => {
            accountForm.elements[name].value = data[name] || "";
          });
          accountForm.elements.address.value = data.address || "";
          accountForm.elements.neshan.value = data.neshan || "";
          accountForm.elements.balad.value = data.balad || "";
          savedImage = data.locationImage || "";
          showImage(savedImage ? API.assetUrl(savedImage) : "");
        })
        .catch(() => {
          accountStatus.textContent = "دریافت اطلاعات فروشگاه انجام نشد.";
          accountStatus.classList.add("error");
        });

      accountForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!accountForm.reportValidity()) return;
        const button = accountForm.querySelector('button[type="submit"]');
        button.disabled = true;
        accountStatus.textContent = "";
        accountStatus.classList.remove("error");
        try {
          await API.updateStore(Object.fromEntries(new FormData(accountForm)));
          if (pendingFile) {
            const result = await API.uploadLocationImage(pendingFile);
            savedImage = (result && result.data && result.data.path) || savedImage;
            pendingFile = null; imageInput.value = "";
            showImage(API.assetUrl(savedImage));
          } else if (removeImage) {
            await API.deleteLocationImage();
            savedImage = ""; removeImage = false;
          }
          accountStatus.textContent = "تغییرات ذخیره شد.";
        } catch (error) {
          accountStatus.textContent = (error && error.status === 422 && error.message) || "ذخیره اطلاعات انجام نشد. دوباره تلاش کنید.";
          accountStatus.classList.add("error");
        } finally {
          button.disabled = false;
        }
      });

      const adminProfileForm = el.querySelector("#adminProfileForm");
      const adminProfileStatus = el.querySelector("#adminProfileStatus");
      API.getAdminProfile().then(raw => {
        const profile = raw.admin || raw.profile || raw.data || raw;
        if (profile && profile.name && window.Shell && Shell.setAdminName) Shell.setAdminName(profile.name);
        ["name", "email", "mobile"].forEach(key => { if (adminProfileForm.elements[key]) adminProfileForm.elements[key].value = profile[key] || (key === "mobile" ? profile.phone : "") || ""; });
      }).catch(() => { adminProfileStatus.textContent = "دریافت پروفایل مدیر انجام نشد."; adminProfileStatus.classList.add("error"); });
      adminProfileForm.addEventListener("submit", async event => {
        event.preventDefault(); if (!adminProfileForm.reportValidity()) return;
        const button = adminProfileForm.querySelector('button[type="submit"]'); button.disabled = true;
        adminProfileStatus.textContent = ""; adminProfileStatus.classList.remove("error");
        try {
          await API.updateAdminProfile({ name: adminProfileForm.elements.name.value.trim(), email: adminProfileForm.elements.email.value.trim(), mobile: adminProfileForm.elements.mobile.value.trim() });
          // اسم جدید همان لحظه بالای پنل می‌نشیند و شماره از این به بعد در فوتر سایت هم نمایش داده می‌شود
          if (window.Shell && Shell.setAdminName) Shell.setAdminName(adminProfileForm.elements.name.value);
          try { sessionStorage.removeItem("mobile_shop_site_info_v1"); } catch (_) {}
          adminProfileStatus.textContent = "پروفایل مدیر ذخیره شد.";
        } catch (error) { adminProfileStatus.textContent = error.message || "ذخیره پروفایل مدیر ناموفق بود."; adminProfileStatus.classList.add("error"); }
        finally { button.disabled = false; }
      });

      const passwordForm = el.querySelector("#passwordForm");
      const passwordStatus = el.querySelector("#passwordStatus");
      passwordForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!passwordForm.reportValidity()) return;
        const currentPassword = passwordForm.elements.current_password.value;
        const newPassword = passwordForm.elements.new_password.value;
        if (newPassword === currentPassword) {
          passwordStatus.textContent = "رمز عبور جدید باید با رمز فعلی متفاوت باشد.";
          passwordStatus.classList.add("error");
          return;
        }
        if (newPassword !== passwordForm.elements.password_confirmation.value) {
          passwordStatus.textContent = "تکرار رمز عبور با رمز جدید مطابقت ندارد.";
          passwordStatus.classList.add("error");
          return;
        }
        const button = passwordForm.querySelector('button[type="submit"]');
        button.disabled = true;
        passwordStatus.textContent = "";
        passwordStatus.classList.remove("error");
        try {
          await API.changePassword({
            old_password: currentPassword,
            new_password: newPassword,
          });
          passwordForm.reset();
          passwordStatus.textContent = "رمز عبور با موفقیت تغییر کرد.";
        } catch (_) {
          passwordStatus.textContent = "تغییر رمز عبور انجام نشد. رمز فعلی را بررسی کنید.";
          passwordStatus.classList.add("error");
        } finally {
          button.disabled = false;
        }
      });

      const adminRows = el.querySelector("#adminRows");
      const adminListStatus = el.querySelector("#adminListStatus");
      const permissions = [
        ["dashboard", "داشبورد"],
        ["orders", "سفارشات"],
        ["products", "محصولات"],
        ["reviews", "نظرات مشتری"],
        ["users", "کاربران"],
        ["accounting", "حسابداری"],
        ["settings", "تنظیمات"],
      ];
      let admins = [];

      function drawAdmins() {
        adminRows.innerHTML = admins.length
          ? admins
              .map(
                (admin) => `<tr>
                  <td>${admin.id}</td><td>${UI.esc(admin.name)}</td><td dir="ltr">${UI.esc(admin.phone)}</td>
                  <td class="${admin.active ? "st-paid" : "st-cancelled"}">${admin.active ? "فعال" : "غیرفعال"}</td>
                  <td><div class="ops"><button class="btn-shadow settings-admin-edit" type="button" data-admin-edit="${admin.id}">ویرایش</button><button class="del" type="button" data-admin-delete="${admin.id}" aria-label="حذف ادمین ${UI.esc(admin.name)}">${UI.ic("trash")}</button></div></td>
                </tr>`,
              )
              .join("")
          : `<tr><td colspan="5">${UI.empty("ادمینی ثبت نشده است")}</td></tr>`;
      }

      async function loadAdmins() {
        adminListStatus.textContent = "";
        try {
          const result = await API.getAdmins();
          admins = Array.isArray(result) ? result : (result.items || result.data || []);
          drawAdmins();
        } catch (_) {
          adminRows.innerHTML = `<tr><td colspan="5">${UI.empty("دریافت فهرست ادمین‌ها انجام نشد")}</td></tr>`;
        }
      }

      function openAdminForm(existing) {
        const admin = existing || {
          name: "",
          phone: "",
          permissions: [],
          active: true,
        };
        const overlay = document.createElement("div");
        overlay.className = "modal-back settings-admin-overlay";
        overlay.innerHTML = `<form class="modal settings-admin-modal" role="dialog" aria-modal="true" aria-labelledby="adminFormTitle">
          <button class="x" type="button" data-close aria-label="بستن">${UI.ic("close")}</button>
          <h3 id="adminFormTitle">${existing ? "ویرایش دسترسی ادمین" : "افزودن ادمین"}</h3>
          <div class="settings-admin-pair">
            <label class="settings-admin-field" for="adminFormName">نام و نام خانوادگی<input id="adminFormName" name="name" required maxlength="120" value="${UI.esc(admin.name)}" placeholder="نام ادمین"></label>
            <label class="settings-admin-field" for="adminPhone">شماره تماس<input id="adminPhone" name="phone" type="tel" required maxlength="20" value="${UI.esc(admin.phone)}" placeholder="شماره تماس"></label>
            ${existing ? '' : `<label class="settings-admin-field">ایمیل<input name="email" type="email" required placeholder="admin@example.com"></label><label class="settings-admin-field">رمز عبور<input name="password" type="password" required minlength="12" autocomplete="new-password" placeholder="حداقل ۱۲ کاراکتر، حروف بزرگ و کوچک، عدد و نماد"></label>`}
          </div>
          <fieldset class="settings-admin-options"><legend>دسترسی‌ها</legend><div class="settings-admin-permissions">${permissions
            .map(
              ([key, label]) =>
                `<label><input type="checkbox" name="permissions" value="${key}" ${(admin.permissions || []).includes(key) ? "checked" : ""}><span>${label}</span></label>`,
            )
            .join("")}</div></fieldset>
          <fieldset class="settings-admin-options settings-admin-account"><legend>وضعیت حساب</legend><div class="settings-admin-status-options">
            <label><input type="radio" name="active" value="true" ${admin.active ? "checked" : ""}>فعال</label>
            <label><input type="radio" name="active" value="false" ${admin.active ? "" : "checked"}>غیرفعال</label>
          </div></fieldset>
          <p class="err" id="adminFormError" role="alert"></p><button class="btn-red" type="submit">${existing ? "ذخیره تغییرات" : "افزودن"}</button>
        </form>`;
        document.body.appendChild(overlay);
        const form = overlay.querySelector("form");
        const close = () => {
          document.removeEventListener("keydown", onKey);
          overlay.remove();
        };
        const onKey = (event) => {
          if (event.key === "Escape") close();
        };
        document.addEventListener("keydown", onKey);
        overlay.addEventListener("click", (event) => {
          if (event.target === overlay || event.target.closest("[data-close]")) close();
        });
        form.elements.name.focus();
        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          if (!form.reportValidity()) return;
          const selectedPermissions = new FormData(form).getAll("permissions");
          const error = overlay.querySelector("#adminFormError");
          if (!selectedPermissions.length) {
            error.textContent = "حداقل یک دسترسی را انتخاب کنید.";
            return;
          }
          const submit = form.querySelector('button[type="submit"]');
          submit.disabled = true;
          error.textContent = "";
          try {
            const data = {
              name: form.elements.name.value.trim(),
              phone: form.elements.phone.value.trim(),
              permissions: selectedPermissions,
              active: form.elements.active.value === "true",
              ...(existing ? {} : { email: form.elements.email.value.trim(), password: form.elements.password.value }),
            };
            if (existing) await API.updateAdmin(existing.id, data);
            else await API.createAdmin(data);
            close();
            await loadAdmins();
          } catch (_) {
            error.textContent = "ذخیره ادمین انجام نشد. دوباره تلاش کنید.";
            submit.disabled = false;
          }
        });
      }

      el.querySelector("#addAdmin").addEventListener("click", () => openAdminForm());
      el.querySelector("#adminsPanel").addEventListener("click", async (event) => {
        const edit = event.target.closest("[data-admin-edit]");
        const remove = event.target.closest("[data-admin-delete]");
        if (edit) {
          const admin = admins.find((item) => String(item.id) === edit.dataset.adminEdit);
          if (admin) openAdminForm(admin);
        }
        if (remove) {
          const admin = admins.find((item) => String(item.id) === remove.dataset.adminDelete);
          if (
            !admin ||
            !(await UI.confirm(`دسترسی ادمین «${admin.name}» حذف شود؟`))
          )
            return;
          try {
            await API.deleteAdmin(admin.id);
            await loadAdmins();
          } catch (_) {
            adminListStatus.textContent = "حذف ادمین انجام نشد.";
            adminListStatus.classList.add("error");
          }
        }
      });
      loadAdmins();
    },
  };
})();