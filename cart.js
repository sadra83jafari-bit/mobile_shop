const shopingbtn = document.querySelector(".invoice-Button");
const Shoppingcart = document.querySelector(".Shopping-cart");
const Favoritessection = document.getElementById("Favorites-section");
const form = document.querySelector(".form");
const formbtn = document.querySelector(".form-btn");
const Checkout = document.querySelector(".Checkout");

const nomberone = document.querySelector(".One");
const nombertwo = document.querySelector(".Two");
const numberthree = document.querySelector(".Three");

const nameError = document.getElementById("name-error");  
const numberError = document.getElementById("nomber-error");  
const locationError = document.getElementById("location-error");  
const postalcodeError = document.getElementById("PostalCode-error"); 



// تبدیل مقدار ظرفیت به متن؛ از نمایش [object Object] جلوگیری می‌کند.
function formatMemoryValue(value) {
    if (value === null || value === undefined || value === "") return "—";

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    if (Array.isArray(value)) {
        return value.map(formatMemoryValue).filter(Boolean).join("، ") || "—";
    }

    if (typeof value === "object") {
        const preferredKeys = [
            "size_name", "memory", "capacity", "value",
            "name", "title", "label", "size", "description"
        ];

        for (const key of preferredKeys) {
            if (value[key] !== undefined && value[key] !== null && value[key] !== "") {
                return formatMemoryValue(value[key]);
            }
        }

        // اگر ساختار آبجکت متفاوت بود، فقط مقادیر ساده را نمایش بده.
        const primitiveValues = Object.values(value)
            .filter(item => ["string", "number"].includes(typeof item) && String(item).trim() !== "");
        return primitiveValues.length ? primitiveValues.join("، ") : "—";
    }

    return "—";
}

function createCartCard(product) {

    const card = document.createElement("div");
    card.classList.add("total-Products");

    const colorNames = {
        red: "قرمز", white: "سفید", blue: "آبی", black: "مشکی", green: "سبز",
        yellow: "زرد", orange: "نارنجی", purple: "بنفش", pink: "صورتی",
        gray: "خاکستری", grey: "خاکستری", silver: "نقره‌ای", gold: "طلایی",
        navy: "سرمه‌ای", brown: "قهوه‌ای",
        "قرمز": "قرمز", "سفید": "سفید", "آبی": "آبی", "مشکی": "مشکی",
        "سبز": "سبز", "زرد": "زرد", "نارنجی": "نارنجی", "بنفش": "بنفش",
        "صورتی": "صورتی", "خاکستری": "خاکستری", "نقره‌ای": "نقره‌ای",
        "طلایی": "طلایی", "سرمه‌ای": "سرمه‌ای", "قهوه‌ای": "قهوه‌ای"
    };
    const colorHex = {
        red: "#ff0000", white: "#ffffff", blue: "#0000ff", black: "#000000", green: "#008000",
        yellow: "#ffd600", orange: "#ff8800", purple: "#8e44ad", pink: "#ff69b4",
        gray: "#808080", grey: "#808080", silver: "#c0c0c0", gold: "#d4af37",
        navy: "#001f5b", brown: "#8b4513",
        "قرمز": "#ff0000", "سفید": "#ffffff", "آبی": "#0000ff", "مشکی": "#000000",
        "سبز": "#008000", "زرد": "#ffd600", "نارنجی": "#ff8800", "بنفش": "#8e44ad",
        "صورتی": "#ff69b4", "خاکستری": "#808080", "نقره‌ای": "#c0c0c0",
        "طلایی": "#d4af37", "سرمه‌ای": "#001f5b", "قهوه‌ای": "#8b4513"
    };
    const colorValue = String(product.color || "").trim();
    const swatchColor = colorHex[colorValue.toLowerCase()] || colorHex[colorValue] || (/^(#[0-9a-f]{3,8}|rgb|hsl)/i.test(colorValue) ? colorValue : "#e5e5e5");
    const colorLabel = colorNames[colorValue.toLowerCase()] || colorNames[colorValue] || colorValue || "انتخاب نشده";

    const img = document.createElement("img");

    img.src = product.image;
    img.alt = product.name;

    const order = document.createElement("div");
    order.classList.add("order");

    const name = document.createElement("span");
    name.classList.add("order-name");
    name.textContent = product.name;

    const info = document.createElement("div");  
    info.classList.add("order-info");  

   const ram = document.createElement("span");  
   ram.textContent = "رم 8 گیگابایت /";  
  
   const memory = document.createElement("span");  
   memory.textContent = "ظرفیت " + formatMemoryValue(product.memory);  
  
   const sim = document.createElement("span");  
   sim.textContent = "/ دو سیمکارت";  
  
   info.append(ram, memory, sim);

    const price = document.createElement("span");
    price.classList.add("order-price");

    const colorBox = document.createElement("div");
    colorBox.classList.add("order-box-color");

    const colorCircle = document.createElement("div");
    colorCircle.classList.add("order-color");
    colorCircle.style.backgroundColor = swatchColor;
    colorCircle.title = colorLabel;

    const colorText = document.createElement("span");
    colorText.classList.add("color-text");
    colorText.textContent = "رنگ " + colorLabel;

    colorBox.append(colorCircle, colorText);

    order.append(name, info, price, colorBox);

    const removeBox = document.createElement("button");
    removeBox.type = "button";
    removeBox.classList.add("order-Remove");
    removeBox.setAttribute("aria-label", "حذف محصول از سبد خرید");

    const trashIcon = document.createElement("i");
    trashIcon.classList.add("bi", "bi-trash");

    removeBox.appendChild(trashIcon);

    const qtyButton = document.createElement("button");
    qtyButton.classList.add("order-btn");
    qtyButton.type = "button";

    const minusIcon = document.createElement("i");
    minusIcon.classList.add("bi", "bi-dash");

    const qtyNumber = document.createElement("span");
    qtyNumber.textContent = product.quantity;

    const plusIcon = document.createElement("i");
    plusIcon.classList.add("bi", "bi-plus");

    qtyButton.append(minusIcon, qtyNumber, plusIcon);

    card.append(img, order, removeBox, qtyButton);

    card.dataset.productId = String(product.product_id ?? product.id ?? "");
    card.dataset.itemId = product.item_id == null ? "" : String(product.item_id);
    card.dataset.color = String(product.color ?? "");
    card.dataset.memory = formatMemoryValue(product.memory);

    updateCardPrice(card, product);

    return card;
};

function createOrderCard(product) {
  
    const card = document.createElement("div");  
    card.classList.add("order-Product");  
  
    const colorNames = {
        red:"قرمز", white:"سفید", blue:"آبی", black:"مشکی", green:"سبز",
        yellow:"زرد", orange:"نارنجی", purple:"بنفش", pink:"صورتی",
        gray:"خاکستری", grey:"خاکستری", silver:"نقره‌ای", gold:"طلایی",
        navy:"سرمه‌ای", brown:"قهوه‌ای",
        "قرمز":"قرمز", "سفید":"سفید", "آبی":"آبی", "مشکی":"مشکی", "سبز":"سبز",
        "زرد":"زرد", "نارنجی":"نارنجی", "بنفش":"بنفش", "صورتی":"صورتی",
        "خاکستری":"خاکستری", "نقره‌ای":"نقره‌ای", "طلایی":"طلایی", "سرمه‌ای":"سرمه‌ای", "قهوه‌ای":"قهوه‌ای"
    };
    const colorHex = {
        red:"#ff0000", white:"#ffffff", blue:"#0000ff", black:"#000000", green:"#008000",
        yellow:"#ffd600", orange:"#ff8800", purple:"#8e44ad", pink:"#ff69b4",
        gray:"#808080", grey:"#808080", silver:"#c0c0c0", gold:"#d4af37", navy:"#001f5b", brown:"#8b4513",
        "قرمز":"#ff0000", "سفید":"#ffffff", "آبی":"#0000ff", "مشکی":"#000000", "سبز":"#008000",
        "زرد":"#ffd600", "نارنجی":"#ff8800", "بنفش":"#8e44ad", "صورتی":"#ff69b4",
        "خاکستری":"#808080", "نقره‌ای":"#c0c0c0", "طلایی":"#d4af37", "سرمه‌ای":"#001f5b", "قهوه‌ای":"#8b4513"
    };
    const colorValue = String(product.color || "").trim();
    const swatchColor = colorHex[colorValue.toLowerCase()] || colorHex[colorValue] || (/^(#[0-9a-f]{3,8}|rgb|hsl)/i.test(colorValue) ? colorValue : "#e5e5e5");
    const colorLabel = colorNames[colorValue.toLowerCase()] || colorNames[colorValue] || colorValue || "انتخاب نشده";  
   
    const img = document.createElement("img");  
    img.src = product.image;  
    img.alt = product.name;  
   
    const details = document.createElement("div");  
    details.classList.add("order-Details-box");  
  
    const name = document.createElement("span");  
    name.classList.add("order-Details-name");  
    name.textContent = product.name;  
   
    const info = document.createElement("div");  
    info.classList.add("order-info");  

   const ram = document.createElement("span");  
   ram.textContent = "رم 8 گیگابایت /";  
  
   const memory = document.createElement("span");  
   memory.textContent = "ظرفیت " + formatMemoryValue(product.memory);  
  
   const sim = document.createElement("span");  
   sim.textContent = "/ دو سیمکارت";  
  
   info.append(ram, memory, sim);  
  
    const price = document.createElement("span");  
    price.classList.add("order-Details-price");  
    price.textContent = formatPrice(product.price * product.quantity);  
  
    const colorBox = document.createElement("div");  
    colorBox.classList.add("order-box-color");  
  
    const colorCircle = document.createElement("div");  
    colorCircle.classList.add("order-Details-color");  
  
    colorCircle.style.backgroundColor =  
        colorHex[product.color] || product.color;  
  
    const colorText = document.createElement("span");  
    colorText.classList.add("color-Details-text");  
  
    colorText.textContent =  
        "رنگ " + (colorNames[product.color] || product.color);  
  
    colorBox.append(colorCircle, colorText);  
  
    details.append(name, info, price, colorBox);  
    card.append(img, details);  
  
    return card;  
}  
  
  
// ---- نمایش محصولات سفارش (مرحله ۳) به صورت دسته‌ی روی هم و چرخشی ---- //

const orderNextBtn = document.querySelector(".btn-total");

function getOrderCount() {
    return cart.length;
}

function updateOrderSlider() {
    // همه کارت‌ها روی هم قرار دارند؛ فقط کارت فعال دیده می‌شود
    document.querySelectorAll(".order-Product").forEach(function (card, index) {
        const isActive = index === orderIndex;
        card.classList.toggle("is-active", isActive);
        card.setAttribute("aria-hidden", isActive ? "false" : "true");
    });

    document.querySelectorAll(".order-dot").forEach(function (dot, index) {
        dot.classList.toggle("active", index === orderIndex);
    });
}

function goToOrder(index) {
    const count = getOrderCount();
    if (count === 0) return;

    // حلقه‌ای: بعد از آخرین کارت دوباره اولی
    orderIndex = (index + count) % count;
    updateOrderSlider();
}

function renderOrderDots(container, count) {
    const oldDots = document.querySelector(".order-dots");
    if (oldDots) oldDots.remove();

    if (count <= 1) return;

    const dots = document.createElement("div");
    dots.classList.add("order-dots");

    for (let i = 0; i < count; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.classList.add("order-dot");
        dot.setAttribute("aria-label", "سفارش " + (i + 1));
        dot.addEventListener("click", function () {
            goToOrder(i);
        });
        dots.appendChild(dot);
    }

    container.after(dots);
}

function renderOrderProducts() {

    const orderContainer = document.querySelector(".order-Products");

    if (!orderContainer) return;

    orderContainer.innerHTML = "";

    const stack = document.createElement("div");
    stack.classList.add("order-stack");

    cart.forEach(function (product) {
        stack.appendChild(createOrderCard(product));
    });

    orderContainer.appendChild(stack);

    const count = getOrderCount();

    // اگه فقط یک سفارش داریم، دکمه و نقطه‌ها لازم نیست
    if (orderNextBtn) {
        orderNextBtn.hidden = count <= 1;
    }
    renderOrderDots(orderContainer, count);

    orderIndex = 0;
    updateOrderSlider();
}

if (orderNextBtn) {
    orderNextBtn.setAttribute("aria-label", "سفارش بعدی");
    orderNextBtn.addEventListener("click", function () {
        goToOrder(orderIndex + 1);
    });
}

function formatPrice(price) {
    return price.toLocaleString("de-DE") + " تومان";
}

function updateCardPrice(card, product) {
    const price = card.querySelector(".order-price");

    price.textContent = formatPrice(Number(product.price || 0) * Number(product.quantity || 1));
};

const totalContainer = document.querySelector(".total");
const invoice = document.querySelector(".invoice");

let cart = localStorage.getItem("mobile_shop_token") ? [] : (JSON.parse(localStorage.getItem("cartProducts")) || []);
const hasServerCart = () => Boolean(localStorage.getItem("mobile_shop_token") && window.MobileShopAPI);
let cartBusy = false;

// مبلغ ارسال و مبلغ نهایی فقط از پاسخ تأییدشده بک‌اند خوانده می‌شوند.
let confirmedInvoice = null;
let orderIndex = 0; // کارت سفارشی که الان در مرحله ۳ نمایش داده میشود

function normalizeServerCart(data) {
    // پاسخ API ممکن است یک یا چند لایه data داشته باشد؛ در نهایت باید به items برسیم.
    let payload = data;
    for (let depth = 0; depth < 3 && payload && !Array.isArray(payload.items); depth++) {
        if (payload.data && typeof payload.data === "object") payload = payload.data;
        else if (payload.cart && typeof payload.cart === "object") payload = payload.cart;
        else break;
    }

    const items = Array.isArray(payload) ? payload : (Array.isArray(payload?.items) ? payload.items : []);

    return items.map(item => {
        const product = item.product && typeof item.product === "object" ? item.product : {};
        const rawImage = item.image || item.images?.[0] || product.image ||
            (Array.isArray(product.images) ? product.images[0] : "");
        const image = window.MobileShopAPI?.assetUrl
            ? window.MobileShopAPI.assetUrl(rawImage)
            : rawImage;
        return {
            id: String(item.product_id ?? item.item_product_id ?? item.id ?? product.id ?? ""),
            product_id: Number(item.product_id ?? item.item_product_id ?? item.id ?? product.id ?? 0),
            item_id: item.item_id == null ? null : Number(item.item_id),
            name: item.product_name || item.name || product.name || "محصول",
            image,
            price: Number(item.unit_price ?? item.price_now ?? item.price_at_add ?? item.price ?? product.discount_price ?? product.price ?? 0),
            color: item.color_name || item.item_color_name || item.color || "",
            memory: item.size_name || item.item_size_name || item.memory || "",
            quantity: Number(item.quantity || item.item_quantity || 1),
            purchasable: item.purchasable !== false
        };
    });
}

let cartLoadPromise = null;

function showCartMessage(message, options = {}) {
    totalContainer.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "cart-status-message";
    wrapper.setAttribute("role", options.error ? "alert" : "status");
    wrapper.textContent = message;
    totalContainer.appendChild(wrapper);

    if (options.retry) {
        const retryButton = document.createElement("button");
        retryButton.type = "button";
        retryButton.className = "cart-retry-button";
        retryButton.textContent = "تلاش مجدد";
        retryButton.addEventListener("click", () => loadServerCart({ force: true }));
        totalContainer.appendChild(retryButton);
    }
}

async function loadServerCart(options = {}) {
    if (!hasServerCart()) return true;
    if (cartLoadPromise && !options.force) return cartLoadPromise;

    showCartMessage("در حال دریافت سبد خرید...");
    cartLoadPromise = (async () => {
        try {
            const data = await MobileShopAPI.cart();
            cart = normalizeServerCart(data);
            confirmedInvoice = null;
            renderCart();
            renderOrderProducts();
            if (typeof updateCartBadge === "function") updateCartBadge();
            return true;
        } catch (error) {
            console.warn("دریافت سبد خرید از سرور انجام نشد:", error.message);
            showCartMessage("دریافت سبد خرید ناموفق بود. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.", {
                error: true,
                retry: true
            });
            return false;
        } finally {
            cartLoadPromise = null;
        }
    })();
    return cartLoadPromise;
}

function renderCart(options = {}) {

    totalContainer.innerHTML = "";

    cart.forEach(function (product) {
        const card = createCartCard(product);
        totalContainer.appendChild(card);
    });

    if (!options.preserveInvoice) updateInvoice();
}

function setInvoiceText(selector, text) {
    document.querySelectorAll(selector).forEach(function (element) {
        element.textContent = text;
    });
}

function updateInvoice() {
    const totalQuantity = cart.reduce((sum, product) => sum + Number(product.quantity || 0), 0);
    const totalPrice = cart.reduce((sum, product) =>
        sum + Number(product.price || 0) * Number(product.quantity || 0), 0
    );

    // هر دو فاکتور مرحله اول و سوم از همین مقادیر مشترک به‌روزرسانی می‌شوند.
    setInvoiceText(".tedad", totalQuantity);
    setInvoiceText(".Title-Price:not(.payable-Price)", formatPrice(totalPrice));

    if (confirmedInvoice) {
        setInvoiceText(".shipping-CoastPrice", formatPrice(confirmedInvoice.shippingCost));
        setInvoiceText(".payable-Price", formatPrice(confirmedInvoice.payableAmount));
    } else {
        // مبلغ ارسال قبل از محاسبه سمت سرور حدس زده یا ثابت‌گذاری نمی‌شود.
        setInvoiceText(".shipping-CoastPrice", totalQuantity > 0 ? "پس از ثبت آدرس" : "—");
        setInvoiceText(".payable-Price", totalQuantity > 0 ? "پس از محاسبه ارسال" : formatPrice(0));
    }
}

totalContainer.addEventListener("click", function (event) {

    const card = event.target.closest(".total-Products");

    if (!card) return;

    const product = cart.find(function (item) {
        if (card.dataset.itemId && item.item_id != null) {
            return String(item.item_id) === card.dataset.itemId;
        }
        return (
            String(item.product_id ?? item.id ?? "") === card.dataset.productId &&
            String(item.color ?? "") === card.dataset.color &&
            String(item.memory ?? "") === card.dataset.memory
        );
    });

    if (!product) return;

    if (event.target.closest(".order-Remove")) {

        if (hasServerCart() && product.item_id) {
            if (cartBusy) return;
            cartBusy = true;
            MobileShopAPI.removeCartItem(product.item_id).then(loadServerCart)
                .catch(error => alert(error.message || "حذف محصول انجام نشد."))
                .finally(() => { cartBusy = false; });
        } else {
            cart = cart.filter(item => item !== product);
            saveCart();
            renderCart();
        }
        return;
    }

    let nextQuantity = product.quantity;
    if (event.target.closest(".bi-plus")) nextQuantity++;
    else if (event.target.closest(".bi-dash")) nextQuantity = Math.max(1, nextQuantity - 1);
    else return;

    if (hasServerCart() && product.item_id) {
        if (cartBusy) return;
        cartBusy = true;
        MobileShopAPI.updateCartItem(product.item_id, nextQuantity).then(loadServerCart)
            .catch(error => alert(error.message || "تغییر تعداد انجام نشد."))
            .finally(() => { cartBusy = false; });
    } else {
        product.quantity = nextQuantity;
        saveCart();
        renderCart();
    }
});

function saveCart() {
    if (!hasServerCart()) localStorage.setItem("cartProducts", JSON.stringify(cart));

    // عدد روی آیکون سبد خرید (تو نوار بالا) آپدیت می‌شود
    if (typeof updateCartBadge === "function") {
        updateCartBadge();
    }
}

if (hasServerCart()) {
    showCartMessage("در حال دریافت سبد خرید...");
    loadServerCart();
} else {
    renderCart();
}
renderOrderProducts();

//--- ساخت کار سبد خرید -- //


// ---- جا به جا شدن مرحله های سبد خرید ---//

const STEP_ACTIVE = { bg: 'red', color: 'white' };
const STEP_IDLE = { bg: 'white', color: 'black' };

function paintStep(element, isActive) {
    const style = isActive ? STEP_ACTIVE : STEP_IDLE;
    element.style.backgroundColor = style.bg;
    element.style.color = style.color;
}

// step: 1 = سبد خرید ، 2 = فرم اطلاعات ، 3 = تایید نهایی
function goToStep(step) {
    Shoppingcart.classList.toggle('hidden', step !== 1);
    Favoritessection.classList.toggle('hidden', step !== 1);
    form.classList.toggle('hidden', step !== 2);
    Checkout.classList.toggle('hidden', step !== 3);

    paintStep(nombertwo, step >= 2);
    paintStep(numberthree, step >= 3);

    if (step === 3) {
        renderOrderProducts();
    }

    if (step === 3) {
        renderOrderProducts();
    }
}

function goToFormStep() {
    if (cart.length === 0) {
        alert("سبد خرید شما خالی است!");
        return;
    }
    goToStep(2);
}

shopingbtn.addEventListener("click", goToFormStep);
nomberone.addEventListener("click", function () { goToStep(1); });
nombertwo.addEventListener("click", goToFormStep);

const nameInput = document.getElementById("name-box");
const numberInput = document.getElementById("number-box");
const locationInput = document.getElementById("location-box");
const postalcodeInput = document.getElementById("PostalCode-box");
const provinceInput = document.getElementById("province-box");
const cityInput = document.getElementById("city-box");

nameInput.addEventListener("input", checkName);  
numberInput.addEventListener("input", checkNumber);  
locationInput.addEventListener("input", checkLocation);  
postalcodeInput.addEventListener("input", checkPostalCode);  


function checkName() {
    const name = nameInput.value.trim();  

    if (name === "") {  
        nameError.textContent = "لطفاً نام و نام خانوادگی خود را کامل وارد کنید";  
    } else if (name.length < 5) {  
        nameError.textContent = "نام باید حداقل ۵ کاراکتر داشته باشد";  
    } else {  
        nameError.textContent = "";  
    }  

    updateColor(nameInput, nameError.textContent === "");  
}  

function checkNumber() {
    const number = numberInput.value.trim();  

    if (number === "") {  
        numberError.textContent = "لطفاً شماره تماس خود را صحیح وارد کنید";  
    } else if (!/^\d{11}$/.test(number)) {
        numberError.textContent = "شماره تماس باید دقیقاً ۱۱ رقم باشد";
    } else if (!number.startsWith("09")) {
        numberError.textContent = "شماره موبایل باید با ۰۹ شروع شود";
    } else {
        numberError.textContent = "";
    }

    updateColor(numberInput, numberError.textContent === "");  
}  

function checkLocation() {
    const location = locationInput.value.trim();  

    if (location === "") {  
        locationError.textContent = "لطفاً آدرس خود را  کامل وارد کنید";  
    } else if (location.length < 25) {  
        locationError.textContent = "آدرس باید حداقل ۲۵ کاراکتر داشته باشد";  
    } else {  
        locationError.textContent = "";  
    }  

    updateColor(locationInput, locationError.textContent === "");  
}  

function checkPostalCode() {
    const postalcode = postalcodeInput.value.trim();  

    if (postalcode === "") {  
        postalcodeError.textContent = "لطفاً کد پستی خود را صحیح وارد کنید";  
    } else if (!/^\d{10}$/.test(postalcode)) {  
        postalcodeError.textContent = "کد پستی باید دقیقاً ۱۰ رقم باشد";  
    } else {  
        postalcodeError.textContent = "";  
    }  

    updateColor(postalcodeInput, postalcodeError.textContent === "");  
}

function updateColor(input, isValid) {
    if (isValid) {  
        input.classList.add("valid");  
        input.classList.remove("invalid");  
    } else {  
        input.classList.add("invalid");  
        input.classList.remove("valid");  
    }  
} 

formbtn.addEventListener("click", saveinfo);  

function saveinfo() { 

    checkName();  
    checkNumber();  
    checkLocation();  
    checkPostalCode();  

    const isValid =  
        nameError.textContent === "" &&  
        numberError.textContent === "" &&  
        locationError.textContent === "" &&  
        postalcodeError.textContent === "";  

    if (!isValid) {  
        return;  
    }  

    const name = nameInput.value.trim();  
    const number = numberInput.value.trim();  
    const location = locationInput.value.trim();  
    const postalcode = postalcodeInput.value.trim();  

    localStorage.setItem("name", name);  
    localStorage.setItem("number", number);  
    localStorage.setItem("location", location);  
    localStorage.setItem("postalcode", postalcode);  

    const Detailsname = document.getElementById("Details-name");  
    const Detailsnumber = document.getElementById("Details-number");  
    const Detailslocation = document.getElementById("Details-location");
    const Detailscodepostal = document.getElementById("Details-codepostal");  

    Detailsname.textContent = localStorage.getItem("name");  
    Detailsnumber.textContent = localStorage.getItem("number");  
    Detailslocation.textContent = localStorage.getItem("location");  
    Detailscodepostal.textContent = localStorage.getItem("postalcode");  


    goToStep(3);
}

function totalPriceFromCart() {
    return cart.reduce((sum, product) =>
        sum + Number(product.price || 0) * Number(product.quantity || 0), 0
    );
}

// ثبت سفارش از طریق API. درگاه آنلاین به‌صورت واقعی در این پروژه پیاده‌سازی نشده است.
const submitOrderButton = document.querySelector(".Details-btn button");
if (submitOrderButton) {
    submitOrderButton.addEventListener("click", async function () {
        if (!hasServerCart()) {
            alert("برای ثبت سفارش ابتدا وارد حساب کاربری شوید.");
            return;
        }
        let pendingOrderForRetry = null;
        try { pendingOrderForRetry = JSON.parse(sessionStorage.getItem("mobile_shop_pending_order") || "null"); } catch (_) {}
        if (!cart.length && !pendingOrderForRetry) {
            alert("سبد خرید خالی است.");
            return;
        }
        const paymentMethod = pendingOrderForRetry?.payment_method || (document.querySelector('input[name="shipping"]:checked')?.value === "normal" ? "cod" : "online");
        const payload = {
            fullname: localStorage.getItem("name") || nameInput.value.trim(),
            mobile: localStorage.getItem("number") || numberInput.value.trim(),
            province: provinceInput?.value.trim() || "", city: cityInput?.value.trim() || "",
            address: localStorage.getItem("location") || locationInput.value.trim(),
            postal_code: localStorage.getItem("postalcode") || postalcodeInput.value.trim(),
            payment_method: paymentMethod
        };
        if (!payload.fullname || !payload.mobile || !payload.address) {
            alert("اطلاعات گیرنده کامل نیست.");
            return;
        }
        submitOrderButton.disabled = true;
        const originalText = submitOrderButton.textContent;
        submitOrderButton.textContent = "در حال ثبت سفارش...";
        try {
            const pendingKey = "mobile_shop_pending_order";
            let orderData = pendingOrderForRetry && pendingOrderForRetry.payment_method === paymentMethod ? pendingOrderForRetry : null;
            let result = null;

            // اگر سفارش قبلاً ساخته شده ولی مرحله بعدی ناموفق بوده، سفارش تازه نساز.
            if (!orderData) {
                const cartSignature = JSON.stringify({payload, items: cart.map(item => ({id:item.product_id || item.id, item_id:item.item_id, quantity:item.quantity, color:item.color, memory:item.memory}))});
                let keyRecord = null;
                try { keyRecord = JSON.parse(sessionStorage.getItem("mobile_shop_order_key") || "null"); } catch (_) {}
                if (!keyRecord || keyRecord.signature !== cartSignature) {
                    const key = (crypto.randomUUID ? crypto.randomUUID() : "order-" + Date.now() + "-" + Math.random().toString(36).slice(2));
                    keyRecord = {signature:cartSignature, key};
                    sessionStorage.setItem("mobile_shop_order_key", JSON.stringify(keyRecord));
                }
                result = await MobileShopAPI.createOrder(payload, keyRecord.key);
                orderData = result.data || result;
                const createdOrderId = orderData.order_id || orderData.id;
                if (createdOrderId) {
                    orderData.order_id = createdOrderId;
                    orderData.payment_method = paymentMethod;
                    sessionStorage.setItem(pendingKey, JSON.stringify(orderData));
                }
                const confirmed = orderData.data || orderData;
                const confirmedSubtotal = Number(confirmed.subtotal ?? totalPriceFromCart());
                const confirmedShipping = Number(confirmed.shipping_cost ?? 0);
                const confirmedPayable = Number(
                    confirmed.payable_amount ?? confirmed.payable ?? (confirmedSubtotal + confirmedShipping)
                );

                confirmedInvoice = {
                    subtotal: confirmedSubtotal,
                    shippingCost: confirmedShipping,
                    payableAmount: confirmedPayable
                };

                // هر دو فاکتور هم‌زمان با مقادیر واقعی برگشتی از بک‌اند هماهنگ می‌شوند.
                setInvoiceText(".Title-Price:not(.payable-Price)", formatPrice(confirmedSubtotal));
                setInvoiceText(".shipping-CoastPrice", formatPrice(confirmedShipping));
                setInvoiceText(".payable-Price", formatPrice(confirmedPayable));

                localStorage.removeItem("cartProducts");
                cart = [];
                // کارت‌ها خالی می‌شوند اما فاکتور سفارش ثبت‌شده بازنویسی نمی‌شود.
                renderCart({ preserveInvoice: true });
            }

            if (paymentMethod === "online" && (orderData.order_id || orderData.id)) {
                const payment = await MobileShopAPI.requestPayment(orderData.order_id || orderData.id);
                const paymentData = payment.data || payment;
                if (paymentData.url) { window.location.href = paymentData.url; return; }
                throw new Error(payment.message || "سفارش ثبت شده، اما درگاه آدرس انتقال برنگرداند. برای تلاش مجدد همین دکمه را بزنید.");
            }
            sessionStorage.removeItem(pendingKey);
            sessionStorage.removeItem("mobile_shop_order_key");
            alert(result?.message || "سفارش با موفقیت ثبت شد.");
            window.location.href = "user.html";
        } catch (error) {
            alert(error.message || "ثبت سفارش انجام نشد.");
        } finally {
            submitOrderButton.disabled = false;
            submitOrderButton.textContent = originalText;
        }
    });
}

// ---- جا به جا شدن صفحه های سبد خرید ---//