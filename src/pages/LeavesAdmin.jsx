import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { getAllLeaveRequests, updateLeaveStatus } from "../backend";

const formatFirestoreDate = (val, includeTime = false) => {
  if (!val) return "—";
  const d = val.seconds ? new Date(val.seconds * 1000) : new Date(val);
  return includeTime ? d.toLocaleString() : d.toLocaleDateString();
};

const LeavesAdmin = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("Pending");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    const data = await getAllLeaveRequests();
    setRequests(data);
    setLoading(false);
  };

  const handleStatusUpdate = async (id, status) => {
    if (!window.confirm(`Are you sure you want to mark this request as ${status}?`)) return;

    const comment = prompt("Add an optional comment (or leave blank):");
    const res = await updateLeaveStatus(id, status, comment);

    if (res.success) {
      loadRequests();
    } else {
      alert("Failed to update status.");
    }
  };

  const filteredRequests = requests.filter((req) => {
    if (filter === "All") return true;
    return req.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "Approved":
        return "bg-success";
      case "Rejected":
        return "bg-danger";
      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div>
      <h4 className="fw-semibold mb-3">Leave management</h4>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="btn-group btn-group-sm flex-wrap">
          {["Pending", "Approved", "Rejected", "All"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn ${filter === tab ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2"
          onClick={loadRequests}
        >
          <RefreshCw size={14} strokeWidth={1.75} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <p className="text-muted small">Loading requests...</p>
      ) : (
        <div className="card rounded-4 overflow-hidden bg-white">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Employee</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Reason</th>
                  <th>Applied at</th>
                  <th>Status</th>
                  <th className="pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="align-middle">
                    <td className="ps-4">
                      <strong>{req.empName}</strong>
                      <br />
                      <small className="text-muted">{req.email}</small>
                    </td>
                    <td>{req.leaveType}</td>
                    <td className="small">
                      {formatFirestoreDate(req.startDate)} to <br />
                      {formatFirestoreDate(req.endDate)}
                    </td>
                    <td>{req.reason}</td>
                    <td className="small text-muted">{formatFirestoreDate(req.appliedAt, true)}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(req.status)}`}>{req.status}</span>
                      {req.adminComment && (
                        <div className="small text-muted mt-1">Note: {req.adminComment}</div>
                      )}
                    </td>
                    <td className="pe-4">
                      {req.status === "Pending" && (
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-success"
                            onClick={() => handleStatusUpdate(req.id, "Approved")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleStatusUpdate(req.id, "Rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      No {filter !== "All" ? filter.toLowerCase() : ""} requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeavesAdmin;
