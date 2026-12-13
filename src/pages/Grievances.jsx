import { useState, useEffect } from "react";
import { MessageSquareWarning, Plus } from "lucide-react";
import { getGrievances, submitGrievance, resolveGrievance, getPublicEmployees } from "../backend";

function Grievances({ role, user }) {
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [filterCategory, setFilterCategory] = useState("All");

  useEffect(() => {
    loadComplaints();
    loadEmployees();
  }, []);

  async function loadEmployees() {
    try {
      const data = await getPublicEmployees();
      setEmployees(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function loadComplaints() {
    const data = await getGrievances();
    setComplaints(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const title = e.target.title.value.trim();
    const description = e.target.description.value.trim();
    const category = e.target.category.value;
    const targetEmpId = e.target.targetEmpId ? e.target.targetEmpId.value : null;

    let targetEmployee = null;
    if (targetEmpId) {
      const emp = employees.find((item) => item.id === targetEmpId);
      if (emp) targetEmployee = { id: emp.id, name: emp.name, dept: emp.dept };
    }

    try {
      await submitGrievance(title, description, category, user?.email, targetEmployee);
      e.target.reset();
      setShowForm(false);
      loadComplaints();
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResolve(id) {
    try {
      await resolveGrievance(id);
      loadComplaints();
    } catch (error) {
      alert("Error: " + error.message);
    }
  }

  function getStatusColor(status) {
    if (status === "resolved") return "bg-success";
    if (status === "pending") return "bg-warning text-dark";
    return "bg-secondary";
  }

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div className="p-2 bg-white rounded-3 border text-primary d-grid" style={{ placeItems: "center" }}>
            <MessageSquareWarning size={20} strokeWidth={1.75} />
          </div>
          <div>
            <h4 className="fw-semibold mb-0">Grievance redressal</h4>
            <p className="text-muted small mb-0">Track and resolve employee and public complaints.</p>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <select
            className="form-select form-select-sm w-auto"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            <option value="workplace">Workplace issue</option>
            <option value="salary">Salary problem</option>
            <option value="leave">Leave related</option>
            <option value="harassment">Harassment</option>
            <option value="inter-dept">Inter-department</option>
            <option value="Public Complaint">Public complaint</option>
            <option value="Corruption">Corruption</option>
            <option value="Misbehavior">Misbehavior</option>
            <option value="Delay">Delay</option>
            <option value="Other">Other</option>
          </select>
          <button
            type="button"
            className="btn btn-sm btn-primary px-3 d-inline-flex align-items-center gap-2"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={15} strokeWidth={1.75} />
            <span>{showForm ? "Hide form" : "New complaint"}</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card rounded-4 p-4 mb-4 bg-white">
          <h5 className="mb-3 fw-semibold">Submit a complaint</h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-medium text-muted">Subject</label>
                <input className="form-control" name="title" placeholder="Brief title" required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-medium text-muted">Category</label>
                <select className="form-select" name="category" required>
                  <option value="">Choose...</option>
                  <option value="workplace">Workplace issue</option>
                  <option value="salary">Salary problem</option>
                  <option value="leave">Leave related</option>
                  <option value="harassment">Harassment</option>
                  <option value="inter-dept">Inter-department</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-medium text-muted">Against employee (optional)</label>
                <select className="form-select" name="targetEmpId">
                  <option value="">Select employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.dept} - {emp.post})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-medium text-muted">Description</label>
                <textarea className="form-control" name="description" rows="3" placeholder="Explain the issue" required />
              </div>
              <div className="col-12 text-end">
                <button className="btn btn-primary px-4" disabled={loading}>
                  {loading ? "Submitting..." : "Submit complaint"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="card rounded-4 overflow-hidden bg-white">
        {complaints.length === 0 ? (
          <div className="p-5 text-center text-muted">No complaints recorded</div>
        ) : (
          <div className="list-group list-group-flush">
            {complaints
              .filter(
                (c) =>
                  filterCategory === "All" ||
                  c.category === filterCategory ||
                  (filterCategory === "Public Complaint" && c.title.includes("Public")),
              )
              .map((c) => (
                <div key={c.id} className="list-group-item p-3 p-md-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h6 className="mb-0 fw-semibold">{c.title}</h6>
                        <span className={`badge ${getStatusColor(c.status)}`}>{c.status}</span>
                        <span className="badge bg-light text-dark border fw-normal">{c.category}</span>
                      </div>
                      <p className="text-muted small mb-2">{c.description}</p>
                      <div className="d-flex flex-wrap gap-3">
                        <small className="text-muted">By: {c.submittedBy}</small>
                        {c.status === "pending" && (
                          <small className="text-danger fw-medium tabular-nums">
                            Days pending:{" "}
                            {c.submittedAt?.seconds
                              ? Math.max(1, Math.ceil((Date.now() - c.submittedAt.seconds * 1000) / 86400000))
                              : 1}
                          </small>
                        )}
                      </div>
                      {c.targetEmployee && (
                        <div className="mt-2 p-2 bg-light rounded border">
                          <small className="text-danger fw-medium">
                            Against: {c.targetEmployee.name} ({c.targetEmployee.dept})
                          </small>
                        </div>
                      )}
                    </div>
                    {role === "admin" && c.status === "pending" && (
                      <button type="button" className="btn btn-sm btn-success" onClick={() => handleResolve(c.id)}>
                        Mark resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Grievances;
