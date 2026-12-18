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


function createCartCard(product) {

    const card = document.createElement("div");
    card.classList.add("total-Products");

    const colorNames = {
        red: "قرمز",
        white: "سفید",
        blue: "آبی",
        black: "مشکی",
        green: "سبز"
    };

    const colorHex = {
        red: "#ff0000",
        white: "#ffffff",
        blue: "#0000ff",
        black: "#000000",
        green: "#008000"
    };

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
   memory.textContent = "ظرفیت " + product.memory;  
  
   const sim = document.createElement("span");  
   sim.textContent = "/ دو سیمکارت";  
  
   info.append(ram, memory, sim);

    const price = document.createElement("span");
    price.classList.add("order-price");

    const colorBox = document.createElement("div");
    colorBox.classList.add("order-box-color");

    const colorCircle = document.createElement("div");
    colorCircle.classList.add("order-color");
    colorCircle.style.backgroundColor = colorHex[product.color] || product.color;

    const colorText = document.createElement("span");
    colorText.classList.add("color-text");
    colorText.textContent = "رنگ " + (colorNames[product.color] || product.color);

    colorBox.append(colorCircle, colorText);

    order.append(name, info, price, colorBox);

    const removeBox = document.createElement("div");
    removeBox.classList.add("order-Remove");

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

    card.dataset.productId = product.id;
    card.dataset.color = product.color;
    card.dataset.memory = product.memory;

    updateCardPrice(card, product);

    return card;
};

function createOrderCard(product) {
  
    const card = document.createElement("div");  
    card.classList.add("order-Product");  
  
    const colorNames = {  
        red: "قرمز",  
        white: "سفید",  
        blue: "آبی",  
        black: "مشکی",  
        green: "سبز"  
    };  
  
    const colorHex = {  
        red: "#ff0000",  
        white: "#ffffff",  
        blue: "#0000ff",  
        black: "#000000",  
        green: "#008000"  
    };  
   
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
   memory.textContent = "ظرفیت " + product.memory;  
  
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

    price.textContent = formatPrice(product.price);
};

const totalContainer = document.querySelector(".total");
const invoice = document.querySelector(".invoice");

let cart = JSON.parse(localStorage.getItem("cartProducts")) || [];
let orderIndex = 0; 

function renderCart() {

    totalContainer.innerHTML = "";

    cart.forEach(function (product) {
        const card = createCartCard(product);
        totalContainer.appendChild(card);
    });

    updateInvoice();
}

function setInvoiceText(selector, text) {
    document.querySelectorAll(selector).forEach(function (element) {
        element.textContent = text;
    });
}

function updateInvoice() {

    const totalQuantity = cart.reduce(function (sum, product) {
        return sum + product.quantity;
    }, 0);

    const totalPrice = cart.reduce(function (sum, product) {
        return sum + product.price * product.quantity;
    }, 0);

    const shipping = totalQuantity > 0 ? 220000 : 0;

    const payable = totalPrice + shipping;

    // فاکتور مرحله ۱ و مرحله ۳ هر دو از همین مقدارها پر می‌شوند
    setInvoiceText(".tedad", totalQuantity);
    setInvoiceText(".Title-Price", formatPrice(totalPrice));
    setInvoiceText(".shipping-CoastPrice", shipping === 0 ? "رایگان" : formatPrice(shipping));
    setInvoiceText(".discountPrice", "---");
    setInvoiceText(".payable-Price", formatPrice(payable));

    // مبلغ قابل پرداخت در فاکتور مرحله ۳ همیشه آخرین ردیف است (جمع کل + هزینه ارسال)
    const orderRows = document.querySelectorAll(".Order-Details .sumTitle");
    if (orderRows.length > 0) {
        orderRows[orderRows.length - 1].lastElementChild.textContent = formatPrice(payable);
    }
}

totalContainer.addEventListener("click", function (event) {

    const card = event.target.closest(".total-Products");

    if (!card) return;

    const product = cart.find(function (item) {
        return (
            item.id === card.dataset.productId &&
            item.color === card.dataset.color &&
            item.memory === card.dataset.memory
        );
    });

    if (!product) return;

    if (event.target.closest(".order-Remove")) {

        cart = cart.filter(function (item) {
            return item !== product;
        });

        saveCart();
        renderCart();
        return;
    }

    if (event.target.closest(".bi-plus")) {
        product.quantity++;
    }
    else if (event.target.closest(".bi-dash")) {
        if (product.quantity > 1) {
            product.quantity--;
        }
    } else {
        return;
    }

    saveCart();
    renderCart();
});

function saveCart() {
    localStorage.setItem("cartProducts", JSON.stringify(cart));

    if (typeof updateCartBadge === "function") {
        updateCartBadge();
    }
}

renderCart();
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

// ---- جا به جا شدن مرحله های سبد خرید ---//


// ---- چک کردن مقادیر وارد شده---//

const nameInput = document.getElementById("name-box");
const numberInput = document.getElementById("number-box");
const locationInput = document.getElementById("location-box");
const postalcodeInput = document.getElementById("PostalCode-box");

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

// ---- چک کردن مقادیر وارد شده---//

// ---- سیو کردن مقادیر وارد شده---//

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

// ---- سیو کردن مقادیر وارد شده---//
