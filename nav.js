
//-----باز شدن سبد خرید----//

const cartIcon = document.querySelector('.bi-cart2');

cartIcon.addEventListener('click', () => {
    location.href = 'shoping.html';
});

//-----باز شدن سبد خرید----//

//------  باز شدن نوار ------//

const hamburger = document.getElementById("hamburger");
const navbar = document.querySelector(".navbar");

hamburger.addEventListener("click", () => {
    navbar.classList.toggle("menu-open");
    navbar.classList.toggle("width");
});

//------ باز شدن نوار ------//

//------- باز شدن صفحه یوزر ---- //
const person = document.querySelector('.bi-person');

person.addEventListener("click" , () => {
    location.href = 'user.html';
});
//------- باز شدن صفحه یوزر ---- //


//-----آیکون سبد خرید و عدد روی آن----//

(function () {

    const CART_KEY = "cartProducts";

    const cartIcon = document.querySelector(".bi-cart2");

    if (!cartIcon) return;

    // استایل نشانگر اینجا اضافه می‌شود تا نیازی به تغییر پنج فایل CSS نباشد
    const style = document.createElement("style");
    style.textContent = `
        .cart-link{
            position: relative;
            display: inline-flex;
            color: inherit;
            text-decoration: none;
        }
        /* اندازه‌ی نشانگر با اندازه‌ی آیکون تغییر می‌کند (روی موبایل آیکون‌ها کوچک‌ترند) */
        .cart-badge{
            position: absolute;
            top: -0.7em;
            right: -0.8em;
            min-width: 1.7em;
            height: 1.7em;
            padding: 0 0.4em;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            background-color: var(--red-color, #fa131b);
            color: #fff;
            font-family: Tahoma, sans-serif;
            font-size: max(9px, 0.4em);
            font-weight: bold;
            line-height: 1;
            pointer-events: none;
        }
        .cart-badge[hidden]{
            display: none;
        }
        .cart-badge.bump{
            animation: cart-badge-bump 0.35s ease;
        }
        @keyframes cart-badge-bump{
            0%   { transform: scale(1); }
            50%  { transform: scale(1.35); }
            100% { transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce){
            .cart-badge.bump{ animation: none; }
        }
    `;
    document.head.appendChild(style);

    // آیکون سبد داخل یک لینک قرار می‌گیرد (کلیک روی آیکون یا عدد، به صفحه‌ی سبد می‌رود)
    const cartLink = document.createElement("a");
    cartLink.className = "cart-link";
    cartLink.href = "shoping.html";
    cartLink.setAttribute("aria-label", "سبد خرید");

    cartIcon.parentNode.insertBefore(cartLink, cartIcon);
    cartLink.appendChild(cartIcon);

    const badge = document.createElement("span");
    badge.className = "cart-badge";
    badge.hidden = true;
    cartLink.appendChild(badge);

    // تعداد کل کالاهای سبد (همان عددی که در فاکتور کنار «کالا» نوشته می‌شود)
    function getCartCount() {
        try {
            const cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
            return cart.reduce(function (sum, product) {
                return sum + (Number(product.quantity) || 0);
            }, 0);
        } catch (error) {
            return 0;
        }
    }

    let shownCount = 0;

    // هر صفحه‌ای که سبد را تغییر می‌دهد این تابع را صدا می‌زند
    window.updateCartBadge = function () {
        const count = getCartCount();

        badge.hidden = count <= 0;
        badge.textContent = count > 99 ? "99+" : String(count);
        cartLink.setAttribute(
            "aria-label",
            count > 0 ? "سبد خرید (" + count + " کالا)" : "سبد خرید"
        );

        // وقتی کالا اضافه می‌شود، عدد یک ضربه‌ی کوچک می‌زند
        if (count > shownCount) {
            badge.classList.remove("bump");
            void badge.offsetWidth;
            badge.classList.add("bump");
        }

        shownCount = count;
    };

    window.updateCartBadge();

    // وقتی با دکمه‌ی برگشت مرورگر به صفحه برمی‌گردیم یا سبد در تب دیگری عوض می‌شود
    window.addEventListener("pageshow", function () {
        window.updateCartBadge();
    });

    window.addEventListener("storage", function (event) {
        if (event.key === CART_KEY || event.key === null) {
            window.updateCartBadge();
        }
    });

})();

//-----آیکون سبد خرید و عدد روی آن----//

//----- دکمه‌های ادمین پنل و ورود در نوار هدر (آیکون‌های بوت‌استرپ) ----//

(function () {
    const iconNav = document.querySelector(".icon-nav");

    if (!iconNav) return;

    function addIconLink(href, iconClass, label) {
        const link = document.createElement("a");
        link.className = "nav-icon-link";
        link.href = href;
        link.title = label;
        link.setAttribute("aria-label", label);

        const icon = document.createElement("i");
        icon.className = "bi " + iconClass;
        link.appendChild(icon);

        iconNav.appendChild(link);
    }

    addIconLink("admin/index.html", "bi-person-gear", "ادمین پنل");
    addIconLink("login.html", "bi-box-arrow-in-left", "ورود");
})();

//----- دکمه‌های ادمین پنل و ورود در نوار هدر ----//


//----- دکمه‌هایی که با data-href به صفحه‌ی دیگری وصل می‌شوند ----//

document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-href]");

    if (target) {
        location.href = target.dataset.href;
    }
});

//----- دکمه‌هایی که با data-href به صفحه‌ی دیگری وصل می‌شوند ----//
