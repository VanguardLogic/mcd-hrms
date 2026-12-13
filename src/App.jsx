import { useState, useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  LayoutDashboard,
  Users,
  CheckCircle2,
  ClipboardList,
  Briefcase,
  Megaphone,
  Inbox,
  Wallet,
  BarChart3,
  MessageSquare,
  ArrowLeftRight,
  AlertTriangle,
  CalendarDays,
  CheckSquare,
  Sliders,
  FilePlus2,
  History,
  Settings as SettingsIcon,
  Menu,
  LogOut,
  X,
  ChevronDown,
  Landmark,
} from "lucide-react";
import {
  login as firebaseLogin,
  logout as firebaseLogout,
  checkUser,
} from "./backend";

import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Attendance from "./pages/Attendance";
import Transfers from "./pages/Transfers";
import Payroll from "./pages/Payroll";
import Performance from "./pages/Performance";
import Grievances from "./pages/Grievances";
import Settings from "./pages/Settings";

import Tasks from "./pages/Tasks";
import JobPostings from "./pages/Recruitment/JobPostings";
import Applications from "./pages/Recruitment/Applications";
import Careers from "./pages/Recruitment/Careers";
import PublicComplaint from "./pages/PublicComplaint";

import LeaveTypes from "./pages/LeaveTypes";
import LeavesAdmin from "./pages/LeavesAdmin";
import ApplyLeave from "./pages/ApplyLeave";
import MyLeaves from "./pages/MyLeaves";

const THEME = {
  primary: "#1a237e",
  bg: "#f6f7f9",
  text: "#111827",
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("employee");
  const [activeTab, setActiveTab] = useState("dashboard");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCareers, setShowCareers] = useState(false);
  const [showPublicComplaint, setShowPublicComplaint] = useState(false);

  useEffect(() => {
    const unsubscribe = checkUser((currentUser, userRole) => {
      setUser(currentUser);
      setRole(userRole || "employee");
      setIsLoggedIn(!!currentUser);
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      await firebaseLogin(email, password);
    } catch (error) {
      let message = "Login failed. Please check your credentials.";
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        message = "Invalid email or password.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many failed attempts. Please try again later.";
      }
      alert(message);
    }
  }

  async function handleLogout() {
    try {
      await firebaseLogout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  function getTabs() {
    const tabs = [{ id: "dashboard", label: "Dashboard", Icon: LayoutDashboard }];

    if (role === "admin" || role === "hr") {
      tabs.push({ id: "employees", label: "Employees", Icon: Users });
      tabs.push({ id: "attendance", label: "Attendance", Icon: CheckCircle2 });
    } else {
      tabs.push({ id: "attendance", label: "Attendance", Icon: CheckCircle2 });
    }

    tabs.push({
      id: "tasks",
      label: role === "admin" ? "Deployments" : "My Tasks",
      Icon: ClipboardList,
    });

    if (role === "admin" || role === "hr") {
      tabs.push({
        id: "recruitment",
        label: "Recruitment",
        Icon: Megaphone,
        children: [
          { id: "jobs", label: "Job Postings", Icon: Megaphone },
          { id: "applications", label: "Applications", Icon: Inbox },
        ],
      });
    }

    if (role === "admin") {
      tabs.push({
        id: "workforce",
        label: "Workforce",
        Icon: Briefcase,
        children: [
          { id: "payroll", label: "Payroll", Icon: Wallet },
          { id: "performance", label: "Performance", Icon: BarChart3 },
        ],
      });
    } else {
      tabs.push({ id: "payroll", label: "My Salary", Icon: Wallet });
      tabs.push({ id: "performance", label: "Performance", Icon: BarChart3 });
    }

    tabs.push({
      id: "requests",
      label: "Requests",
      Icon: MessageSquare,
      children: [
        {
          id: "transfers",
          label: role === "admin" ? "Transfers" : "Transfer Request",
          Icon: ArrowLeftRight,
        },
        {
          id: "grievances",
          label: role === "admin" ? "Grievances" : "Submit Complaint",
          Icon: AlertTriangle,
        },
      ],
    });

    if (role === "admin") {
      tabs.push({
        id: "leaves",
        label: "Leaves",
        Icon: CalendarDays,
        children: [
          { id: "leaves_admin", label: "Manage Requests", Icon: CheckSquare },
          { id: "leave_types", label: "Leave Config", Icon: Sliders },
        ],
      });
    } else {
      tabs.push({
        id: "leaves",
        label: "Leaves",
        Icon: CalendarDays,
        children: [
          { id: "apply_leave", label: "Apply for Leave", Icon: FilePlus2 },
          { id: "my_leaves", label: "My History", Icon: History },
        ],
      });
    }

    if (role === "admin") {
      tabs.push({ id: "settings", label: "Settings", Icon: SettingsIcon });
    }

    return tabs;
  }

  function switchTab(tabId) {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  }

  function renderPage() {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard role={role} user={user} setTab={setActiveTab} />;
      case "employees":
        return <Employees role={role} user={user} />;
      case "attendance":
        return <Attendance role={role} user={user} />;
      case "tasks":
        return <Tasks role={role} user={user} />;
      case "payroll":
        return <Payroll role={role} user={user} />;
      case "transfers":
        return <Transfers role={role} user={user} />;
      case "performance":
        return <Performance role={role} user={user} />;
      case "grievances":
        return <Grievances role={role} user={user} />;
      case "settings":
        return <Settings />;
      case "jobs":
        return <JobPostings />;
      case "applications":
        return <Applications />;
      case "leaves_admin":
        return <LeavesAdmin />;
      case "leave_types":
        return <LeaveTypes />;
      case "apply_leave":
        return <ApplyLeave setTab={setActiveTab} />;
      case "my_leaves":
        return <MyLeaves />;
      default:
        return <Dashboard role={role} user={user} setTab={setActiveTab} />;
    }
  }

  const isGroupActive = (tab) => tab.children?.some((child) => child.id === activeTab);

  if (showCareers) {
    return <Careers onBack={() => setShowCareers(false)} />;
  }

  if (showPublicComplaint) {
    return <PublicComplaint onBack={() => setShowPublicComplaint(false)} />;
  }

  if (!isLoggedIn) {
    return (
      <div className="mcd-login-page">
        <div className="mcd-login-card p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="mcd-crest mb-3">
              <Landmark size={22} strokeWidth={1.75} />
            </div>
            <h4 className="fw-semibold mb-1">MCD Workforce Accountability</h4>
            <p className="text-muted small mb-0">Municipal Corporation of Delhi</p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label small fw-medium text-secondary">Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="name@mcd.in"
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-medium text-secondary">Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Enter password"
                required
              />
            </div>
            <button
              type="submit"
              className="btn w-100 fw-medium text-white py-2"
              style={{ backgroundColor: THEME.primary }}
            >
              Sign in
            </button>
            <div className="d-flex flex-column align-items-center gap-2 mt-3 pt-3 border-top">
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none d-inline-flex align-items-center gap-2"
                onClick={() => setShowCareers(true)}
              >
                <Briefcase size={15} strokeWidth={1.75} />
                <span>View open positions</span>
              </button>
              <button
                type="button"
                className="btn btn-link btn-sm text-danger text-decoration-none d-inline-flex align-items-center gap-2"
                onClick={() => setShowPublicComplaint(true)}
              >
                <AlertTriangle size={15} strokeWidth={1.75} />
                <span>Report an issue or complaint</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const tabs = getTabs();
  const quickTabs = tabs.filter((t) => !t.children).slice(0, 4);

  const NavItem = ({ tab }) => {
    const [isOpen, setIsOpen] = useState(false);
    const timeoutRef = useRef(null);
    const containerRef = useRef(null);
    const isActive = activeTab === tab.id || isGroupActive(tab);
    const TabIcon = tab.Icon;

    useEffect(() => {
      const handleClickOutside = (e) => {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }, []);

    const handleMouseEnter = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsOpen(true);
    };

    const handleMouseLeave = () => {
      timeoutRef.current = setTimeout(() => setIsOpen(false), 180);
    };

    if (tab.children) {
      return (
        <div
          ref={containerRef}
          className="position-relative d-inline-block"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <button
            type="button"
            className={`btn btn-sm px-3 py-2 rounded-3 fw-medium border-0 d-inline-flex align-items-center gap-2 ${
              isActive ? "text-white" : "text-secondary"
            }`}
            style={{
              backgroundColor: isActive ? THEME.primary : "transparent",
            }}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <TabIcon size={16} strokeWidth={1.75} />
            <span>{tab.label}</span>
            <ChevronDown size={14} strokeWidth={1.75} />
          </button>
          {isOpen && (
            <div className="position-absolute start-0 mt-1 bg-white rounded-3 overflow-hidden mcd-dropdown-menu">
              {tab.children.map((child) => {
                const ChildIcon = child.Icon;
                const childActive = activeTab === child.id;
                return (
                  <button
                    key={child.id}
                    type="button"
                    className="dropdown-item px-3 py-2 d-flex align-items-center gap-2"
                    onClick={() => {
                      setIsOpen(false);
                      switchTab(child.id);
                    }}
                    style={{
                      backgroundColor: childActive ? "#eef2ff" : "white",
                      color: childActive ? THEME.primary : THEME.text,
                      fontWeight: childActive ? 600 : 400,
                    }}
                  >
                    <span className="mcd-nav-icon">
                      <ChildIcon size={16} strokeWidth={1.75} />
                    </span>
                    <span className="small">{child.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <button
        type="button"
        className={`btn btn-sm px-3 py-2 rounded-3 fw-medium border-0 d-inline-flex align-items-center gap-2 ${
          isActive ? "text-white" : "text-secondary"
        }`}
        style={{
          backgroundColor: isActive ? THEME.primary : "transparent",
        }}
        onClick={() => switchTab(tab.id)}
      >
        <TabIcon size={16} strokeWidth={1.75} />
        <span>{tab.label}</span>
      </button>
    );
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: THEME.bg, paddingBottom: "72px" }}>
      {/* Mobile Top Bar */}
      <nav className="navbar navbar-dark shadow-sm sticky-top d-md-none mcd-mobile-header">
        <div className="container-fluid px-3">
          <button
            type="button"
            className="btn btn-link text-white p-1"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Open menu"
          >
            <Menu size={20} strokeWidth={1.75} />
          </button>
          <span className="navbar-brand mb-0 fw-semibold fs-6 text-truncate">
            MCD Accountability
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-light border-0 p-1"
            onClick={handleLogout}
            aria-label="Sign out"
          >
            <LogOut size={18} strokeWidth={1.75} />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none"
            style={{ zIndex: 1040 }}
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="position-fixed top-0 start-0 h-100 bg-white shadow-lg d-md-none"
            style={{ width: "280px", zIndex: 1050, overflowY: "auto" }}
          >
            <div className="p-4" style={{ backgroundColor: THEME.primary }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-white fw-semibold">Navigation</span>
                <button
                  type="button"
                  className="btn btn-link text-white p-0"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>
              <div className="text-white-50 small text-truncate">{user?.email}</div>
              <div className="badge bg-white text-primary mt-2">
                {role === "admin" ? "Administrator" : role === "hr" ? "HR Manager" : "Employee"}
              </div>
            </div>
            <div className="list-group list-group-flush">
              {tabs.map((tab) => {
                const TabIcon = tab.Icon;
                return tab.children ? (
                  <div key={tab.id} className="border-bottom">
                    <div className="px-3 py-2 bg-light text-muted small fw-semibold">{tab.label}</div>
                    {tab.children.map((child) => {
                      const ChildIcon = child.Icon;
                      return (
                        <button
                          key={child.id}
                          type="button"
                          className={`list-group-item list-group-item-action border-0 py-3 d-flex align-items-center gap-3 ${
                            activeTab === child.id ? "active" : ""
                          }`}
                          style={
                            activeTab === child.id
                              ? { backgroundColor: THEME.primary, color: "white" }
                              : undefined
                          }
                          onClick={() => switchTab(child.id)}
                        >
                          <span className="mcd-nav-icon">
                            <ChildIcon size={17} strokeWidth={1.75} />
                          </span>
                          <span className="fw-medium">{child.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <button
                    key={tab.id}
                    type="button"
                    className={`list-group-item list-group-item-action border-0 py-3 d-flex align-items-center gap-3 ${
                      activeTab === tab.id ? "active" : ""
                    }`}
                    onClick={() => switchTab(tab.id)}
                    style={{
                      backgroundColor: activeTab === tab.id ? THEME.primary : "transparent",
                      color: activeTab === tab.id ? "white" : THEME.text,
                    }}
                  >
                    <span className="mcd-nav-icon">
                      <TabIcon size={17} strokeWidth={1.75} />
                    </span>
                    <span className="fw-medium">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Desktop Top Bar */}
      <nav className="navbar navbar-expand-lg navbar-dark py-3 d-none d-md-flex" style={{ backgroundColor: THEME.primary }}>
        <div className="container px-4">
          <span className="navbar-brand d-flex align-items-center gap-3 fw-semibold mb-0">
            <span className="bg-white rounded-3 d-flex align-items-center justify-content-center" style={{ width: "34px", height: "34px", color: THEME.primary }}>
              <Landmark size={18} strokeWidth={1.75} />
            </span>
            <div>
              <div style={{ lineHeight: "1.15", fontSize: "1.05rem" }}>MCD Workforce Accountability</div>
              <div style={{ lineHeight: "1.2", fontSize: "0.72rem", opacity: 0.8 }}>
                Municipal Corporation of Delhi
              </div>
            </div>
          </span>
          <div className="d-flex align-items-center gap-3">
            <div className="text-end">
              <div className="text-white fw-medium small mb-0">{user?.email}</div>
              <div className="badge bg-white text-dark fw-medium" style={{ fontSize: "0.68rem" }}>
                {role === "admin" ? "Administrator" : role === "hr" ? "HR Manager" : "Employee"}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline-light btn-sm px-3 d-inline-flex align-items-center gap-2"
              onClick={handleLogout}
            >
              <LogOut size={15} strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Desktop Navigation Bar */}
      <div className="bg-white border-bottom sticky-top d-none d-md-block">
        <div className="container px-4 py-2">
          <div className="d-flex flex-wrap gap-1 align-items-center">
            {tabs.map((tab) => (
              <NavItem key={tab.id} tab={tab} />
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-3 px-md-4 py-3 py-md-4">{renderPage()}</div>

      {/* Footer */}
      <footer className="text-center py-4 text-muted small mt-auto border-top">
        <p className="mb-0">© {new Date().getFullYear()} Municipal Corporation of Delhi</p>
      </footer>

      {/* Mobile Bottom Bar */}
      <div className="fixed-bottom d-md-none mcd-mobile-bottom-bar">
        <div className="d-flex justify-content-around py-1">
          {quickTabs.map((tab) => {
            const TabIcon = tab.Icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className="btn btn-link text-decoration-none flex-fill py-2 px-1"
                onClick={() => switchTab(tab.id)}
                style={{
                  color: isActive ? THEME.primary : "#6b7280",
                  borderTop: isActive ? `2px solid ${THEME.primary}` : "2px solid transparent",
                  borderRadius: 0,
                }}
              >
                <div className="d-flex flex-column align-items-center gap-1">
                  <TabIcon size={17} strokeWidth={1.75} />
                  <span style={{ fontSize: "0.7rem", fontWeight: isActive ? 600 : 400 }}>
                    {tab.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;
