const username = document.querySelector(".name");
const userorder = document.querySelector(".orders");
const userfavorites = document.querySelector(".favorites");
const usersettings = document.querySelector(".settings");
const userexit = document.querySelector(".exit");

const Ordersection = document.querySelector(".Order-user");
const favoritessection = document.querySelector(".favorites-user");
const setingsection = document.querySelector(".seting-user");

const order = document.querySelectorAll(".info-order");  

const userItems = [
    userorder,
    userfavorites,
    usersettings,
    userexit
];

userItems.forEach(function(item) {
    item.addEventListener("click", function() {

        userItems.forEach(function(element) {
            element.classList.remove("style");
        });

        item.classList.add("style");
    });
});

// ----  باز بسته شدن موارد داشبورد --- //

userfavorites.addEventListener("click" , function() {
    Ordersection.classList.add("hidden");
    favoritessection.classList.remove("hidden");
    setingsection.classList.add("hidden");

    renderUserFavorites();
});

userorder.addEventListener("click" , function () {
    favoritessection.classList.add("hidden");
    Ordersection.classList.remove("hidden");
    setingsection.classList.add("hidden");
});

usersettings.addEventListener("click" , function () {
    favoritessection.classList.add("hidden");
    setingsection.classList.remove("hidden");
    Ordersection.classList.add("hidden");
});

// ----  باز بسته شدن موارد داشبورد --- //

// ----  باز بسته شدن نوار بالای داشبورد --- //

const AllOrders = document.querySelector(".AllOrders");
const Delivered = document.querySelector(".Delivered");
const InTransit = document.querySelector(".InTransit");
const Returned = document.querySelector(".Returned");

const statusItems = [
    AllOrders,
    Delivered,
    InTransit,
    Returned
];

statusItems.forEach(function(item) {
    item.addEventListener("click", function() {

        statusItems.forEach(function(element) {
            element.classList.remove("stylered");
        });
        item.classList.add("stylered");
    });
});

function filterOrders(statusClass) { 
    if (statusClass === null) { 
        filteredOrders = [...orders]; 
    } else { 
        filteredOrders = orders.filter(function (order) { 
        return order.classList.contains(statusClass); 
    }); 
}

currentPage = 1; 
showOrders(); 
}

AllOrders.addEventListener("click", function () { 
    filterOrders(null); 
});

Delivered.addEventListener("click", function () { 
    filterOrders("Delivered-box"); 
});

InTransit.addEventListener("click", function () { 
    filterOrders("Transit-box"); 
});

Returned.addEventListener("click", function () { 
    filterOrders("Returned-box"); 
});

// ----  باز بسته شدن نوار بالای داشبورد --- //

// --- ساخت صفحه شمار --- //
const pageNumbers = document.getElementById("pageNumbers");
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");


const ordersContainer = document.querySelector(".box-order"); 
const pagination = document.querySelector(".pagination");

const orders =  Array.from( ordersContainer.querySelectorAll(".info-order") );

const ordersPerPage = 3;

let currentPage = 1; 
let filteredOrders = [...orders]; 
let totalPages = Math.ceil(filteredOrders.length / ordersPerPage);


function createPage(number) {
     const button = document.createElement("button");

button.classList.add("page-number"); 
button.textContent = number; 
if (number === currentPage) { 
    button.classList.add("active"); 
} 
button.addEventListener("click", function () { 
    currentPage = number; 
    showOrders(); 
}); 
pageNumbers.appendChild(button); 
}

function createDots() { const dots = document.createElement("span");

dots.classList.add("pagination-dots"); dots.textContent = "..."; pageNumbers.appendChild(dots); 

}

function showPages() { 
    pageNumbers.innerHTML = "";

if (totalPages <= 5) { 
    for (let i = 1; i <= totalPages; i++) { 
        createPage(i); 
    } 
} else if (currentPage <= 3) { 
    createPage(1); 
    createPage(2); 
    createPage(3); 
    createDots(); 
    createPage(totalPages); 
} else if (currentPage >= totalPages - 2) { 
    createPage(1); 
    createDots(); 
    createPage(totalPages - 2); 
    createPage(totalPages - 1); 
    createPage(totalPages); 
} else { 
    createPage(1);
     createDots(); 
     createPage(currentPage - 1); 
     createPage(currentPage); 
     createPage(currentPage + 1); 
     createDots(); createPage(totalPages); 
    } 
    prevPage.disabled = currentPage === 1; 
    nextPage.disabled = currentPage === totalPages; 
    pagination.style.display = totalPages > 1 ? "flex" : "none"; 
}

function showOrders() { 
    totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

if (currentPage > totalPages) { 
    currentPage = Math.max(1, totalPages); 
} 
orders.forEach(function (order) { 
    order.style.display = "none"; }); 
    const start = (currentPage - 1) * ordersPerPage; 
    const end = start + ordersPerPage; 
    filteredOrders.slice(start, end).forEach(function (order) { 
        order.style.display = ""; 
    });
     showPages(); 
}

prevPage.addEventListener("click", function () { 
    if (currentPage > 1) { 
        currentPage--; 
        showOrders(); 
    } 
});

nextPage.addEventListener("click", function () { 
    if (currentPage < totalPages) { 
        currentPage++; 
        showOrders(); 
    } 
});

showOrders();

// --- ساخت صفحه شمار --- //

// ---- خواندن علاقه‌مندی‌ها و ساخت کارت‌های صفحه فعلی ---- //

const favoritesBox = document.querySelector(".favorites-box");

const favoritesPrevPage = document.getElementById("favoritesPrevPage");
const favoritesNextPage = document.getElementById("favoritesNextPage");
const favoritesPageNumbers = document.getElementById("favoritesPageNumbers");

const favoritesPagination = document.querySelector(".favorites-pagination");
const favoritesPerPage = 3;
let currentFavoritesPage = 1;



function renderUserFavorites() {

    if (!favoritesBox) return;

    let favorites = [];

    try {
        favorites = JSON.parse(localStorage.getItem("my-favorite-products")) || [];
    } catch (error) {
        favorites = [];
    }
    const totalFavoritesPages = Math.ceil(favorites.length / favoritesPerPage);

    if (currentFavoritesPage > totalFavoritesPages) {
        currentFavoritesPage = Math.max(1, totalFavoritesPages);
    }
    favoritesBox.innerHTML = "";


    const startIndex = (currentFavoritesPage - 1) * favoritesPerPage;
    const endIndex = startIndex + favoritesPerPage;
    const currentFavorites = favorites.slice(startIndex, endIndex);



    currentFavorites.forEach(function(product) {

        const card = document.createElement("div");
        card.classList.add("Devices-card", "clickable-card");
        card.dataset.productId = product.id;

        const bookmark = document.createElement("button");
        bookmark.classList.add("bookmark");
        bookmark.type = "button";
        bookmark.setAttribute("aria-label","حذف از علاقه‌مندی‌ها");

        const icon = document.createElement("i");
        icon.className = "bi bi-bookmark-fill";
        icon.style.color = "red";
        bookmark.appendChild(icon);

        const imageBox = document.createElement("div");
        imageBox.classList.add("Devices-image");
        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.title;
        imageBox.appendChild(image);


        const info = document.createElement("div");
        info.classList.add("Devices-info");
        
        const title = document.createElement("span");
        title.classList.add("title-Devices");
        title.textContent = product.title;

        const priceBox = document.createElement("div");
        priceBox.classList.add("price-Devices");

        const price = document.createElement("span");
        price.classList.add("price");
        price.textContent = product.price;
        priceBox.appendChild(price);
        info.append(title, priceBox);

        const buttonBox = document.createElement("div");
        buttonBox.classList.add("box-btn");

        const viewButton = document.createElement("button");
        viewButton.classList.add("Devices-btn");
        viewButton.type = "button";
        viewButton.textContent = "مشاهده محصول";
        buttonBox.appendChild(viewButton);

        card.append(bookmark,imageBox,info,buttonBox);

        favoritesBox.appendChild(card);

    });

    showUserFavoritesPages(totalFavoritesPages);

}

function createUserFavoritesPage(number) {
    const button = document.createElement("button");
    button.classList.add("page-number");
    button.textContent = number
    button.type = "button";
    if (number === currentFavoritesPage) {
        button.classList.add("active");
    }

    button.addEventListener("click", function() {
        currentFavoritesPage = number;
        renderUserFavorites();
    });

    favoritesPageNumbers.appendChild(button);
}

function createUserFavoritesDots() {
    const dots = document.createElement("span");
    dots.classList.add("pagination-dots");
    dots.textContent = "...";
    favoritesPageNumbers.appendChild(dots);
}

function showUserFavoritesPages(totalPages) {

    favoritesPageNumbers.innerHTML = "";
    if (!favoritesPagination) return;

    if (totalPages <= 1) {
        favoritesPagination.style.display = "none";
        return;
    }

    favoritesPagination.style.display = "flex";

    favoritesPrevPage.disabled = currentFavoritesPage === 1;
    favoritesNextPage.disabled = currentFavoritesPage === totalPages;


    const pages = new Set([
        1,
        totalPages,
        currentFavoritesPage - 1,
        currentFavoritesPage,
        currentFavoritesPage + 1
    ]);

    const visiblePages = [...pages]
        .filter(function(number) {
            return number >= 1 && number <= totalPages;
        })
        .sort(function(a, b) {
            return a - b;
        });

    let previousPage = 0;

    visiblePages.forEach(function(number) {
        if (previousPage !== 0 && number - previousPage > 1) {
            createUserFavoritesDots();
        }
        createUserFavoritesPage(number);
        previousPage = number;
    });

}


favoritesPrevPage.addEventListener("click", function() {
    
    if (currentFavoritesPage > 1) {
        currentFavoritesPage--;
        renderUserFavorites();
    }
});

favoritesNextPage.addEventListener("click", function() {

    const favorites = JSON.parse(
        localStorage.getItem("my-favorite-products")
    ) || [];

    const totalPages = Math.ceil(
        favorites.length / favoritesPerPage
    );

    console.log("تعداد محصولات:", favorites.length);
    console.log("تعداد صفحات:", totalPages);
    console.log("صفحه فعلی:", currentFavoritesPage);

    if (currentFavoritesPage < totalPages) {
        currentFavoritesPage++;

        console.log("صفحه جدید:", currentFavoritesPage);

        renderUserFavorites();
    }

});
renderUserFavorites();

// ---- خواندن علاقه‌مندی‌ها و ساخت کارت‌های صفحه فعلی ---- //




// ---- مودال جزئیات سفارش ---- //

(function () {

    const modal = document.getElementById("order-modal");
    const ordersList = document.querySelector(".box-order");

    if (!modal || !ordersList) return;

    const STATUSES = {
        "Delivered-box": { id: "delivered-btn", text: "تحویل داده شده" },
        "Transit-box":   { id: "transit-btn",   text: "در حال ارسال" },
        "Returned-box":  { id: "returned-btn",  text: "مرجوع شده" }
    };

    const COLORS = {
        red:   { name: "قرمز", hex: "#ff0000" },
        white: { name: "سفید", hex: "#ffffff" },
        blue:  { name: "آبی",  hex: "#0000ff" },
        black: { name: "مشکی", hex: "#000000" },
        green: { name: "سبز",  hex: "#008000" }
    };

    const closeButton = modal.querySelector(".order-modal-close");
    const mainImage = modal.querySelector(".main-img");
    const thumbsTrack = modal.querySelector(".imgs-track");
    const prevImageButton = modal.querySelector(".img-back");
    const nextImageButton = modal.querySelector(".img-next");

    const dateBox = modal.querySelector(".order-date-modal");
    const numberBox = modal.querySelector(".order-number-modal");
    const titleBox = modal.querySelector(".order-product-title");
    const colorCircle = modal.querySelector(".color-circle-modal");
    const colorName = modal.querySelector(".color-name-modal");
    const memoryBox = modal.querySelector(".memory-value-modal");
    const priceBox = modal.querySelector(".order-price-modal");
    const statusButton = modal.querySelector(".status-btn");

    let slots = []; // slots[0] = عکس اصلی ، بقیه = عکس‌های فرعی
    let lastFocused = null;
    let pressStartedOnOverlay = false;

    function readImages(card) {
        const listed = (card.dataset.images || "")
            .split(",")
            .map(function (src) { return src.trim(); })
            .filter(Boolean);

        const sources = listed.length > 0
            ? listed
            : Array.from(card.querySelectorAll(".info-order-img img")).map(function (img) {
                return img.getAttribute("src");
            });

        const title = card.dataset.title || "سفارش";

        return sources.slice(0, 4).map(function (src, i) {
            return { src: src, alt: title + " - عکس " + (i + 1) };
        });
    }

    function readOrder(card) {
        const spans = card.querySelectorAll(".info-order-text span");

        const date = spans[1] ? spans[1].textContent.trim() : "";
        const numberMatch = spans[2] ? spans[2].textContent.match(/#\s*\d+/) : null;
        const price = spans[3] ? spans[3].textContent.replace(/^[^:]*:\s*/, "").trim() : "";

        const statusClass = Object.keys(STATUSES).find(function (name) {
            return card.classList.contains(name);
        });

        return {
            date: date.replace(/\./g, "/"),
            number: numberMatch ? numberMatch[0].replace(/\s/g, "") : "",
            price: price,
            status: STATUSES[statusClass] || null,
            title: card.dataset.title || "",
            color: card.dataset.color || "",
            memory: card.dataset.memory || "",
            images: readImages(card)
        };
    }


    function renderGallery() {
        // slots[0] عکس اصلی است و بقیه عکس‌های فرعی
        mainImage.src = slots[0].src;
        mainImage.alt = slots[0].alt;

        thumbsTrack.innerHTML = "";

        slots.slice(1).forEach(function (image, i) {
            const thumb = document.createElement("img");
            thumb.src = image.src;
            thumb.alt = image.alt;

            // کلیک روی عکس فرعی: جایش با عکس اصلی عوض می‌شود
            thumb.addEventListener("click", function () {
                swapWithMain(i + 1);
            });

            thumbsTrack.appendChild(thumb);
        });

        // با یک عکس، دکمه‌های قبلی و بعدی لازم نیستند
        prevImageButton.hidden = slots.length <= 1;
        nextImageButton.hidden = slots.length <= 1;
    }

    function swapWithMain(index) {
        const oldMain = slots[0];
        slots[0] = slots[index];
        slots[index] = oldMain;
        renderGallery();
    }

    function rotateGallery(step) {
        if (step > 0) {
            slots.push(slots.shift());
        } else {
            slots.unshift(slots.pop());
        }
        renderGallery();
    }

    function setImages(list) {
        slots = list.slice(0, 4);

        if (slots.length === 0) {
            mainImage.removeAttribute("src");
            thumbsTrack.innerHTML = "";
            prevImageButton.hidden = true;
            nextImageButton.hidden = true;
            return;
        }

        renderGallery();
    }

    prevImageButton.addEventListener("click", function () {
        rotateGallery(-1);
    });

    nextImageButton.addEventListener("click", function () {
        rotateGallery(1);
    });

    function fillModal(order) {
        dateBox.textContent = order.date;
        numberBox.textContent = "شماره سفارش: " + order.number;
        titleBox.textContent = order.title || "—";

        const color = COLORS[order.color];
        colorCircle.style.backgroundColor = color ? color.hex : "#ccc";
        colorCircle.title = color ? color.name : "";
        colorName.textContent = color ? color.name : (order.color || "—");

        memoryBox.textContent = order.memory || "—";
        priceBox.textContent = order.price;

        if (order.status) {
            statusButton.id = order.status.id;
            statusButton.textContent = order.status.text;
        }

        setImages(order.images);
    }

    function openModal(card) {
        fillModal(readOrder(card));

        lastFocused = document.activeElement;

        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        modal.scrollTop = 0;

        closeButton.focus();
    }

    function closeModal() {
        if (!modal.classList.contains("is-open")) return;

        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
    }

    ordersList.addEventListener("click", function (event) {
        const button = event.target.closest(".info-btn");
        if (!button) return;

        const card = button.closest(".info-order");
        if (card) openModal(card);
    });

    closeButton.addEventListener("click", closeModal);

    modal.addEventListener("pointerdown", function (event) {
        pressStartedOnOverlay = event.target === modal;
    });

    modal.addEventListener("click", function (event) {
        if (event.target === modal && pressStartedOnOverlay) {
            closeModal();
        }
        pressStartedOnOverlay = false;
    });

    document.addEventListener("keydown", function (event) {
        if (!modal.classList.contains("is-open")) return;

        if (event.key === "Escape") {
            closeModal();
            return;
        }

        // فوکوس کیبورد داخل مودال می‌ماند
        if (event.key === "Tab") {
            const focusable = Array.from(
                modal.querySelectorAll("button:not([hidden]):not([disabled]), [href], input, select, textarea")
            ).filter(function (element) {
                return element.offsetParent !== null && element.tabIndex !== -1;
            });

            if (focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

})();

// ---- مودال جزئیات سفارش ---- //


// ---- ذخیره اطلاعات حساب کاربری ---- //

const profileKey = "userProfile";

const settingsSection = document.querySelector(".seting-user");
const saveProfileBtn = document.querySelector(".save-btn");
const dashboardName = document.querySelector(".dashbord-box.name span");

if (settingsSection && saveProfileBtn) {

    const fields = {
        firstName: settingsSection.querySelector("#Fname"),
        lastName: settingsSection.querySelector("#Lname"),
        nationalCode: settingsSection.querySelector("#National"),
        birthDate: settingsSection.querySelector("#Datebirth"),
        phone: settingsSection.querySelector("#numberphine"),
        email: settingsSection.querySelector("#email"),
        location: settingsSection.querySelector("#location"),
        postalCode: settingsSection.querySelector("#postalcode")
    };

    function getProfile() {
        try {
            return JSON.parse(localStorage.getItem(profileKey)) || {};
        } catch {
            return {};
        }
    }


    function fillProfile() {
        const profile = getProfile();

        Object.keys(fields).forEach(key => {
            if (fields[key]) {
                fields[key].value = profile[key] || "";
            }
        });

        updateDashboardName(profile);
    }

    
    function restoreSavedFieldColors() {
    const profile = getProfile();

    Object.keys(fields).forEach(key => {
        const input = fields[key];

        if (
            Object.prototype.hasOwnProperty.call(profile, key) &&
            profile[key] !== "" &&
            profile[key] === input.value.trim()
        ) {
            input.classList.remove("profile-invalid", "profile-valid");
            input.classList.add("profile-saved");

            const error = input.parentElement.querySelector(".profile-error");
            if (error) error.textContent = "";
        }
    });
    }


    function updateDashboardName(profile = getProfile()) {
        if (!dashboardName) return;

        const fullName = [
            profile.firstName,
            profile.lastName
        ].filter(Boolean).join(" ").trim();

        dashboardName.textContent = fullName || "نام و نام خانوادگی";
    }

    
function toEnglishDigits(value) {
    return value
        .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

saveProfileBtn.addEventListener("click", function () {

    const firstName = fields.firstName.value.trim();
    const lastName = fields.lastName.value.trim();
    const nationalCode = toEnglishDigits(fields.nationalCode.value.trim());
    const birthDate = fields.birthDate.value;
    const phone = toEnglishDigits(fields.phone.value.trim());
    const email = fields.email.value.trim();
    const location = fields.location.value.trim();
    const postalCode = toEnglishDigits(fields.postalCode.value.trim());


    if (firstName.length < 3) {
        return showError(fields.firstName, "نام باید حداقل ۳ کاراکتر باشد.");
    }

    if (lastName.length < 2) {
        return showError(fields.lastName, "نام خانوادگی باید حداقل ۲ کاراکتر باشد.");
    }

    if (!/^\d{10}$/.test(nationalCode)) {
        return showError(fields.nationalCode, "کد ملی باید دقیقاً ۱۰ رقم باشد.");
    }


    if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
        return showError(fields.birthDate, "تاریخ تولد را کامل وارد کنید.");
    }

    const date = new Date(birthDate + "T00:00:00");

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== birthDate
    ) {
        return showError(fields.birthDate, "تاریخ تولد معتبر نیست.");
    }


    if (!/^09\d{9}$/.test(phone)) {
        return showError(fields.phone, "شماره تماس باید ۱۱ رقم باشد و با 09 شروع شود.");
    }


    if (!/^[a-z0-9._%+-]+@gmail\.com$/i.test(email)) {
        return showError(fields.email, "ایمیل باید با @gmail.com تمام شود.");
    }


    if (location.length < 25) {
        return showError(fields.location, "آدرس باید حداقل ۲۵ کاراکتر باشد.");
    }


    if (!/^\d{10}$/.test(postalCode)) {
        return showError(fields.postalCode, "کد پستی باید دقیقاً ۱۰ رقم باشد.");
    }


    const profile = {
        firstName,
        lastName,
        nationalCode,
        birthDate,
        phone,
        email,
        location,
        postalCode
    };

    localStorage.setItem(profileKey, JSON.stringify(profile));

    updateDashboardName(profile);

    alert("اطلاعات با موفقیت ذخیره شد.");
});


function normalizeDigits(value) {
    return value
        .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

function getErrorElement(input) {
    let error = input.parentElement.querySelector(".profile-error");

    if (!error) {
        error = document.createElement("small");
        error.className = "profile-error";
        input.insertAdjacentElement("afterend", error);
    }

    return error;
}

function validateProfileField(key) {
    const input = fields[key];
    const value = input.value.trim();
    let message = "";

    switch (key) {
        case "firstName":
            if (value.length < 3)
                message = "نام باید حداقل ۳ کاراکتر باشد.";
            break;

        case "lastName":
            if (value.length < 2)
                message = "نام خانوادگی باید حداقل ۲ کاراکتر باشد.";
            break;

        case "nationalCode":
            if (!/^\d{10}$/.test(normalizeDigits(value)))
                message = "کد ملی باید دقیقاً ۱۰ رقم باشد.";
            break;

        case "birthDate": {
            if (!value) {
                message = "تاریخ تولد را وارد کنید.";
            } else {
                const date = new Date(value + "T00:00:00");
            }
            break;
        }

        case "phone":
            if (!/^09\d{9}$/.test(normalizeDigits(value)))
                message = "شماره باید ۱۱ رقم باشد و با 09 شروع شود.";
            break;

        case "email":
            if (!/^[a-z0-9._%+-]+@gmail\.com$/i.test(value))
                message = "ایمیل باید با @gmail.com تمام شود.";
            break;

        case "location":
            if (value.length < 25)
                message = "آدرس باید حداقل ۲۵ کاراکتر باشد.";
            break;

        case "postalCode":
            if (!/^\d{10}$/.test(normalizeDigits(value)))
                message = "کد پستی باید دقیقاً ۱۰ رقم باشد.";
            break;
    }

    const error = getErrorElement(input);

    error.textContent = message;
    input.classList.toggle("profile-invalid", Boolean(message));
    input.classList.toggle("profile-valid", !message);
    input.classList.remove("profile-saved");

    return !message;
}

Object.keys(fields).forEach(key => {
    const input = fields[key];

    input.addEventListener("input", () => {
        validateProfileField(key);
    });

    input.addEventListener("blur", () => {
        validateProfileField(key);
    });

    input.addEventListener("focus", () => {
        if (input.classList.contains("profile-saved")) {
            input.classList.remove("profile-saved");
            input.classList.add("profile-invalid");
        }
    });
});


saveProfileBtn.addEventListener("click", function () {
    const keys = Object.keys(fields);


    const valid = keys
        .map(key => validateProfileField(key))
        .every(Boolean);

    if (!valid) {
        const firstInvalid = keys
            .map(key => fields[key])
            .find(input => input.classList.contains("profile-invalid"));

        firstInvalid?.focus();
        return;
    }

    const profile = {};

    keys.forEach(key => {
        profile[key] = fields[key].value.trim();
    });


    ["nationalCode", "phone", "postalCode"].forEach(key => {
        profile[key] = normalizeDigits(profile[key]);
    });

    localStorage.setItem(profileKey, JSON.stringify(profile));

    updateDashboardName(profile);


    keys.forEach(key => {
        const input = fields[key];

        input.classList.remove("profile-invalid", "profile-valid");
        input.classList.add("profile-saved");

        getErrorElement(input).textContent = "";
    });
});



    document.querySelector(".dashbord-box.settings") ?.addEventListener("click", fillProfile);

    fillProfile();
    restoreSavedFieldColors();
}
