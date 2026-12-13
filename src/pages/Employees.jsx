import { useState, useEffect, Fragment } from "react";
import { Info, Search, X, Plus, Database, Copy, Pencil, Trash2 } from "lucide-react";
import { showStaff, removeStaff, createEmployeeAccount, makeFakeData, updateEmployee } from "../backend";

const DEMO_PASSWORD = "demo123";
function isDemoAccount(email) {
  const demoEmails = [
    "raj@mcd.in",
    "sonia@mcd.in",
    "amit@mcd.in",
    "priya@mcd.in",
    "vikram@mcd.in",
  ];
  return demoEmails.includes(email);
}

function Employees({ role, user }) {
  const [staffList, setStaffList] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [editEmp, setEditEmp] = useState(null);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const unsubscribe = showStaff((list) => {
      setStaffList(list);
    });
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  const filteredList = staffList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.email && s.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (s.empId && s.empId.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  async function handleCreateEmployee(e) {
    e.preventDefault();
    setCreating(true);

    const email = e.target.empEmail.value.trim();
    const password = e.target.empPassword.value;
    const name = e.target.empName.value.trim();
    const dept = e.target.empDept.value.trim();
    const empId = e.target.empId.value.trim();
    const post = e.target.empPost.value.trim();
    const adminPassword = e.target.adminPassword.value;

    try {
      await createEmployeeAccount(email, password, name, dept, empId, post, user.email, adminPassword);
      alert(`Employee created\n\nEmail: ${email}\nPassword: ${password}`);
      e.target.reset();
      setShowCreateForm(false);
    } catch (error) {
      if (error.code === "auth/wrong-password") {
        alert("Your admin password is incorrect.");
      } else if (error.code === "auth/email-already-in-use") {
        alert("An account with this email already exists.");
      } else {
        alert("Error: " + error.message);
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Delete this employee?")) {
      try {
        await removeStaff(id);
      } catch (error) {
        alert("Error: " + error.message);
      }
    }
  }

  async function handleDemoData() {
    const adminPassword = prompt("Enter your admin password to create demo accounts:");
    if (!adminPassword) return;

    setLoadingDemo(true);
    try {
      const result = await makeFakeData(user.email, adminPassword);
      alert(`Demo accounts created\n\nNew: ${result.created}\nExisting: ${result.skipped}\n\nPassword: ${DEMO_PASSWORD}`);
    } catch (error) {
      if (error.code === "auth/wrong-password") {
        alert("Your admin password is incorrect.");
      } else {
        alert("Error: " + error.message);
      }
    } finally {
      setLoadingDemo(false);
    }
  }

  function handleNameClick(emp) {
    setSelectedEmp(selectedEmp === emp.id ? null : emp.id);
  }

  async function handleEdit(e) {
    e.preventDefault();
    if (!editEmp) return;

    try {
      await updateEmployee(editEmp.id, {
        name: e.target.editName.value.trim(),
        dept: e.target.editDept.value.trim(),
        post: e.target.editPost.value.trim(),
        empId: e.target.editId.value.trim(),
      });
      setEditEmp(null);
    } catch (error) {
      alert("Failed to update: " + error.message);
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h4 className="fw-semibold mb-0">Employees</h4>
        {(role === "admin" || role === "hr") && (
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-2"
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              <Plus size={15} strokeWidth={1.75} />
              <span>{showCreateForm ? "Hide form" : "Add employee"}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2"
              onClick={handleDemoData}
              disabled={loadingDemo}
            >
              <Database size={15} strokeWidth={1.75} />
              <span>{loadingDemo ? "Creating..." : "Seed demo data"}</span>
            </button>
          </div>
        )}
      </div>

      <div className="alert alert-light border d-flex align-items-center gap-2 py-2 mb-3">
        <Info size={16} strokeWidth={1.75} className="text-primary flex-shrink-0" />
        <small className="text-secondary">
          Select an employee name to inspect demo login credentials (password: <code>demo123</code>).
        </small>
      </div>

      {(role === "admin" || role === "hr") && editEmp && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 z-3"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
        >
          <div className="bg-white rounded-4 shadow-lg p-4" style={{ width: "100%", maxWidth: "480px" }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 fw-semibold">Edit employee</h5>
              <button
                type="button"
                onClick={() => setEditEmp(null)}
                className="btn btn-sm btn-light rounded-circle"
                aria-label="Close"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>
            <form onSubmit={handleEdit}>
              <div className="mb-3">
                <label className="form-label small text-muted">Full name</label>
                <input className="form-control" name="editName" defaultValue={editEmp.name} required />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label small text-muted">Department</label>
                  <input className="form-control" name="editDept" defaultValue={editEmp.dept} required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small text-muted">Employee ID</label>
                  <input className="form-control" name="editId" defaultValue={editEmp.empId} required />
                </div>
              </div>
              <div className="mb-4">
                <label className="form-label small text-muted">Position</label>
                <input className="form-control" name="editPost" defaultValue={editEmp.post} required />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={() => setEditEmp(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="mb-3">
        <div className="input-group bg-white rounded-3 border">
          <span className="input-group-text bg-transparent border-0 text-muted">
            <Search size={16} strokeWidth={1.75} />
          </span>
          <input
            type="search"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search employees"
          />
        </div>
      </div>

      {(role === "admin" || role === "hr") && showCreateForm && (
        <div className="card rounded-4 p-4 mb-4 bg-white">
          <h5 className="mb-3 fw-semibold">Create employee account</h5>
          <form className="row g-3" onSubmit={handleCreateEmployee}>
            <div className="col-md-4">
              <label className="form-label small">Full name</label>
              <input className="form-control" name="empName" placeholder="Raj Kumar" required />
            </div>
            <div className="col-md-4">
              <label className="form-label small">Email</label>
              <input className="form-control" type="email" name="empEmail" placeholder="raj@mcd.in" required />
            </div>
            <div className="col-md-4">
              <label className="form-label small">Password</label>
              <input className="form-control" type="password" name="empPassword" minLength="6" placeholder="Min 6 chars" required />
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label small">Department</label>
              <input className="form-control" name="empDept" placeholder="IT" required />
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label small">Employee ID</label>
              <input className="form-control" name="empId" placeholder="MCD001" required />
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label small">Position</label>
              <input className="form-control" name="empPost" placeholder="Manager" required />
            </div>
            <div className="col-sm-6 col-md-3">
              <label className="form-label small text-danger">Your password</label>
              <input className="form-control border-danger" type="password" name="adminPassword" placeholder="Confirm" required />
            </div>
            <div className="col-12">
              <button className="btn btn-primary" disabled={creating}>
                {creating ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card rounded-4 overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="py-3">Department</th>
                <th className="py-3">Emp ID</th>
                <th className="py-3">Position</th>
                {(role === "admin" || role === "hr") && <th className="py-3 text-end px-4">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={role === "admin" || role === "hr" ? "5" : "4"} className="text-center py-5 text-muted">
                    No employees found
                  </td>
                </tr>
              ) : (
                filteredList.map((s) => (
                  <Fragment key={s.id}>
                    <tr className="align-middle">
                      <td className="px-4">
                        <button
                          type="button"
                          className="btn btn-link p-0 fw-medium text-primary text-decoration-none text-start"
                          onClick={() => handleNameClick(s)}
                        >
                          {s.name}
                        </button>
                        {s.email && isDemoAccount(s.email) && (
                          <span className="badge bg-success bg-opacity-10 text-success ms-2" style={{ fontSize: "11px" }}>
                            Demo
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border fw-normal">{s.dept}</span>
                      </td>
                      <td className="font-mono-meta small">{s.empId}</td>
                      <td>{s.post}</td>
                      {(role === "admin" || role === "hr") && (
                        <td className="text-end px-4">
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                              onClick={() => setEditEmp(s)}
                            >
                              <Pencil size={13} strokeWidth={1.75} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                              onClick={() => handleDelete(s.id)}
                            >
                              <Trash2 size={13} strokeWidth={1.75} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                    {selectedEmp === s.id && s.email && (
                      <tr className="bg-light">
                        <td colSpan={role === "admin" || role === "hr" ? "5" : "4"} className="px-4 py-3">
                          <div className="d-flex flex-wrap align-items-center gap-4">
                            <div>
                              <small className="text-muted d-block">Email</small>
                              <div className="fw-medium">{s.email}</div>
                            </div>
                            <div>
                              <small className="text-muted d-block">Password</small>
                              <div className="fw-medium font-mono-meta">
                                {isDemoAccount(s.email) ? DEMO_PASSWORD : "••••••••"}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary ms-sm-auto d-inline-flex align-items-center gap-1"
                              onClick={() => navigator.clipboard.writeText(s.email)}
                            >
                              <Copy size={13} strokeWidth={1.75} />
                              <span>Copy email</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Employees;
