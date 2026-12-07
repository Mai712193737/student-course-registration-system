try {
    if (localStorage.getItem("scrs-theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");
} catch (e) {}

const T = {
    en: {
        portalTitle: "Student Course Registration Portal",
        b1: "Browse available courses and details",
        b2: "Register or drop courses with a capacity check",
        b3: "View your weekly schedule in one place",
        signInAs: "Sign in as", student: "Student", admin: "Administrator",
        idLabel: "Student ID or username", idPh: "Student ID or username",
        pwLabel: "Password", show: "Show", hide: "Hide",
        remember: "Remember me", lost: "Lost access?", signIn: "Sign in",
        newHere: "New student?", createLink: "Create an account",
        proto: "Prototype only: no real authentication or server is used.",
        dark: "Dark mode",
        roleMismatch: "This account cannot sign in as that type. Switch between Student and Administrator and try again.",
        createAcc: "Create account", first: "First name", last: "Last name", email: "Email",
        phone: "Phone number", username: "Username", confirmPw: "Confirm password",
        haveAcc: "Already have an account?", signInLink: "Sign in",
        resetTitle: "Reset your password", emailOrUser: "Email or username", getCode: "Get code",
        usePhone: "Use phone number instead", useEmail: "Use email or username instead",
        backToSignIn: "Back to sign in",
        verifTitle: "Verification code", codeLabel: "6-digit code", submit: "Submit",
        changeTitle: "Change password", newPw: "New password", retypePw: "Re-type new password",
        studentHome: "Student home", adminHome: "Admin home",
        regCourses: "Register courses", logout: "Logout",
        dept: "Department", level: "Level", select: "Select",
        lvl1: "Level 1", lvl2: "Level 2", lvl3: "Level 3", lvl4: "Level 4"
    },
    ar: {
        portalTitle: "بوابة تسجيل مقررات الطلاب",
        b1: "تصفّح المقررات المتاحة وتفاصيلها",
        b2: "سجّل المقررات أو احذفها مع التحقق من السعة",
        b3: "اعرض جدولك الأسبوعي في مكان واحد",
        signInAs: "تسجيل الدخول كـ", student: "طالب", admin: "مسؤول",
        idLabel: "رقم الطالب أو اسم المستخدم", idPh: "رقم الطالب أو اسم المستخدم",
        pwLabel: "كلمة المرور", show: "إظهار", hide: "إخفاء",
        remember: "تذكّرني", lost: "فقدت الوصول؟", signIn: "تسجيل الدخول",
        newHere: "طالب جديد؟", createLink: "أنشئ حسابًا",
        proto: "نموذج أولي فقط: لا يتم استخدام مصادقة حقيقية أو خادم.",
        dark: "الوضع الداكن",
        roleMismatch: "لا يمكن لهذا الحساب تسجيل الدخول بهذا النوع. بدّل بين طالب ومسؤول وحاول مرة أخرى.",
        createAcc: "إنشاء حساب", first: "الاسم الأول", last: "اسم العائلة", email: "البريد الإلكتروني",
        phone: "رقم الهاتف", username: "اسم المستخدم", confirmPw: "تأكيد كلمة المرور",
        haveAcc: "لديك حساب بالفعل؟", signInLink: "سجّل الدخول",
        resetTitle: "إعادة تعيين كلمة المرور", emailOrUser: "البريد الإلكتروني أو اسم المستخدم", getCode: "احصل على الرمز",
        usePhone: "استخدم رقم الهاتف بدلًا من ذلك", useEmail: "استخدم البريد الإلكتروني أو اسم المستخدم بدلًا من ذلك",
        backToSignIn: "العودة إلى تسجيل الدخول",
        verifTitle: "رمز التحقق", codeLabel: "الرمز المكوّن من 6 أرقام", submit: "إرسال",
        changeTitle: "تغيير كلمة المرور", newPw: "كلمة المرور الجديدة", retypePw: "أعد كتابة كلمة المرور الجديدة",
        studentHome: "الصفحة الرئيسية للطالب", adminHome: "الصفحة الرئيسية للمسؤول",
        regCourses: "تسجيل المقررات", logout: "تسجيل الخروج",
        dept: "القسم", level: "المستوى", select: "اختر",
        lvl1: "المستوى 1", lvl2: "المستوى 2", lvl3: "المستوى 3", lvl4: "المستوى 4"
    }
};

let lang = "en";
try { lang = localStorage.getItem("scrs-lang") === "ar" ? "ar" : "en"; } catch (e) {}

function tr(key) { return (T[lang] && T[lang][key]) || T.en[key] || key; }

function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = tr(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-title]").forEach(el => { document.title = tr(el.dataset.i18nTitle); });
    let btn = document.getElementById("langBtn");
    if (btn) btn.textContent = lang === "ar" ? "English" : "العربية";
    document.querySelectorAll(".show-btn").forEach(b => {
        let input = document.getElementById(b.dataset.target);
        b.textContent = tr(input && input.type === "text" ? "hide" : "show");
    });
}

document.addEventListener("DOMContentLoaded", function () {
    // Dark mode switch
    let themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        themeToggle.checked = document.documentElement.getAttribute("data-theme") === "dark";
        themeToggle.addEventListener("change", function () {
            let dark = themeToggle.checked;
            if (dark) document.documentElement.setAttribute("data-theme", "dark");
            else document.documentElement.removeAttribute("data-theme");
            try { localStorage.setItem("scrs-theme", dark ? "dark" : "light"); } catch (e) {}
        });
    }

    // Language button
    let langBtn = document.getElementById("langBtn");
    if (langBtn) langBtn.addEventListener("click", function () {
        lang = lang === "ar" ? "en" : "ar";
        try { localStorage.setItem("scrs-lang", lang); } catch (e) {}
        applyLang();
    });

    // Show / Hide password
    document.querySelectorAll(".show-btn").forEach(b => b.addEventListener("click", function () {
        let input = document.getElementById(b.dataset.target);
        input.type = input.type === "password" ? "text" : "password";
        applyLang();
    }));

    // Register page: fill the department list from the portal's departments
    let dept = document.getElementById("department");
    if (dept && window.DB) {
        DB.seed();
        dept.innerHTML = '<option value="">' + tr("select") + '</option>' +
            DB.departments().map(d => '<option value="' + d.name.replace(/"/g, "&quot;") + '">' + d.name.replace(/</g, "&lt;") + '</option>').join("");
        dept.options[0].dataset.i18n = "select";
    }

    applyLang();
});

// Login with the Student/Administrator toggle: checks the role first, then runs the normal validateLogin()
function loginWithRole() {
    let id = document.getElementById("identifier").value.trim().toLowerCase();
    let pw = document.getElementById("password").value;
    let wanted = document.querySelector('input[name="role"]:checked').value;   // "student" or "admin"
    let user = getUsers().find(u =>
        (u.studentId.toLowerCase() === id || u.username.toLowerCase() === id) && u.password === pw
    );
    if (user && user.role !== wanted) {
        document.getElementById("loginError").textContent = tr("roleMismatch");
        return false;
    }
    return validateLogin();
}
