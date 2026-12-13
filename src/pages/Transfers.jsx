import { useState, useEffect } from "react";
import { ArrowLeftRight, Plus } from "lucide-react";
import { showStaff, requestTransfer, getTransfers, updateTransferStatus } from "../backend";

function Transfers({ role, user }) {
  const [employees, setEmployees] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState("");

  useEffect(() => {
    const unsubscribe = showStaff((list) => {
      setEmployees(list);
      if (role === "employee" && user?.email) {
        const self = list.find((e) => e.email === user.email);
        if (self) setSelectedEmpId(self.id);
      }
    });
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [role, user]);

  useEffect(() => {
    loadTransfers();
  }, []);

  async function loadTransfers() {
    const data = await getTransfers();
    setTransfers(data);
  }

  async function handleRequest(e) {
    e.preventDefault();
    setLoading(true);
    const empId = selectedEmpId;
    const toDept = e.target.toDept.value.trim();
    const reason = e.target.reason.value.trim();
    const emp = employees.find((item) => item.id === empId);

    try {
      await requestTransfer(empId, emp?.name, emp?.dept, toDept, reason, user?.email);
      e.target.reset();
      if (role !== "employee") setSelectedEmpId("");
      setShowForm(false);
      loadTransfers();
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(transferId, status) {
    try {
      await updateTransferStatus(transferId, status);
      loadTransfers();
    } catch (error) {
      alert("Error: " + error.message);
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div className="p-2 bg-white rounded-3 border text-primary d-grid" style={{ placeItems: "center" }}>
            <ArrowLeftRight size={20} strokeWidth={1.75} />
          </div>
          <div>
            <h4 className="fw-semibold mb-0">Transfer requests</h4>
            <p className="text-muted small mb-0">Digitally tracked inter-departmental transfers.</p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-primary px-3 d-inline-flex align-items-center gap-2"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={15} strokeWidth={1.75} />
          <span>{showForm ? "Hide form" : "New request"}</span>
        </button>
      </div>

      {showForm && (
        <div className="card rounded-4 p-4 mb-4 bg-white">
          <h5 className="mb-3 fw-semibold">Request transfer</h5>
          <form className="row g-3" onSubmit={handleRequest}>
            <div className="col-md-4">
              <label className="form-label small fw-medium text-muted">Select employee</label>
              <select
                className="form-select"
                name="empId"
                required
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                disabled={role === "employee"}
              >
                <option value="">Choose...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.dept})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium text-muted">New department</label>
              <input className="form-control" name="toDept" placeholder="Finance" required />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-medium text-muted">Reason</label>
              <input className="form-control" name="reason" placeholder="Reason for transfer" required />
            </div>
            <div className="col-12 text-end">
              <button className="btn btn-primary px-4" disabled={loading}>
                {loading ? "Submitting..." : "Submit request"}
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
                <th className="px-4 py-3">Employee</th>
                <th className="py-3">From</th>
                <th className="py-3">To</th>
                <th className="py-3">Reason</th>
                <th className="py-3">Status</th>
                {role === "admin" && <th className="py-3 text-center">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {transfers.length === 0 ? (
                <tr>
                  <td colSpan={role === "admin" ? "6" : "5"} className="text-center py-5 text-muted">
                    No transfer requests
                  </td>
                </tr>
              ) : (
                transfers.map((t) => (
                  <tr key={t.id} className="align-middle">
                    <td className="px-4 fw-medium">{t.empName}</td>
                    <td>{t.fromDept}</td>
                    <td>{t.toDept}</td>
                    <td className="text-truncate" style={{ maxWidth: "180px" }}>{t.reason}</td>
                    <td>
                      <span
                        className={`badge ${
                          t.status === "approved"
                            ? "bg-success"
                            : t.status === "rejected"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                        }`}
                      >
                        {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
                      </span>
                    </td>
                    {role === "admin" && (
                      <td className="text-center">
                        {t.status === "pending" && (
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-success"
                              onClick={() => handleStatusChange(t.id, "approved")}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleStatusChange(t.id, "rejected")}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Transfers;
