(function () {
  const { esc, num, ic } = UI;
  const toEn = (s) =>
    String(s)
      .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776)
      .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632);
  Views.products = {
    render(el, p) {
      return p.id ? form(el, p.id) : list(el);
    },
  };

  /* ---------------- لیست محصولات ---------------- */
  function list(el) {
    Shell.setHeader("محصولات", "", [["داشبورد", "#/"], ["محصولات"]]);
    const LIMIT = 5,
      st = { q: "", category: "", page: 1 };
    el.innerHTML = `<a class="add-link" href="#/products/new">+ افزودن محصول جدید</a>
      <div class="toolbar"><input type="search" id="q" placeholder="جست و جوی محصول..."><select id="cat"><option value="">انتخاب دسته بندی</option></select>
        <button type="button" class="btn-outline" id="newCat">+ دسته بندی جدید</button></div>
      <div class="orders-box prod-box"><table><thead><tr><th>تصاویر</th><th>نام محصول</th><th>قیمت</th><th>موجودی</th><th>دسته بندی</th><th>عملیات</th></tr></thead>
        <tbody id="rows"></tbody></table></div>
      <div class="pager-row"><small id="count"></small><nav class="pager" id="pager" aria-label="صفحه‌بندی"></nav></div>`;
    const $ = (s) => el.querySelector(s);

    async function fillCats() {
      const cur = $("#cat").value,
        cats = await API.getCategories().catch(() => []);
      $("#cat").innerHTML =
        `<option value="">انتخاب دسته بندی</option>` +
        cats
          .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
          .join("");
      $("#cat").value = cats.some((c) => String(c.id) === cur) ? cur : "";
      st.category = $("#cat").value;
    }
    async function load() {
      try {
        const { items, total } = await API.getProducts({
          q: st.q,
          category: st.category,
          page: st.page,
          limit: LIMIT,
        });
        const pages = Math.max(1, Math.ceil(total / LIMIT));
        $("#rows").innerHTML = items.length
          ? items
              .map(
                (p) => `<tr>
          <td><div class="thumb">${p.images[0] ? `<img src="${esc(API.resolveImageUrl(p.images[0]))}" alt="">` : ""}${p.images.length > 1 ? `<span>+${p.images.length - 1}</span>` : ""}</div></td>
          <td>${esc(p.name)}</td><td>${num(p.price)} تومان</td>
          <td>${p.in_stock ? `<span class="st-paid">${ic("check")} موجود</span>` : '<span class="st-cancelled">ناموجود</span>'}</td>
          <td>${esc(p.category_name)}</td>
          <td><div class="ops"><a class="btn-outline" href="#/products/${p.id}">ویرایش</a><button class="del" data-del="${p.id}" aria-label="حذف">${ic("trash")}</button></div></td></tr>`,
              )
              .join("")
          : `<tr><td colspan="6">${UI.empty("محصولی پیدا نشد")}</td></tr>`;
        $("#count").textContent =
          `نمایش ${num(items.length)} از ${num(total)} محصول`;
        $("#pager").innerHTML = UI.pagination(st.page, pages);
      } catch (e) {
        $("#rows").innerHTML =
          `<tr><td colspan="6">${UI.empty(esc(e?.message || "خطا در دریافت محصولات"))}</td></tr>`;
      }
    }
    let timer;
    $("#q").oninput = (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        st.q = e.target.value.trim();
        st.page = 1;
        load();
      }, 300);
    };
    $("#cat").onchange = (e) => {
      st.category = e.target.value;
      st.page = 1;
      load();
    };
    $("#newCat").onclick = () =>
      categoryModal(async () => {
        await fillCats();
        load();
      });
    el.addEventListener("click", async (e) => {
      const pg = e.target.closest("[data-page]"),
        del = e.target.closest("[data-del]");
      if (pg && !pg.disabled) {
        st.page = Number(pg.dataset.page);
        load();
      }
      if (del && (await UI.confirm("این محصول حذف شود؟"))) {
        try {
          await API.deleteProduct(del.dataset.del);
          load();
        } catch (error) {
          await UI.alert(error?.message || "حذف محصول انجام نشد.", { title: "خطا" });
        }
      }
    });
    fillCats().then(load);
  }

  /* ---------------- پنجره‌ی دسته‌بندی‌ها ---------------- */
  function categoryModal(onClose) {
    const m = document.createElement("div");
    m.className = "modal-back";
    document.body.appendChild(m);
    const close = () => {
      document.removeEventListener("keydown", onKey);
      m.remove();
      onClose();
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    let currentCats = [];
    async function draw(keep = "") {
      const cats = await API.getCategories().catch(() => []);
      currentCats = cats;
      m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="دسته بندی ها">
        <button class="x" data-close aria-label="بستن">${ic("close")}</button>
        <h3 class="red">همه دسته بندی ها</h3>
        <div class="chips">${cats.map((c) => `<span class="chip"><button type="button" class="btn-outline" data-edit-cat="${c.id}">ویرایش</button> ${esc(c.name)} <button data-del="${c.id}" aria-label="حذف ${esc(c.name)}">×</button></span>`).join("") || UI.empty("هنوز دسته بندی ثبت نشده")}</div>
        <h3 class="red">افزودن دسته بندی جدید</h3>
        <label class="fld">نام دسته بندی<input id="cn" value="${esc(keep)}" placeholder="نام دسته بندی را وارد کنید..."></label>
        <button type="button" class="btn-red" id="addCat">افزودن</button></div>`;
      m.querySelector("#cn").focus();
    }
    async function add() {
      const name = m.querySelector("#cn").value.trim();
      if (!name) return;
      try {
        await API.addCategory(name);
        draw();
      } catch (error) {
        await UI.alert(error?.message || "افزودن دسته‌بندی انجام نشد.", { title: "خطا" });
      }
    }
    m.addEventListener("click", async (e) => {
      if (e.target === m || e.target.closest("[data-close]")) return close();
      const edit = e.target.closest("[data-edit-cat]");
      if (edit) {
        const category = currentCats.find(c => String(c.id) === edit.dataset.editCat);
        if (category) {
          const nextName = prompt("نام جدید دسته‌بندی را وارد کنید:", category.name);
          if (nextName && nextName.trim() && nextName.trim() !== category.name) {
            try { await API.updateCategory(category.id, { name: nextName.trim(), slug: category.slug || ('category-' + category.id) }); draw(nextName.trim()); }
            catch (error) { await UI.alert(error.message || "ویرایش دسته‌بندی انجام نشد."); }
          }
        }
        return;
      }
      const d = e.target.closest("[data-del]");
      if (
        d &&
        (await UI.confirm(
          `${d.getAttribute("aria-label")?.replace(/^حذف\s*/, "") || "دسته‌بندی"} حذف شود؟`,
        ))
      ) {
        try {
          await API.deleteCategory(d.dataset.del);
          draw(m.querySelector("#cn").value);
        } catch (error) {
          await UI.alert(error?.message || "حذف دسته‌بندی انجام نشد.", { title: "خطا" });
        }
      }
      if (e.target.id === "addCat") add();
    });
    m.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.id === "cn") add();
    });
    draw();
  }

  /* ---------------- فرم افزودن / ویرایش ---------------- */
  async function form(el, id) {
    const isNew = id === "new";
    Shell.setHeader("محصولات", "", [
      ["داشبورد", "#/"],
      ["محصولات", "#/products"],
      [isNew ? "افزودن محصول" : "ویرایش محصول"],
    ]);
    el.innerHTML = UI.empty("در حال بارگذاری...");
    let cats = [], brands = [],
      d = {
        name: "",
        code: "",
        brand: "",
        brand_id: "",
        category_id: "",
        description: "",
        images: [],
        price: "",
        discount_percent: 0,
        material: "",
        warranty: "",
        ram: "", storage: "", cpu: "", battery: "",
        specifications: [],
        colors: [],
        sizes: [],
        sizeDetails: [],
        stock: 1,
        newImages: [],
        imagesChanged: false,
        show_rating: false,
        show_in_suggestions: false,
        show_in_products: true,
        in_stock: true,
      };
    try {
      [cats, brands] = await Promise.all([API.getCategories(), API.getBrands().catch(() => [])]);
      if (!isNew) d = { ...d, ...(await API.getProduct(id)) };
    } catch (e) {
      el.innerHTML = UI.empty(isNew ? "خطا در بارگذاری فرم" : "محصول پیدا نشد");
      return;
    }
    d.specifications = Array.isArray(d.specifications) ? d.specifications : [];
    d.colors = Array.isArray(d.colors) ? d.colors : [];
    d.sizes = Array.isArray(d.sizes) ? d.sizes : [];
    d.images = Array.isArray(d.images) ? d.images : [];

    const tagBox = (key, label, ph) =>
      `<div class="fld"><b>${label}</b><input data-tag-in="${key}" placeholder="${ph}"><div class="tags" data-tags="${key}"></div></div>`;
    el.innerHTML = `<form id="f" class="product-form" novalidate>
      <section class="card top">
        <div class="fields">
          <label class="fld">نام محصول<input name="name" value="${esc(d.name)}" placeholder="نام محصول را وارد کنید..." required></label>
          <label class="fld">دسته بندی<select name="category_id"><option value="">انتخاب کنید</option>${cats.map((c) => `<option value="${c.id}" ${Number(d.category_id) === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label class="fld">شناسه/آدرس محصول<input name="code" value="${esc(d.code)}" placeholder="در صورت نیاز"></label>
          <label class="fld">برند<select name="brand_id"><option value="">انتخاب برند</option>${brands.map((b) => `<option value="${b.id}" ${Number(d.brand_id) === Number(b.id) ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select></label>
          <label class="fld wide">توضیحات محصول<textarea name="description" rows="6" placeholder="توضیحات محصول را وارد کنید">${esc(d.description)}</textarea></label>
        </div>
        <div class="fld imgs"><b>تصاویر محصول</b>
          <div class="drop" id="drop" tabindex="0" role="button">${ic("upload")}<small>حداکثر حجم 5 مگابایت</small></div>
          <input type="file" id="file" accept="image/*" multiple hidden>
          <div class="thumbs" id="thumbs"></div><button type="button" class="add-img" id="addImg">+افزودن</button></div>
      </section>
      <div class="two">
        <section class="card">
          <label class="fld">جنس / مشخصه<input name="material" value="${esc(d.material || "")}" placeholder="مثلاً فلز"></label>
          <label class="fld">گارانتی<input name="warranty" value="${esc(d.warranty || "")}" placeholder="مثلاً ۱۲ ماه"></label>
          <label class="fld">رم<input name="ram" value="${esc(d.ram || "")}" maxlength="50" placeholder="مثلاً 8GB"></label>
          <label class="fld">حافظه داخلی<input name="storage" value="${esc(d.storage || "")}" maxlength="50" placeholder="مثلاً 256GB"></label>
          <label class="fld">پردازنده<input name="cpu" value="${esc(d.cpu || "")}" maxlength="255" placeholder="مدل پردازنده"></label>
          <label class="fld">باتری<input name="battery" value="${esc(d.battery || "")}" maxlength="100" placeholder="مثلاً 5000 mAh"></label>
          ${tagBox("specifications", "مشخصات", "مثلاً حافظه 256 گیگابایت، رم 8 گیگابایت...")}<small class="field-note">ذخیره دائمی مشخصات فنی به پشتیبانی API و دیتابیس نیاز دارد.</small>
          <div class="fld product-colors"><b>رنگ‌بندی محصول</b><div class="product-color-controls"><label class="product-color-picker-label">انتخاب رنگ<input type="color" id="productColorPicker" value="#000000" aria-label="انتخاب رنگ محصول"></label><label class="product-color-hex-label">کد رنگ<input type="text" id="productColorHex" value="#000000" maxlength="7" placeholder="#000000" dir="ltr" spellcheck="false"></label><button type="button" class="btn-outline" id="addProductColor">افزودن رنگ</button></div><small class="field-note">رنگ واقعی انتخاب‌شده به‌صورت کد HEX ذخیره می‌شود.</small><div class="tags" id="productColorTags"></div></div>
          ${tagBox("sizes", "سایز / مدل", "سایز یا مدل را وارد کنید...")}
        </section>
        <section class="card">
          <div class="pair"><label class="fld">قیمت اصلی (تومان)<input name="price" inputmode="numeric" value="${d.price === "" ? "" : esc(d.price)}" placeholder="مثال"></label>
            <label class="fld">درصد تخفیف<select name="discount_percent">${[0, 5, 10, 15, 20, 25, 30, 40, 50].map((p) => `<option value="${p}" ${Number(d.discount_percent) === p ? "selected" : ""}>${p}%</option>`).join("")}</select></label></div>
          <p class="final" id="final"></p>
          <div class="pair"><div class="fld"><b>نمایش امتیاز</b><label class="chk"><input type="radio" name="show_rating" value="1" ${d.show_rating ? "checked" : ""}> بله</label>
              <label class="chk"><input type="radio" name="show_rating" value="0" ${d.show_rating ? "" : "checked"}> خیر</label></div>
            <div class="fld"><b>وضعیت نمایش</b><label class="chk"><input type="checkbox" name="show_in_products" ${d.show_in_products ? "checked" : ""}> نمایش در محصولات</label><label class="chk"><input type="checkbox" disabled title="این قابلیت در API فعلی پشتیبانی نمی‌شود"> نمایش در پیشنهادها <small>نیازمند API</small></label>
              <small>وضعیت فعال بودن محصول در بک‌اند ذخیره می‌شود.</small></div></div>
          <p class="err" id="err" role="alert"></p>
          <div class="save-row"><label class="fld">موجودی هر مدل / سایز<input name="stock" type="number" min="0" step="1" value="${Number(d.stock || 0)}"></label>
            <button class="btn-red" id="save" type="submit">ذخیره</button></div>
        </section>
      </div></form>`;
    const $ = (s) => el.querySelector(s),
      f = $("#f");

    // تگ‌ها
    const drawTags = (k) => {
      el.querySelector(`[data-tags="${k}"]`).innerHTML = d[k]
        .map(
          (t, i) =>
            `<span class="chip">${esc(t)}<button type="button" data-rmtag="${k}:${i}" aria-label="حذف">×</button></span>`,
        )
        .join("");
    };
    ["specifications", "sizes"].forEach(drawTags);
    const validHex = (value) => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value).trim());
    const drawColors = () => {
      $("#productColorTags").innerHTML = d.colors.map((color, i) => {
        const value = String(color);
        const swatch = validHex(value) ? value : "#e5e5e5";
        return `<span class="chip product-color-chip"><i class="product-color-dot" style="background-color:${esc(swatch)}"></i><span dir="ltr">${esc(value)}</span><button type="button" data-rmcolor="${i}" aria-label="حذف رنگ">×</button></span>`;
      }).join("");
    };
    drawColors();
    const colorPicker = $("#productColorPicker"), colorHex = $("#productColorHex");
    colorPicker.addEventListener("input", () => { colorHex.value = colorPicker.value.toUpperCase(); });
    colorHex.addEventListener("input", () => {
      const value = colorHex.value.trim();
      if (validHex(value) && value.length === 7) colorPicker.value = value;
    });
    const addProductColor = () => {
      const value = colorHex.value.trim().toUpperCase();
      if (!validHex(value) || value.length !== 7) {
        $("#err").textContent = "کد رنگ معتبر نیست؛ یک رنگ انتخاب کنید یا کدی مانند #1A2B3C وارد کنید.";
        colorHex.focus();
        return;
      }
      if (d.colors.some(color => String(color).toUpperCase() === value)) {
        $("#err").textContent = "این رنگ قبلاً اضافه شده است.";
        return;
      }
      if (d.colors.length >= 30) {
        $("#err").textContent = "حداکثر ۳۰ رنگ برای هر محصول قابل ثبت است.";
        return;
      }
      d.colors.push(value);
      $("#err").textContent = "";
      drawColors();
    };
    $("#addProductColor").addEventListener("click", addProductColor);
    colorHex.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addProductColor(); } });
    f.addEventListener("keydown", (e) => {
      const k = e.target.dataset && e.target.dataset.tagIn;
      if (e.key === "Enter") e.preventDefault();
      if (k && e.key === "Enter" && e.target.value.trim()) {
        d[k].push(e.target.value.trim());
        e.target.value = "";
        drawTags(k);
      }
    });
    f.addEventListener("click", (e) => {
      const t = e.target.closest("[data-rmtag]"),
        colorRemove = e.target.closest("[data-rmcolor]"),
        r = e.target.closest("[data-rm-existing]"),
        nr = e.target.closest("[data-rm-new]");
      if (t) {
        const [k, i] = t.dataset.rmtag.split(":");
        d[k].splice(Number(i), 1);
        drawTags(k);
      }
      if (colorRemove) {
        d.colors.splice(Number(colorRemove.dataset.rmcolor), 1);
        drawColors();
      }
      if (r) {
        d.images.splice(Number(r.dataset.rmExisting), 1);
        d.imagesChanged = true;
        drawThumbs();
      }
      if (nr) {
        const item = d.newImages.splice(Number(nr.dataset.rmNew), 1)[0];
        if (item && item.url && item.url.startsWith("blob:")) URL.revokeObjectURL(item.url);
        drawThumbs();
      }
    });

    // تصاویر تا زمان ذخیره محصول در مرورگر پیش‌نمایش داده می‌شوند؛ ارسال فایل‌ها همراه فرم محصول است.
    const drawThumbs = () => {
      const existing = d.images.map((u, i) =>
        `<span class="timg">${u ? `<img src="${esc(API.resolveImageUrl(u))}" alt="">` : ""}<button type="button" data-rm-existing="${i}" aria-label="حذف تصویر">×</button></span>`
      ).join("");
      const pending = d.newImages.map((item, i) =>
        `<span class="timg"><img src="${esc(item.url)}" alt="پیش‌نمایش تصویر"><button type="button" data-rm-new="${i}" aria-label="حذف تصویر">×</button></span>`
      ).join("");
      $("#thumbs").innerHTML = existing + pending;
    };
    async function addFiles(files) {
      for (const file of files) {
        if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
          $("#err").textContent = "فقط تصویر با حجم حداکثر 5 مگابایت مجاز است";
          continue;
        }
        if (d.images.length + d.newImages.length >= 10) {
          $("#err").textContent = "حداکثر ۱۰ تصویر برای هر محصول مجاز است";
          break;
        }
        d.newImages.push({ file, url: URL.createObjectURL(file) });
      }
      drawThumbs();
    }
    drawThumbs();
    const pick = () => $("#file").click();
    $("#drop").onclick = pick;
    $("#addImg").onclick = pick;
    $("#drop").onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    };
    $("#file").onchange = (e) => {
      addFiles([...e.target.files]);
      e.target.value = "";
    };
    $("#drop").ondragover = (e) => e.preventDefault();
    $("#drop").ondrop = (e) => {
      e.preventDefault();
      addFiles([...e.dataTransfer.files]);
    };

    // قیمت نهایی و موجودی
    const price = () => Number(toEn(f.price.value).replace(/\D/g, "")) || 0;
    const refresh = () => {
      const p = price(),
        pc = Number(f.discount_percent.value);
      $("#final").textContent =
        p && pc
          ? `قیمت نهایی: ${num(Math.round((p * (100 - pc)) / 100))} تومان`
          : "";

    };
    f.addEventListener("input", refresh);
    f.addEventListener("change", refresh);
    refresh();

    // ذخیره
    f.onsubmit = async (e) => {
      e.preventDefault();
      const name = f.name.value.trim();
      if (!name) {
        $("#err").textContent = "نام محصول را وارد کنید";
        f.name.focus();
        return;
      }
      if (!price()) {
        $("#err").textContent = "قیمت اصلی را وارد کنید";
        f.price.focus();
        return;
      }
      const discountPercent = Number(f.discount_percent.value);
      const stockValue = Math.max(0, Number(f.stock.value) || 0);
      if (!d.colors.length) {
        $("#err").textContent = "حداقل یک رنگ اضافه کنید؛ بک‌اند محصول بدون رنگ را نمی‌پذیرد.";
        return;
      }
      if (!isNew && !d.sizes.length) {
        $("#err").textContent = "برای ویرایش، حداقل یک سایز/مدل باید باقی بماند.";
        return;
      }
      if (!isNew && d.imagesChanged && !d.images.length && d.newImages.length) {
        $("#err").textContent = "برای جایگزینی همه تصاویر، فعلاً ابتدا تصاویر جدید را در ذخیره بعدی اضافه کنید؛ بک‌اند امکان حذف همه و آپلود هم‌زمان را در یک درخواست فراهم نمی‌کند.";
        return;
      }
      if (price() < 10000) {
        $("#err").textContent = "حداقل قیمت قابل قبول در بک‌اند ۱۰٬۰۰۰ تومان است.";
        f.price.focus();
        return;
      }
      const body = {
        name,
        code: f.code.value.trim(),
        brand_id: f.brand_id.value ? Number(f.brand_id.value) : "",
        category_id: f.category_id.value ? Number(f.category_id.value) : "",
        description: f.description.value.trim(),
        images: d.images,
        imagesChanged: d.imagesChanged,
        __files: d.newImages.map(item => item.file),
        price: price(),
        discount_price: discountPercent ? Math.round(price() * (100 - discountPercent) / 100) : "",
        material: f.material.value.trim(),
        warranty: f.warranty.value.trim(),
        ram: f.ram.value.trim(), storage: f.storage.value.trim(), cpu: f.cpu.value.trim(), battery: f.battery.value.trim(),
        colors: d.colors,
        sizes: d.sizes.map(sizeName => {
          const previous = d.sizeDetails.find(item => String(item.name) === String(sizeName));
          return previous ? { ...previous, name: sizeName, stock: stockValue } : { name: sizeName, stock: stockValue, price_adjust: 0 };
        }),
        stock: stockValue,
        show_rating: f.querySelector("[name=show_rating]:checked").value === "1",
        show_in_products: f.show_in_products.checked,
      };
      $("#save").disabled = true;
      $("#err").textContent = "";
      try {
        await (isNew ? API.createProduct(body) : API.updateProduct(id, body));
        location.hash = "#/products";
      } catch (error) {
        $("#err").textContent = error?.message || "ذخیره انجام نشد، دوباره تلاش کنید";
        $("#save").disabled = false;
      }
    };
  }
})();
