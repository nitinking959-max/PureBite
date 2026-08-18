// =====================================
// ADMIN LOGIN
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const loginForm =
            document.getElementById(
                "admin-login-form"
            );


        if (loginForm) {

            loginForm.addEventListener(
                "submit",
                async function(event) {

                    event.preventDefault();


                    const email =
                        document
                            .getElementById(
                                "admin-email"
                            )
                            .value
                            .trim();


                    const password =
                        document
                            .getElementById(
                                "admin-password"
                            )
                            .value;


                    const message =
                        document.getElementById(
                            "login-message"
                        );


                    message.textContent =
                        "Logging in...";


                    const {
                        data,
                        error
                    } =
                    await supabaseClient.auth.signInWithPassword({

                        email: email,

                        password: password

                    });


                    if (error) {

                        console.error(
                            "LOGIN ERROR:",
                            error
                        );


                        message.textContent =
                            error.message;

                        return;

                    }


                    message.textContent =
                        "Login successful!";


                    window.location.href =
                        "admin.html";

                }
            );

        }


        // =====================================
        // PROTECT ADMIN PAGE
        // =====================================

        if (
            window.location.pathname.includes(
                "admin.html"
            )
        ) {

            checkAdminLogin();

        }

    }
);


// =====================================
// CHECK ADMIN LOGIN
// =====================================

async function checkAdminLogin() {

    const {
        data,
        error
    } =
    await supabaseClient.auth.getSession();


    if (
        error ||
        !data.session
    ) {

        window.location.href =
            "login.html";

    }

}


// =====================================
// LOGOUT
// =====================================

async function adminLogout() {

    await supabaseClient.auth.signOut();


    window.location.href =
        "login.html";

}
// =====================================
// LOGOUT BUTTON
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const logoutButton =
            document.getElementById(
                "admin-logout-btn"
            );


        if (logoutButton) {

            logoutButton.addEventListener(
                "click",
                adminLogout
            );

        }

    }
);