import { useState, useEffect } from "react";
import {
  Users,
  Briefcase,
  MessageSquareWarning,
  Building2,
  Info,
  ArrowRight,
  Landmark,
  CheckCircle2,
  Eye,
  Scale,
  Zap,
  BarChart3,
  ShieldCheck,
  XCircle,
  Clock,
  X,
} from "lucide-react";
import { showStaff, getAttendanceForEmployee, getMyPayroll, getMyProfile } from "../backend";

const THEME = {
  primary: "#1a237e",
  secondary: "#c2410c",
  success: "#15803d",
  neutral: "#4b5563",
};

function Dashboard({ role, user, setTab }) {
  const [stats, setStats] = useState({
    total: 0,
    departments: {},
  });
  const [myAttendance, setMyAttendance] = useState({ present: 0, absent: 0, leave: 0 });
  const [mySalary, setMySalary] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    if (role === "admin" || role === "hr") {
      const unsubscribe = showStaff((list) => {
        const deptCount = {};
        list.forEach((emp) => {
          const dept = emp.dept || "Unknown";
          deptCount[dept] = (deptCount[dept] || 0) + 1;
        });
        setStats({
          total: list.length,
          departments: deptCount,
        });
      });
      return () => {
        if (typeof unsubscribe === "function") unsubscribe();
      };
    }
  }, [role]);

  useEffect(() => {
    if (!user?.email) return;

    let active = true;
    async function loadMyData() {
      const [attData, payData, profileData] = await Promise.all([
        getAttendanceForEmployee(user.email),
        getMyPayroll(user.email),
        getMyProfile(user.email),
      ]);
      if (active) {
        setMyAttendance(attData);
        setMySalary(payData);
        setMyProfile(profileData);
      }
    }
    loadMyData();

    return () => {
      active = false;
    };
  }, [user]);

  if (role === "admin" || role === "hr") {
    const deptEntries = Object.entries(stats.departments);
    const topDept = [...deptEntries].sort((a, b) => b[1] - a[1])[0]?.[0] || "None";

    const matrixItems = [
      {
        title: "Workforce accountability",
        desc: "Real-time attendance and presence tracking",
        Icon: CheckCircle2,
      },
      {
        title: "Ward-level transparency",
        desc: "Granular visibility into field operations",
        Icon: Eye,
      },
      {
        title: "Dispute reduction",
        desc: "Data-backed payroll processing",
        Icon: Scale,
      },
      {
        title: "Rapid grievance redressal",
        desc: "SLA-based tracking of employee requests",
        Icon: Zap,
      },
      {
        title: "Data-driven decisions",
        desc: "Deployment analytics and optimization",
        Icon: BarChart3,
      },
      {
        title: "Audit-ready records",
        desc: "Role-based access and immutable logs",
        Icon: ShieldCheck,
      },
    ];

    return (
      <div className="animate-fade-in">
        <div
          className="rounded-4 p-4 p-md-5 mb-4 text-white"
          style={{ backgroundColor: role === "admin" ? "#1e293b" : THEME.secondary }}
        >
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <div className="small opacity-75 mb-1">
                {role === "admin" ? "Administrative control center" : "HR management portal"}
              </div>
              <h1 className="h2 fw-semibold mb-1">
                {role === "admin" ? "Workforce accountability" : "HR manager dashboard"}
              </h1>
              <p className="mb-0 opacity-75 small">
                Visibility into workforce presence, deployment, and payroll across MCD.
              </p>
            </div>
            <div className="text-md-end">
              <div className="display-5 fw-semibold tabular-nums">{stats.total}</div>
              <div className="small opacity-75">Active staff</div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="row g-3">
              <div className="col-sm-6">
                <div className="card h-100 rounded-4 bg-white">
                  <div className="card-body p-4 d-flex flex-column justify-content-between">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted small fw-medium">Workforce</span>
                      <Users size={18} strokeWidth={1.75} className="text-muted" />
                    </div>
                    <h2 className="display-5 fw-semibold text-dark mb-2 tabular-nums">{stats.total}</h2>
                    <div className="small text-success fw-medium">System active</div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="card h-100 rounded-4 bg-white">
                  <div className="card-body p-4 d-flex flex-column justify-content-between">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted small fw-medium">Departments</span>
                      <Briefcase size={18} strokeWidth={1.75} className="text-muted" />
                    </div>
                    <h2 className="display-5 fw-semibold text-dark mb-2 tabular-nums">
                      {deptEntries.length}
                    </h2>
                    <div className="small text-muted">
                      Largest: <span className="fw-semibold text-dark">{topDept}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-4">
                <div className="card h-100 rounded-4 bg-white">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-medium text-danger small">Attendance anomalies</span>
                      <span
                        title="Includes late marking, repeated absence, or supervisor overrides"
                        style={{ cursor: "help" }}
                      >
                        <Info size={15} strokeWidth={1.75} className="text-muted" />
                      </span>
                    </div>
                    <div className="h3 fw-semibold text-danger mb-1 tabular-nums">12</div>
                    <small className="text-muted">Sample threshold alert</small>
                  </div>
                </div>
              </div>

              <div className="col-sm-4">
                <div className="card h-100 rounded-4 bg-white">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-medium text-warning-emphasis small">Pending grievances</span>
                      <MessageSquareWarning size={15} strokeWidth={1.75} className="text-muted" />
                    </div>
                    <div className="h3 fw-semibold text-dark mb-1 tabular-nums">5</div>
                    <small className="text-muted">Over 7 days open</small>
                  </div>
                </div>
              </div>

              <div className="col-sm-4">
                <div className="card h-100 rounded-4 bg-white">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-medium text-secondary small">Under-deployed</span>
                      <Building2 size={15} strokeWidth={1.75} className="text-muted" />
                    </div>
                    <div className="h3 fw-semibold text-dark mb-1 tabular-nums">2</div>
                    <small className="text-muted">Departments below 60%</small>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card rounded-4 bg-white">
                  <div className="card-header bg-white border-0 py-3">
                    <h6 className="fw-semibold mb-0">Department distribution</h6>
                  </div>
                  <div className="card-body pt-0">
                    <div className="row g-2">
                      {deptEntries.map(([dept, count], index) => {
                        const colors = [THEME.primary, THEME.secondary, THEME.success, THEME.neutral];
                        return (
                          <div key={dept} className="col-6 col-sm-4 col-md-3">
                            <div className="p-3 bg-light rounded-3 h-100 d-flex flex-column justify-content-between">
                              <div className="fw-medium text-dark small mb-1 text-truncate">{dept}</div>
                              <div className="d-flex align-items-end justify-content-between">
                                <div className="h4 fw-semibold text-dark mb-0 tabular-nums">{count}</div>
                                <div className="small text-muted">Staff</div>
                              </div>
                              <div className="progress mt-2" style={{ height: "4px" }}>
                                <div
                                  className="progress-bar"
                                  style={{
                                    width: `${stats.total ? (count / stats.total) * 100 : 0}%`,
                                    backgroundColor: colors[index % colors.length],
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {deptEntries.length === 0 && (
                        <div className="col-12 text-muted small py-2">No department records loaded.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div
              className="card h-100 rounded-4 text-white"
              style={{ backgroundColor: THEME.primary }}
            >
              <div className="card-body p-4 d-flex flex-column">
                <div className="mb-4">
                  <h5 className="fw-semibold">Administrative console</h5>
                  <p className="opacity-75 small">
                    Manage staff directories, access roles, and system configuration.
                  </p>

                  <div className="mt-4 pt-3 border-top border-white border-opacity-25">
                    <div className="bg-white bg-opacity-10 rounded-3 p-3 mb-3">
                      <div className="small opacity-75 mb-2 fw-medium">My record</div>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="small opacity-75">Monthly salary</span>
                        <span className="fw-semibold tabular-nums">
                          ₹{mySalary ? (mySalary.total || 0).toLocaleString() : "--"}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="small opacity-75">Status</span>
                        <span className="badge bg-white bg-opacity-25 text-white fw-normal">Active</span>
                      </div>
                    </div>

                    <div className="small fw-medium opacity-75 mb-2">Audit trail</div>
                    <div className="d-flex flex-column gap-2 small opacity-75 font-mono-meta">
                      <div>09:45 AM · Database backup complete</div>
                      <div>10:12 AM · Role rules verified</div>
                      <div>11:30 AM · Attendance sync healthy</div>
                    </div>
                  </div>
                </div>

                <div className="d-grid gap-2 mt-auto">
                  <button
                    type="button"
                    className="btn btn-light fw-medium py-2 px-3 rounded-3 d-flex align-items-center justify-content-between"
                    onClick={() => setTab("employees")}
                  >
                    <span>Manage employees</span>
                    <ArrowRight size={16} strokeWidth={1.75} />
                  </button>

                  {role === "admin" && (
                    <button
                      type="button"
                      className="btn btn-light fw-medium py-2 px-3 rounded-3 d-flex align-items-center justify-content-between"
                      onClick={() => setTab("settings")}
                    >
                      <span>System settings</span>
                      <ArrowRight size={16} strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card rounded-4 bg-white mb-3">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="mcd-crest">
                <Landmark size={20} strokeWidth={1.75} />
              </div>
              <div>
                <div className="small text-muted">Platform capabilities</div>
                <h5 className="fw-semibold mb-0">Governance matrix</h5>
              </div>
            </div>

            <div className="row g-3">
              {matrixItems.map(({ title, desc, Icon }) => (
                <div key={title} className="col-md-6 col-lg-4">
                  <div className="d-flex align-items-start gap-3 p-3 rounded-3 bg-light h-100">
                    <div className="text-primary mt-1 flex-shrink-0">
                      <Icon size={18} strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="fw-semibold small mb-1">{title}</div>
                      <div className="small text-muted">{desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center pb-3 text-muted small">
          Pilot evaluation build designed for phased integration with municipal systems.
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="rounded-4 p-4 p-md-5 mb-4 text-white" style={{ backgroundColor: THEME.primary }}>
        <div className="row align-items-center g-3">
          <div className="col-md-8">
            <p className="mb-1 opacity-75 small">Employee dashboard</p>
            <h1 className="fw-semibold mb-1 h2">
              {user?.email?.split("@")[0] || "Employee"}
            </h1>
            <p className="mb-0 opacity-75 small">Municipal Corporation of Delhi</p>
          </div>
          <div className="col-md-4 text-md-end">
            <div className="d-inline-block bg-white bg-opacity-10 px-3 py-2 rounded-3">
              <div className="small opacity-75">
                {new Date().toLocaleDateString("en-US", { weekday: "long" })}
              </div>
              <div className="fw-semibold">
                {new Date().toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card h-100 rounded-4 bg-white">
            <div className="card-header bg-white py-3 border-0 d-flex justify-content-between align-items-center">
              <h6 className="fw-semibold mb-0">Financial overview</h6>
              {mySalary && <span className="badge bg-success bg-opacity-10 text-success">Verified</span>}
            </div>
            <div className="card-body d-flex flex-column justify-content-center">
              {!mySalary ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary spinner-border-sm mb-2" role="status" />
                  <div className="small text-muted">Loading salary record...</div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <div className="small text-muted mb-1">Total monthly salary</div>
                  <h2 className="display-5 fw-semibold text-dark mb-3 tabular-nums">
                    ₹{(mySalary.basic + mySalary.da + mySalary.hra).toLocaleString()}
                  </h2>

                  <div className="row g-0 mt-3 rounded-3 bg-light overflow-hidden">
                    <div className="col-4 border-end border-white py-3">
                      <div className="small text-muted" style={{ fontSize: "0.72rem" }}>Basic</div>
                      <div className="fw-semibold text-dark tabular-nums">
                        ₹{mySalary.basic.toLocaleString()}
                      </div>
                    </div>
                    <div className="col-4 border-end border-white py-3">
                      <div className="small text-muted" style={{ fontSize: "0.72rem" }}>DA</div>
                      <div className="fw-semibold text-dark tabular-nums">
                        ₹{mySalary.da.toLocaleString()}
                      </div>
                    </div>
                    <div className="col-4 py-3">
                      <div className="small text-muted" style={{ fontSize: "0.72rem" }}>HRA</div>
                      <div className="fw-semibold text-dark tabular-nums">
                        ₹{mySalary.hra.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="row g-3 h-100">
            <div className="col-4">
              <div className="card p-3 p-md-4 rounded-4 text-center bg-white h-100">
                <div className="mb-2 text-success d-inline-flex justify-content-center">
                  <CheckCircle2 size={22} strokeWidth={1.75} />
                </div>
                <h3 className="fw-semibold mb-0 text-dark tabular-nums">{myAttendance.present}</h3>
                <div className="small text-muted mt-1">Present</div>
              </div>
            </div>
            <div className="col-4">
              <div className="card p-3 p-md-4 rounded-4 text-center bg-white h-100">
                <div className="mb-2 text-danger d-inline-flex justify-content-center">
                  <XCircle size={22} strokeWidth={1.75} />
                </div>
                <h3 className="fw-semibold mb-0 text-dark tabular-nums">{myAttendance.absent}</h3>
                <div className="small text-muted mt-1">Absent</div>
              </div>
            </div>
            <div className="col-4">
              <div className="card p-3 p-md-4 rounded-4 text-center bg-white h-100">
                <div className="mb-2 text-warning-emphasis d-inline-flex justify-content-center">
                  <Clock size={22} strokeWidth={1.75} />
                </div>
                <h3 className="fw-semibold mb-0 text-dark tabular-nums">{myAttendance.leave}</h3>
                <div className="small text-muted mt-1">Leaves</div>
              </div>
            </div>

            <div className="col-12">
              <div className="card p-3 p-md-4 rounded-4 bg-white d-flex flex-sm-row align-items-sm-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3 min-w-0">
                  <div
                    className="text-white rounded-3 d-flex align-items-center justify-content-center fw-semibold flex-shrink-0"
                    style={{ width: "44px", height: "44px", backgroundColor: THEME.primary }}
                  >
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="fw-semibold text-dark text-truncate">{user?.email}</div>
                    <div className="small text-muted">Active employee</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary px-3 flex-shrink-0"
                  onClick={() => setShowProfile(true)}
                >
                  View profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showProfile && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.55)", zIndex: 9999 }}
        >
          <div className="bg-white rounded-4 shadow-lg overflow-hidden position-relative" style={{ width: "100%", maxWidth: "400px" }}>
            <button
              type="button"
              onClick={() => setShowProfile(false)}
              className="btn btn-sm btn-light rounded-circle position-absolute top-0 end-0 m-3"
              aria-label="Close profile"
            >
              <X size={16} strokeWidth={1.75} />
            </button>

            {!myProfile ? (
              <div className="p-5 text-center">
                <div className="spinner-border text-primary spinner-border-sm mb-2" />
                <p className="small text-muted mb-0">Loading profile...</p>
              </div>
            ) : (
              <div>
                <div className="p-4 text-center text-white" style={{ backgroundColor: THEME.primary }}>
                  <div
                    className="rounded-circle d-inline-flex align-items-center justify-content-center bg-white text-primary fw-semibold mb-2"
                    style={{ width: "64px", height: "64px", fontSize: "1.5rem" }}
                  >
                    {myProfile.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                  </div>
                  <h5 className="fw-semibold mb-0">{myProfile.name || "Employee"}</h5>
                  <div className="opacity-75 small">{myProfile.post || "Staff Member"}</div>
                </div>

                <div className="p-4">
                  <div className="row g-3">
                    <div className="col-6">
                      <div className="small text-muted">Employee ID</div>
                      <div className="fw-medium text-dark font-mono-meta">{myProfile.empId || "N/A"}</div>
                    </div>
                    <div className="col-6">
                      <div className="small text-muted">Department</div>
                      <div className="fw-medium text-dark">{myProfile.dept || "General"}</div>
                    </div>
                    <div className="col-12">
                      <div className="small text-muted">Email</div>
                      <div className="fw-medium text-dark text-break">{myProfile.email}</div>
                    </div>
                    <div className="col-12">
                      <div className="small text-muted">Joined</div>
                      <div className="fw-medium text-dark">
                        {myProfile.time ? new Date(myProfile.time.seconds * 1000).toLocaleDateString() : "Recently"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
