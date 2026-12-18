//-------جا به جایی عکس های کارت محصول------//

const imgsTrack = document.querySelector(".imgs-track"); 
const smallImgs = document.querySelectorAll(".imgs-track img"); 
const mainImg = document.querySelector(".main-img"); 
const imgNext = document.querySelector(".img-next"); 
const imgBack = document.querySelector(".img-back"); 

let imgIndex = 0; 

   function moveImages() {   
    const imgWidth = smallImgs[0].getBoundingClientRect().width; 
    const gap = parseFloat(getComputedStyle(imgsTrack).gap); 
    imgsTrack.style.transform = `translateX(${imgIndex * (imgWidth + gap)}px)`; 
    }   

    imgNext.addEventListener("click", function () { 
     if (imgIndex < smallImgs.length - 3) { 
         imgIndex++; moveImages(); 
        } 
    }); 

    imgBack.addEventListener("click", function () { 
     if (imgIndex > 0) { 
         imgIndex--; moveImages(); 
       } 
    });

    smallImgs.forEach(function (img) {
        img.addEventListener("click" , function(){

            const tempSrc = mainImg.src;
            const tempAlt = mainImg.alt;

             mainImg.src = img.src;
             mainImg.alt = img.alt;

             img.src = tempSrc;
             img.Alt = tempAlt
        });
    });

//-------جا به جایی عکس های کارت محصول------//


//------جا به جایی صفحه های نظرات و معرفی و مشخصات------//

    const description = document.getElementById("description");
    const specs = document.getElementById("specs");
    const Feedback = document.getElementById("Feedback");

    const ProductOverview = document.getElementById("ProductOverview");
    const Specifications = document.getElementById("Specifications");
    const CustomerReviews = document.getElementById("CustomerReviews");


description.addEventListener("click" , function () {
        ProductOverview.classList.remove('hiaden');
        description.style.color = 'red';

        Specifications.classList.add('hiaden');
        specs.style.color = 'black';

        CustomerReviews.classList.add('hiaden');
        Feedback.style.color = 'black';
})

specs.addEventListener("click" , function () {
        Specifications.classList.remove('hiaden');
        specs.style.color = 'red';

        ProductOverview.classList.add('hiaden');
        description.style.color = 'black';

        CustomerReviews.classList.add('hiaden');
        Feedback.style.color = 'black';
})

Feedback.addEventListener("click" , function () {
        CustomerReviews.classList.remove('hiaden');
        Feedback.style.color = 'red';

        ProductOverview.classList.add('hiaden');
        description.style.color = 'black';

        Specifications.classList.add('hiaden');
        specs.style.color = 'black';
 })

//------جا به جایی صفحه های نظرات و معرفی و مشخصات------//


//------ساخت کارت ثبت نظر -----//
    
const userStars = document.querySelectorAll(".user-star i");  
const reviewInput = document.getElementById("text-Reviews-user");  
const reviewButton = document.querySelector(".btn-Reviews");  
const reviewsContainer = document.querySelector(".CustomerReviews-box");  
const reviewCounters = document.querySelectorAll(".number-Feedback");  
  
let selectedStars = 0;  
  
  
function getTodayDate() {  
    const today = new Date();  
  
    const date = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {  
        year: "numeric",  
        month: "2-digit",  
        day: "2-digit",  
        calendar: "persian"  
    }).format(today);  
    return date.replaceAll("/", ".");  
}  
  
userStars.forEach(function (star, index) {  
  
    star.addEventListener("click", function () {  
        selectedStars = index + 1;  
        userStars.forEach(function (item, starIndex) {  
  
            if (starIndex < selectedStars) {  
  
                item.classList.remove("bi-star");  
                item.classList.add("bi-star-fill", "fill");  
  
            } else {  
  
                item.classList.remove("bi-star-fill", "fill");  
                item.classList.add("bi-star");  
  
            }  
        });  
    });  
});  
  
function showSuccessMessage() {  
  
    const successIcon = document.createElement("i");  
    successIcon.classList.add("bi", "bi-check-circle-fill");  
  
    successIcon.style.color = "green";  
    successIcon.style.fontSize = "30px";  
    successIcon.style.display = "block";  
    successIcon.style.textAlign = "center";  
    successIcon.style.margin = "10px auto";  
    reviewButton.parentElement.appendChild(successIcon);  
  
    setTimeout(function () {  
        successIcon.remove();  
    }, 2000);  
}  
  
function createReviewCard(username, date, stars, text) {  
  
    const card = document.createElement("div");  
    card.classList.add("CustomerReviews-card");  
   
  
    const userBox = document.createElement("div");  
    userBox.classList.add("user-box");  
  
    const userIcon = document.createElement("i");  
    userIcon.classList.add("bi", "bi-person", "user-i");  
  
    const userText = document.createElement("div");  
    userText.classList.add("CustomerReviews-text");  
  
    const userName = document.createElement("p");  
    userName.classList.add("user-name");  
    userName.textContent = username;  
  
    const reviewDate = document.createElement("p");  
    reviewDate.classList.add("user-data");  
    reviewDate.textContent = date;  
  
    userText.append(userName, reviewDate);  
    userBox.append(userIcon, userText);  
  
  
    const reviewUser = document.createElement("div");  
    reviewUser.classList.add("Reviews-user");  
  
    const starsBox = document.createElement("div");  
    starsBox.classList.add("stars-box");  
  
    for (let i = 1; i <= 5; i++) {  
        const star = document.createElement("i");  
  
        if (i <= stars) {  
            star.classList.add("bi", "bi-star-fill", "fill");  
        } else {  
            star.classList.add("bi", "bi-star");  
        }  
        starsBox.appendChild(star);  
    }  
  
    const reviewText = document.createElement("p");  
    reviewText.classList.add("user-Message");  
    reviewText.textContent = text;  
    reviewUser.append(starsBox, reviewText);  

    card.append(userBox, reviewUser);  
    return card;  
}  
  
function updateReviewCounters() {  
    reviewCounters.forEach(function (counter) {  
        counter.textContent = Number(counter.textContent) + 1;  
    });  
}  
   
  
reviewButton.addEventListener("click", function () {  
    const reviewText = reviewInput.value.trim();  
  
    if (reviewText === "") {  
  
        alert("لطفاً متن نظر خود را بنویسید.");  
        return;  
    }  
    if (selectedStars === 0) {  
  
        alert("لطفاً امتیاز خود را انتخاب کنید.");  
        return;  
  
    }   
    const username = "علی رضایی";  
    const date = getTodayDate();   
    const newReview = createReviewCard(  
        username,  
        date,  
        selectedStars,  
        reviewText  
    );   
    reviewsContainer.prepend(newReview);   
    updateReviewCounters();  
    showSuccessMessage();  
    reviewInput.value = "";  
    selectedStars = 0;  

    userStars.forEach(function (star) {  
        star.classList.remove("bi-star-fill", "fill");  
        star.classList.add("bi-star");  
  
    });  
});

//------ساخت کارت ثبت نظر -----//

   
//--- ساخت کارت سبد خرید ----//

const qtyBtn = document.querySelector(".Qty-btn");
const qtyNumber = qtyBtn.querySelector("span");
const plusBtn = qtyBtn.querySelector(".bi-plus");
const minusBtn = qtyBtn.querySelector(".bi-dash");

plusBtn.addEventListener("click", function () {
    qtyNumber.textContent = Number(qtyNumber.textContent) + 1;
    quantityError.textContent = "";
});

minusBtn.addEventListener("click", function () {
    const quantity = Number(qtyNumber.textContent);

    if (quantity > 0) {
        qtyNumber.textContent = quantity - 1;
        quantityError.textContent = "";
    }
});


let selectedColor = "";  
let selectedMemory = "";  

const colorError = document.getElementById("color-error");
const memoryError = document.getElementById("memory-error");
const quantityError = document.getElementById("quantity-error");
  
const colorButtons = document.querySelectorAll(".colors button");  
const memoryButtons = document.querySelectorAll(".ssd button");  
  
colorButtons.forEach(function (button) {  
    button.addEventListener("click", function () {  
        selectedColor = button.id; 
        colorError.textContent = ""; 
  
        colorButtons.forEach(function (item) {  
            item.classList.remove("selected");  
        });  
  
        button.classList.add("selected");  
    });  
});  
  
memoryButtons.forEach(function (button) {  
    button.addEventListener("click", function () {  
        selectedMemory = button.textContent.trim(); 
        memoryError.textContent ="";
  
        memoryButtons.forEach(function (item) {  
            item.classList.remove("selected");  
        });  
  
        button.classList.add("selected");  
    });  
});  

function showCartMessage() {

    let message = document.getElementById("cart-message");

    if (!message) {
        message = document.createElement("div");
        message.id = "cart-message";

        message.innerHTML = `
            <span>✓</span>
            محصول با موفقیت به سبد خرید اضافه شد.
        `;

        document.body.appendChild(message);
    }

    message.classList.add("show");

    clearTimeout(window.cartMessageTimer);

    window.cartMessageTimer = setTimeout(function () {
        message.classList.remove("show");
    }, 2000);
}
  
const addBtn = document.querySelector(".Add-btn");

addBtn.addEventListener("click", function () {

    const quantity = Number(qtyNumber.textContent);

    
    if (selectedColor === "") {
        colorError.textContent = "لطفاً رنگ مورد نظر خود را انتخاب کنید.";
    } else {
        colorError.textContent = "";
    }

    if (selectedMemory === "") {
        memoryError.textContent = "لطفاً ظرفیت حافظه را انتخاب کنید.";
    } else {
        memoryError.textContent = "";
    }

    if (quantity <= 0) {
        quantityError.textContent = "لطفاً تعداد محصول را مشخص کنید.";
    } else {
        quantityError.textContent = "";
    }

    if (
        selectedColor === "" ||
        selectedMemory === "" ||
        quantity <= 0
    ) {
        return;
    }

    const productName = document.querySelector(".name-product")
        .textContent.trim().replace(/\s+/g, " ");

    const product = {
        id: productName,
        name: productName,

        image: document.querySelector(".main-img").getAttribute("src"),

        price: Number(
            document.querySelector(".Price-mobail span")
                .textContent.replace(/[^\d]/g, "")
        ),

        color: selectedColor,
        memory: selectedMemory,
        quantity: quantity
    };

    let cart = JSON.parse(localStorage.getItem("cartProducts")) || [];

    const existingProduct = cart.find(function (item) {
        return (
            item.id === product.id &&
            item.color === product.color &&
            item.memory === product.memory
        );
    });

    if (existingProduct) {
        existingProduct.quantity += product.quantity;
    } else {
        cart.push(product);
    }

    localStorage.setItem("cartProducts", JSON.stringify(cart));

    // عدد روی آیکون سبد خرید (تو نوار بالا) آپدیت می‌شود
    if (typeof updateCartBadge === "function") {
        updateCartBadge();
    }

    showCartMessage();
});

//--- ساخت کارت سبد خرید ----//


                