import { useState, useEffect } from "react";
import { Award, Star, CheckCircle2, AlertTriangle, Circle, MessageSquare, X } from "lucide-react";
import { showStaff, getPerformanceData, savePerformance, getMyProfile } from "../backend";

function Performance({ role, user }) {
  const [employees, setEmployees] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [ratings, setRatings] = useState({});
  const [saving, setSaving] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");

  useEffect(() => {
    let unsubscribe;

    if (user?.email && (role === "hr" || role === "employee")) {
      getMyProfile(user.email).then((profile) => {
        setMyProfile(profile);
      });
    }

    if (role === "admin" || role === "hr") {
      unsubscribe = showStaff((list) => {
        setEmployees(list);
      });
    }

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [role, user]);

  useEffect(() => {
    loadRatings();
  }, []);

  async function loadRatings() {
    const data = await getPerformanceData();
    setRatings(data);
  }

  async function handleRate(empId, rating, comment) {
    if (role !== "admin" && role !== "hr") return;
    setSaving(true);

    try {
      await savePerformance(empId, rating, comment);
      setRatings((old) => ({
        ...old,
        [empId]: { rating, comment },
      }));
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  function openEdit(emp) {
    setEditingEmp(emp);
    setEditRating(ratings[emp.id]?.rating || 0);
    setEditComment(ratings[emp.id]?.comment || "");
  }

  async function saveEdit() {
    if (!editingEmp) return;
    await handleRate(editingEmp.id, editRating, editComment);
    setEditingEmp(null);
  }

  function getBadge(rating) {
    if (!rating) return { label: "Not rated", color: "bg-light text-muted border", Icon: Circle };
    if (rating === 5) return { label: "Top performer", color: "bg-warning bg-opacity-10 text-warning-emphasis", Icon: Award };
    if (rating === 4) return { label: "Excellent", color: "bg-success bg-opacity-10 text-success", Icon: Star };
    if (rating === 3) return { label: "Good", color: "bg-primary bg-opacity-10 text-primary", Icon: CheckCircle2 };
    return { label: "Needs review", color: "bg-danger bg-opacity-10 text-danger", Icon: AlertTriangle };
  }

  const canManage = role === "admin" || role === "hr";

  const PerformanceCard = ({ emp, isManagementView }) => {
    const rData = ratings[emp.id] || {};
    const badge = getBadge(rData.rating);
    const BadgeIcon = badge.Icon;
    const progress = (rData.rating || 0) * 20;

    return (
      <div className="card h-100 rounded-4 bg-white overflow-hidden">
        <div className="card-body p-4 d-flex flex-column">
          <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
            <div className="d-flex align-items-center gap-3 min-w-0">
              <div
                className="bg-light rounded-circle d-flex align-items-center justify-content-center fw-semibold text-secondary flex-shrink-0"
                style={{ width: "40px", height: "40px" }}
              >
                {emp.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h6 className="fw-semibold mb-0 text-dark text-truncate">{emp.name}</h6>
                <div className="small text-muted">{emp.dept}</div>
              </div>
            </div>
            <span className={`badge rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1 ${badge.color}`}>
              <BadgeIcon size={12} strokeWidth={1.75} />
              <span>{badge.label}</span>
            </span>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between small fw-medium text-muted mb-1">
              <span>Rating</span>
              <span className="tabular-nums">{rData.rating || 0}/5</span>
            </div>
            <div className="progress" style={{ height: "6px" }}>
              <div
                className={`progress-bar rounded-pill ${
                  rData.rating >= 4 ? "bg-success" : rData.rating >= 3 ? "bg-primary" : "bg-warning"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {rData.comment ? (
            <div className="bg-light rounded-3 p-3 mb-3 d-flex gap-2 align-items-start">
              <MessageSquare size={14} strokeWidth={1.75} className="text-muted mt-1 flex-shrink-0" />
              <p className="small text-secondary mb-0">{rData.comment}</p>
            </div>
          ) : (
            <div className="mb-3" />
          )}

          {isManagementView && (
            <div className="mt-auto">
              {emp.email === user.email ? (
                <div className="text-center py-1">
                  <span className="badge bg-light text-muted border rounded-pill px-3">Self (Read-only)</span>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline-primary w-100 rounded-3 fw-medium btn-sm"
                  onClick={() => openEdit(emp)}
                >
                  {rData.rating ? "Update review" : "Write review"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h4 className="fw-semibold mb-1">Performance indicators</h4>
        <p className="text-muted small mb-0">
          Derived from attendance, deployment, and task completion records.
        </p>
      </div>

      {editingEmp && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)", zIndex: 9999 }}
        >
          <div className="bg-white rounded-4 shadow-lg overflow-hidden" style={{ width: "100%", maxWidth: "440px" }}>
            <div className="p-4 border-bottom bg-light d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-semibold">Evaluate performance</h5>
              <button
                type="button"
                onClick={() => setEditingEmp(null)}
                className="btn btn-sm btn-light rounded-circle"
                aria-label="Close"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-4">
              <div className="d-flex align-items-center mb-4">
                <div
                  className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-semibold me-3"
                  style={{ width: "44px", height: "44px" }}
                >
                  {editingEmp.name.charAt(0)}
                </div>
                <div>
                  <h6 className="fw-semibold mb-0 text-dark">{editingEmp.name}</h6>
                  <div className="text-muted small">{editingEmp.post}</div>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small text-muted fw-medium">Rating</label>
                <div className="d-flex justify-content-between bg-light p-2 rounded-3 gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`btn border-0 rounded-3 flex-fill py-2 ${
                        editRating === num ? "bg-white shadow-sm text-primary" : "text-muted"
                      }`}
                      onClick={() => setEditRating(num)}
                    >
                      <div className="d-flex justify-content-center mb-1">
                        {num === 5 ? <Award size={18} strokeWidth={1.75} /> : <Star size={18} strokeWidth={1.75} />}
                      </div>
                      <div className="small fw-semibold tabular-nums">{num}</div>
                    </button>
                  ))}
                </div>
                <div className="text-center mt-2 small fw-medium text-secondary">
                  {getBadge(editRating).label}
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small text-muted fw-medium">Feedback</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Enter feedback and goals"
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  disabled={editingEmp.email === user.email}
                />
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light flex-grow-1" onClick={() => setEditingEmp(null)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary flex-grow-1" onClick={saveEdit} disabled={saving}>
                  {saving ? "Saving..." : "Submit review"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {myProfile && (
        <div className="mb-4">
          <h6 className="text-muted fw-semibold small mb-3">My performance</h6>
          <div className="row">
            <div className="col-md-6 col-lg-4">
              <PerformanceCard emp={myProfile} isManagementView={false} />
            </div>
          </div>
        </div>
      )}

      {canManage && (
        <div>
          {myProfile && <h6 className="text-muted fw-semibold small mb-3">Team performance</h6>}
          <div className="row g-3">
            {employees.length === 0 ? (
              <div className="col-12 py-5 text-center text-muted">No employees found</div>
            ) : (
              employees.map((emp) => (
                <div key={emp.id} className="col-md-6 col-lg-4">
                  <PerformanceCard emp={emp} isManagementView={true} />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Performance;
