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

  /* ---------------- پنجره‌ی دسته‌بندی‌ها (با آپلود عکس) ---------------- */
  // منطق و رابط پنجره در views/category-modal.js است.
  function categoryModal(onClose) {
    CategoryModal.open(onClose);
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
        ram: "", storage: "", rams: [], storages: [], cpu: "", battery: "",
        specifications: [],
        colors: [],
        sizes: [],
        sizeDetails: [],
        stock: 1,
        newImages: [],
        imagesChanged: false,
        show_rating: false,
        is_daily_offer: false,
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

    // حافظه داخلی و سایز/مدل دو لیست جدا هستند. در بک‌اند هر ترکیب به‌صورت یک نام واحد
    // (فقط حافظه، فقط سایز، یا «حافظه / سایز») در فیلد sizes ذخیره می‌شود.
    const VARIANT_SEP = " / ";
    const sameText = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
    d.rams = Array.isArray(d.rams) && d.rams.length ? d.rams : String(d.ram || "").split(/[,،|]/).map((x) => x.trim()).filter(Boolean);
    d.storages = Array.isArray(d.storages) && d.storages.length ? d.storages : String(d.storage || "").split(/[,،|]/).map((x) => x.trim()).filter(Boolean);
    // اگر اندازه‌ها قبلاً به‌صورت ترکیب رم/حافظه/سایز ذخیره شده‌اند، فقط بخش سایز را برای فرم جدا کن.
    const optionPrefixCount = (d.rams.length ? 1 : 0) + (d.storages.length ? 1 : 0);
    if (optionPrefixCount && d.sizes.length) {
      const partsList = d.sizes.map(item => String(item).split(" / "));
      const isCombined = partsList.every(parts => parts.length > optionPrefixCount &&
        (!d.rams.length || d.rams.some(value => sameText(value, parts[0]))) &&
        (!d.storages.length || d.storages.some(value => sameText(value, parts[d.rams.length ? 1 : 0]))));
      if (isCombined) d.sizes = [...new Set(partsList.map(parts => parts.slice(optionPrefixCount).join(" / ")))];
    }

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
          ${tagBox("rams", "رم (چند گزینه)", "مثلاً 8GB را وارد کنید و Enter بزنید...")}
          ${tagBox("storages", "حافظه داخلی (چند گزینه)", "مثلاً 256GB را وارد کنید و Enter بزنید...")}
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
            <div class="fld"><b>وضعیت نمایش</b><label class="chk"><input type="checkbox" name="show_in_products" ${d.show_in_products ? "checked" : ""}> نمایش در محصولات</label>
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
    ["specifications", "sizes", "rams", "storages"].forEach(drawTags);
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
        const text = e.target.value.trim();
        if (["sizes", "rams", "storages"].includes(k) && d[k].some((item) => sameText(item, text))) {
          $("#err").textContent = "این مورد قبلاً اضافه شده است.";
          return;
        }
        $("#err").textContent = "";
        d[k].push(text);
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
      const sizeOptions = d.sizes.length ? d.sizes : ["پیش‌فرض"];
      const ramOptions = d.rams.length ? d.rams : [""];
      const storageOptions = d.storages.length ? d.storages : [""];
      const variantOptions = [];
      for (const ramName of ramOptions) for (const storageName of storageOptions) for (const sizeName of sizeOptions) {
        const parts = [ramName, storageName, sizeName].filter(Boolean);
        variantOptions.push({
          name: parts.join(" / "),
          ram_name: ramName || null,
          storage_name: storageName || null,
          base_size_name: sizeName
        });
      }
      const variantNames = variantOptions.map(item => item.name);
      if (!isNew && !variantNames.length) {
        $("#err").textContent = "برای ویرایش، حداقل یک حافظه داخلی یا سایز/مدل باید باقی بماند.";
        return;
      }
      if (variantNames.some((name) => name.length > 40)) {
        $("#err").textContent = "نام هر گزینه (یا ترکیب حافظه / سایز) نباید بیشتر از ۴۰ کاراکتر باشد.";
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
        ram: d.rams[0] || "", storage: d.storages[0] || "", rams: d.rams, storages: d.storages,
        cpu: f.cpu.value.trim(), battery: f.battery.value.trim(),
        // فیلدهای «پیشنهاد روزانه» از ظاهر فرم حذف شده‌اند؛ مقدار قبلی محصول بدون تغییر دوباره ذخیره می‌شود
        is_daily_offer: isNew ? false : !!d.is_daily_offer,
        daily_offer_expire_at: isNew ? "" : String(d.daily_offer_expire_at || ""),
        colors: d.colors,
        sizes: variantOptions.map(option => {
          const previous = d.sizeDetails.find(item => String(item.name) === String(option.name));
          return previous ? { ...previous, ...option, name: option.name, stock: stockValue } : { ...option, name: option.name, stock: stockValue, price_adjust: 0 };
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
