// =====================================
// PUREBITE CHECKOUT
// =====================================


// =====================================
// GET CART FROM LOCAL STORAGE
// =====================================

function getCheckoutCart() {

    const cart =
        localStorage.getItem("purebiteCart");

    try {

        return cart ? JSON.parse(cart) : [];

    } catch (error) {

        console.error("Cart Error:", error);

        return [];

    }

}


// =====================================
// DISPLAY ORDER SUMMARY
// =====================================

function displayCheckout() {

    const cart = getCheckoutCart();

    console.log("Checkout Cart:", cart);


    const checkoutItems =
        document.getElementById("checkout-items");

    const checkoutTotal =
        document.getElementById("checkout-total");


    if (!checkoutItems || !checkoutTotal) {

        console.log(
            "Checkout elements not found"
        );

        return;

    }


    // EMPTY CART

    if (cart.length === 0) {

        checkoutItems.innerHTML = `

            <p class="checkout-empty">
                Your cart is empty.
            </p>

        `;

        checkoutTotal.textContent = "₹0";

        return;

    }


    checkoutItems.innerHTML = "";


    cart.forEach(item => {

        const itemElement =
            document.createElement("div");

        itemElement.className =
            "checkout-item";


        itemElement.innerHTML = `

            <div>

                <h3>${item.name}</h3>

                <p>
                    ₹${item.price} × ${item.quantity}
                </p>

            </div>

            <strong>
                ₹${item.price * item.quantity}
            </strong>

        `;


        checkoutItems.appendChild(
            itemElement
        );

    });


    const total = cart.reduce(
        (sum, item) => {

            return sum +
                (
                    Number(item.price) *
                    Number(item.quantity)
                );

        },
        0
    );


    checkoutTotal.textContent =
        `₹${total}`;

}


// =====================================
// SAVE ORDER TO SUPABASE
// =====================================

async function saveOrderToSupabase(order) {

    try {

        // Check Supabase Client

        if (
            typeof supabaseClient === "undefined"
        ) {

            console.error(
                "Supabase Client not found"
            );

            return false;

        }


        const { data, error } =
            await supabaseClient
                .from("orders")
                .insert([
                    {

                        order_id:
                            order.orderId,

                        customer_name:
                            order.customerName,

                        phone:
                            order.phone,

                        address:
                            order.address,

                        payment:
                            order.payment,

                        delivery_time:
                            order.deliveryTime,

                        items:
                            order.items,

                        total:
                            order.total,

                        status:
                            order.status

                    }
                ])
                .select();


        if (error) {

            console.error(
                "SUPABASE FULL ERROR:",
                error
            );

            alert(
                "Order could not be saved: " +
                error.message
            );

            return false;

        }


        console.log(
            "Order saved successfully:",
            data
        );


        return true;


    } catch (err) {

        console.error(
            "UNEXPECTED ERROR:",
            err
        );

        alert(
            "Unexpected error: " +
            err.message
        );

        return false;

    }

}


// =====================================
// PLACE ORDER
// =====================================

function setupCheckoutForm() {

    const form =
        document.getElementById(
            "checkout-form"
        );


    if (!form) return;


    form.addEventListener(
        "submit",

        async function(event) {

            event.preventDefault();


            const cart =
                getCheckoutCart();


            // EMPTY CART CHECK

            if (cart.length === 0) {

                alert(
                    "Your cart is empty!"
                );

                return;

            }


            // CUSTOMER DETAILS

            const customerName =
                document
                    .getElementById("name")
                    .value
                    .trim();


            const phone =
                document
                    .getElementById("phone")
                    .value
                    .trim();


            const address =
                document
                    .getElementById("address")
                    .value
                    .trim();


            // DELIVERY TIME

            const deliveryTimeElement =
                document.getElementById(
                    "delivery-time"
                );


            const deliveryTime =
                deliveryTimeElement
                    ? deliveryTimeElement.value
                    : "";


            // PAYMENT METHOD

            const selectedPayment =
                document.querySelector(
                    'input[name="payment"]:checked'
                );


            if (!selectedPayment) {

                alert(
                    "Please select a payment method."
                );

                return;

            }


            const payment =
                selectedPayment.value;


            // ORDER ID

            const orderId =
                "PB" + Date.now();


            // TOTAL

            const total =
                cart.reduce(
                    (sum, item) => {

                        return sum +
                            (
                                Number(item.price) *
                                Number(item.quantity)
                            );

                    },

                    0
                );


            // CREATE ORDER

            const order = {

                orderId:
                    orderId,

                customerName:
                    customerName,

                phone:
                    phone,

                address:
                    address,

                payment:
                    payment,

                deliveryTime:
                    deliveryTime,

                items:
                    cart,

                total:
                    total,

                status:
                    "New",

                orderDate:
                    new Date()
                        .toLocaleString()

            };


            console.log(
                "New Order:",
                order
            );


            // =====================================
            // SAVE TO SUPABASE
            // =====================================

            const saved =
                await saveOrderToSupabase(
                    order
                );


            if (!saved) {

                alert(
                    "Order could not be saved. Please check again."
                );

                return;

            }


            // =====================================
            // SAVE LATEST ORDER
            // =====================================

            localStorage.setItem(
                "purebiteLatestOrder",
                JSON.stringify(order)
            );


            // =====================================
            // SAVE ADMIN LOCAL DATA
            // =====================================

            const allOrders =
                JSON.parse(
                    localStorage.getItem(
                        "purebiteOrders"
                    )
                ) || [];


            allOrders.push(order);


            localStorage.setItem(
                "purebiteOrders",
                JSON.stringify(allOrders)
            );


            // =====================================
            // CREATE WHATSAPP ITEMS
            // =====================================

            let orderItems = "";


            cart.forEach(item => {

                orderItems +=
                    `${item.name} × ${item.quantity} - ₹${item.price * item.quantity}\n`;

            });


            // =====================================
            // WHATSAPP MESSAGE
            // =====================================

            const whatsappMessage = `

🍽️ NEW ORDER - PureBite

Order ID: ${orderId}

Customer Name: ${customerName}

Mobile: ${phone}

Delivery Address:
${address}

Order Items:
${orderItems}

Total Amount: ₹${total}

Payment Method: ${payment}

Preferred Delivery Time: ${deliveryTime}

Thank you!

`;


            const whatsappNumber =
                "918679924311";


            const whatsappURL =
                `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;


            // =====================================
            // EMPTY CART ONLY AFTER SUCCESS
            // =====================================

            localStorage.removeItem(
                "purebiteCart"
            );


            // OPEN WHATSAPP

            window.open(
                whatsappURL,
                "_blank"
            );


            // SUCCESS PAGE

            window.location.href =
                "order-success.html";

        }

    );

}


// =====================================
// ORDER SUCCESS PAGE
// =====================================

function displayOrderSuccess() {

    const orderInfo =
        document.getElementById(
            "order-info"
        );


    if (!orderInfo) return;


    const savedOrder =
        localStorage.getItem(
            "purebiteLatestOrder"
        );


    if (!savedOrder) {

        orderInfo.innerHTML = `

            <p>
                No recent order found.
            </p>

        `;

        return;

    }


    const order =
        JSON.parse(savedOrder);


    let itemsHTML = "";


    order.items.forEach(item => {

        itemsHTML += `

            <p>

                ${item.name}
                ×
                ${item.quantity}

                — ₹${item.price * item.quantity}

            </p>

        `;

    });


    orderInfo.innerHTML = `

        <h3>
            Order Details
        </h3>

        <p>

            <strong>
                Order ID:
            </strong>

            ${order.orderId}

        </p>

        <p>

            <strong>
                Payment Method:
            </strong>

            ${order.payment}

        </p>

        <p>

            <strong>
                Total Amount:
            </strong>

            ₹${order.total}

        </p>

        <h3>
            Your Items
        </h3>

        ${itemsHTML}

    `;

}


// =====================================
// PAGE LOAD
// =====================================

document.addEventListener(
    "DOMContentLoaded",

    function() {

        displayCheckout();

        setupCheckoutForm();

        displayOrderSuccess();

    }

);