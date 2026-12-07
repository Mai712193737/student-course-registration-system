UI.init({
  role: "admin", nav: "departments", titleKey: "p_depts",
  dict: {
    en: { p_depts: "Departments", sub: "Add, edit or delete departments.", f_name: "Department name", f_code: "Code (optional)", add_btn: "Add department", save_btn: "Save changes",
      empty: "There are no departments yet.", n_courses: "Courses", n_students: "Students", saved: "Department saved.", deleted: "Department deleted.",
      del_q: "Delete this department permanently? This also deletes {c} course(s), {s} student account(s) and all of their enrollment records." },
    ar: { p_depts: "الأقسام", sub: "أضف الأقسام أو عدّلها أو احذفها.", f_name: "اسم القسم", f_code: "الرمز (اختياري)", add_btn: "إضافة قسم", save_btn: "حفظ التغييرات",
      empty: "لا توجد أقسام بعد.", n_courses: "المقررات", n_students: "الطلاب", saved: "تم حفظ القسم.", deleted: "تم حذف القسم.",
      del_q: "هل تريد حذف هذا القسم نهائياً؟ سيؤدي ذلك أيضاً إلى حذف {c} مقرر و{s} حساب طالب وجميع سجلات تسجيلهم." }
  },
  render() {
    const t = UI.t, esc = UI.esc, box = UI.q("#list"), name = UI.q("#dname"), code = UI.q("#dcode"), err = UI.q("#err"), btn = UI.q("#saveBtn"), cancelBtn = UI.q("#cancelEdit");
    let editing = null;
    function resetForm() { editing = null; name.value = ""; code.value = ""; btn.textContent = t("add_btn"); cancelBtn.hidden = true; err.textContent = ""; }
    function draw() {
      const rows = DB.departments();
      if (!rows.length) { box.innerHTML = '<div class="empty">' + esc(t("empty")) + "</div>"; return; }
      box.innerHTML = '<div class="table-wrap"><table class="t"><thead><tr><th>' + ["c_name", "f_code", "n_courses", "n_students", "c_actions"].map(k => esc(t(k))).join("</th><th>") + "</th></tr></thead><tbody>" +
        rows.map(d => { const n = DB.deptCounts(d); return "<tr><td>" + esc(d.name) + "</td><td>" + esc(d.code || "-") + "</td><td>" + n.courses + "</td><td>" + n.students + '</td><td><div class="acts"><button class="btn btn-ghost btn-sm" data-edit="' + d.id + '">' + esc(t("edit")) + '</button><button class="btn btn-danger btn-sm" data-del="' + d.id + '">' + esc(t("delete")) + "</button></div></td></tr>"; }).join("") + "</tbody></table></div>";
    }
    UI.q("#form").addEventListener("submit", e => {
      e.preventDefault();
      const r = editing ? DB.updateDept(editing, name.value, code.value) : DB.addDept(name.value, code.value);
      if (!r.ok) { err.textContent = t("e_" + r.error); return; }
      UI.toast(t("saved"), "ok"); resetForm(); draw();
    });
    cancelBtn.addEventListener("click", resetForm);
    box.addEventListener("click", async e => {
      const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
      if (ed) { const d = DB.departments().find(x => x.id === Number(ed.dataset.edit)); editing = d.id; name.value = d.name; code.value = d.code || ""; btn.textContent = t("save_btn"); cancelBtn.hidden = false; name.focus(); }
      if (del) {
        const d = DB.departments().find(x => x.id === Number(del.dataset.del)), n = DB.deptCounts(d);
        if (!(await UI.confirm(t("del_q", { c: n.courses, s: n.students }), true))) return;
        DB.deleteDept(d.id); UI.toast(t("deleted"), "ok"); resetForm(); draw();
      }
    });
    resetForm(); draw();
  }
});
