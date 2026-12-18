 //----- منطق کلیک روی کارت ها ----//

const FAVORITES_KEY = "my-favorite-products"; 
let favoriteMessageTimer;

function getSavedFavorites() { 
    try { 
        return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || []; 
    } 
    catch (error) { 
        return []; 
    } 
}

function saveFavorites(favorites) { 
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)
    ); 
}

function showFavoriteMessage(action) {  
  
    if (action === "add") {  
  
        let message = document.getElementById("favorite-message");  
  
        if (!message) {  
            message = document.createElement("div");  
            message.id = "favorite-message";  
            message.innerHTML = `  
                <span class="success-check">✓</span>  
                <span>محصول با موفقیت به بخش مورد علاقه ها اضافه شد</span>   
                `;  
            document.body.appendChild(message);  
        }  
  
        message.classList.add("show");  
  
        clearTimeout(favoriteMessageTimer);  
  
        favoriteMessageTimer = setTimeout(function () {  
            message.classList.remove("show");  
        }, 2000);  
  
    } 
    else if (action === "remove") {  
  
        let messageremove = document.getElementById("favorite-message-remove");  
  
        if (!messageremove) {  
            messageremove = document.createElement("div");  
            messageremove.id = "favorite-message-remove";  
            messageremove.innerHTML = `  
                <span class="success-check">✓</span>  
                <span>محصول با موفقیت از بخش مورد علاقه ها حذف شد</span>  
            `;  
            document.body.appendChild(messageremove);  
        }  
  
        messageremove.classList.add("show");  
  
        clearTimeout(favoriteMessageTimer);  
  
        favoriteMessageTimer = setTimeout(function () {  
            messageremove.classList.remove("show");  
        }, 2000);  
    }  
}

function updateBookmarkIcon(button, isFavorite) {
    const icon = button.querySelector("i");

     if (!icon) 
        return; 
    icon.classList.toggle("bi-bookmark", !isFavorite); 
    icon.classList.toggle("bi-bookmark-fill", isFavorite); 
    icon.style.color = isFavorite ? "red" : ""; 
}

function getProductId(card) { 

 const title = card.querySelector(".title-Devices")?.textContent.trim() || ""; 
 const image = card.querySelector(".Devices-image img")?.getAttribute("src") || ""; 
 return `${title}__${image}`; 

}

function addToFavorites(card) { 
    const titleElement = card.querySelector(".title-Devices"); 
    const imageElement = card.querySelector(".Devices-image img"); 
    const priceElement = card.querySelector(".price"); 
    const bookmarkButton = card.querySelector(".bookmark");

     if (!titleElement || !imageElement || !priceElement || !bookmarkButton) {
     return; 
    } 
     const productId = getProductId(card); 
     const favorites = getSavedFavorites(); 
     const alreadyExists = favorites.some(function (product) 
     { 
        return product.id === productId; 
     }); 

     if (alreadyExists) { 
        updateBookmarkIcon(bookmarkButton, true); 
        return; 
    } 
    const product = { 
        id: productId, 
        title: titleElement.textContent.trim(), 
        image: imageElement.getAttribute("src"), 
        price: priceElement.textContent.trim() 
    }; 
        favorites.push(product); 
        saveFavorites(favorites); 
        updateBookmarkIcon(bookmarkButton, true);       
}

function removeFromFavorites(card) {  
    const productId = getProductId(card);  
  
    const favorites = getSavedFavorites().filter(function (product) {  
        return product.id !== productId;  
    });  
  
    saveFavorites(favorites);  
   
    const favoriteCard = document.querySelector(  
        `#Favorites-section.Devices-card[data-product-id="${CSS.escape(productId)}"]`  
    );  

    if (favoriteCard) {  
        favoriteCard.remove();  
    } 
    
 
    const bookmark = card.querySelector(".bookmark");  
    if (bookmark) {  
        updateBookmarkIcon(bookmark, false);  
    }  
}

function renderFavorites() { 
    const favoritesSection = document.getElementById("Favorites-section");

     if (!favoritesSection) return; 
      const favoritesCards = favoritesSection.querySelector(".Devices-cards"); 

      if (!favoritesCards) return; 
      const favorites = getSavedFavorites(); 
      favoritesCards.innerHTML = ""; 


      favorites.forEach(function (product) { 
      const newCard = document.createElement("div"); 
      newCard.className = "Devices-card clickable-card"; 
      newCard.dataset.productId = product.id; 

      const bookmark = document.createElement("button"); 
      bookmark.className = "bookmark"; 
      bookmark.type = "button"; 
      bookmark.setAttribute("aria-label", "حذف از علاقه‌مندی‌ها"); 

      const icon = document.createElement("i"); icon.className = "bi bi-bookmark-fill"; 
      icon.style.color = "red"; 
      bookmark.appendChild(icon); 

      const imageBox = document.createElement("div"); 
      imageBox.className = "Devices-image";

      const image = document.createElement("img"); 
      image.src = product.image; 
      image.alt = product.title; 
      imageBox.appendChild(image);

      const info = document.createElement("div"); 
      info.className = "Devices-info"; 

      const title = document.createElement("span"); 
      title.className = "title-Devices"; 
      title.textContent = product.title;

      const priceBox = document.createElement("div");
      priceBox.className = "price-Devices"; 

      const price = document.createElement("span"); 
      price.className = "price"; 
      price.textContent = product.price; 
      priceBox.appendChild(price); 
      info.append(title, priceBox); 

      const buttonBox = document.createElement("div"); 
      buttonBox.className = "box-btn"; 

      const viewButton = document.createElement("button"); 
      viewButton.className = "Devices-btn"; 
      viewButton.type = "button"; 
      viewButton.textContent = "مشاهده محصول"; 

      buttonBox.appendChild(viewButton); 
      newCard.append(bookmark, imageBox, info, buttonBox); 
      favoritesCards.appendChild(newCard); 
    }); 
}

function syncBookmarkIcons() { 

    const favorites = getSavedFavorites();

    document.querySelectorAll(".Devices-card").forEach(function (card){ 
    const bookmark = card.querySelector(".bookmark"); 
    if (!bookmark)
         return; 
         const productId = getProductId(card); 
         const isFavorite = favorites.some(function (product) { 
         return product.id === productId; 
        });
         updateBookmarkIcon(bookmark, isFavorite); 
        }); 
}


document.addEventListener("click", function (event) {

    const bookmark = event.target.closest(".bookmark");

    if (bookmark) {
        event.preventDefault();
        event.stopPropagation();

        const card = bookmark.closest(".Devices-card");
        
    if (!card) return;

        const productId = getProductId(card);
        const favorites = getSavedFavorites();

        const alreadyExists = favorites.some(function (product) {
            return product.id === productId;
        });

        if (alreadyExists) {
            removeFromFavorites(card);
            showFavoriteMessage("remove");
        } else {
            addToFavorites(card);
            showFavoriteMessage("add");
        }

        renderFavorites();
        syncBookmarkIcons();

        return;
    }

    const viewButton = event.target.closest(".Devices-btn");

    if (viewButton) {
        event.preventDefault();
        event.stopPropagation();

        const card = viewButton.closest(".Devices-card");

        if (!card) return;
        const title = card.querySelector(".title-Devices");
        const price = card.querySelector(".price");
        const image = card.querySelector(".Devices-image img");

        if (!title || !price || !image)
            return;

        const product = {
            name: title.textContent.trim(),
            price: price.textContent.trim(),
            image: image.getAttribute("src")
        };

        localStorage.setItem("selectedProduct", JSON.stringify(product));

        window.location.href = "Devices.html";
    }

});
   
renderFavorites();
syncBookmarkIcons();

//----- منطق کلیک روی کارت ها ----//


// ---ساخت هر صفحه مطابق اطلاعات همون کارت---//

const savedProduct = JSON.parse(localStorage.getItem("selectedProduct"));

if (savedProduct) {

    const nameProduct = document.querySelector(".name-product");
    const priceProduct = document.querySelector(".Price-mobail span");
    const mainImage = document.querySelector(".main-img");

    if (nameProduct) {
        nameProduct.textContent = savedProduct.name;
    }
    
    if (priceProduct) {
        priceProduct.textContent = savedProduct.price;
    }
    if (mainImage) {
        mainImage.src = savedProduct.image;
    }
}

// ---ساخت هر صفحه مطابق اطلاعات همون کارت---//