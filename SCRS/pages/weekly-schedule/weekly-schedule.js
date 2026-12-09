UI.init({
  role: "any", nav: "weekly-schedule", titleKey: "p_sched",
  dict: {
    en: { p_sched: "Weekly schedule", sub: "Your active courses, grouped by day.", pick: "Select a student", free: "No classes",
      empty: "You have no registered courses yet.", go: "Go to the Courses page to browse and add courses.", no_students: "There are no student accounts yet.",
      admin_sub: "Select a student to see their weekly schedule." },
    ar: { p_sched: "الجدول الأسبوعي", sub: "مقرراتك النشطة موزعة حسب اليوم.", pick: "اختر طالباً", free: "لا توجد محاضرات",
      empty: "ليس لديك مقررات مسجلة بعد.", go: "انتقل إلى صفحة المقررات لتصفح المقررات وإضافتها.", no_students: "لا توجد حسابات طلاب بعد.",
      admin_sub: "اختر طالباً لعرض جدوله الأسبوعي." }
  },
  render(user) {
    const t = UI.t, esc = UI.esc;
    const week = UI.q("#week"), msg = UI.q("#msg"), picker = UI.q("#picker"), sel = UI.q("#stuSel");
    let target = user.id;
    function draw() {
      week.innerHTML = ""; msg.hidden = true;
      if (!target) { msg.hidden = false; msg.textContent = DB.students().length ? t("pick") : t("no_students"); return; }
      const slots = DB.scheduleOf(target);
      if (!slots.length) {
        msg.hidden = false;
        msg.innerHTML = user.role === "student" ? esc(t("empty")) + '<br><a href="' + UI.url("courses") + '">' + esc(t("go")) + "</a>" : esc(t("empty"));
        return;
      }
      const colors = {}; let n = 0;
      week.innerHTML = DB.DAYS.map(day => {
        const items = slots.filter(s => s.day === day).sort((a, b) => a.start.localeCompare(b.start));
        return '<div class="day"><h3>' + esc(t("d_" + day)) + "</h3>" + (items.length ? items.map(s => {
          if (!(s.course.code in colors)) colors[s.course.code] = n++ % 4;
          return '<div class="slot c' + colors[s.course.code] + '"><strong>' + esc(s.course.code) + "</strong> " + esc(s.course.name) + '<br><span class="muted">' + s.start + "–" + s.end + " · " + esc(s.course.location) + "</span></div>";
        }).join("") : '<div class="free">' + esc(t("free")) + "</div>") + "</div>";
      }).join("");
    }
    if (user.role === "admin") {
      picker.hidden = false;
      UI.q("#sub").textContent = t("admin_sub");
      sel.innerHTML = '<option value="">' + esc(t("pick")) + "</option>" + DB.students().map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + " (" + esc(s.id) + ")</option>").join("");
      target = UI.param("student") || "";
      sel.value = target;
      sel.addEventListener("change", () => { target = sel.value; draw(); });
    } else UI.q("#sub").textContent = t("sub");
    draw();
  }
});
