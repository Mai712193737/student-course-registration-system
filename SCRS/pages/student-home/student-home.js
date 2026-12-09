UI.init({
  role: "student", nav: "student-home", titleKey: "p_home",
  dict: {
    en: { quick: "Quick links", p_home: "Home", hello: "Hello, {name}", hello_sub: "Student ID: {id}",
      st_active: "Registered courses", st_wait: "On waiting list", st_classes: "Weekly classes", st_credits: "Credit hours",
      q_browse: "Browse courses", q_browse_d: "See what is open for registration.",
      q_my: "My courses", q_my_d: "View, drop or cancel your registrations.",
      q_sched: "Weekly schedule", q_sched_d: "All your classes in one place." },
    ar: { quick: "روابط سريعة", p_home: "الرئيسية", hello: "مرحباً، {name}", hello_sub: "رقم الطالب: {id}",
      st_active: "المقررات المسجلة", st_wait: "في قائمة الانتظار", st_classes: "المحاضرات الأسبوعية", st_credits: "الساعات المعتمدة",
      q_browse: "تصفح المقررات", q_browse_d: "اطلع على المقررات المتاحة للتسجيل.",
      q_my: "مقرراتي", q_my_d: "اعرض تسجيلاتك أو أسقطها أو ألغها.",
      q_sched: "الجدول الأسبوعي", q_sched_d: "جميع محاضراتك في مكان واحد." }
  },
  render(user) {
    const t = UI.t;
    const mine = DB.enrollmentsOf(user.id);
    const active = mine.filter(e => e.status === "Active");
    const stats = [
      [active.length, "st_active"],
      [mine.filter(e => e.status === "Waiting").length, "st_wait"],
      [active.reduce((n, e) => n + e.course.slots.length, 0), "st_classes"],
      [active.reduce((n, e) => n + e.course.credits, 0), "st_credits"]
    ];
    UI.q("#hello").textContent = t("hello", { name: user.name });
    UI.q("#sub").textContent = t("hello_sub", { id: user.id });
    UI.q("#stats").innerHTML = stats.map(s => '<div class="card stat"><div class="num">' + s[0] + '</div><div class="lbl">' + UI.esc(t(s[1])) + "</div></div>").join("");
  }
});
