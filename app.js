//----- جا به جایی کارت های بخش پیشنهادات روزانه----//

const nextBtn = document.getElementById("next-btn");
const backBtn = document.getElementById("back-btn");

const cardsContainer = document.querySelector(".cards");
const boxCard = document.querySelector(".box-card");

nextBtn.addEventListener("click", moveback);
backBtn.addEventListener("click", movenext);

let currentPosition = 0;

function getGap() {
    const style = getComputedStyle(cardsContainer);
    return parseFloat(style.gap) || 0;
}

function getTotalWidth() {
    return cardsContainer.scrollWidth;
}

function getMaxPosition() {
    const totalWidth = getTotalWidth();
    const visibleWidth = boxCard.clientWidth;
    const maxPosition = totalWidth - visibleWidth;
    return Math.max(0, maxPosition);
}

function updateSlider() {
    cardsContainer.style.transform =
        `translateX(${currentPosition}px)`;
}

function movenext() {
    const maxPosition = getMaxPosition();
    if (currentPosition < maxPosition) {
        const gap = getGap();
        const card = cardsContainer.querySelector(".product-card");
        const cardWidth = card.getBoundingClientRect().width;
        const step = cardWidth + gap;
        currentPosition += step;
        if (currentPosition > maxPosition) {
            currentPosition = maxPosition;
        }
        updateSlider();
    }
}

function moveback() {
    const gap = getGap();
    const card = cardsContainer.querySelector(".product-card");
    const cardWidth = card.getBoundingClientRect().width;
    const step = cardWidth + gap;
    currentPosition -= step;
    if (currentPosition < 0) {
        currentPosition = 0;
    }
    updateSlider();
}

window.addEventListener("resize", () => {
    const maxPosition = getMaxPosition();
    if (currentPosition > maxPosition) {
        currentPosition = maxPosition;
    }
    updateSlider();
});

//----- جا به جایی کارت های بخش پیشنهادات روزانه----//


document.addEventListener("click", function (event) {

    const cartButton = event.target.closest(".product-card .cart-btn");
    if (!cartButton) 
        return;

    const card = cartButton.closest(".product-card");

    const title = card.querySelector(".title-card");
    const price = card.querySelector(".price");
    const image = card.querySelector(".product-image img");

    if (!title || !price || !image) 
        return;

    const product = {

        name: title.textContent.trim().replace(/\s+/g, " "),
        price: price.textContent.trim(),
        image: image.getAttribute("src")
    };

    localStorage.setItem("selectedProduct", JSON.stringify(product));
    window.location.href = "Devices.html";
});











