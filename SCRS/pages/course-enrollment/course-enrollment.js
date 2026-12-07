UI.init({
  role: "admin", nav: "course-enrollment", titleKey: "p_enroll",
  dict: {
    en: { p_enroll: "Course enrollment", sub: "Select a course to see its capacity and registered students.", pick: "Select a course", no_courses: "There are no courses yet.",
      active_students: "Active students", waiting_list: "Waiting list (first in, first out)", none_active: "No student has an active registration in this course.", none_wait: "The waiting list is empty.", pos: "#" },
    ar: { p_enroll: "قوائم التسجيل", sub: "اختر مقرراً لعرض سعته والطلاب المسجلين فيه.", pick: "اختر مقرراً", no_courses: "لا توجد مقررات بعد.",
      active_students: "الطلاب النشطون", waiting_list: "قائمة الانتظار (الأول يدخل أولاً)", none_active: "لا يوجد طالب مسجل تسجيلاً نشطاً في هذا المقرر.", none_wait: "قائمة الانتظار فارغة.", pos: "#" }
  },
  render() {
    const t = UI.t, esc = UI.esc, sel = UI.q("#courseSel"), out = UI.q("#out");
    const courses = DB.courses();
    if (!courses.length) { sel.hidden = true; out.innerHTML = '<div class="empty">' + esc(t("no_courses")) + "</div>"; return; }
    sel.innerHTML = '<option value="">' + esc(t("pick")) + "</option>" + courses.map(c => '<option value="' + esc(c.code) + '">' + esc(c.code) + " - " + esc(c.name) + "</option>").join("");
    sel.value = UI.param("code") || "";
    const studentTable = rows => '<div class="table-wrap"><table class="t"><thead><tr>' + (rows.waiting ? "<th>" + esc(t("pos")) + "</th>" : "") + "<th>" + ["c_id", "c_name", "c_email"].map(k => esc(t(k))).join("</th><th>") + "</th></tr></thead><tbody>" +
      rows.list.map((e, i) => { const s = DB.student(e.studentId); return "<tr>" + (rows.waiting ? "<td>" + (i + 1) + "</td>" : "") + '<td class="code">' + esc(e.studentId) + "</td><td>" + esc(s ? s.name : "") + "</td><td>" + esc(s ? s.email : "") + "</td></tr>"; }).join("") + "</tbody></table></div>";
    function draw() {
      const c = DB.course(sel.value);
      if (!c) { out.innerHTML = '<div class="empty">' + esc(t("pick")) + "</div>"; return; }
      const act = DB.activeCount(c.code), left = DB.seats(c.code);
      const active = DB.allEnrollments().filter(e => e.courseCode === c.code && e.status === "Active").sort((a, b) => a.id - b.id);
      const wait = DB.waiting(c.code);
      out.innerHTML = '<div class="cards stats-row"><div class="card stat"><div class="num">' + c.capacity + '</div><div class="lbl">' + esc(t("c_capacity")) + '</div></div><div class="card stat"><div class="num">' + act + '</div><div class="lbl">' + esc(t("s_Active")) + '</div></div><div class="card stat"><div class="num">' + left + '</div><div class="lbl">' + esc(t("c_seats")) + "</div></div></div>" +
        "<h2>" + esc(t("active_students")) + "</h2>" + (active.length ? studentTable({ list: active }) : '<div class="empty">' + esc(t("none_active")) + "</div>") +
        "<h2>" + esc(t("waiting_list")) + "</h2>" + (wait.length ? studentTable({ list: wait, waiting: true }) : '<div class="empty">' + esc(t("none_wait")) + "</div>");
    }
    sel.addEventListener("change", draw);
    draw();
  }
});
