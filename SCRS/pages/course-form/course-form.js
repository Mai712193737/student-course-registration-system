UI.init({
  role: "admin", nav: "manage-courses", titleKey: "p_form",
  dict: {
    en: { p_form: "Course form", title_add: "Add course", title_edit: "Edit course", f_code: "Course code", code_auto: "Generated automatically",
      f_name: "Course name", f_desc: "Description", f_credits: "Credit hours", f_capacity: "Capacity", f_instructor: "Instructor name", f_location: "Location", f_dept: "Department",
      pick_dept: "Select a department", no_depts: "Add a department first (Departments page).", slots: "Weekly meeting slots", add_slot: "+ Add slot",
      day: "Day", start: "Start", end: "End", remove: "Remove", saved: "Course saved.", not_found: "This course could not be found.", back_manage: "← Back to manage courses" },
    ar: { p_form: "نموذج المقرر", title_add: "إضافة مقرر", title_edit: "تعديل مقرر", f_code: "رمز المقرر", code_auto: "يُنشأ تلقائياً",
      f_name: "اسم المقرر", f_desc: "الوصف", f_credits: "الساعات المعتمدة", f_capacity: "السعة", f_instructor: "اسم المحاضر", f_location: "المكان", f_dept: "القسم",
      pick_dept: "اختر قسماً", no_depts: "أضف قسماً أولاً (صفحة الأقسام).", slots: "مواعيد المحاضرات الأسبوعية", add_slot: "+ إضافة موعد",
      day: "اليوم", start: "البداية", end: "النهاية", remove: "حذف", saved: "تم حفظ المقرر.", not_found: "لم يتم العثور على هذا المقرر.", back_manage: "→ العودة إلى إدارة المقررات" }
  },
  render() {
    const t = UI.t, esc = UI.esc, code = UI.param("code");
    const existing = code ? DB.course(code) : null;
    const form = UI.q("#form"), slotsBox = UI.q("#slots"), err = UI.q("#err");
    if (code && !existing) { form.hidden = true; UI.q("#nf").hidden = false; UI.q("#nf").textContent = t("not_found"); return; }
    UI.q("#title").textContent = t(code ? "title_edit" : "title_add");
    UI.q("#codeShow").value = code || t("code_auto");
    const depts = DB.departments();
    UI.q("#department").innerHTML = '<option value="">' + esc(t("pick_dept")) + "</option>" + depts.map(d => "<option>" + esc(d.name) + "</option>").join("");
    if (!depts.length) { err.textContent = t("no_depts"); }

    function addSlot(s) {
      s = s || { day: "Saturday", start: "09:00", end: "10:30" };
      const row = document.createElement("div");
      row.className = "slot-row";
      row.innerHTML = '<select class="s-day">' + DB.DAYS.map(d => '<option value="' + d + '"' + (d === s.day ? " selected" : "") + ">" + esc(t("d_" + d)) + "</option>").join("") + "</select>" +
        '<input type="time" class="s-start" value="' + s.start + '"><input type="time" class="s-end" value="' + s.end + '">' +
        '<button type="button" class="btn btn-ghost btn-sm s-rm">' + esc(t("remove")) + "</button>";
      slotsBox.appendChild(row);
    }
    slotsBox.addEventListener("click", e => { if (e.target.classList.contains("s-rm") && slotsBox.children.length > 1) e.target.closest(".slot-row").remove(); });
    UI.q("#addSlot").addEventListener("click", () => addSlot());

    if (existing) {
      ["name", "description", "credits", "capacity", "instructor", "location", "department"].forEach(f => { UI.q("#" + f).value = existing[f]; });
      existing.slots.forEach(addSlot);
    } else addSlot();

    form.addEventListener("submit", e => {
      e.preventDefault();
      const data = {};
      ["name", "description", "credits", "capacity", "instructor", "location", "department"].forEach(f => { data[f] = UI.q("#" + f).value; });
      data.slots = [...slotsBox.children].map(r => ({ day: r.querySelector(".s-day").value, start: r.querySelector(".s-start").value, end: r.querySelector(".s-end").value }));
      const r = DB.saveCourse(data, code || null);
      if (!r.ok) { err.textContent = t("e_" + r.error); return; }
      UI.flash(t("saved"));
      location.href = UI.url("manage-courses");
    });
  }
});
