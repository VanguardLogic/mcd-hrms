import { useState, useEffect } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { showStaff, markAttendance, resetAttendance, getAttendanceForDate, getMyAttendanceHistory } from "../backend";

function Attendance({ role, user }) {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [saving, setSaving] = useState(false);
  const [myHistory, setMyHistory] = useState([]);

  useEffect(() => {
    if (role === "admin" || role === "hr") {
      const unsubscribe = showStaff((list) => {
        setEmployees(list);
      });
      return () => {
        if (typeof unsubscribe === "function") unsubscribe();
      };
    }
  }, [role]);

  useEffect(() => {
    if (role === "admin" || role === "hr") {
      getAttendanceForDate(date).then(setAttendance);
    }
  }, [date, role]);

  useEffect(() => {
    if (role === "employee" && user?.email) {
      getMyAttendanceHistory(user.email).then(setMyHistory);
    }
  }, [role, user]);

  async function handleMark(empId, status) {
    if (role !== "admin" && role !== "hr") return;
    setSaving(true);
    try {
      await markAttendance(empId, date, status);
      setAttendance((prev) => ({ ...prev, [empId]: status }));
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleReset(empId) {
    if (role !== "admin" && role !== "hr") return;
    if (!window.confirm("Reset attendance for this employee on " + date + "?")) return;

    setSaving(true);
    try {
      await resetAttendance(empId, date);
      setAttendance((prev) => {
        const updated = { ...prev };
        delete updated[empId];
        return updated;
      });
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  if (role === "employee") {
    return (
      <div>
        <div className="d-flex align-items-center gap-2 mb-4">
          <CheckCircle2 size={20} strokeWidth={1.75} className="text-primary" />
          <h4 className="fw-semibold mb-0">My attendance</h4>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-4">
            <div className="card rounded-4 text-center p-3 p-md-4 bg-white">
              <h2 className="fw-semibold text-success tabular-nums mb-1">
                {myHistory.filter((h) => h.status === "present").length}
              </h2>
              <p className="text-muted small mb-0">Present</p>
            </div>
          </div>
          <div className="col-4">
            <div className="card rounded-4 text-center p-3 p-md-4 bg-white">
              <h2 className="fw-semibold text-danger tabular-nums mb-1">
                {myHistory.filter((h) => h.status === "absent").length}
              </h2>
              <p className="text-muted small mb-0">Absent</p>
            </div>
          </div>
          <div className="col-4">
            <div className="card rounded-4 text-center p-3 p-md-4 bg-white">
              <h2 className="fw-semibold text-warning-emphasis tabular-nums mb-1">
                {myHistory.filter((h) => h.status === "leave").length}
              </h2>
              <p className="text-muted small mb-0">Leave</p>
            </div>
          </div>
        </div>

        <div className="card rounded-4 overflow-hidden bg-white">
          <div className="card-header bg-light py-3 border-0">
            <h6 className="mb-0 fw-semibold">Attendance history</h6>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {myHistory.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="text-center py-5 text-muted">
                      No attendance records yet
                    </td>
                  </tr>
                ) : (
                  myHistory.map((h, i) => (
                    <tr key={i}>
                      <td className="px-4 font-mono-meta">{h.date}</td>
                      <td>
                        <span
                          className={`badge ${
                            h.status === "present"
                              ? "bg-success"
                              : h.status === "absent"
                              ? "bg-danger"
                              : "bg-warning text-dark"
                          }`}
                        >
                          {h.status.charAt(0).toUpperCase() + h.status.slice(1)}
                        </span>
                      </td>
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

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-semibold mb-1">Ward-level attendance</h4>
          <p className="text-muted small mb-0">Monitor and verify staff presence across wards.</p>
        </div>
        <input
          type="date"
          className="form-control w-auto"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="card rounded-4 overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="py-3">Ward / Office</th>
                <th className="py-3 text-center">Status</th>
                <th className="py-3 text-center">Marked by</th>
                <th className="py-3 text-center">Timestamp</th>
                <th className="py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No employees found
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="align-middle">
                    <td className="px-4 fw-medium">{emp.name}</td>
                    <td>{emp.dept}</td>
                    <td className="text-center">
                      {attendance[emp.id] ? (
                        <span
                          className={`badge ${
                            attendance[emp.id] === "present"
                              ? "bg-success"
                              : attendance[emp.id] === "absent"
                              ? "bg-danger"
                              : "bg-warning text-dark"
                          }`}
                        >
                          {attendance[emp.id].charAt(0).toUpperCase() + attendance[emp.id].slice(1)}
                        </span>
                      ) : (
                        <span className="badge bg-secondary">Not marked</span>
                      )}
                    </td>
                    <td className="text-center small text-muted">
                      {attendance[emp.id] ? "Supervisor" : "-"}
                    </td>
                    <td className="text-center small text-muted font-mono-meta">
                      {attendance[emp.id]
                        ? new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
                        : "-"}
                    </td>
                    <td className="text-center">
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className={`btn ${attendance[emp.id] === "present" ? "btn-success" : "btn-outline-success"}`}
                          onClick={() => handleMark(emp.id, "present")}
                          disabled={saving}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          className={`btn ${attendance[emp.id] === "absent" ? "btn-danger" : "btn-outline-danger"}`}
                          onClick={() => handleMark(emp.id, "absent")}
                          disabled={saving}
                        >
                          A
                        </button>
                        <button
                          type="button"
                          className={`btn ${attendance[emp.id] === "leave" ? "btn-warning" : "btn-outline-warning"}`}
                          onClick={() => handleMark(emp.id, "leave")}
                          disabled={saving}
                        >
                          L
                        </button>
                        {attendance[emp.id] && (
                          <button
                            type="button"
                            className="btn btn-outline-secondary d-inline-flex align-items-center"
                            onClick={() => handleReset(emp.id)}
                            disabled={saving}
                            title="Reset"
                            aria-label="Reset attendance"
                          >
                            <RotateCcw size={13} strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-3">
        <small className="text-muted">
          Entries are timestamped and supervisor-marked for auditability.
        </small>
      </div>
    </div>
  );
}

export default Attendance;
