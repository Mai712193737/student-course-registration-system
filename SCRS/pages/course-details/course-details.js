UI.init({
  role: "any", nav: "courses", titleKey: "p_details",
  dict: {
    en: { p_details: "Course details", back_courses: "← Back to courses", not_found: "This course could not be found.",
      reg_ok: "You are registered in this course.", reg_wait: "The course is full. You were added to the waiting list.",
      reg_ok_admin: "Student registered.", reg_wait_admin: "Course is full. Student added to the waiting list.",
      already: "You are already registered in this course:", pick: "Select a student", no_students: "There are no student accounts yet.",
      reg_for: "Register a student", del_confirm: "Delete this course? All of its enrollment records will be deleted permanently.", del_ok: "Course deleted." },
    ar: { p_details: "تفاصيل المقرر", back_courses: "→ العودة إلى المقررات", not_found: "لم يتم العثور على هذا المقرر.",
      reg_ok: "تم تسجيلك في هذا المقرر.", reg_wait: "المقرر مكتمل العدد. تمت إضافتك إلى قائمة الانتظار.",
      reg_ok_admin: "تم تسجيل الطالب.", reg_wait_admin: "المقرر مكتمل العدد. تمت إضافة الطالب إلى قائمة الانتظار.",
      already: "أنت مسجل في هذا المقرر بالفعل:", pick: "اختر طالباً", no_students: "لا توجد حسابات طلاب بعد.",
      reg_for: "تسجيل طالب", del_confirm: "هل تريد حذف هذا المقرر؟ سيتم حذف جميع سجلات التسجيل الخاصة به نهائياً.", del_ok: "تم حذف المقرر." }
  },
  render(user) {
    const t = UI.t, esc = UI.esc, code = UI.param("code");
    const box = UI.q("#detail"), actions = UI.q("#actions");
    function draw() {
      const c = DB.course(code);
      if (!c) { box.innerHTML = '<div class="empty">' + esc(t("not_found")) + "</div>"; actions.innerHTML = ""; return; }
      const left = DB.seats(code);
      box.innerHTML = '<div class="card"><div class="row"><h1>' + esc(c.name) + '</h1><span class="code">' + esc(c.code) + "</span></div>" +
        '<p class="sub">' + esc(c.description) + "</p><dl class=\"info\">" +
        "<dt>" + esc(t("c_dept")) + "</dt><dd>" + esc(c.department) + "</dd>" +
        "<dt>" + esc(t("c_instructor")) + "</dt><dd>" + esc(c.instructor) + "</dd>" +
        "<dt>" + esc(t("c_credits")) + "</dt><dd>" + c.credits + "</dd>" +
        "<dt>" + esc(t("c_capacity")) + "</dt><dd>" + c.capacity + "</dd>" +
        "<dt>" + esc(t("c_seats")) + "</dt><dd>" + (left > 0 ? left : '<span class="badge full">' + esc(t("full")) + "</span>") + "</dd>" +
        "<dt>" + esc(t("c_location")) + "</dt><dd>" + esc(c.location) + "</dd>" +
        "<dt>" + esc(t("c_slots")) + "</dt><dd>" + c.slots.map(s => esc(UI.slotText(s))).join("<br>") + '<br><span class="muted">' + esc(t("egypt")) + "</span></dd></dl></div>";

      if (user.role === "student") {
        const mine = DB.enrollmentsOf(user.id).find(e => e.courseCode === code && (e.status === "Active" || e.status === "Waiting"));
        actions.innerHTML = mine
          ? '<p>' + esc(t("already")) + " " + UI.badge(mine.status) + "</p>"
          : '<button class="btn btn-primary" id="regBtn">' + esc(t("register")) + "</button>";
        const b = UI.q("#regBtn");
        if (b) b.addEventListener("click", () => {
          const r = DB.register(user.id, code);
          if (!r.ok) UI.toast(t("e_" + r.error), "bad"); else UI.toast(t(r.status === "Active" ? "reg_ok" : "reg_wait"), "ok");
          draw();
        });
      } else {
        const studs = DB.students();
        actions.innerHTML = '<h2>' + esc(t("reg_for")) + "</h2>" +
          (studs.length
            ? '<div class="toolbar"><select id="stuSel"><option value="">' + esc(t("pick")) + "</option>" + studs.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + " (" + esc(s.id) + ")</option>").join("") + '</select><button class="btn btn-primary" id="regBtn">' + esc(t("register")) + "</button></div>"
            : '<p class="muted">' + esc(t("no_students")) + "</p>") +
          '<div class="toolbar"><a class="btn btn-ghost" href="' + UI.url("course-form") + "?code=" + encodeURIComponent(code) + '">' + esc(t("edit")) + '</a><button class="btn btn-danger" id="delBtn">' + esc(t("delete")) + "</button></div>";
        const b = UI.q("#regBtn");
        if (b) b.addEventListener("click", () => {
          const sid = UI.q("#stuSel").value; if (!sid) { UI.toast(t("pick"), "bad"); return; }
          const r = DB.register(sid, code);
          if (!r.ok) UI.toast(t("e_" + r.error), "bad"); else UI.toast(t(r.status === "Active" ? "reg_ok_admin" : "reg_wait_admin"), "ok");
          draw();
        });
        UI.q("#delBtn").addEventListener("click", async () => {
          if (!(await UI.confirm(t("del_confirm"), true))) return;
          DB.deleteCourse(code); UI.flash(t("del_ok")); location.href = UI.url("manage-courses");
        });
      }
    }
    draw();
  }
});
