UI.init({
  role: "student", nav: "account", titleKey: "p_account",
  dict: {
    en: { p_account: "Account", sub: "Your account details.", danger: "Delete my account",
      danger_d: "This permanently deletes your account and all of your registrations. This cannot be undone.",
      del_q: "Delete your account permanently? All of your registrations will be removed.", dash: "-" },
    ar: { p_account: "حسابي", sub: "بيانات حسابك.", danger: "حذف حسابي",
      danger_d: "سيؤدي هذا إلى حذف حسابك وجميع تسجيلاتك نهائياً ولا يمكن التراجع عنه.",
      del_q: "هل تريد حذف حسابك نهائياً؟ سيتم حذف جميع تسجيلاتك.", dash: "-" }
  },
  render(user) {
    const t = UI.t, esc = UI.esc;
    const row = (k, v) => "<dt>" + esc(t(k)) + "</dt><dd>" + esc(v || t("dash")) + "</dd>";
    UI.q("#info").innerHTML = row("c_id", user.id) + row("c_name", user.name) + row("c_email", user.email) + row("c_phone", user.phone) + row("c_dept", user.department) + row("c_level", user.level);
    UI.q("#delBtn").addEventListener("click", async () => {
      if (!(await UI.confirm(t("del_q"), true))) return;
      DB.deleteStudent(user.id);
      DB.clearSession();
      location.replace(window.SCRS_CONFIG.LOGIN_URL);
    });
  }
});
