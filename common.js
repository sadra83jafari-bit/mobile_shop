
//---- جا به جا شدن کارت های بخش محصولات----//

const nextbutton = document.getElementById("next-button");
const backbutton = document.getElementById("back-button");

const cardsContainerDevices = document.querySelector(".Devices-cards");
const boxCardDevices = document.querySelector(".box-Devices");

nextbutton.addEventListener("click", backmove);
backbutton.addEventListener("click", nextmove);

let Position = 0;

function getDevicesGap() {
    const style =
        getComputedStyle(cardsContainerDevices);
    return parseFloat(style.gap) || 0;
}

function getDevicesTotalWidth() {
    return cardsContainerDevices.scrollWidth;
}

function getDevicesMaxPosition() {
    const totalWidth =
        getDevicesTotalWidth();
    const visibleWidth =
        boxCardDevices.clientWidth;
    const maxPosition =
        totalWidth - visibleWidth;
    return Math.max(0, maxPosition);
}

function updateDevicesSlider() {
    cardsContainerDevices.style.transform =
        `translateX(${Position}px)`;
}

function nextmove() {
    const maxPosition =
        getDevicesMaxPosition();
    if (Position < maxPosition) {
        const gap =
            getDevicesGap();
        const card =
            cardsContainerDevices.querySelector(".Devices-card");
        const cardWidth =
            card.getBoundingClientRect().width;
        const step =
            cardWidth + gap;
        Position += step;
        if (Position > maxPosition){
            Position = maxPosition;
        }
        updateDevicesSlider();
    }
}

function backmove() {
    const gap =
        getDevicesGap();
    const card =
        cardsContainerDevices.querySelector(".Devices-card");
    const cardWidth =
        card.getBoundingClientRect().width;
    const step =
        cardWidth + gap;
    Position -= step;
    if (Position < 0) {
        Position = 0;
    }
    updateDevicesSlider();
}

window.addEventListener("resize", () => {
    const maxPosition =
        getDevicesMaxPosition();
    if (Position > maxPosition) {
        Position = maxPosition;
    }
    updateDevicesSlider();
});

//---- جا به جا شدن کارت های بخش محصولات----//
