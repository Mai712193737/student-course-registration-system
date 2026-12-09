UI.init({
  role: "admin", nav: "student-records", titleKey: "p_students",
  dict: {
    en: { p_students: "Student records", sub: "View student information, their registrations and schedules.", search: "Search by ID, name or email...",
      empty: "There are no student records yet.", no_match: "No students match your search.", regs: "Registered courses and status", no_regs: "This student has no registrations.",
      sched: "View weekly schedule", del_acc: "Delete account", del_q: "Delete this student account permanently? All of the student's registrations will be removed.", del_ok: "Student account deleted.", dash: "-" },
    ar: { p_students: "سجلات الطلاب", sub: "اعرض بيانات الطلاب وتسجيلاتهم وجداولهم.", search: "ابحث برقم الطالب أو الاسم أو البريد...",
      empty: "لا توجد سجلات طلاب بعد.", no_match: "لا يوجد طلاب مطابقون لبحثك.", regs: "المقررات المسجلة وحالتها", no_regs: "لا توجد تسجيلات لهذا الطالب.",
      sched: "عرض الجدول الأسبوعي", del_acc: "حذف الحساب", del_q: "هل تريد حذف حساب هذا الطالب نهائياً؟ سيتم حذف جميع تسجيلاته.", del_ok: "تم حذف حساب الطالب.", dash: "-" }
  },
  render() {
    const t = UI.t, esc = UI.esc, list = UI.q("#list"), detail = UI.q("#detail"), search = UI.q("#search");
    let selected = UI.param("id") || "";
    function drawList() {
      const all = DB.students();
      if (!all.length) { list.innerHTML = '<div class="empty">' + esc(t("empty")) + "</div>"; search.hidden = true; return; }
      const s = search.value.trim().toLowerCase();
      const rows = all.filter(x => !s || (x.id + " " + x.name + " " + x.email).toLowerCase().includes(s));
      if (!rows.length) { list.innerHTML = '<div class="empty">' + esc(t("no_match")) + "</div>"; return; }
      list.innerHTML = '<div class="table-wrap"><table class="t"><thead><tr><th>' + ["c_id", "c_name", "c_email", "c_dept", "c_level", "c_actions"].map(k => esc(t(k))).join("</th><th>") + "</th></tr></thead><tbody>" +
        rows.map(x => '<tr><td class="code">' + esc(x.id) + "</td><td>" + esc(x.name) + "</td><td>" + esc(x.email) + "</td><td>" + esc(x.department || t("dash")) + "</td><td>" + esc(x.level || t("dash")) + '</td><td><button class="btn btn-ghost btn-sm" data-view="' + esc(x.id) + '">' + esc(t("view")) + "</button></td></tr>").join("") + "</tbody></table></div>";
    }
    function drawDetail() {
      const s = DB.student(selected);
      if (!s) { detail.innerHTML = ""; return; }
      const row = (k, v) => "<dt>" + esc(t(k)) + "</dt><dd>" + esc(v || t("dash")) + "</dd>";
      const regs = DB.enrollmentsOf(s.id);
      detail.innerHTML = '<h2>' + esc(s.name) + '</h2><div class="card"><dl class="info">' + row("c_id", s.id) + row("c_name", s.name) + row("c_email", s.email) + row("c_phone", s.phone) + row("c_dept", s.department) + row("c_level", s.level) + "</dl></div>" +
        "<h2>" + esc(t("regs")) + "</h2>" +
        (regs.length ? '<div class="table-wrap"><table class="t"><thead><tr><th>' + esc(t("c_course")) + "</th><th>" + esc(t("c_status")) + "</th></tr></thead><tbody>" +
          regs.map(e => "<tr><td><strong>" + esc(e.course.code) + "</strong> " + esc(e.course.name) + "</td><td>" + UI.badge(e.status) + "</td></tr>").join("") + "</tbody></table></div>" : '<div class="empty">' + esc(t("no_regs")) + "</div>") +
        '<div class="toolbar acts-bar"><a class="btn btn-primary" href="' + UI.url("weekly-schedule") + "?student=" + encodeURIComponent(s.id) + '">' + esc(t("sched")) + '</a><button class="btn btn-danger" id="delAcc">' + esc(t("del_acc")) + "</button></div>";
      UI.q("#delAcc").addEventListener("click", async () => {
        if (!(await UI.confirm(t("del_q"), true))) return;
        DB.deleteStudent(s.id); selected = ""; UI.toast(t("del_ok"), "ok"); drawList(); drawDetail();
      });
    }
    list.addEventListener("click", e => { const b = e.target.closest("[data-view]"); if (!b) return; selected = b.dataset.view; drawDetail(); detail.scrollIntoView({ behavior: "smooth" }); });
    search.addEventListener("input", drawList);
    drawList(); drawDetail();
  }
});
