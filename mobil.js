
// -------- صفحه‌بندی محصولات -------- //


const productsGrid = document.querySelector(".sort");
const productsPerPage = 12;


const allCards = [
    ...productsGrid.querySelectorAll(":scope > .Devices-card"),
    ...Array.from(document.querySelectorAll("template.page-products"))
        .sort((a, b) => Number(a.dataset.page) - Number(b.dataset.page))
        .flatMap(template => Array.from(template.content.querySelectorAll(".Devices-card")))
];

const pageNumbers = document.getElementById("pageNumbers");
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");

const totalPages = Math.max(1, Math.ceil(allCards.length / productsPerPage));
let currentPage = 1;

function createPage(number) {
    const button = document.createElement("button");
    button.classList.add("page-number");
    button.textContent = number;
    if (number === currentPage) {
        button.classList.add("active");
    }
    button.addEventListener("click", function () {
        goToPage(number, true);
    });
    pageNumbers.appendChild(button);
}

function createDots() {
    const dots = document.createElement("span");
    dots.classList.add("pagination-dots");
    dots.textContent = "...";
    pageNumbers.appendChild(dots);
}

function showPages() {
    pageNumbers.innerHTML = "";

    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) createPage(i);
    } else if (currentPage <= 4) {
        for (let i = 1; i <= 4; i++) createPage(i);
        createDots();
        createPage(totalPages);
    } else if (currentPage <= totalPages - 4) {
        createPage(1);
        createDots();
        createPage(currentPage - 1);
        createPage(currentPage);
        createPage(currentPage + 1);
        createDots();
        createPage(totalPages);
    } else {
        createPage(1);
        createDots();
        for (let i = totalPages - 3; i <= totalPages; i++) createPage(i);
    }

    prevPage.disabled = currentPage === 1;
    nextPage.disabled = currentPage === totalPages;

    document.querySelector(".pagination").hidden = totalPages === 1;
}

function showProducts(userClicked) {
    const start = (currentPage - 1) * productsPerPage;


    productsGrid.replaceChildren(...allCards.slice(start, start + productsPerPage));

    if (typeof syncBookmarkIcons === "function") {
        syncBookmarkIcons();
    }

    try {
        const url = new URL(window.location.href);
        if (currentPage === 1) {
            url.searchParams.delete("page");
        } else {
            url.searchParams.set("page", currentPage);
        }
        window.history.replaceState(null, "", url);
    } catch (error) {

    }

    if (userClicked) {
        document.querySelector(".listing-actions").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

function goToPage(number, userClicked) {
    if (number < 1 || number > totalPages) return;
    currentPage = number;
    showPages();
    showProducts(userClicked);
}

prevPage.addEventListener("click", function () {
    goToPage(currentPage - 1, true);
});

nextPage.addEventListener("click", function () {
    goToPage(currentPage + 1, true);
});

const wantedPage = Number(new URLSearchParams(window.location.search).get("page"));

if (Number.isInteger(wantedPage) && wantedPage > 1 && wantedPage <= totalPages) {
    goToPage(wantedPage, false);
} else {
    showPages();
}

// -------- صفحه‌بندی محصولات -------- //





