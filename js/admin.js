// =====================================
// GET ALL ORDERS FROM SUPABASE
// =====================================

async function getAllOrders() {

    const {
        data,
        error
    } = await supabaseClient
        .from("orders")
        .select("*")
        .order("created_at", {
            ascending: false
        });


    if (error) {

        console.error(
            "GET ORDERS ERROR:",
            error
        );

        return [];

    }


    return data;

}



// =====================================
// UPDATE ORDER STATUS
// =====================================

async function updateOrderStatus(
    orderId,
    newStatus
) {

    const {
        error
    } = await supabaseClient
        .from("orders")
        .update({
            status: newStatus
        })
        .eq(
            "order_id",
            orderId
        );


    if (error) {

        console.error(
            "STATUS UPDATE ERROR:",
            error
        );

        alert(
            "Status update failed!"
        );

        return;

    }


    displayAdminOrders();

}



// =====================================
// DISPLAY DASHBOARD
// =====================================

async function displayAdminOrders() {

    const orders =
        await getAllOrders();


    const ordersList =
        document.getElementById(
            "admin-orders-list"
        );


    if (!ordersList) return;


    // STATISTICS

    const totalOrders =
        orders.length;


    const newOrders =
        orders.filter(
            order =>
                order.status === "New"
        ).length;


    const preparingOrders =
        orders.filter(
            order =>
                order.status === "Preparing"
        ).length;


    const deliveredOrders =
        orders.filter(
            order =>
                order.status === "Delivered"
        ).length;


    document.getElementById(
        "total-orders"
    ).textContent =
        totalOrders;


    document.getElementById(
        "new-orders"
    ).textContent =
        newOrders;


    document.getElementById(
        "preparing-orders"
    ).textContent =
        preparingOrders;


    document.getElementById(
        "delivered-orders"
    ).textContent =
        deliveredOrders;



    // EMPTY ORDERS

    if (orders.length === 0) {

        ordersList.innerHTML = `

            <div class="admin-empty">

                <div>📭</div>

                <h3>
                    No Orders Yet
                </h3>

                <p>
                    Customer orders will appear here.
                </p>

            </div>

        `;

        return;

    }



    // DISPLAY ORDERS

    ordersList.innerHTML = "";


    orders.forEach(
        order => {


            let itemsHTML = "";


            const items =
                order.items || [];


            items.forEach(
                item => {

                    itemsHTML += `

                        <p>

                            ${item.name}

                            × ${item.quantity}

                            — ₹${item.price * item.quantity}

                        </p>

                    `;

                }
            );


            const orderElement =
                document.createElement("div");


            orderElement.classList.add(
                "admin-order-card"
            );


            orderElement.innerHTML = `

                <div class="admin-order-top">

                    <div>

                        <h3>
                            ${order.order_id}
                        </h3>

                        <p>
                            ${
                                order.created_at
                                    ? new Date(
                                        order.created_at
                                    ).toLocaleString()
                                    : ""
                            }
                        </p>

                    </div>


                    <select
                        class="order-status"
                        data-id="${order.order_id}"
                    >

                        <option
                            value="New"
                            ${
                                order.status === "New"
                                    ? "selected"
                                    : ""
                            }
                        >
                            New
                        </option>


                        <option
                            value="Preparing"
                            ${
                                order.status === "Preparing"
                                    ? "selected"
                                    : ""
                            }
                        >
                            Preparing
                        </option>


                        <option
                            value="Out for Delivery"
                            ${
                                order.status ===
                                "Out for Delivery"
                                    ? "selected"
                                    : ""
                            }
                        >
                            Out for Delivery
                        </option>


                        <option
                            value="Delivered"
                            ${
                                order.status === "Delivered"
                                    ? "selected"
                                    : ""
                            }
                        >
                            Delivered
                        </option>

                    </select>

                </div>


                <div class="admin-order-details">

                    <div>

                        <strong>
                            Customer
                        </strong>

                        <p>
                            ${order.customer_name}
                        </p>

                    </div>


                    <div>

                        <strong>
                            Phone
                        </strong>

                        <p>
                            ${order.phone}
                        </p>

                    </div>


                    <div>

                        <strong>
                            Payment
                        </strong>

                        <p>
                            ${order.payment}
                        </p>

                    </div>


                    <div>

                        <strong>
                            Delivery Time
                        </strong>

                        <p>
                            ${order.delivery_time}
                        </p>

                    </div>

                </div>


                <div class="admin-address">

                    <strong>
                        Delivery Address
                    </strong>

                    <p>
                        ${order.address}
                    </p>

                </div>


                <div class="admin-order-items">

                    <strong>
                        Ordered Items
                    </strong>

                    ${itemsHTML}

                </div>


                <div class="admin-order-total">

                    <strong>
                        Total Amount
                    </strong>

                    <span>
                        ₹${order.total}
                    </span>

                </div>

            `;


            ordersList.appendChild(
                orderElement
            );

        }
    );



    // STATUS CHANGE

    document
        .querySelectorAll(
            ".order-status"
        )
        .forEach(
            select => {

                select.addEventListener(
                    "change",
                    function() {

                        updateOrderStatus(
                            this.dataset.id,
                            this.value
                        );

                    }
                );

            }
        );

}



// =====================================
// REFRESH BUTTON
// =====================================

function setupRefreshButton() {

    const refreshButton =
        document.getElementById(
            "refresh-orders"
        );


    if (!refreshButton) return;


    refreshButton.addEventListener(
        "click",
        function() {

            displayAdminOrders();

        }
    );

}



// =====================================
// SHOW NEW ORDER NOTIFICATION
// =====================================

function showNewOrderNotification(
    order
) {

    const notification =
        document.getElementById(
            "new-order-notification"
        );


    const notificationOrderId =
        document.getElementById(
            "notification-order-id"
        );


    if (!notification) return;


    notificationOrderId.textContent =
        `Order ${order.order_id} • ₹${order.total}`;


    notification.classList.add(
        "show"
    );


    // Notification sound

    try {

        const audio =
            new Audio(
                "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3"
            );

        audio.play();

    }

    catch (error) {

        console.log(
            "Notification sound could not play."
        );

    }


    // 5 seconds baad hide

    setTimeout(
        () => {

            notification.classList.remove(
                "show"
            );

        },
        5000
    );

}



// =====================================
// SUPABASE REALTIME
// =====================================

function setupRealtimeOrders() {

    supabaseClient
        .channel(
            "admin-orders-realtime"
        )
        .on(

            "postgres_changes",

            {

                event: "INSERT",

                schema: "public",

                table: "orders"

            },

            payload => {

                console.log(
                    "NEW ORDER:",
                    payload.new
                );


                // Dashboard update

                displayAdminOrders();


                // Show notification

                showNewOrderNotification(
                    payload.new
                );

            }

        )
        .on(

            "postgres_changes",

            {

                event: "UPDATE",

                schema: "public",

                table: "orders"

            },

            () => {

                displayAdminOrders();

            }

        )
        .subscribe();

}



// =====================================
// PAGE LOAD
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        displayAdminOrders();

        setupRefreshButton();

        setupRealtimeOrders();

    }
);