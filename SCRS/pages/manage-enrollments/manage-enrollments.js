UI.init({
  role: "admin", nav: "manage-enrollments", titleKey: "p_enrollments",
  dict: {
    en: { p_enrollments: "Enrollments", sub: "Register students, change registration status and update course capacity.", loc: "en-GB",
      h_add: "Add enrollment", pick_student: "Select a student", pick_course: "Select a course", h_cap: "Update course capacity", cap_btn: "Update capacity", cap_ok: "Capacity updated.",
      h_all: "Enrollment records", all_status: "All statuses", c_date: "Date", empty: "There are no enrollment records.", reg_ok: "Student registered.", reg_wait: "Course is full. Student added to the waiting list.",
      done: "Updated.", del_q: "Delete this enrollment record?", drop_q: "Drop this registration?", cancel_q: "Cancel this registration?", complete_q: "Mark this registration as completed?", deleted: "Record deleted." },
    ar: { p_enrollments: "التسجيلات", sub: "سجّل الطلاب وغيّر حالة التسجيل وعدّل سعة المقررات.", loc: "ar-EG",
      h_add: "إضافة تسجيل", pick_student: "اختر طالباً", pick_course: "اختر مقرراً", h_cap: "تعديل سعة المقرر", cap_btn: "تحديث السعة", cap_ok: "تم تحديث السعة.",
      h_all: "سجلات التسجيل", all_status: "كل الحالات", c_date: "التاريخ", empty: "لا توجد سجلات تسجيل.", reg_ok: "تم تسجيل الطالب.", reg_wait: "المقرر مكتمل العدد. تمت إضافة الطالب إلى قائمة الانتظار.",
      done: "تم التحديث.", del_q: "هل تريد حذف سجل التسجيل هذا؟", drop_q: "هل تريد إسقاط هذا التسجيل؟", cancel_q: "هل تريد إلغاء هذا التسجيل؟", complete_q: "هل تريد تحديد هذا التسجيل كمكتمل؟", deleted: "تم حذف السجل." }
  },
  render() {
    const t = UI.t, esc = UI.esc;
    const stuSel = UI.q("#addStudent"), courseSel = UI.q("#addCourse"), capCourse = UI.q("#capCourse"), capVal = UI.q("#capVal"), filter = UI.q("#statusFilter"), box = UI.q("#list");
    const courseOpts = '<option value="">' + esc(t("pick_course")) + "</option>" + DB.courses().map(c => '<option value="' + esc(c.code) + '">' + esc(c.code) + " - " + esc(c.name) + "</option>").join("");
    function fillSelects() {
      stuSel.innerHTML = '<option value="">' + esc(t("pick_student")) + "</option>" + DB.students().map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + " (" + esc(s.id) + ")</option>").join("");
      courseSel.innerHTML = courseOpts; capCourse.innerHTML = courseOpts;
      filter.innerHTML = '<option value="">' + esc(t("all_status")) + "</option>" + ["Active", "Waiting", "Dropped", "Completed", "Cancelled"].map(s => '<option value="' + s + '">' + esc(t("s_" + s)) + "</option>").join("");
    }
    function draw() {
      const rows = DB.allEnrollments().filter(e => e.student && (!filter.value || e.status === filter.value));
      if (!rows.length) { box.innerHTML = '<div class="empty">' + esc(t("empty")) + "</div>"; return; }
      const btn = (act, id, key, cls) => '<button class="btn ' + cls + ' btn-sm" data-act="' + act + '" data-id="' + id + '">' + esc(t(key)) + "</button>";
      box.innerHTML = '<div class="table-wrap"><table class="t"><thead><tr><th>' + ["c_student", "c_course", "c_status", "c_date", "c_actions"].map(k => esc(t(k))).join("</th><th>") + "</th></tr></thead><tbody>" +
        rows.map(e => "<tr><td>" + esc(e.student.name) + ' <span class="muted">(' + esc(e.student.id) + ")</span></td><td><strong>" + esc(e.course.code) + "</strong> " + esc(e.course.name) + "</td><td>" + UI.badge(e.status) + "</td><td>" + esc(new Date(e.date).toLocaleDateString(t("loc"))) + '</td><td><div class="acts">' +
          (e.status === "Active" ? btn("drop", e.id, "drop", "btn-ghost") + btn("complete", e.id, "complete", "btn-ghost") : "") +
          (e.status === "Active" || e.status === "Waiting" ? btn("cancel", e.id, "cancelReg", "btn-ghost") : "") +
          btn("delete", e.id, "delete", "btn-danger") + "</div></td></tr>").join("") + "</tbody></table></div>";
    }
    UI.q("#addBtn").addEventListener("click", () => {
      if (!stuSel.value || !courseSel.value) { UI.toast(t("e_required"), "bad"); return; }
      const r = DB.register(stuSel.value, courseSel.value);
      if (!r.ok) UI.toast(t("e_" + r.error), "bad"); else { UI.toast(t(r.status === "Active" ? "reg_ok" : "reg_wait"), "ok"); draw(); }
    });
    capCourse.addEventListener("change", () => { const c = DB.course(capCourse.value); capVal.value = c ? c.capacity : ""; });
    UI.q("#capBtn").addEventListener("click", () => {
      if (!capCourse.value) { UI.toast(t("pick_course"), "bad"); return; }
      const r = DB.updateCapacity(capCourse.value, capVal.value);
      if (!r.ok) UI.toast(t("e_" + r.error), "bad"); else { UI.toast(t("cap_ok"), "ok"); draw(); }
    });
    filter.addEventListener("change", draw);
    box.addEventListener("click", async ev => {
      const b = ev.target.closest("button[data-act]"); if (!b) return;
      const id = Number(b.dataset.id), act = b.dataset.act;
      if (!(await UI.confirm(t(act === "drop" ? "drop_q" : act === "cancel" ? "cancel_q" : act === "complete" ? "complete_q" : "del_q"), act === "delete"))) return;
      const r = act === "drop" ? DB.drop(id) : act === "cancel" ? DB.cancel(id) : act === "complete" ? DB.setStatus(id, "Completed") : DB.removeEnrollment(id);
      if (!r.ok) UI.toast(t("e_" + r.error), "bad"); else UI.toast(t(act === "delete" ? "deleted" : "done"), "ok");
      draw();
    });
    fillSelects(); draw();
  }
});
