// =====================================
// TRACK ORDER FROM SUPABASE
// =====================================

let currentOrderId = null;


async function getOrderFromSupabase(orderId) {

    const {
        data,
        error
    } = await supabaseClient
        .from("orders")
        .select("*")
        .eq("order_id", orderId)
        .single();


    if (error) {

        console.error(
            "ORDER SEARCH ERROR:",
            error
        );

        return null;

    }


    return data;

}


// =====================================
// SHOW ORDER
// =====================================

function showOrder(order) {

    const result =
        document.getElementById(
            "track-order-result"
        );


    const statuses = [
        "New",
        "Preparing",
        "Out for Delivery",
        "Delivered"
    ];


    const currentStep =
        statuses.indexOf(order.status);


    let trackingHTML = "";


    statuses.forEach(
        (status, index) => {

            let statusClass = "";


            if (index < currentStep) {

                statusClass = "completed";

            }

            else if (index === currentStep) {

                statusClass = "active";

            }


            let icon = "📦";


            if (status === "Preparing") {

                icon = "🍳";

            }

            else if (
                status === "Out for Delivery"
            ) {

                icon = "🚚";

            }

            else if (
                status === "Delivered"
            ) {

                icon = "✅";

            }


            trackingHTML += `

                <div class="tracking-step ${statusClass}">

                    <div class="tracking-icon">
                        ${icon}
                    </div>

                    <div class="tracking-info">

                        <h3>
                            ${status}
                        </h3>

                        <p>
                            ${getStatusText(status)}
                        </p>

                    </div>

                </div>

            `;

        }
    );


    result.innerHTML = `

        <div class="tracked-order">

            <div class="tracked-order-header">

                <div>

                    <p>Order ID</p>

                    <h2>
                        ${order.order_id}
                    </h2>

                </div>


                <div class="current-status">

                    ${order.status}

                </div>

            </div>


            <div class="tracked-customer">

                <div>

                    <strong>
                        👤 Customer
                    </strong>

                    <p>
                        ${order.customer_name}
                    </p>

                </div>


                <div>

                    <strong>
                        💰 Total Amount
                    </strong>

                    <p>
                        ₹${order.total}
                    </p>

                </div>

            </div>


            <div class="tracking-timeline">

                ${trackingHTML}

            </div>

        </div>

    `;

}


// =====================================
// TRACK ORDER
// =====================================

async function trackOrder() {

    const orderIdInput =
        document.getElementById(
            "track-order-id"
        );

    const result =
        document.getElementById(
            "track-order-result"
        );


    const orderId =
        orderIdInput.value
            .trim()
            .toUpperCase();


    if (orderId === "") {

        result.innerHTML = `

            <p class="track-error">
                Please enter your Order ID.
            </p>

        `;

        return;

    }


    result.innerHTML = `

        <div class="track-not-found">

            <div>⏳</div>

            <h3>
                Searching for your order...
            </h3>

        </div>

    `;


    const order =
        await getOrderFromSupabase(
            orderId
        );


    if (!order) {

        result.innerHTML = `

            <div class="track-not-found">

                <div>❌</div>

                <h3>
                    Order Not Found
                </h3>

                <p>
                    Please check your Order ID and try again.
                </p>

            </div>

        `;

        return;

    }


    // SAVE CURRENT ORDER ID

    currentOrderId =
        order.order_id;


    // SHOW ORDER

    showOrder(order);

}


// =====================================
// STATUS TEXT
// =====================================

function getStatusText(status) {

    if (status === "New") {

        return "Your order has been received.";

    }

    if (status === "Preparing") {

        return "Your delicious food is being prepared.";

    }

    if (status === "Out for Delivery") {

        return "Your order is on the way.";

    }

    if (status === "Delivered") {

        return "Your order has been delivered successfully.";

    }

    return "";

}


// =====================================
// SUPABASE REALTIME
// =====================================

supabaseClient
    .channel("order-status-updates")
    .on(
        "postgres_changes",
        {
            event: "UPDATE",
            schema: "public",
            table: "orders"
        },
        function(payload) {

            const updatedOrder =
                payload.new;


            // Sirf currently tracked order update karo

            if (
                currentOrderId ===
                updatedOrder.order_id
            ) {

                showOrder(
                    updatedOrder
                );

            }

        }
    )
    .subscribe();


// =====================================
// PAGE LOAD
// =====================================

document.addEventListener(
    "DOMContentLoaded",

    function() {

        const trackButton =
            document.getElementById(
                "track-order-btn"
            );

        const orderIdInput =
            document.getElementById(
                "track-order-id"
            );


        trackButton.addEventListener(
            "click",
            trackOrder
        );


        orderIdInput.addEventListener(
            "keypress",

            function(event) {

                if (
                    event.key === "Enter"
                ) {

                    trackOrder();

                }

            }

        );

    }

);