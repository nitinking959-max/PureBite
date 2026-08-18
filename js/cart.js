// =====================================
// GET CART FROM LOCAL STORAGE
// =====================================

function getCart() {

    const cart = localStorage.getItem("purebiteCart");

    return cart ? JSON.parse(cart) : [];

}


// =====================================
// SAVE CART
// =====================================

function saveCart(cart) {

    localStorage.setItem(
        "purebiteCart",
        JSON.stringify(cart)
    );

}


// =====================================
// UPDATE CART COUNT
// =====================================

function updateCartCount() {

    const cart = getCart();

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const cartCount =
        document.getElementById("cart-count");

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

}


// =====================================
// DISPLAY CART ITEMS
// =====================================

function displayCart() {

    const cart = getCart();

    const cartItems =
        document.getElementById("cart-items");

    const emptyCart =
        document.getElementById("empty-cart");

    const cartContainer =
        document.querySelector(".cart-container");


    // Agar cart page nahi hai
    if (!cartItems) return;


    // CART EMPTY
    if (cart.length === 0) {

        cartContainer.style.display = "none";
        emptyCart.style.display = "block";

        return;

    }


    // CART ME ITEMS HAIN
    cartContainer.style.display = "grid";
    emptyCart.style.display = "none";


    cartItems.innerHTML = "";


    cart.forEach(item => {

        const cartItem = document.createElement("div");

        cartItem.classList.add("cart-item");


        cartItem.innerHTML = `

            <div class="cart-item-info">

                <h3>${item.name}</h3>

                <p>₹${item.price} per item</p>

            </div>


            <div class="quantity-controls">

                <button onclick="changeQuantity(${item.id}, -1)">
                    −
                </button>

                <span>${item.quantity}</span>

                <button onclick="changeQuantity(${item.id}, 1)">
                    +
                </button>

            </div>


            <div class="cart-item-price">

                ₹${item.price * item.quantity}

            </div>


            <button
                class="remove-btn"
                onclick="removeFromCart(${item.id})"
            >
                Remove
            </button>

        `;


        cartItems.appendChild(cartItem);

    });


    updateCartTotal();

}


// =====================================
// CHANGE QUANTITY
// =====================================

function changeQuantity(productId, change) {

    const cart = getCart();

    const product = cart.find(
        item => item.id === productId
    );


    if (!product) return;


    product.quantity += change;


    // Quantity 0 hone par remove
    if (product.quantity <= 0) {

        removeFromCart(productId);

        return;

    }


    saveCart(cart);

    updateCartCount();

    displayCart();

}


// =====================================
// REMOVE ITEM
// =====================================

function removeFromCart(productId) {

    let cart = getCart();


    cart = cart.filter(
        item => item.id !== productId
    );


    saveCart(cart);

    updateCartCount();

    displayCart();

}


// =====================================
// UPDATE TOTAL
// =====================================

function updateCartTotal() {

    const cart = getCart();


    const total = cart.reduce(
        (sum, item) =>
            sum + (item.price * item.quantity),
        0
    );


    const subtotal =
        document.getElementById("subtotal");

    const cartTotal =
        document.getElementById("cart-total");


    if (subtotal) {
        subtotal.textContent = `₹${total}`;
    }


    if (cartTotal) {
        cartTotal.textContent = `₹${total}`;
    }

}


// =====================================
// PAGE LOAD
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        updateCartCount();

        displayCart();

    }
);