/*
function validateLogin() {
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();
    let errorMessage = document.getElementById("loginError");

    if (email === "" || password === "") {
        errorMessage.textContent = "Both fields are required!";
    } else {
        errorMessage.textContent = "";
        alert("Login successful!"); 
    }
}
*/

function resetForm() {
    document.getElementById("button").reset();
}



// function getUsers() {
//     return JSON.parse(localStorage.getItem("users")) || [];
// }

function getUsers() {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    //  FR-02 says an Administrator can log in too, so one admin account is created once
    //      (username: admin / password: admin123 - change it as you like)
    if (!users.some(u => u.role === "admin")) {
        users.push({
            studentId: "ADMIN-01",
            firstName: "Admin",
            lastName: "",
            email: "admin@university.edu",
            phone: "0000000000",
            username: "admin",
            password: "admin123",
            role: "admin"
        });
        localStorage.setItem("users", JSON.stringify(users));
    }
    return users;
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function getSession() {
    return JSON.parse(sessionStorage.getItem("session") || localStorage.getItem("session") || "null");
}


// Step 6: Generate Student ID  ->  STU-YYYY-XXXXX (auto-increment)
function generateStudentId() {
    let counter = parseInt(localStorage.getItem("studentCounter")) || 0;
    counter++;
    localStorage.setItem("studentCounter", counter);
    return "STU-" + new Date().getFullYear() + "-" + String(counter).padStart(5, "0");
}

function validateRegister() {
    let firstName = document.getElementById("firstName").value.trim();
    let lastName = document.getElementById("lastName").value.trim();
    let email = document.getElementById("email").value.trim().toLowerCase();
    let phone = document.getElementById("numInput").value.trim();
    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirmPassword").value;
    let department = document.getElementById("department").value;   // NEW: needed by the portal pages
    let level = document.getElementById("level").value;             // NEW
    let error = document.getElementById("registerError");

    // E1: missing / invalid fields
    if (!firstName || !lastName || !email || !phone || !username || !password || !confirmPassword || !department || !level) {
        error.textContent = "All fields are required!";
        return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(email) || !/^[0-9]{10,15}$/.test(phone)) {
        error.textContent = "Invalid email or phone number!";
        return false;
    }

    // E2: password mismatch
    if (password !== confirmPassword) {
        error.textContent = "Passwords do not match!";
        return false;
    }

    let users = getUsers();

    // E3: duplicate email
    if (users.some(u => u.email === email)) {
        error.textContent = "This email is already registered!";
        return false;
    }

    // E4: duplicate phone
    if (users.some(u => u.phone === phone)) {
        error.textContent = "This phone number is already registered!";
        return false;
    }

    // NEW (not in the diagram): the username must be unique because users can log in with it
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        error.textContent = "This username is already taken!";
        return false;
    }

    // Steps 6-7: generate Student ID and create the account with Student role
    try {
        let studentId = generateStudentId();
        users.push({
            studentId: studentId,
            firstName: firstName,
            lastName: lastName,
            email: email,
            phone: phone,
            department: department,
            level: level,
            username: username,
            password: password,   // plain text: OK for a course project only
            role: "student"
        });
        saveUsers(users);
        alert("Account created! Your Student ID is " + studentId);
        window.location.href = "../login/login.html";
    } catch (e) {
        // E5: creation failed
        error.textContent = "Account creation failed. Please try again.";
    }
    return false;   // we redirect ourselves above
}

// LOGIN

function validateLogin() {
    let identifier = document.getElementById("identifier").value.trim().toLowerCase();
    let password = document.getElementById("password").value;
    let error = document.getElementById("loginError");

    // [No] Required fields present? -> identify missing fields, no session
    if (identifier === "" || password === "") {
        error.textContent = "Both fields are required!";
        return false;
    }

    // Verify credentials against stored account (Student ID or username + password)
    let user = getUsers().find(u =>
        (u.studentId.toLowerCase() === identifier || u.username.toLowerCase() === identifier) &&
        u.password === password
    );

    // [No] Credentials valid? -> generic error (does not say which field was wrong), no session
    if (!user) {
        error.textContent = "Invalid ID/username or password.";
        return false;
    }

    // [Yes] Establish session associated with the user role
    let session = JSON.stringify({
        studentId: user.studentId,
        name: (user.firstName + " " + user.lastName).trim(),
        role: user.role
    });
    sessionStorage.removeItem("session");
    localStorage.removeItem("session");
    if (document.getElementById("remember").checked) {
        localStorage.setItem("session", session);      // "Remember me" - stays after closing the browser
    } else {
        sessionStorage.setItem("session", session);
    }

    // Direct user to role-based landing page
    window.location.href = (user.role === "admin") ? "../admin-home/admin-home.html" : "../student-home/student-home.html";
    return false;
}

// Used by the landing pages: Deny Access if there is no session or the role is not allowed
function requireRole(role) {
    let session = getSession();
    if (!session || session.role !== role) {
        alert("Access denied. Please log in.");
        window.location.href = "../login/login.html";
        return null;
    }
    return session;
}

function logout() {
    sessionStorage.removeItem("session");
    localStorage.removeItem("session");
    window.location.href = "../login/login.html";
}


// FORGOT PASSWORD  (forget-password / forget-phone -> verification-code -> new-password)

// Page 1: forget-password.html (email or username) and forget-phone.html (phone number)
function requestResetCode() {
    let emailOrUsername = document.getElementById("identifier");   // only on forget-password.html
    let phoneInput = document.getElementById("phoneInput");        // only on forget-phone.html
    let value = (emailOrUsername ? emailOrUsername.value : phoneInput.value).trim().toLowerCase();
    let error = document.getElementById("resetError");

    let user = getUsers().find(u => emailOrUsername
        ? (u.email === value || u.username.toLowerCase() === value)
        : u.phone === value);

    if (!user) {
        error.textContent = "No account found.";
        return false;
    }

    // 6-digit code valid for 5 minutes
    let code = String(Math.floor(100000 + Math.random() * 900000));
    sessionStorage.setItem("resetRequest", JSON.stringify({
        studentId: user.studentId,
        code: code,
        expires: Date.now() + 5 * 60 * 1000,
        verified: false
    }));

    // There is no email/SMS server in this project, so the code is shown on screen
    alert("Demo only (no SMS/email server). Your verification code is: " + code);
    window.location.href = "verification-code.html";
    return false;
}

// Page 2: verification-code.html
function verifyCode() {
    let request = JSON.parse(sessionStorage.getItem("resetRequest") || "null");
    let code = document.getElementById("code").value.trim();
    let error = document.getElementById("resetError");

    if (!request) {
        error.textContent = "Please request a code first.";
        return false;
    }
    if (Date.now() > request.expires) {
        error.textContent = "The code has expired. Please request a new one.";
        return false;
    }
    if (code !== request.code) {
        error.textContent = "Wrong code!";
        return false;
    }

    request.verified = true;
    sessionStorage.setItem("resetRequest", JSON.stringify(request));
    window.location.href = "new-password.html";
    return false;
}

// Page 3: new-password.html
function changePassword() {
    let request = JSON.parse(sessionStorage.getItem("resetRequest") || "null");
    let newPassword = document.getElementById("newPassword").value;
    let confirmNewPassword = document.getElementById("confirmNewPassword").value;
    let error = document.getElementById("resetError");

    if (!request || !request.verified) {
        error.textContent = "Please verify your code first.";
        return false;
    }
    if (newPassword === "" || confirmNewPassword === "") {
        error.textContent = "Both fields are required!";
        return false;
    }
    if (newPassword !== confirmNewPassword) {
        error.textContent = "Passwords do not match!";
        return false;
    }

    let users = getUsers();
    let user = users.find(u => u.studentId === request.studentId);
    user.password = newPassword;
    saveUsers(users);

    sessionStorage.removeItem("resetRequest");
    alert("Password changed. Please log in.");
    window.location.href = "../login/login.html";
    return false;
}
