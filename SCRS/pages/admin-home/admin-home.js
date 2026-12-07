UI.init({
  role: "admin", nav: "admin-home", titleKey: "p_home",
  dict: {
    en: { quick: "Quick links", p_home: "Home", hello: "Administrator dashboard", sub: "A quick overview of the portal.",
      st_students: "Students", st_courses: "Courses", st_active: "Active registrations", st_wait: "Waiting registrations",
      q_courses: "Manage courses", q_courses_d: "Add, update or delete courses.",
      q_students: "Student records", q_students_d: "View students, their courses and schedules.",
      q_enroll: "Course enrollment", q_enroll_d: "See who is registered in each course.",
      q_depts: "Departments", q_depts_d: "Add, edit or delete departments.",
      q_enrollments: "Enrollments", q_enrollments_d: "Register, drop, cancel and update capacity.",
      q_sched: "Student schedules", q_sched_d: "View the weekly schedule of any student." },
    ar: { quick: "روابط سريعة", p_home: "الرئيسية", hello: "لوحة المسؤول", sub: "نظرة سريعة على البوابة.",
      st_students: "الطلاب", st_courses: "المقررات", st_active: "التسجيلات النشطة", st_wait: "تسجيلات الانتظار",
      q_courses: "إدارة المقررات", q_courses_d: "أضف المقررات أو عدّلها أو احذفها.",
      q_students: "سجلات الطلاب", q_students_d: "اعرض الطلاب ومقرراتهم وجداولهم.",
      q_enroll: "قوائم التسجيل", q_enroll_d: "اعرف من المسجل في كل مقرر.",
      q_depts: "الأقسام", q_depts_d: "أضف الأقسام أو عدّلها أو احذفها.",
      q_enrollments: "التسجيلات", q_enrollments_d: "سجّل أو أسقط أو ألغِ وعدّل السعة.",
      q_sched: "جداول الطلاب", q_sched_d: "اعرض الجدول الأسبوعي لأي طالب." }
  },
  render() {
    const s = DB.stats(), t = UI.t;
    const items = [[s.students, "st_students"], [s.courses, "st_courses"], [s.active, "st_active"], [s.waiting, "st_wait"]];
    UI.q("#stats").innerHTML = items.map(i => '<div class="card stat"><div class="num">' + i[0] + '</div><div class="lbl">' + UI.esc(t(i[1])) + "</div></div>").join("");
  }
});
