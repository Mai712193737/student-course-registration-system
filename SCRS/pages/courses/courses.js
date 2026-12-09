UI.init({
  role: "any", nav: "courses", titleKey: "p_courses",
  dict: {
    en: { p_courses: "Courses", sub: "Browse the available courses and open one to see its details.", search: "Search by code or name...", all_depts: "All departments", none: "No courses are available at the moment.", no_match: "No courses match your search." },
    ar: { p_courses: "المقررات", sub: "تصفح المقررات المتاحة وافتح أي مقرر لعرض تفاصيله.", search: "ابحث بالرمز أو الاسم...", all_depts: "كل الأقسام", none: "لا توجد مقررات متاحة حالياً.", no_match: "لا توجد مقررات مطابقة لبحثك." }
  },
  render() {
    const t = UI.t, esc = UI.esc;
    const dept = UI.q("#dept"), search = UI.q("#search"), list = UI.q("#list");
    dept.innerHTML = '<option value="">' + esc(t("all_depts")) + "</option>" + DB.departments().map(d => "<option>" + esc(d.name) + "</option>").join("");
    function draw() {
      const all = DB.courses();
      if (!all.length) { list.innerHTML = '<div class="empty">' + esc(t("none")) + "</div>"; return; }
      const s = search.value.trim().toLowerCase();
      const shown = all.filter(c => (!dept.value || c.department === dept.value) && (!s || (c.code + " " + c.name).toLowerCase().includes(s)));
      if (!shown.length) { list.innerHTML = '<div class="empty">' + esc(t("no_match")) + "</div>"; return; }
      list.innerHTML = '<div class="cards">' + shown.map(c => {
        const left = DB.seats(c.code);
        return '<article class="card course"><div class="row"><span class="code">' + esc(c.code) + "</span>" + (left <= 0 ? '<span class="badge full">' + esc(t("full")) + "</span>" : "") + "</div>" +
          "<h3>" + esc(c.name) + '</h3><p class="muted">' + esc(c.instructor) + " · " + c.credits + " " + esc(t("c_credits").toLowerCase()) + '</p><p class="muted">' + esc(c.department) + "</p>" +
          '<div class="row foot-row"><span class="seats">' + (left > 0 ? esc(t("seatsLeft", { n: left })) : "&nbsp;") + "</span>" +
          '<a class="btn btn-primary btn-sm" href="' + UI.url("course-details") + "?code=" + encodeURIComponent(c.code) + '">' + esc(t("details")) + "</a></div></article>";
      }).join("") + "</div>";
    }
    search.addEventListener("input", draw);
    dept.addEventListener("change", draw);
    draw();
  }
});
