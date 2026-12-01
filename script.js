const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
let productCards = [];

const SUPABASE_URL = "https://xriigqgpokcvvnnennal.supabase.co";
const SUPABASE_KEY = "sb_publishable_Rkn_UFAvrKoV6QomDyguTw_08RU7xVh";

const { createClient } = await import(
    "https://esm.sh/@supabase/supabase-js@2"
);

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function loadProducts() {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gabim nga Supabase:", error);
        return;
    }

    const container = document.querySelector(".product-container");
    container.innerHTML = "";

    data.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.dataset.id = product.id;
        card.dataset.description = product.description || "";
        card.dataset.topNotes = product.top_notes || "";
        card.dataset.heartNotes = product.heart_notes || "";
        card.dataset.baseNotes = product.base_notes || "";
        card.dataset.size = product.size || "100 ml";
        card.dataset.sizePrices = JSON.stringify(product.size_prices || {});
        
        const sizePrices = product.size_prices || {};

        card.dataset.sortPrice = Number(sizePrices["100 ml"]) || 0;
        
        card.dataset.createdAt = product.created_at || "";

        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image_url}" alt="">
            </div>
            <div class="product-info">
                <p class="category">${product.category}</p>
                <p class="brand"></p>
                <h3></h3>
                <strong>${Number(product.price).toLocaleString("sq-AL")} L</strong>
                <button class="add-to-cart">Zgjidh madhësinë</button>
            </div>
        `;

        card.querySelector("h3").textContent = product.name;
        card.querySelector(".brand").textContent = product.brand || "";
        card.querySelector("img").alt = product.name;
        container.appendChild(card);
    });

    productCards = Array.from(document.querySelectorAll(".product-card"));
}

await loadProducts();

// ================= PAGINATION =================

const productsPerPage = 12;
let currentPage = 1;

function showPage(page, shouldScroll = true) {
    const visibleProducts = Array.from(productCards).filter(function(card) {
        return card.dataset.filtered !== "true";
    });

    const totalPages = Math.ceil(visibleProducts.length / productsPerPage);

    if (totalPages === 0) {
        productCards.forEach(function(card) {
            card.style.display = "none";
        });

        renderPagination(0);
        return;
    }

    if (page > totalPages) {
        page = totalPages;
    }

    currentPage = page;

    // Fshij të gjitha nga pamja
    productCards.forEach(function(card) {
        card.style.display = "none";
    });

    // Shfaq vetëm 12 parfumet e faqes
    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;

    visibleProducts.slice(start, end).forEach(function(card) {
        card.style.display = "";
    });

    renderPagination(totalPages);
    const firstProduct = visibleProducts[start];

    if (shouldScroll && firstProduct) {
        firstProduct.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}


function renderPagination(totalPages) {
    const pagination = document.getElementById("pagination");
    if (!pagination) {
        console.error("Elementi pagination nuk u gjet në HTML.");
        return;
    }

    pagination.innerHTML = "";

    if (totalPages <= 1) {
        return;
    }

    // Butoni "Mbrapa"
    const previousButton = document.createElement("button");
    previousButton.textContent = "‹";
    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", function() {
        if (currentPage > 1) {
            showPage(currentPage - 1);
        }
    });

    pagination.appendChild(previousButton);


    // Numrat e faqeve
    for (let i = 1; i <= totalPages; i++) {

        const pageButton = document.createElement("button");

        pageButton.textContent = i;

        if (i === currentPage) {
            pageButton.classList.add("active");
        }

        pageButton.addEventListener("click", function() {
            showPage(i);
        });

        pagination.appendChild(pageButton);
    }


    // Butoni "Përpara"
    const nextButton = document.createElement("button");
    nextButton.textContent = "›";
    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", function() {
        if (currentPage < totalPages) {
            showPage(currentPage + 1);
        }
    });

    pagination.appendChild(nextButton);
}


// Fillimi
showPage(1);

// ================= SEARCH, FILTER & SORT =================
let selectedCategory = "ALL";

const sortSelect = document.getElementById("sortProducts");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const clearFiltersButton = document.getElementById("clearFilters");

function applyProductFilters() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const minPrice = minPriceInput.value.trim() === ""
        ? null
        : Number(minPriceInput.value);
    
    const maxPrice = maxPriceInput.value.trim() === ""
        ? null
        : Number(maxPriceInput.value);

    productCards.forEach(function(card) {
        const name = card.querySelector("h3").textContent.toLowerCase();
        const category = card.querySelector(".category").textContent.trim().toUpperCase();
        const price = Number(card.dataset.sortPrice);

        const matchesSearch = name.includes(searchTerm);

        const matchesCategory =
            selectedCategory === "ALL" ||
            category === selectedCategory;

        const matchesMinPrice =
            minPrice === null || price >= minPrice;

        const matchesMaxPrice =
            maxPrice === null || price <= maxPrice;

        const matches = 
            matchesSearch &&
            matchesCategory &&
            matchesMinPrice &&
            matchesMaxPrice;
           
        card.dataset.filtered = matches ? "false" : "true";
    });
    const sortType = sortSelect.value;

    productCards.sort(function(a, b) {

        const priceA = Number(a.dataset.sortPrice);
        const priceB = Number(b.dataset.sortPrice);

        const nameA = a.querySelector("h3").textContent.trim();
        const nameB = b.querySelector("h3").textContent.trim();

        const dateA = new Date(a.dataset.createdAt).getTime() || 0;
        const dateB = new Date(b.dataset.createdAt).getTime() || 0;

        if (sortType === "price-low") {
            return priceA - priceB;
        }

         if (sortType === "price-high") {
            return priceB - priceA;
        }

        if (sortType === "name-az") {
            return nameA.localeCompare(nameB, "sq");
        }

        if (sortType === "name-za") {
            return nameB.localeCompare(nameA, "sq");
        }

        return dateB - dateA;
    });

    const container = document.querySelector(".product-container");

    productCards.forEach(function(card) {
        container.appendChild(card);
    });

    currentPage = 1;
    showPage(1, false);

}

// Kërkimi
searchInput.addEventListener("input", applyProductFilters);
searchButton.addEventListener("click", applyProductFilters);

// Renditja
sortSelect.addEventListener("change", applyProductFilters);

// Filtrimi sipas çmimit
minPriceInput.addEventListener("input", applyProductFilters);
maxPriceInput.addEventListener("input", applyProductFilters);

// Kategoritë nga kartat e koleksionit
const categoryFilters = document.querySelectorAll(".category-filter");

categoryFilters.forEach(function(filter) {

    filter.addEventListener("click", function() {

        selectedCategory = this.dataset.category;

        searchInput.value = "";

        applyProductFilters();
    });

});

// Kategoritë nga menuja
const navCategoryFilters = document.querySelectorAll(".nav-category-filter");

navCategoryFilters.forEach(function(filter) {

    filter.addEventListener("click", function() {

        selectedCategory = this.dataset.category;

        searchInput.value = "";

        applyProductFilters();
    });

});

// Shfaq të gjitha parfumet
const showAll = document.getElementById("showAll");

showAll.addEventListener("click", function() {

    selectedCategory = "ALL";

    searchInput.value = "";
    minPriceInput.value = "";
    maxPriceInput.value = "";
    sortSelect.value = "default";

    applyProductFilters();
});


// Pastro filtrat
clearFiltersButton.addEventListener("click", function() {

    selectedCategory = "ALL";

    searchInput.value = "";
    minPriceInput.value = "";
    maxPriceInput.value = "";
    sortSelect.value = "default";

    applyProductFilters();
});

const productModal = document.getElementById("productModal");
const closeModal = document.getElementById("closeModal");

const sizeSelect = document.getElementById("modalSizeSelect");

sizeSelect.addEventListener("change", function () {
    if (!currentProduct) return;

    const selectedOption = sizeSelect.options[sizeSelect.selectedIndex];

    currentProduct.size = selectedOption.value;
    currentProduct.price = Number(selectedOption.dataset.price);

    modalPrice.textContent =
        currentProduct.price.toLocaleString("sq-AL") + " L";
});

const modalImage = document.getElementById("modalImage");
const modalCategory = document.getElementById("modalCategory");
const modalName = document.getElementById("modalName");
const modalPrice = document.getElementById("modalPrice");



let currentProduct = null;
const addToCartModal = document.querySelector(".order-modal");

productCards.forEach(function(card) {

    card.addEventListener("click", function(event) {
        if (event.target.closest(".add-to-cart")) {
            return;
        }

        const image = card.querySelector(".product-image img");
        const category = card.querySelector(".category");
        const name = card.querySelector("h3");
        const price = card.querySelector("strong");

        modalImage.src = image.src;
        modalImage.alt = image.alt;
        modalCategory.textContent = category.textContent;
        modalName.textContent = name.textContent;
        modalPrice.textContent = price.textContent;
        
        currentProduct = {
            name: name.textContent.trim(),
            price: Number(
                price.textContent
                    .replace(/\./g, "")
                    .replace(/,/g, "")
                    .replace(" L", "")
                    .trim()
            ),
            image: image.src
        };
        
        document.getElementById("modalTopNotes").textContent =
            card.dataset.topNotes || "Nuk ka informacion";

        document.getElementById("modalHeartNotes").textContent =
            card.dataset.heartNotes || "Nuk ka informacion";

        document.getElementById("modalBaseNotes").textContent =
            card.dataset.baseNotes || "Nuk ka informacion";

        const sizeSelect = document.getElementById("modalSizeSelect");
        const sizePrices = JSON.parse(card.dataset.sizePrices || "{}");

        sizeSelect.innerHTML = "";

        const availableSizes = Object.entries(sizePrices)
            .filter(([size, price]) => price !== null && price !== "");

        availableSizes.forEach(([size, price]) => {
            const option = document.createElement("option");
            option.value = size;
            option.textContent = `${size} - ${Number(price).toLocaleString("sq-AL")} L`;
            option.dataset.price = price;
            sizeSelect.appendChild(option);
        });

        if (availableSizes.length > 0) {
            currentProduct = {
                name: name.textContent.trim(),
                image: image.src,
                size: sizeSelect.value,
                price: Number(sizeSelect.options[0].dataset.price)
            };

            modalPrice.textContent =
                currentProduct.price.toLocaleString("sq-AL") + " L";
        }

        document.getElementById("modalDescription").textContent =
            card.dataset.description || "Nuk ka përshkrim";
        productModal.classList.add("active");
    });

});

closeModal.addEventListener("click", function() {
    productModal.classList.remove("active");
});

productModal.addEventListener("click", function(event) {
    if (event.target === productModal) {
        productModal.classList.remove("active");
    }
});

const decreaseQuantity = document.getElementById("decreaseQuantity");
const increaseQuantity = document.getElementById("increaseQuantity");
const quantityDisplay = document.getElementById("quantity");

function validateQuantity() {
    const value = Number(quantityDisplay.value);

    if (!Number.isInteger(value) || value < 1) {
        quantityDisplay.value = 1;
    }
}

increaseQuantity.addEventListener("click", function () {
    validateQuantity();
    quantityDisplay.value = Number(quantityDisplay.value) + 1;
});

decreaseQuantity.addEventListener("click", function () {
    validateQuantity();

    if (Number(quantityDisplay.value) > 1) {
        quantityDisplay.value = Number(quantityDisplay.value) - 1;
    }
});

quantityDisplay.addEventListener("change", validateQuantity);
quantityDisplay.addEventListener("blur", validateQuantity);

const cartButton = document.getElementById("cartButton");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");

cartButton.addEventListener("click", function () {
    cartOverlay.classList.add("active");
});

closeCart.addEventListener("click", function () {
    cartOverlay.classList.remove("active");
});

cartOverlay.addEventListener("click", function (event) {
    if (event.target === cartOverlay) {
        cartOverlay.classList.remove("active");
    }
});

let cart = [];



function addProductToCart(product, quantity) {

    const existingProduct = cart.find(item => 
        item.name === product.name &&
        item.size === product.size
    );

    if (existingProduct) {
        existingProduct.quantity += quantity;
    } else {
        cart.push({
            name: product.name,
            price: product.price,
            image: product.image,
            size: product.size || "100 ml",
            quantity: quantity
        });
    }

    renderCart();
}

const addToCartButtons = document.querySelectorAll(".add-to-cart");

addToCartButtons.forEach(function(button) {
    button.addEventListener("click", function(event) {
        event.stopPropagation();
        const card = this.closest(".product-card");
        card.click();
    });
});

addToCartModal.addEventListener("click", function () {

    if (!currentProduct) {
        return;
    }

    const quantity = Number(quantityDisplay.value) || 1;

    addProductToCart(
        {
            name: currentProduct.name,
            price: currentProduct.price,
            image: currentProduct.image,
            size: currentProduct.size
        },
        quantity
    );

    quantityDisplay.value = 1;

    productModal.classList.remove("active");
    cartOverlay.classList.add("active");
});

function renderCart() {

    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="empty-cart">Shporta është bosh.</p>
        `;

        cartTotal.textContent = "0 L";
        cartCount.textContent = "0";

        return;
    }

    let total = 0;
    let totalQuantity = 0;

    cart.forEach(function(item) {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;
        totalQuantity += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.classList.add("cart-item");

        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">

            <div class="cart-item-info">
                <h3>${item.name}</h3>

                <p>${item.size || "100 ml"}</p>

                <p>${item.price.toLocaleString("en-US")} L</p>

                <div class="cart-item-quantity">
                    <button class="cart-decrease">−</button>

                    <span>${item.quantity}</span>

                    <button class="cart-increase">+</button>
                </div>
            </div>

            <div class="cart-item-actions">

                <strong class="cart-item-total">
                    ${itemTotal.toLocaleString("en-US")} L
                </strong>

                <button class="remove-cart-item">Hiq</button>
            </div>
        `;

        cartItem.querySelector(".cart-decrease").addEventListener("click", function() {
            if (item.quantity > 1) {
                item.quantity--;
                renderCart();
            }
        });

        cartItem.querySelector(".cart-increase").addEventListener("click", function() {
            item.quantity++;
            renderCart();
        });

        cartItem.querySelector(".remove-cart-item").addEventListener("click", function() {
            cart = cart.filter(function(cartProduct) {
                return cartProduct !== item;
            });
            renderCart();
        });
        cartItems.appendChild(cartItem);
    });
    cartTotal.textContent = total.toLocaleString("en-US") + " L";
    cartCount.textContent = totalQuantity;
}

const checkoutButton = document.getElementById("checkoutButton");
const checkoutOverlay = document.getElementById("checkoutOverlay");
const closeCheckout = document.getElementById("closeCheckout");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");

// ================= CHECKOUT SETTINGS =================
// Kursi zyrtar: 1 EUR = 89.65 ALL
// Përditësoje këtë vlerë kur ndryshon kursi i Bankës së Shqipërisë.
const EURO_RATE = 89.65;

// Shto ose hiq qytete sipas dëshirës
const cities = {
    "Shqipëri": [
        "Tiranë", "Shkodër", "Elbasan", "Vlorë", "Korçë",
        "Fier", "Berat", "Lushnjë", "Pogradec", "Kavajë",
        "Laç", "Lezhë", "Kukës", "Gjirokastër", "Patosi",
        "Krujë", "Kuçovë", "Sarandë", "Peshkopi", "Burrel",
        "Cërrik", "Skrapar", "Shijak", "Librazhd", "Tepelenë",
        "Gramsh", "Policani", "Bulqizë", "Përmet", "Fushë Krujë",
        "Kamëz", "Rrëshen", "Ballsh", "Mamurras", "Bajram Curri",
        "Ersekë", "Peqin", "Divjakë", "Selenica", "Bilisht",
        "Roskovec", "Këlcyrë", "Pukë", "Memaliaj", "Rrogozhinë",
        "Ura Vajgurore", "Himarë", "Delvinë", "Vorë", "Koplik",
        "Maliq", "Prrenjas", "Libohovë", "Orikum", "Fushë Arrëz",
        "Shëngjin", "Rubik", "Milot", "Leskovik", "Konispol",
        "Durrës", "Has", "Bajzë", "Velipojë", "Bushat", "Reps",
        "Vau i Dejës", "Tropojë", "Maqellarë", "Klos", "Manez",
        "Sukth", "Durrës Plazh", "Shkozet", "Levan", "Belsh",
        "Lushnje Fier Shegan", "Fier Cakran", "Dhërmi", "Borsh",
        "Lukovë", "Qeparo", "Sarandë Livadhja", "Devoll", "Dibër",
        "Dropull", "Finiq", "Kolonjë", "Kurbin", "Malësi e Madhe",
        "Mallakastër", "Mat", "Mirditë", "Pustec", "Blesh"
    ],
    "Kosovë": [
        "Artanë", "Burim", "Deçan", "Dragash", "Drenas", "Ferizaj",
        "Fushë Kosovë", "Gjakovë", "Gjilan", "Graçaninë", "Hajvali",
        "Hani i Elezit", "Junik", "Kaçanik", "Kamenicë", "Kastriot",
        "Klinë", "Kllokot", "Leposaviç", "Lipjan", "Malishevë",
        "Mamushë", "Mitrovicë", "Novobërda", "Partesh", "Pejë",
        "Preshevcë", "Podujevë", "Prishtinë", "Prizren", "Rahovec",
        "Ranillug", "Shterpcë", "Shtime", "Skënderaj", "Therandë",
        "Vushtrri", "Zubinpotok", "Zveqan", "Obiliq"
    ]
};

const countryInput = document.getElementById("customerCountry");
const cityInput = document.getElementById("customerCity");

function updateCityOptions() {
    const country = countryInput.value.trim();

    cityInput.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = country
        ? "Zgjidh qytetin"
        : "Zgjidh fillimisht shtetin";

    cityInput.appendChild(placeholder);

    if (cities[country]) {
        cities[country].forEach(function(city) {
            const option = document.createElement("option");
            option.value = city;
            option.textContent = city;
            cityInput.appendChild(option);
        });

        cityInput.disabled = false;
    } else {
        cityInput.disabled = true;
    }

    updateCheckoutTotals();
}

countryInput.addEventListener("change", updateCityOptions);
cityInput.addEventListener("change", updateCheckoutTotals);

countryInput.addEventListener("input", updateCityOptions);
cityInput.addEventListener("input", updateCheckoutTotals);

function getShippingCost() {
    const country = countryInput.value.trim();
    const city = cityInput.value.trim().toLowerCase();

    if (country === "Kosovë") {
        return 7;
    }

    if (country === "Shqipëri") {
        if (
            city === "tiranë" ||
            city === "tirane" ||
            city === "tirana"
        ) {
            return 200;
        }

        return 300;
    }

    return 0;
}

function formatMoney(amount, country) {
    if (country === "Kosovë") {
        return amount.toFixed(2) + " €";
    }
    return Math.round(amount).toLocaleString("en-US") + " L";
}

function updateCheckoutTotals() {
    const country = countryInput.value.trim();

    const productsTotal = cart.reduce(function(sum, item) {
        return sum + (item.price * item.quantity);
    }, 0);

    const shipping = getShippingCost();

    let productsInCurrency = productsTotal;
    let total = productsTotal + shipping;

    if (country === "Kosovë") {
        productsInCurrency = productsTotal / EURO_RATE;
        total = productsInCurrency + shipping;
    }

    document.getElementById("checkoutProductsTotal").textContent =
        formatMoney(productsInCurrency, country);

    document.getElementById("checkoutShipping").textContent =
        formatMoney(shipping, country);
    
    checkoutTotal.textContent =
        formatMoney(total, country);
}

checkoutButton.addEventListener("click", function() {
    if (cart.length === 0) {
        alert("Shporta është bosh.");
        return;
    }
    
    updateCheckoutTotals();

    cartOverlay.classList.remove("active");
    checkoutOverlay.classList.add("active");
});

closeCheckout.addEventListener("click", function() {
    checkoutOverlay.classList.remove("active");
});


checkoutOverlay.addEventListener("click", function(event) {

    if (event.target === checkoutOverlay) {
        checkoutOverlay.classList.remove("active");
    }

});

emailjs.init({
    publicKey: "_ivGsOmacG-yoQM9Q"
});

checkoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) {
        alert("Shporta është bosh.");
        return;
    }

    const firstName = document.getElementById("customerFirstName").value.trim();
    const lastName = document.getElementById("customerLastName").value.trim();
    const customerName = firstName + " " + lastName;

    const customerPhone = document.getElementById("customerPhone").value.trim();
    const customerCountry = countryInput.value.trim();
    const customerCity = cityInput.value.trim();
    const customerAddress = document.getElementById("customerAddress").value.trim();
    const orderComments = document.getElementById("orderComments").value.trim();
    const paymentMethod = "Cash në dorëzim";

    if (!cities[customerCountry]) {
        alert("Ju lutem zgjidhni Shqipëri ose Kosovë.");
        return;
    }

    if (!customerCity) {
        alert("Ju lutem vendosni qytetin.");
        return;
    }

    const shipping = getShippingCost();

    let productsTotal = 0;
    let orderItems = "";

    cart.forEach(function(item) {
        const itemTotal = item.price * item.quantity;
        productsTotal += itemTotal;

        if (customerCountry === "Kosovë") {
            orderItems +=
                item.name +
                " (" + (item.size || "100 ml") + ")" +
                " × " +
                item.quantity +
                " — " +
                (itemTotal / EURO_RATE).toFixed(2) +
                " €\n";
        } else {
            orderItems +=
                item.name +
                " (" + (item.size || "100 ml") + ")" +
                " × " +
                item.quantity +
                " — " +
                itemTotal.toLocaleString("en-US") +
                " L\n";
        }
    });

    let finalTotal;
    let shippingText;
    let productsText;

    if (customerCountry === "Kosovë") {
        const productsEuro = productsTotal / EURO_RATE;
        finalTotal = productsEuro + shipping;

        productsText = productsEuro.toFixed(2) + " €";
        shippingText = shipping.toFixed(2) + " €";
    } else {
        finalTotal = productsTotal + shipping;

        productsText = productsTotal.toLocaleString("en-US") + " L";
        shippingText = shipping.toLocaleString("en-US") + " L";
    }

    const templateParams = {
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_country: customerCountry,
        customer_city: customerCity,
        customer_address: customerAddress,
        payment_method: paymentMethod,
        order_comments: orderComments || "Nuk ka komente",
        order_items: orderItems,
        products_total: productsText,
        shipping_cost: shippingText,
        order_total: formatMoney(finalTotal, customerCountry)
    };

    const confirmButton = document.querySelector(".confirm-order");

    confirmButton.disabled = true;
    confirmButton.textContent = "Duke dërguar...";

    emailjs.send(
        "service_uaasjlr",
        "template_6tjgxfg",
        templateParams
    )
    .then(function() {

        alert("Porosia u dërgua me sukses! 🤍");

        checkoutForm.reset();   
        cart = [];

        renderCart();
        updateCityOptions();

        checkoutOverlay.classList.remove("active");

        confirmButton.disabled = false;
        confirmButton.textContent = "Konfirmo porosinë";

    }) 
    .catch(function(error) {
        console.error("EmailJS error:", error);

        alert(
            "Ndodhi një problem gjatë dërgimit të porosisë. Ju lutem provoni përsëri."
        );

        confirmButton.disabled = false;
        confirmButton.textContent = "Konfirmo porosinë";
    });
});

const dropdown = document.querySelector(".nav-dropdown");
const dropdownToggle = document.querySelector(".nav-dropdown-toggle");

if (dropdown && dropdownToggle) {
    dropdownToggle.addEventListener("click", function() {
        const isOpen = dropdown.classList.toggle("open");

        dropdownToggle.setAttribute("aria-expanded", isOpen);
    });

    document.addEventListener("click", function(event) {
        if (!dropdown.contains(event.target)) {
            dropdown.classList.remove("open");
            dropdownToggle.setAttribute("aria-expanded", "false");
        }
    });
}