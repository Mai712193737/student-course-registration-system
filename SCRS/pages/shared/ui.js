/* SCRS shared UI: top strap, tabs, footer, theme, language, guard, toast, confirm. */
(function () {
  "use strict";
  const C = window.SCRS_CONFIG;

  const HAT = '<svg class="hat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/></svg>';
  const MOON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const SUN = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  const COMMON = {
    en: {
      portal: "Student Course Registration Portal",
      n_home: "Home", n_courses: "Courses", n_my: "My courses", n_schedule: "Schedule", n_account: "Account",
      n_manage: "Manage courses", n_students: "Students", n_enroll: "Course enrollment", n_depts: "Departments", n_enrollments: "Enrollments",
      logout: "Log out", fb: "Give feedback", about: "About us",
      proto: "Prototype only: no real authentication or server is used.",
      cancel: "Cancel", confirm: "Confirm", save: "Save", delete: "Delete", edit: "Edit", view: "View", details: "View details",
      drop: "Drop", cancelReg: "Cancel registration", register: "Register", back: "Back", add: "Add", all: "All", complete: "Mark completed",
      s_Active: "Active", s_Waiting: "Waiting", s_Dropped: "Dropped", s_Completed: "Completed", s_Cancelled: "Cancelled",
      d_Saturday: "Saturday", d_Sunday: "Sunday", d_Monday: "Monday", d_Tuesday: "Tuesday", d_Wednesday: "Wednesday", d_Thursday: "Thursday",
      full: "Full", seatsLeft: "{n} seats left", egypt: "All times are in Egypt local time.",
      e_required: "Please fill in all required fields.",
      e_capacityInvalid: "Capacity must be a positive whole number.",
      e_slotRequired: "Add at least one complete weekly meeting slot.",
      e_slotTime: "A slot's end time must be later than its start time.",
      e_slotOverlap: "Meeting slots on the same day must not overlap.",
      e_capacityBelowActive: "Capacity cannot be lower than the number of active registrations.",
      e_noCourse: "This course does not exist.", e_noStudent: "This student account does not exist.",
      e_duplicate: "This student is already registered (or waiting) for this course.",
      e_badStatus: "This status change is not allowed.", e_notFound: "Not found.",
      e_duplicateName: "A department with this name already exists.",
      e_notEligible: "This action is not allowed for this registration.",
      c_code: "Code", c_name: "Name", c_dept: "Department", c_instructor: "Instructor", c_credits: "Credit hours", c_capacity: "Capacity",
      c_seats: "Seats left", c_status: "Status", c_actions: "Actions", c_student: "Student", c_course: "Course", c_id: "Student ID",
      c_email: "Email", c_phone: "Phone", c_level: "Level", c_location: "Location", c_slots: "Meeting slots", c_desc: "Description"
    },
    ar: {
      portal: "بوابة تسجيل مقررات الطلاب",
      n_home: "الرئيسية", n_courses: "المقررات", n_my: "مقرراتي", n_schedule: "الجدول", n_account: "حسابي",
      n_manage: "إدارة المقررات", n_students: "الطلاب", n_enroll: "قوائم التسجيل", n_depts: "الأقسام", n_enrollments: "التسجيلات",
      logout: "تسجيل الخروج", fb: "أرسل ملاحظاتك", about: "من نحن",
      proto: "نموذج أولي فقط: لا توجد مصادقة حقيقية أو خادم.",
      cancel: "إلغاء", confirm: "تأكيد", save: "حفظ", delete: "حذف", edit: "تعديل", view: "عرض", details: "عرض التفاصيل",
      drop: "إسقاط", cancelReg: "إلغاء التسجيل", register: "تسجيل", back: "رجوع", add: "إضافة", all: "الكل", complete: "تحديد كمكتمل",
      s_Active: "نشط", s_Waiting: "قائمة الانتظار", s_Dropped: "مُسقَط", s_Completed: "مكتمل", s_Cancelled: "ملغى",
      d_Saturday: "السبت", d_Sunday: "الأحد", d_Monday: "الاثنين", d_Tuesday: "الثلاثاء", d_Wednesday: "الأربعاء", d_Thursday: "الخميس",
      full: "مكتمل العدد", seatsLeft: "{n} مقاعد متبقية", egypt: "جميع الأوقات بتوقيت مصر المحلي.",
      e_required: "يرجى تعبئة جميع الحقول المطلوبة.",
      e_capacityInvalid: "يجب أن تكون السعة عدداً صحيحاً موجباً.",
      e_slotRequired: "أضف موعد محاضرة أسبوعياً واحداً كاملاً على الأقل.",
      e_slotTime: "يجب أن يكون وقت النهاية بعد وقت البداية.",
      e_slotOverlap: "لا يجوز أن تتداخل المواعيد في نفس اليوم.",
      e_capacityBelowActive: "لا يمكن أن تقل السعة عن عدد التسجيلات النشطة.",
      e_noCourse: "هذا المقرر غير موجود.", e_noStudent: "حساب هذا الطالب غير موجود.",
      e_duplicate: "هذا الطالب مسجل (أو في قائمة الانتظار) في هذا المقرر بالفعل.",
      e_badStatus: "تغيير الحالة هذا غير مسموح.", e_notFound: "غير موجود.",
      e_duplicateName: "يوجد قسم بهذا الاسم بالفعل.",
      e_notEligible: "هذا الإجراء غير مسموح لهذا التسجيل.",
      c_code: "الرمز", c_name: "الاسم", c_dept: "القسم", c_instructor: "المحاضر", c_credits: "الساعات المعتمدة", c_capacity: "السعة",
      c_seats: "المقاعد المتبقية", c_status: "الحالة", c_actions: "الإجراءات", c_student: "الطالب", c_course: "المقرر", c_id: "رقم الطالب",
      c_email: "البريد", c_phone: "الهاتف", c_level: "المستوى", c_location: "المكان", c_slots: "مواعيد المحاضرات", c_desc: "الوصف"
    }
  };

  const NAV = {
    student: [["student-home", "n_home"], ["courses", "n_courses"], ["my-courses", "n_my"], ["weekly-schedule", "n_schedule"], ["account", "n_account"]],
    admin: [["admin-home", "n_home"], ["courses", "n_courses"], ["manage-courses", "n_manage"], ["student-records", "n_students"], ["course-enrollment", "n_enroll"], ["departments", "n_depts"], ["manage-enrollments", "n_enrollments"]]
  };

  let lang = "en", theme = "light", dict = { en: {}, ar: {} }, user = null;
  try { lang = localStorage.getItem("scrs-lang") || "en"; } catch (e) {}
  try { theme = localStorage.getItem("scrs-theme") || "light"; } catch (e) {}

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const q = (sel, root) => (root || document).querySelector(sel);
  const param = name => new URLSearchParams(location.search).get(name);
  function t(key, vars) {
    let s = (dict[lang] && dict[lang][key]) || (COMMON[lang] && COMMON[lang][key]) || (dict.en && dict.en[key]) || COMMON.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }
  const url = folder => "../" + folder + "/" + folder + ".html";
  const homeOf = role => url(role === "admin" ? "admin-home" : "student-home");
  const badge = s => '<span class="badge st-' + esc(s) + '">' + esc(t("s_" + s)) + "</span>";
  const slotText = s => t("d_" + s.day) + " " + s.start + "–" + s.end;

  function toast(msg, type) {
    const d = document.createElement("div");
    d.className = "toast " + (type || "");
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3400);
  }
  function flash(msg) { try { sessionStorage.setItem("scrs_flash", msg); } catch (e) {} }

  function confirmBox(msg, danger) {
    return new Promise(res => {
      const o = document.createElement("div");
      o.className = "overlay";
      o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><p>' + esc(msg) + '</p><div class="modal-actions">' +
        '<button class="btn btn-ghost" data-v="0">' + esc(t("cancel")) + '</button>' +
        '<button class="btn ' + (danger ? "btn-danger" : "btn-primary") + '" data-v="1">' + esc(t("confirm")) + "</button></div></div>";
      o.addEventListener("click", e => { const v = e.target.dataset && e.target.dataset.v; if (v !== undefined) { o.remove(); res(v === "1"); } });
      document.body.appendChild(o);
      o.querySelector('[data-v="0"]').focus();
    });
  }

  function logout() { DB.clearSession(); location.replace(C.LOGIN_URL); }

  function applyI18n() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    const lb = q("#langBtn"); if (lb) lb.textContent = lang === "ar" ? "ENG" : "AR";
  }

  function shell(o) {
    const links = NAV[user.role].map(n => '<a href="' + url(n[0]) + '"' + (n[0] === o.nav ? ' class="active" aria-current="page"' : "") + ' data-i18n="' + n[1] + '"></a>').join("");
    q("#strap").innerHTML =
      '<header class="strap"><a class="brand" href="' + homeOf(user.role) + '">' + HAT + '<span class="logo">SCRS</span><span class="portal" data-i18n="portal"></span></a>' +
      '<div class="actions"><span class="who">' + esc(user.name) + '</span>' +
      '<button class="icon-btn" id="themeBtn" type="button" aria-label="Dark mode">' + MOON + SUN + "</button>" +
      '<button class="lang-btn" id="langBtn" type="button" aria-label="Language"></button>' +
      '<button class="out-btn" id="outBtn" type="button" data-i18n="logout"></button></div></header>' +
      '<nav class="tabs">' + links + "</nav>";
    q("#foot").innerHTML = '<footer class="foot"><a href="../feedback/feedback.html" data-i18n="fb"></a><a href="../about/about.html" data-i18n="about"></a><span data-i18n="proto"></span></footer>';
    q("#themeBtn").addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; try { localStorage.setItem("scrs-theme", theme); } catch (e) {} document.documentElement.dataset.theme = theme; });
    q("#langBtn").addEventListener("click", () => { lang = lang === "en" ? "ar" : "en"; try { localStorage.setItem("scrs-lang", lang); } catch (e) {} location.reload(); });
    q("#outBtn").addEventListener("click", logout);
  }

  /* o = { role: "student" | "admin" | "any", nav: folder name, titleKey, dict: {en, ar}, render(user) } */
  function init(o) {
    DB.seed();
    user = DB.currentUser();
    if (!user) { location.replace(C.LOGIN_URL); return; }
    if (o.role && o.role !== "any" && o.role !== user.role) { location.replace(homeOf(user.role)); return; }
    dict = o.dict || dict;
    document.documentElement.dataset.theme = theme;
    shell(o);
    if (o.render) o.render(user);
    applyI18n();
    if (o.titleKey) document.title = t(o.titleKey) + " | SCRS";
    try { const f = sessionStorage.getItem("scrs_flash"); if (f) { sessionStorage.removeItem("scrs_flash"); toast(f, "ok"); } } catch (e) {}
    window.addEventListener("pageshow", e => { if (e.persisted && !DB.currentUser()) location.replace(C.LOGIN_URL); });
  }

  window.UI = { init, t, esc, q, param, url, homeOf, badge, slotText, toast, flash, confirm: confirmBox, logout, applyI18n, user: () => user };
})();
