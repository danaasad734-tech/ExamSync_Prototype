
const adminLoginForm = document.getElementById("adminLoginForm");

adminLoginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    // Temporary demo login credentials
    const adminUsername = "admin";
    const adminPassword = "123456";

    if (username === adminUsername && password === adminPassword) {

        window.location.href = "Admin-dashboard.html";

    } else {

        alert("Invalid University ID or Password. Please try again.");

    }
});
