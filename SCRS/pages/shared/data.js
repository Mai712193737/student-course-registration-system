// SCRS data layer 
(function () {
  "use strict";
  const K = window.SCRS_CONFIG.KEYS;
  const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

  const read = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const lc = v => String(v == null ? "" : v).trim().toLowerCase();

  // users
  function norm(u) {
    if (!u) return null;
    return {
      id: String(u.studentId || u.student_id || u.id || u.userId || u.email || ""),
      name: u.fullName || u.full_name || u.name || ((u.firstName || "") + " " + (u.lastName || "")).trim() || u.username || u.email || "",
      email: u.email || "",
      phone: String(u.phone || u.phoneNumber || ""),
      department: u.department || u.dept || "",
      level: u.level || u.academicYear || u.year || "",
      role: lc(u.role).includes("admin") ? "admin" : "student"
    };
  }
  const rawUsers = () => { const u = read(K.users, []); return Array.isArray(u) ? u : []; };
  const students = () => rawUsers().map(norm).filter(u => u.role === "student");
  const student = id => students().find(s => s.id === String(id)) || null;

  function sessionRaw() {
    for (const s of [sessionStorage, localStorage]) { const v = s.getItem(K.session); if (v) return v; }
    return null;
  }
  function currentUser() {
    const raw = sessionRaw();
    if (!raw) return null;
    let s; try { s = JSON.parse(raw); } catch (e) { s = raw; }
    if (s && typeof s === "object" && s.user && typeof s.user === "object") s = Object.assign({}, s.user, { role: s.role || s.user.role });
    const key = (s && typeof s === "object") ? (s.studentId || s.id || s.userId || s.email || s.identifier) : s;
    if (!key) return null;
    const rec = rawUsers().find(u => { const n = norm(u); return n.id === String(key) || n.email === String(key) || n.phone === String(key); });
    const base = rec ? Object.assign({}, rec) : (typeof s === "object" ? Object.assign({}, s) : { id: s });
    if (typeof s === "object" && s.role && !base.role) base.role = s.role;
    return norm(base);
  }
  function clearSession() { sessionStorage.removeItem(K.session); localStorage.removeItem(K.session); }

  // seed demo data (only when empty)
  function seed() {
    if (read(K.departments, null) === null)
      write(K.departments, [{ id: 1, name: "Computer Science", code: "CS" }, { id: 2, name: "Information Systems", code: "IS" }, { id: 3, name: "Business", code: "BUS" }]);
    if (read(K.courses, null) === null) {
      const mk = (code, name, department, capacity, instructor, location, slots, description) =>
        ({ code, name, department, credits: 3, capacity, instructor, location, slots, description });
      write(K.courses, [
        mk("CS001", "Introduction to Programming", "Computer Science", 30, "Dr. Hana Mostafa", "Hall A-101", [{ day: "Saturday", start: "09:00", end: "10:30" }, { day: "Monday", start: "09:00", end: "10:30" }], "Basic programming concepts: variables, control flow, functions and problem solving."),
        mk("CS002", "Data Structures", "Computer Science", 25, "Dr. Omar Fathy", "Lab B-204", [{ day: "Sunday", start: "10:30", end: "12:00" }, { day: "Tuesday", start: "10:30", end: "12:00" }], "Lists, stacks, queues, trees and graphs, with their common algorithms."),
        mk("CS003", "Database Systems", "Information Systems", 25, "Dr. Salma Nabil", "Hall A-203", [{ day: "Saturday", start: "12:00", end: "13:30" }, { day: "Wednesday", start: "12:00", end: "13:30" }], "Relational model, SQL, normalization and basic transaction concepts."),
        mk("CS004", "Computer Networks", "Computer Science", 2, "Dr. Karim Adel", "Lab C-105", [{ day: "Monday", start: "13:00", end: "14:30" }, { day: "Thursday", start: "13:00", end: "14:30" }], "Network layers, protocols, addressing and routing fundamentals."),
        mk("CS005", "Software Engineering", "Computer Science", 30, "Dr. Mai Tarek", "Hall B-110", [{ day: "Sunday", start: "09:00", end: "10:30" }, { day: "Wednesday", start: "09:00", end: "10:30" }], "Requirements, design, testing and teamwork in software projects."),
        mk("CS006", "Web Development", "Information Systems", 20, "Dr. Youssef Samir", "Lab A-302", [{ day: "Tuesday", start: "12:00", end: "13:30" }, { day: "Thursday", start: "09:00", end: "10:30" }], "HTML, CSS and JavaScript for building simple web applications.")
      ]);
      write(K.counter, 6);
    }
    if (read(K.enrollments, null) === null) write(K.enrollments, []);
  }

  // courses
  const courses = () => read(K.courses, []);
  const course = code => courses().find(c => c.code === code) || null;
  function nextCode() { const n = (Number(read(K.counter, 0)) || 0) + 1; write(K.counter, n); return "CS" + String(n).padStart(3, "0"); }

  // enrollments
  const enr = () => read(K.enrollments, []);
  const saveEnr = v => write(K.enrollments, v);
  const nextId = () => enr().reduce((m, e) => Math.max(m, e.id), 0) + 1;
  const activeCount = code => enr().filter(e => e.courseCode === code && e.status === "Active").length;
  const seats = code => { const c = course(code); return c ? c.capacity - activeCount(code) : 0; };
  const waiting = code => enr().filter(e => e.courseCode === code && e.status === "Waiting").sort((a, b) => a.id - b.id);

  function register(sid, code) {
    sid = String(sid);
    if (!student(sid)) return { ok: false, error: "noStudent" };
    if (!course(code)) return { ok: false, error: "noCourse" };
    if (enr().some(e => e.studentId === sid && e.courseCode === code && (e.status === "Active" || e.status === "Waiting")))
      return { ok: false, error: "duplicate" };
    const status = seats(code) > 0 ? "Active" : "Waiting";
    const list = enr();
    list.push({ id: nextId(), studentId: sid, courseCode: code, status, date: new Date().toISOString() });
    saveEnr(list);
    return { ok: true, status };
  }
  /// first waiting student gets the free seat 
  function promote(code) {
    const c = course(code); if (!c) return 0;
    const list = enr();
    let free = c.capacity - list.filter(e => e.courseCode === code && e.status === "Active").length, n = 0;
    const queue = list.filter(e => e.courseCode === code && e.status === "Waiting").sort((a, b) => a.id - b.id);
    for (const w of queue) { if (free <= 0) break; if (!student(w.studentId)) continue; w.status = "Active"; free--; n++; }
    saveEnr(list);
    return n;
  }
  function change(id, allowedFrom, to) {
    const list = enr(), e = list.find(x => x.id === id);
    if (!e) return { ok: false, error: "notFound" };
    if (allowedFrom && !allowedFrom.includes(e.status)) return { ok: false, error: "notEligible" };
    const wasActive = e.status === "Active";
    e.status = to; saveEnr(list);
    if (wasActive) promote(e.courseCode);
    return { ok: true };
  }
  const drop = id => change(id, ["Active"], "Dropped");
  const cancel = id => change(id, ["Active", "Waiting"], "Cancelled");
  function setStatus(id, to) {
    if (!["Dropped", "Completed", "Cancelled"].includes(to)) return { ok: false, error: "badStatus" };
    return change(id, null, to);
  }
  function removeEnrollment(id) {
    const list = enr(), e = list.find(x => x.id === id);
    if (!e) return { ok: false, error: "notFound" };
    saveEnr(list.filter(x => x.id !== id));
    if (e.status === "Active") promote(e.courseCode);
    return { ok: true };
  }
  const enrollmentsOf = sid => enr().filter(e => e.studentId === String(sid)).map(e => Object.assign({}, e, { course: course(e.courseCode) })).filter(e => e.course).sort((a, b) => a.id - b.id);
  const allEnrollments = () => enr().map(e => Object.assign({}, e, { course: course(e.courseCode), student: student(e.studentId) })).sort((a, b) => b.id - a.id);
  function scheduleOf(sid) {
    const out = [];
    enrollmentsOf(sid).filter(e => e.status === "Active").forEach(e => e.course.slots.forEach(s => out.push({ day: s.day, start: s.start, end: s.end, course: e.course })));
    return out;
  }

  // course management
  function validateCourse(d, minCapacity) {
    if (["name", "description", "instructor", "location", "department"].some(f => !String(d[f] || "").trim())) return "required";
    if (!(Number(d.credits) > 0)) return "required";
    const cap = Number(d.capacity);
    if (!Number.isInteger(cap) || cap < 1) return "capacityInvalid";
    if (!d.slots || !d.slots.length) return "slotRequired";
    for (const s of d.slots) {
      if (!DAYS.includes(s.day) || !s.start || !s.end) return "slotRequired";
      if (s.end <= s.start) return "slotTime";
    }
    for (let i = 0; i < d.slots.length; i++) for (let j = i + 1; j < d.slots.length; j++) {
      const a = d.slots[i], b = d.slots[j];
      if (a.day === b.day && a.start < b.end && b.start < a.end) return "slotOverlap";
    }
    if (minCapacity !== undefined && cap < minCapacity) return "capacityBelowActive";
    return null;
  }
  function saveCourse(d, code) {
    const err = validateCourse(d, code ? activeCount(code) : undefined);
    if (err) return { ok: false, error: err };
    const rec = {
      code: code || nextCode(), name: d.name.trim(), description: d.description.trim(), department: d.department,
      credits: Number(d.credits), capacity: Number(d.capacity), instructor: d.instructor.trim(), location: d.location.trim(),
      slots: d.slots.map(s => ({ day: s.day, start: s.start, end: s.end }))
    };
    const list = courses();
    if (code) { const i = list.findIndex(c => c.code === code); if (i < 0) return { ok: false, error: "noCourse" }; list[i] = rec; }
    else list.push(rec);
    write(K.courses, list);
    if (code) promote(code);
    return { ok: true, code: rec.code };
  }
  function updateCapacity(code, cap) {
    const c = course(code); if (!c) return { ok: false, error: "noCourse" };
    cap = Number(cap);
    if (!Number.isInteger(cap) || cap < 1) return { ok: false, error: "capacityInvalid" };
    if (cap < activeCount(code)) return { ok: false, error: "capacityBelowActive" };
    c.capacity = cap;
    write(K.courses, courses().map(x => x.code === code ? c : x));
    promote(code);
    return { ok: true };
  }
  function deleteCourse(code) {
    if (!course(code)) return { ok: false, error: "noCourse" };
    saveEnr(enr().filter(e => e.courseCode !== code));
    write(K.courses, courses().filter(c => c.code !== code));
    return { ok: true };
  }

  // students
  function deleteStudent(id) {
    id = String(id);
    if (!student(id)) return { ok: false, error: "notFound" };
    const affected = enr().filter(e => e.studentId === id && e.status === "Active").map(e => e.courseCode);
    write(K.users, rawUsers().filter(u => norm(u).id !== id));
    saveEnr(enr().filter(e => e.studentId !== id));
    affected.forEach(promote);
    return { ok: true };
  }

  // departments 
  const departments = () => read(K.departments, []);
  function addDept(name, code) {
    name = String(name || "").trim(); code = String(code || "").trim();
    if (!name) return { ok: false, error: "required" };
    if (departments().some(d => lc(d.name) === lc(name))) return { ok: false, error: "duplicateName" };
    const list = departments();
    list.push({ id: list.reduce((m, d) => Math.max(m, d.id), 0) + 1, name, code });
    write(K.departments, list);
    return { ok: true };
  }
  function updateDept(id, name, code) {
    name = String(name || "").trim(); code = String(code || "").trim();
    if (!name) return { ok: false, error: "required" };
    const list = departments(), d = list.find(x => x.id === id);
    if (!d) return { ok: false, error: "notFound" };
    if (list.some(x => x.id !== id && lc(x.name) === lc(name))) return { ok: false, error: "duplicateName" };
    const old = d.name; d.name = name; d.code = code; write(K.departments, list);
    if (old !== name) {
      write(K.courses, courses().map(c => c.department === old ? Object.assign({}, c, { department: name }) : c));
      write(K.users, rawUsers().map(u => { if (lc(norm(u).department) === lc(old)) { if ("department" in u) u.department = name; else if ("dept" in u) u.dept = name; } return u; }));
    }
    return { ok: true };
  }
  const inDept = (d, v) => lc(v) === lc(d.name) || (d.code && lc(v) === lc(d.code));
  function deptCounts(d) {
    return { courses: courses().filter(c => inDept(d, c.department)).length, students: students().filter(s => inDept(d, s.department)).length };
  }
  /* Deletes the department with its courses, students and their enrollments (FR-091) */
  function deleteDept(id) {
    const d = departments().find(x => x.id === id);
    if (!d) return { ok: false, error: "notFound" };
    const goneCourses = courses().filter(c => inDept(d, c.department)).map(c => c.code);
    const goneStudents = students().filter(s => inDept(d, s.department)).map(s => s.id);
    write(K.users, rawUsers().filter(u => { const n = norm(u); return n.role === "admin" || !goneStudents.includes(n.id); }));
    saveEnr(enr().filter(e => !goneCourses.includes(e.courseCode) && !goneStudents.includes(e.studentId)));
    write(K.courses, courses().filter(c => !goneCourses.includes(c.code)));
    write(K.departments, departments().filter(x => x.id !== id));
    courses().forEach(c => promote(c.code));
    return { ok: true, courses: goneCourses.length, students: goneStudents.length };
  }

  function stats() {
    const e = enr();
    return {
      students: students().length, courses: courses().length,
      active: e.filter(x => x.status === "Active").length, waiting: e.filter(x => x.status === "Waiting").length
    };
  }

  window.DB = {
    DAYS, seed, currentUser, clearSession, students, student, courses, course, departments, activeCount, seats, waiting,
    register, drop, cancel, setStatus, removeEnrollment, enrollmentsOf, allEnrollments, scheduleOf,
    validateCourse, saveCourse, updateCapacity, deleteCourse, deleteStudent, addDept, updateDept, deleteDept, deptCounts, stats
  };
})();
