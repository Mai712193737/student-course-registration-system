UI.init({
  role: "student", nav: "my-courses", titleKey: "p_my",
  dict: {
    en: { p_my: "My courses", sub: "Your active registrations. You can drop or cancel them here.", h_hist: "Waiting list and history",
      empty_active: "You have no active registrations yet.", empty_hist: "Nothing here yet.", browse: "Browse courses",
      drop_q: "Drop this course?", cancel_q: "Cancel this registration?", dropped: "Course dropped.", cancelled: "Registration cancelled." },
    ar: { p_my: "مقرراتي", sub: "تسجيلاتك النشطة. يمكنك إسقاطها أو إلغاؤها من هنا.", h_hist: "قائمة الانتظار والسجل",
      empty_active: "ليس لديك تسجيلات نشطة بعد.", empty_hist: "لا يوجد شيء هنا بعد.", browse: "تصفح المقررات",
      drop_q: "هل تريد إسقاط هذا المقرر؟", cancel_q: "هل تريد إلغاء هذا التسجيل؟", dropped: "تم إسقاط المقرر.", cancelled: "تم إلغاء التسجيل." }
  },
  render(user) {
    const t = UI.t, esc = UI.esc;
    const aBox = UI.q("#active"), hBox = UI.q("#history");
    const courseCell = e => '<a href="' + UI.url("course-details") + "?code=" + encodeURIComponent(e.courseCode) + '"><strong>' + esc(e.course.code) + "</strong> " + esc(e.course.name) + "</a>";
    function table(rows, withActions) {
      return '<div class="table-wrap"><table class="t"><thead><tr><th>' + esc(t("c_course")) + "</th><th>" + esc(t("c_instructor")) + "</th><th>" + esc(t("c_status")) + "</th>" + (withActions ? "<th>" + esc(t("c_actions")) + "</th>" : "") + "</tr></thead><tbody>" +
        rows.map(e => "<tr><td>" + courseCell(e) + "</td><td>" + esc(e.course.instructor) + "</td><td>" + UI.badge(e.status) + "</td>" +
          (withActions ? '<td><div class="acts">' +
            (e.status === "Active" ? '<button class="btn btn-ghost btn-sm" data-act="drop" data-id="' + e.id + '">' + esc(t("drop")) + "</button>" : "") +
            (e.status === "Active" || e.status === "Waiting" ? '<button class="btn btn-danger btn-sm" data-act="cancel" data-id="' + e.id + '">' + esc(t("cancelReg")) + "</button>" : "") +
            "</div></td>" : "") + "</tr>").join("") + "</tbody></table></div>";
    }
    function draw() {
      const mine = DB.enrollmentsOf(user.id);
      const active = mine.filter(e => e.status === "Active");
      const rest = mine.filter(e => e.status !== "Active");
      aBox.innerHTML = active.length ? table(active, true) : '<div class="empty">' + esc(t("empty_active")) + '<br><a href="' + UI.url("courses") + '">' + esc(t("browse")) + "</a></div>";
      hBox.innerHTML = rest.length ? table(rest, true) : '<div class="empty">' + esc(t("empty_hist")) + "</div>";
    }
    document.addEventListener("click", async ev => {
      const b = ev.target.closest("button[data-act]"); if (!b) return;
      const id = Number(b.dataset.id), act = b.dataset.act;
      if (!(await UI.confirm(t(act === "drop" ? "drop_q" : "cancel_q"), act === "cancel"))) return;
      const r = act === "drop" ? DB.drop(id) : DB.cancel(id);
      if (!r.ok) UI.toast(t("e_" + r.error), "bad"); else UI.toast(t(act === "drop" ? "dropped" : "cancelled"), "ok");
      draw();
    });
    draw();
  }
});
