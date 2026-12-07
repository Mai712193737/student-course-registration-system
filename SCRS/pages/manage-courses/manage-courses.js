UI.init({
  role: "admin", nav: "manage-courses", titleKey: "p_manage",
  dict: {
    en: { p_manage: "Manage courses", sub: "Add, update or delete courses.", search: "Search by code or name...", add_course: "+ Add course",
      empty: "There are no courses yet.", del_q: "Delete this course? All of its enrollment records will be deleted permanently.", del_ok: "Course deleted." },
    ar: { p_manage: "إدارة المقررات", sub: "أضف المقررات أو عدّلها أو احذفها.", search: "ابحث بالرمز أو الاسم...", add_course: "+ إضافة مقرر",
      empty: "لا توجد مقررات بعد.", del_q: "هل تريد حذف هذا المقرر؟ سيتم حذف جميع سجلات التسجيل الخاصة به نهائياً.", del_ok: "تم حذف المقرر." }
  },
  render() {
    const t = UI.t, esc = UI.esc, box = UI.q("#list"), search = UI.q("#search");
    function draw() {
      const s = search.value.trim().toLowerCase();
      const rows = DB.courses().filter(c => !s || (c.code + " " + c.name).toLowerCase().includes(s));
      if (!rows.length) { box.innerHTML = '<div class="empty">' + esc(t("empty")) + "</div>"; return; }
      box.innerHTML = '<div class="table-wrap"><table class="t"><thead><tr><th>' + ["c_code", "c_name", "c_dept", "c_instructor", "c_capacity", "c_seats", "c_actions"].map(k => esc(t(k))).join("</th><th>") + "</th></tr></thead><tbody>" +
        rows.map(c => {
          const left = DB.seats(c.code), q = encodeURIComponent(c.code);
          return '<tr><td class="code">' + esc(c.code) + "</td><td>" + esc(c.name) + "</td><td>" + esc(c.department) + "</td><td>" + esc(c.instructor) + "</td><td>" + c.capacity + "</td><td>" + (left > 0 ? left : '<span class="badge full">' + esc(t("full")) + "</span>") + "</td>" +
            '<td><div class="acts"><a class="btn btn-ghost btn-sm" href="' + UI.url("course-details") + "?code=" + q + '">' + esc(t("view")) + '</a><a class="btn btn-ghost btn-sm" href="' + UI.url("course-form") + "?code=" + q + '">' + esc(t("edit")) + '</a><button class="btn btn-danger btn-sm" data-del="' + esc(c.code) + '">' + esc(t("delete")) + "</button></div></td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    box.addEventListener("click", async e => {
      const b = e.target.closest("[data-del]"); if (!b) return;
      if (!(await UI.confirm(t("del_q"), true))) return;
      DB.deleteCourse(b.dataset.del); UI.toast(t("del_ok"), "ok"); draw();
    });
    search.addEventListener("input", draw);
    draw();
  }
});
