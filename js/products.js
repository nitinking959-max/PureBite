// =====================================
// PUREBITE PRODUCT DATA
// =====================================

const products = [
    {
        id: 1,
        name: "Special Thali",
        price: 120
    },
    {
        id: 2,
        name: "Dal Chawal",
        price: 80
    },
    {
        id: 3,
        name: "Roti Sabzi",
        price: 90
    },
    {
        id: 4,
        name: "Paratha Combo",
        price: 100
    },
    {
        id: 5,
        name: "Rajma Chawal",
        price: 110
    },
    {
        id: 6,
        name: "Healthy Meal",
        price: 130
    },
    {
        id: 7,
        name: "Breakfast Combo",
        price: 70
    },
    {
        id: 8,
        name: "Light Meal",
        price: 60
    }
];


// =====================================
// GET CART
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
// ADD TO CART
// =====================================

function addToCart(productId) {

    const cart = getCart();

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;


    const existingProduct = cart.find(
        item => item.id === productId
    );


    if (existingProduct) {

        existingProduct.quantity += 1;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });

    }


    saveCart(cart);

    updateCartCount();
    

}


// =====================================
// CART COUNT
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
// ADD BUTTON EVENTS
// =====================================

function setupAddToCartButtons() {

    const buttons =
        document.querySelectorAll(".add-cart-btn");


    buttons.forEach((button, index) => {

        button.addEventListener(
            "click",
            () => {

                addToCart(products[index].id);

            }
        );

    });

}


// =====================================
// RUN WHEN PAGE LOADS
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        updateCartCount();

        setupAddToCartButtons();

    }
);