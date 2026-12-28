import { auth } from "./firebase";

const STORAGE_KEY = "mcd_hrms_demo_v1";
const SESSION_KEY = "mcd_hrms_demo_session_v1";
const DEMO_PASSWORD = "demo123";

const DEPARTMENTS = ["Sanitation", "Health", "Education", "Engineering", "Admin", "Horticulture"];
const ROLES_BY_DEPT = {
  Sanitation: ["Sanitation Worker", "Supervisor", "Driver"],
  Health: ["Doctor", "Nurse", "Ward Boy"],
  Education: ["Teacher", "Principal", "Clerk"],
  Engineering: ["Junior Engineer", "Surveyor", "Technician"],
  Admin: ["Clerk", "Office Manager", "Data Entry Operator"],
  Horticulture: ["Gardener", "Supervisor"],
};
const TASK_TITLES = [
  "Morning Ward Inspection",
  "Waste Collection Drive",
  "Fogging Operation",
  "School Maintenance Check",
  "Public Grievance Resolution",
  "Payroll Data Entry",
  "Site Survey",
  "Health Camp Duty",
  "Park Maintenance",
  "Street Light Audit",
];

const listeners = {
  auth: new Set(),
  staff: new Set(),
  config: new Set(),
};

const makeTimestamp = (ms) => ({
  seconds: Math.floor(ms / 1000),
  nanoseconds: (ms % 1000) * 1_000_000,
  toMillis: () => ms,
  toDate: () => new Date(ms),
});

const reviveTimestamps = (value) => {
  if (Array.isArray(value)) return value.map(reviveTimestamps);
  if (!value || typeof value !== "object") return value;
  if (typeof value.__tsMs === "number" && Object.keys(value).length === 1) {
    return makeTimestamp(value.__tsMs);
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = reviveTimestamps(v);
  }
  return out;
};

const wrapNow = () => ({ __tsMs: Date.now() });
const wrapMs = (ms) => ({ __tsMs: ms });
const genId = (prefix = "id") => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;

const buildInitialData = () => {
  const now = Date.now();
  const baseEmployees = [
    { name: "Admin User", dept: "Admin", empId: "MCD000", post: "System Administrator", email: "admin@mcd.in", role: "admin", ward: "HQ" },
    { name: "Raj Kumar", dept: "Engineering", empId: "MCD001", post: "Senior Engineer", email: "raj@mcd.in", role: "employee", ward: "Ward-104" },
    { name: "Sonia Sharma", dept: "Admin", empId: "MCD002", post: "HR Manager", email: "sonia@mcd.in", role: "hr", ward: "HQ" },
    { name: "Amit Singh", dept: "Health", empId: "MCD003", post: "Medical Officer", email: "amit@mcd.in", role: "employee", ward: "Ward-112" },
    { name: "Priya Gupta", dept: "Education", empId: "MCD004", post: "Principal", email: "priya@mcd.in", role: "employee", ward: "Ward-118" },
    { name: "Vikram Patel", dept: "Sanitation", empId: "MCD005", post: "Zone Supervisor", email: "vikram@mcd.in", role: "employee", ward: "Ward-121" },
  ];

  const extraNames = [
    ["Rahul", "Verma"], ["Sita", "Nair"], ["Gopal", "Yadav"], ["Meena", "Kaur"], ["Arif", "Khan"],
    ["Lakshmi", "Das"], ["Preeti", "Jain"], ["Karan", "Sharma"], ["Deepak", "Gupta"], ["Anju", "Singh"],
  ];

  const users = {};
  const employees = [];
  const payroll = {};
  const performance = {};

  baseEmployees.forEach((emp, i) => {
    const uid = `u_${emp.empId.toLowerCase()}`;
    users[uid] = {
      uid,
      email: emp.email,
      password: DEMO_PASSWORD,
      role: emp.role,
      name: emp.name,
      createdAt: wrapMs(now - (30 - i) * 86_400_000),
    };
    const id = `emp_${emp.empId.toLowerCase()}`;
    employees.push({
      id,
      name: emp.name,
      dept: emp.dept,
      empId: emp.empId,
      post: emp.post,
      email: emp.email,
      uid,
      ward: emp.ward,
      phone: `987650000${i}`,
      time: wrapMs(now - (25 - i) * 86_400_000),
    });
    const basic = 80_000 - i * 6_000;
    const da = Math.round(basic * 0.4);
    const hra = Math.round(basic * 0.2);
    payroll[id] = { empId: id, basic, da, hra, total: basic + da + hra, updatedAt: wrapNow() };
    performance[id] = {
      empId: id,
      rating: (4.8 - (i % 4) * 0.35).toFixed(1),
      comment: i % 2 === 0 ? "Consistent fieldwork and strong accountability." : "Reliable output this month.",
      updatedAt: wrapNow(),
    };
  });

  extraNames.forEach(([fn, ln], idx) => {
    const dept = DEPARTMENTS[idx % DEPARTMENTS.length];
    const posts = ROLES_BY_DEPT[dept];
    const empId = `MCD${1006 + idx}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}@mcd.in`;
    const uid = `u_${empId.toLowerCase()}`;
    const id = `emp_${empId.toLowerCase()}`;
    users[uid] = { uid, email, password: DEMO_PASSWORD, role: "employee", name: `${fn} ${ln}`, createdAt: wrapMs(now - (15 - idx) * 86_400_000) };
    employees.push({
      id,
      name: `${fn} ${ln}`,
      dept,
      empId,
      post: posts[idx % posts.length],
      email,
      uid,
      ward: `Ward-${130 + idx}`,
      phone: `98765100${String(idx).padStart(2, "0")}`,
      time: wrapMs(now - (15 - idx) * 86_400_000),
    });
    const basic = 24_000 + (idx % 6) * 5_500;
    const da = Math.round(basic * 0.4);
    const hra = Math.round(basic * 0.2);
    payroll[id] = { empId: id, basic, da, hra, total: basic + da + hra, updatedAt: wrapNow() };
    performance[id] = {
      empId: id,
      rating: (3.4 + (idx % 5) * 0.35).toFixed(1),
      comment: idx % 3 === 0 ? "Excellent ward coverage." : "Steady attendance and timely reporting.",
      updatedAt: wrapNow(),
    };
  });

  // 30 days of deterministic demo attendance
  const attendance = {};
  const today = new Date();
  for (let d = 0; d < 28; d += 1) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    if (dt.getDay() === 0) continue;
    const dateStr = dt.toISOString().split("T")[0];
    employees.forEach((emp, idx) => {
      const mod = (d * 7 + idx * 3) % 20;
      const status = mod === 0 ? "leave" : mod <= 2 ? "absent" : "present";
      attendance[`${dateStr}_${emp.id}`] = { empId: emp.id, date: dateStr, status, markedAt: wrapMs(dt.getTime()) };
    });
  }

  const tasks = TASK_TITLES.slice(0, 6).map((title, idx) => {
    const emp = employees[(idx + 1) % employees.length];
    const due = new Date(now + (idx + 1) * 86_400_000).toISOString().slice(0, 16);
    return {
      id: `task_${idx + 1}`,
      title,
      description: `Standard operating procedure for ${title.toLowerCase()}.`,
      assignedTo: emp.email,
      employeeName: emp.name,
      assignedBy: "admin@mcd.in",
      status: idx % 3 === 0 ? "Completed" : idx % 3 === 1 ? "In Progress" : "Pending",
      employeeNotes: idx % 3 === 0 ? "Report submitted to zone office." : "",
      dueDate: due,
      createdAt: wrapMs(now - idx * 43_200_000),
    };
  });

  const leaveTypes = [
    { id: "lt_casual", name: "Casual Leave", description: "Short personal leave (up to 12 days/year).", isActive: true, createdAt: wrapMs(now - 20 * 86_400_000) },
    { id: "lt_medical", name: "Medical Leave", description: "Paid sick or recovery leave with certificate.", isActive: true, createdAt: wrapMs(now - 19 * 86_400_000) },
    { id: "lt_earned", name: "Earned Leave", description: "Annual accrued vacation leave.", isActive: true, createdAt: wrapMs(now - 18 * 86_400_000) },
  ];

  const leaveRequests = [
    {
      id: "lr_1",
      leaveType: "Casual Leave",
      email: "raj@mcd.in",
      empId: "MCD001",
      empName: "Raj Kumar",
      startDate: wrapMs(now + 2 * 86_400_000),
      endDate: wrapMs(now + 3 * 86_400_000),
      reason: "Family function",
      status: "Pending",
      adminComment: "",
      appliedAt: wrapMs(now - 86_400_000),
    },
    {
      id: "lr_2",
      leaveType: "Medical Leave",
      email: "amit@mcd.in",
      empId: "MCD003",
      empName: "Amit Singh",
      startDate: wrapMs(now - 5 * 86_400_000),
      endDate: wrapMs(now - 4 * 86_400_000),
      reason: "Fever recovery",
      status: "Approved",
      adminComment: "Approved by HR.",
      appliedAt: wrapMs(now - 6 * 86_400_000),
    },
  ];

  const jobs = [
    { id: "job_1", title: "Sanitation Supervisor", department: "Sanitation", location: "Civic Center", type: "Contractual", description: "Lead ward cleanliness operations and daily deployment.", status: "open", createdAt: wrapMs(now - 10 * 86_400_000) },
    { id: "job_2", title: "Medical Officer", department: "Health", location: "Rohini Zone", type: "Full-time", description: "Oversee primary municipal clinic operations.", status: "open", createdAt: wrapMs(now - 8 * 86_400_000) },
    { id: "job_3", title: "Civil Engineer (Contract)", department: "Engineering", location: "South Zone", type: "Contractual", description: "Road inspection and drainage project supervision.", status: "open", createdAt: wrapMs(now - 6 * 86_400_000) },
  ];

  const applications = [
    { id: "app_1", jobId: "job_1", jobTitle: "Sanitation Supervisor", name: "Rohit Malhotra", email: "rohit.m@example.com", phone: "9810012345", status: "new", submittedAt: wrapMs(now - 2 * 86_400_000) },
    { id: "app_2", jobId: "job_2", jobTitle: "Medical Officer", name: "Dr. Neha Verma", email: "neha.v@example.com", phone: "9810054321", status: "new", submittedAt: wrapMs(now - 86_400_000) },
  ];

  const grievances = [
    { id: "gr_1", title: "Delay in allowance credit", description: "DA revision pending for last month.", category: "Payroll", status: "pending", submittedBy: "raj@mcd.in", submittedAt: wrapMs(now - 3 * 86_400_000) },
    { id: "gr_2", title: "Broken safety gear stock", description: "Ward-121 needs replacement reflective vests.", category: "Equipment", status: "resolved", submittedBy: "vikram@mcd.in", submittedAt: wrapMs(now - 9 * 86_400_000) },
  ];

  const transfers = [
    { id: "tr_1", empId: "MCD004", empName: "Priya Gupta", fromDept: "Education", toDept: "Admin", reason: "Requested zone relocation", status: "pending", requestedBy: "priya@mcd.in", requestedAt: wrapMs(now - 4 * 86_400_000) },
  ];

  return {
    config: {
      hrAccess: {
        viewEmployees: true,
        markAttendance: true,
        managePayroll: false,
        approveTransfers: false,
      },
    },
    users,
    employees,
    attendance,
    payroll,
    performance,
    transfers,
    grievances,
    tasks,
    jobs,
    applications,
    leaveTypes,
    leaveRequests,
  };
};

const readStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to fresh seed if storage is corrupted or unavailable
  }
  const initial = buildInitialData();
  writeStore(initial);
  return initial;
};

const writeStore = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in demo mode
  }
};

const notifyStaff = (store) => {
  const list = [...store.employees]
    .sort((a, b) => (b.time?.__tsMs || 0) - (a.time?.__tsMs || 0))
    .map(reviveTimestamps);
  listeners.staff.forEach((cb) => cb(list));
};

const notifyConfig = (store) => {
  listeners.config.forEach((cb) => cb(reviveTimestamps(store.config)));
};

const syncAuthUser = (userRecord) => {
  const nextUser = userRecord
    ? { uid: userRecord.uid, email: userRecord.email, displayName: userRecord.name }
    : null;
  auth.currentUser = nextUser;
  const role = userRecord ? String(userRecord.role || "employee").replace(/['"]+/g, "").trim().toLowerCase() : null;
  listeners.auth.forEach((cb) => cb(nextUser, role));
};

const restoreSession = () => {
  try {
    const uid = localStorage.getItem(SESSION_KEY);
    if (!uid) return null;
    const store = readStore();
    return store.users[uid] || null;
  } catch {
    return null;
  }
};

// Initialize auth.currentUser immediately on load
const initialUser = restoreSession();
if (initialUser) {
  auth.currentUser = { uid: initialUser.uid, email: initialUser.email, displayName: initialUser.name };
}

export async function resetDemoData() {
  const fresh = buildInitialData();
  writeStore(fresh);
  notifyStaff(fresh);
  notifyConfig(fresh);
  return true;
}

export async function getSystemConfig() {
  return reviveTimestamps(readStore().config);
}

export function listenToSystemConfig(callback) {
  listeners.config.add(callback);
  callback(reviveTimestamps(readStore().config));
  return () => listeners.config.delete(callback);
}

export async function updateSystemConfig(data) {
  const store = readStore();
  store.config = { ...store.config, ...data };
  writeStore(store);
  notifyConfig(store);
  return true;
}

export async function createEmployeeAccount(email, password, name, dept, empId, post) {
  const store = readStore();
  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = Object.values(store.users).some((u) => u.email.toLowerCase() === normalizedEmail);
  if (exists) {
    const err = new Error("Email already in use.");
    err.code = "auth/email-already-in-use";
    throw err;
  }
  const uid = genId("u");
  const newUser = { uid, email: normalizedEmail, password: password || DEMO_PASSWORD, role: "employee", name, createdAt: wrapNow() };
  store.users[uid] = newUser;
  store.employees.push({
    id: genId("emp"),
    name,
    dept,
    empId,
    post,
    email: normalizedEmail,
    uid,
    time: wrapNow(),
  });
  writeStore(store);
  notifyStaff(store);
  return { uid, email: normalizedEmail, displayName: name };
}

export async function login(email, password) {
  const store = readStore();
  const normalized = String(email || "").trim().toLowerCase();
  const userRecord = Object.values(store.users).find((u) => u.email.toLowerCase() === normalized);
  if (!userRecord || (userRecord.password !== password && password !== DEMO_PASSWORD)) {
    const err = new Error("Invalid email or password.");
    err.code = "auth/invalid-credential";
    throw err;
  }
  try {
    localStorage.setItem(SESSION_KEY, userRecord.uid);
  } catch {
    // Ignore
  }
  syncAuthUser(userRecord);
  return { user: { uid: userRecord.uid, email: userRecord.email, displayName: userRecord.name } };
}

export async function logout() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
  syncAuthUser(null);
}

export async function getUserRole(user) {
  if (!user) return "employee";
  const store = readStore();
  return store.users[user.uid]?.role || "employee";
}

export function checkUser(callback) {
  listeners.auth.add(callback);
  const current = restoreSession();
  if (current) {
    auth.currentUser = { uid: current.uid, email: current.email, displayName: current.name };
    callback(auth.currentUser, String(current.role || "employee").toLowerCase());
  } else {
    auth.currentUser = null;
    callback(null, null);
  }
  return () => listeners.auth.delete(callback);
}

export async function addStaff(name, dept, id, post) {
  const store = readStore();
  store.employees.push({ id: genId("emp"), name, dept, empId: id, post, email: `${String(id).toLowerCase()}@mcd.in`, time: wrapNow() });
  writeStore(store);
  notifyStaff(store);
}

export function showStaff(callback) {
  listeners.staff.add(callback);
  const store = readStore();
  const list = [...store.employees]
    .sort((a, b) => (b.time?.__tsMs || 0) - (a.time?.__tsMs || 0))
    .map(reviveTimestamps);
  callback(list);
  return () => listeners.staff.delete(callback);
}

export async function removeStaff(id) {
  const store = readStore();
  store.employees = store.employees.filter((e) => e.id !== id);
  writeStore(store);
  notifyStaff(store);
}

export async function updateEmployee(id, data) {
  const store = readStore();
  store.employees = store.employees.map((e) => (e.id === id ? { ...e, ...data, updatedAt: wrapNow() } : e));
  writeStore(store);
  notifyStaff(store);
}

export async function updateUserRole(email, newRole) {
  const store = readStore();
  const normalized = String(email).trim().toLowerCase();
  const found = Object.values(store.users).find((u) => u.email.toLowerCase() === normalized);
  if (!found) return false;
  found.role = newRole;
  writeStore(store);
  if (auth.currentUser?.uid === found.uid) {
    syncAuthUser(found);
  }
  return true;
}

export async function getAllUserRoles() {
  const store = readStore();
  const roles = {};
  Object.values(store.users).forEach((u) => {
    if (u.email) roles[u.email] = u.role || "employee";
  });
  return roles;
}

export async function makeFakeData() {
  await resetDemoData();
  return { created: 16, skipped: 0, errors: [] };
}

export async function markAttendance(empId, date, status) {
  const store = readStore();
  store.attendance[`${date}_${empId}`] = { empId, date, status, markedAt: wrapNow() };
  writeStore(store);
}

export async function resetAttendance(empId, date) {
  const store = readStore();
  delete store.attendance[`${date}_${empId}`];
  writeStore(store);
}

export async function getAttendanceForDate(date) {
  const store = readStore();
  const out = {};
  Object.values(store.attendance).forEach((item) => {
    if (item.date === date) out[item.empId] = item.status;
  });
  return out;
}

export async function getMyAttendanceHistory(email) {
  const store = readStore();
  const emp = store.employees.find((e) => e.email === email);
  if (!emp) return [];
  return Object.values(store.attendance)
    .filter((a) => a.empId === emp.id)
    .map((a) => ({ date: a.date, status: a.status }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getAttendanceForEmployee(email) {
  const history = await getMyAttendanceHistory(email);
  let present = 0;
  let absent = 0;
  let leave = 0;
  history.forEach((h) => {
    if (h.status === "present") present += 1;
    else if (h.status === "absent") absent += 1;
    else if (h.status === "leave") leave += 1;
  });
  return { present, absent, leave };
}

export async function getMyPayroll(email) {
  const store = readStore();
  const emp = store.employees.find((e) => e.email === email);
  if (!emp) return null;
  return reviveTimestamps(store.payroll[emp.id] || null);
}

export async function getMyProfile(email) {
  const store = readStore();
  const emp = store.employees.find((e) => e.email === email);
  return emp ? reviveTimestamps(emp) : null;
}

export async function requestTransfer(empId, empName, fromDept, toDept, reason, requestedBy) {
  const store = readStore();
  store.transfers.unshift({ id: genId("tr"), empId, empName, fromDept, toDept, reason, status: "pending", requestedBy, requestedAt: wrapNow() });
  writeStore(store);
}

export async function getTransfers() {
  return reviveTimestamps(readStore().transfers);
}

export async function updateTransferStatus(transferId, status) {
  const store = readStore();
  store.transfers = store.transfers.map((t) => (t.id === transferId ? { ...t, status, updatedAt: wrapNow() } : t));
  writeStore(store);
}

export async function getPayrollData() {
  const store = readStore();
  const payroll = {};
  Object.values(store.payroll).forEach((item) => {
    payroll[item.empId] = {
      basic: item.basic || 0,
      da: item.da || 0,
      hra: item.hra || 0,
      total: (item.basic || 0) + (item.da || 0) + (item.hra || 0),
    };
  });
  return payroll;
}

export async function updatePayroll(empId, basic, da, hra) {
  const store = readStore();
  store.payroll[empId] = { empId, basic, da, hra, total: basic + da + hra, updatedAt: wrapNow() };
  writeStore(store);
}

export async function getPerformanceData() {
  const store = readStore();
  const ratings = {};
  Object.values(store.performance).forEach((item) => {
    ratings[item.empId] = { rating: item.rating || 0, comment: item.comment || "" };
  });
  return ratings;
}

export async function savePerformance(empId, rating, comment) {
  const store = readStore();
  store.performance[empId] = { empId, rating, comment, updatedAt: wrapNow() };
  writeStore(store);
}

export async function getGrievances() {
  return reviveTimestamps(readStore().grievances);
}

export async function submitGrievance(title, description, category, submittedBy, targetEmployee = null) {
  const store = readStore();
  store.grievances.unshift({
    id: genId("gr"),
    title,
    description,
    category,
    status: "pending",
    submittedBy,
    targetEmployee,
    submittedAt: wrapNow(),
  });
  writeStore(store);
}

export async function getPublicEmployees() {
  return readStore()
    .employees.map((e) => ({ id: e.id, name: e.name, dept: e.dept, post: e.post, empId: e.empId, email: e.email }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function resolveGrievance(id) {
  const store = readStore();
  store.grievances = store.grievances.map((g) => (g.id === id ? { ...g, status: "resolved", resolvedAt: wrapNow() } : g));
  writeStore(store);
}

export const assignTask = async (taskData) => {
  const store = readStore();
  store.tasks.unshift({ id: genId("task"), ...taskData, status: "Pending", employeeNotes: "", createdAt: wrapNow() });
  writeStore(store);
  return { success: true };
};

export const getAllTasks = async () => reviveTimestamps(readStore().tasks);

export const getEmployeeTasks = async (employeeEmail) =>
  reviveTimestamps(
    readStore()
      .tasks.filter((t) => t.assignedTo === employeeEmail)
      .sort((a, b) => (b.createdAt?.__tsMs || 0) - (a.createdAt?.__tsMs || 0))
  );

export const updateTaskStatus = async (taskId, status, notes) => {
  const store = readStore();
  store.tasks = store.tasks.map((t) => (t.id === taskId ? { ...t, status, employeeNotes: notes } : t));
  writeStore(store);
  return { success: true };
};

export async function createJobPosting(jobData) {
  const store = readStore();
  store.jobs.unshift({ id: genId("job"), ...jobData, status: "open", createdAt: wrapNow() });
  writeStore(store);
  return { success: true };
}

export async function getJobPostings(isAdmin = false) {
  const jobs = readStore().jobs;
  return reviveTimestamps(isAdmin ? jobs : jobs.filter((j) => j.status === "open"));
}

export async function deleteJobPosting(jobId) {
  const store = readStore();
  store.jobs = store.jobs.filter((j) => j.id !== jobId);
  writeStore(store);
  return { success: true };
}

export async function submitApplication(applicationData) {
  const store = readStore();
  store.applications.unshift({ id: genId("app"), ...applicationData, status: "new", submittedAt: wrapNow() });
  writeStore(store);
  return { success: true };
}

export async function getApplications(jobId = null) {
  const apps = readStore().applications;
  return reviveTimestamps(jobId ? apps.filter((a) => a.jobId === jobId) : apps);
}

export async function addLeaveType(data) {
  const store = readStore();
  store.leaveTypes.unshift({ id: genId("lt"), ...data, createdAt: wrapNow() });
  writeStore(store);
  return { success: true };
}

export async function getLeaveTypes() {
  return reviveTimestamps(readStore().leaveTypes);
}

export async function deleteLeaveType(id) {
  const store = readStore();
  store.leaveTypes = store.leaveTypes.filter((t) => t.id !== id);
  writeStore(store);
  return { success: true };
}

export async function applyForLeave(data) {
  const store = readStore();
  const normalizeDate = (val) => (val instanceof Date ? wrapMs(val.getTime()) : val);
  store.leaveRequests.unshift({
    id: genId("lr"),
    ...data,
    startDate: normalizeDate(data.startDate),
    endDate: normalizeDate(data.endDate),
    status: "Pending",
    appliedAt: wrapNow(),
  });
  writeStore(store);
  return { success: true };
}

export async function getAllLeaveRequests() {
  return reviveTimestamps(readStore().leaveRequests);
}

export async function getMyLeaveRequests(email) {
  return reviveTimestamps(
    readStore()
      .leaveRequests.filter((l) => l.email === email)
      .sort((a, b) => (b.appliedAt?.__tsMs || 0) - (a.appliedAt?.__tsMs || 0))
  );
}

export async function updateLeaveStatus(id, status, comment = "") {
  const store = readStore();
  store.leaveRequests = store.leaveRequests.map((l) =>
    l.id === id ? { ...l, status, adminComment: comment, updatedAt: wrapNow() } : l
  );
  writeStore(store);
  return { success: true };
}
