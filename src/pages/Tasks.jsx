import { useState, useEffect } from "react";
import { ClipboardList, Clock, CheckCircle2, Users, Plus } from "lucide-react";
import { assignTask, getAllTasks, getEmployeeTasks, updateTaskStatus } from "../backend";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

const Tasks = ({ user, role }) => {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assignedTo: "",
    employeeName: "",
    dueDate: "",
  });

  const isAdmin = role === "admin" || user?.email === "admin@mcd.in";

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "Completed").length;
  const pendingTasks = totalTasks - completedTasks;

  useEffect(() => {
    const initData = async () => {
      if (!user) return;
      try {
        if (isAdmin) {
          const taskList = await getAllTasks();
          setTasks(taskList);
          const empSnapshot = await getDocs(collection(db, "employees"));
          setEmployees(empSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        } else {
          const myTasks = await getEmployeeTasks(user.email);
          setTasks(myTasks);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
      setLoading(false);
    };
    initData();
  }, [user, isAdmin]);

  const openAssignModal = (employee) => {
    setNewTask({
      title: "",
      description: "",
      dueDate: "",
      assignedTo: employee.email,
      employeeName: employee.name,
    });
    setSuccessMessage("");
    setErrorMessage("");
    setShowModal(true);
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!newTask.title || !newTask.dueDate) {
      setErrorMessage("Please fill in the task title and due date.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await assignTask({
        ...newTask,
        assignedBy: user.email,
      });

      if (result.success) {
        setShowModal(false);
        setSuccessMessage(`Task assigned to ${newTask.employeeName}`);
        const updatedTasks = await getAllTasks();
        setTasks(updatedTasks);
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage("Failed to save task.");
      }
    } catch (error) {
      setErrorMessage("An error occurred: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (taskId, newStatus, currentNotes) => {
    const notes = prompt("Add a note for this update:", currentNotes || "");
    if (notes === null) return;

    const result = await updateTaskStatus(taskId, newStatus, notes);
    if (result.success) {
      setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus, employeeNotes: notes } : t)));
    }
  };

  const formatDeadline = (dateString) => {
    if (!dateString) return "No deadline";
    return new Date(dateString).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  };

  if (loading) return <div className="p-5 text-center text-muted">Loading tasks...</div>;

  return (
    <div>
      <div className="mb-4 pb-3 border-bottom">
        <h4 className="fw-semibold mb-1">Daily workforce deployment</h4>
        <p className="text-muted small mb-0">Allocate duties and field deployments across departments and wards.</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <div className="card rounded-4 bg-white h-100">
            <div className="card-body d-flex justify-content-between align-items-center p-3 p-md-4">
              <div>
                <div className="small text-muted mb-1">Total tasks</div>
                <h2 className="mb-0 fw-semibold tabular-nums">{totalTasks}</h2>
              </div>
              <ClipboardList size={22} strokeWidth={1.75} className="text-primary" />
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="card rounded-4 bg-white h-100">
            <div className="card-body d-flex justify-content-between align-items-center p-3 p-md-4">
              <div>
                <div className="small text-muted mb-1">Active deployments</div>
                <h2 className="mb-0 fw-semibold tabular-nums">{pendingTasks}</h2>
              </div>
              <Clock size={22} strokeWidth={1.75} className="text-warning" />
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="card rounded-4 bg-white h-100">
            <div className="card-body d-flex justify-content-between align-items-center p-3 p-md-4">
              <div>
                <div className="small text-muted mb-1">Completed</div>
                <h2 className="mb-0 fw-semibold tabular-nums">{completedTasks}</h2>
              </div>
              <CheckCircle2 size={22} strokeWidth={1.75} className="text-success" />
            </div>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {successMessage}
          <button type="button" className="btn-close" onClick={() => setSuccessMessage("")} />
        </div>
      )}

      {isAdmin ? (
        <div>
          <div className="d-flex align-items-center gap-2 mb-3">
            <Users size={18} strokeWidth={1.75} className="text-secondary" />
            <h5 className="mb-0 fw-semibold">Assign tasks</h5>
          </div>
          <div className="row g-3 mb-5">
            {employees.map((emp) => (
              <div key={emp.id} className="col-md-6 col-lg-4">
                <div className="card h-100 rounded-4 bg-white">
                  <div className="card-body d-flex flex-column">
                    <h6 className="fw-semibold text-dark mb-1">{emp.name}</h6>
                    <p className="text-muted small mb-1">{emp.post} · {emp.dept}</p>
                    <p className="text-muted small mb-3 text-break">{emp.email}</p>

                    <button
                      type="button"
                      onClick={() => openAssignModal(emp)}
                      className="btn btn-sm btn-primary mt-auto w-100 d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      <Plus size={15} strokeWidth={1.75} />
                      <span>Deploy staff</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex align-items-center gap-2 mb-3">
            <ClipboardList size={18} strokeWidth={1.75} className="text-secondary" />
            <h5 className="mb-0 fw-semibold">All active tasks</h5>
          </div>
          <div className="d-flex flex-column gap-3">
            {tasks.length === 0 && <p className="text-muted small">No tasks assigned yet.</p>}
            {tasks.map((task) => (
              <div key={task.id} className="card rounded-4 bg-white border-start border-4 border-primary">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                    <div>
                      <h6 className="fw-semibold text-dark mb-1">{task.title}</h6>
                      <p className="text-muted small mb-2">
                        Deployed to: <span className="fw-semibold text-primary">{task.employeeName}</span>
                        <span className="mx-2">·</span>
                        <span className="text-danger fw-medium">Due {formatDeadline(task.dueDate)}</span>
                      </p>
                      <p className="text-secondary small mb-1">{task.description}</p>
                      {task.employeeNotes && (
                        <div className="alert alert-light border mt-2 py-2 px-3 small mb-0">
                          <strong>Employee update:</strong> {task.employeeNotes}
                        </div>
                      )}
                    </div>
                    <span
                      className={`badge rounded-pill ${
                        task.status === "Completed"
                          ? "bg-success"
                          : task.status === "In Progress"
                          ? "bg-warning text-dark"
                          : "bg-secondary"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {showModal && (
            <>
              <div className="modal-backdrop fade show" style={{ zIndex: 1040 }} />
              <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
                <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content shadow-lg border-0">
                    <div className="modal-header bg-primary text-white">
                      <h5 className="modal-title fw-semibold">Deploy worker</h5>
                      <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)} />
                    </div>
                    <div className="modal-body p-4">
                      <p className="text-muted small mb-3">
                        Deploying: <strong className="text-dark">{newTask.employeeName}</strong>
                      </p>

                      {errorMessage && <div className="alert alert-danger py-2 small">{errorMessage}</div>}

                      <form onSubmit={handleAssign}>
                        <div className="mb-3">
                          <label className="form-label fw-medium small text-muted">Deployment title</label>
                          <input
                            type="text"
                            className="form-control"
                            value={newTask.title}
                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            required
                            autoFocus
                            placeholder="Ward inspection duty"
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label fw-medium small text-muted">Reporting time</label>
                          <input
                            type="datetime-local"
                            className="form-control"
                            value={newTask.dueDate}
                            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                            required
                          />
                        </div>
                        <div className="mb-4">
                          <label className="form-label fw-medium small text-muted">Instructions</label>
                          <textarea
                            className="form-control"
                            rows="3"
                            value={newTask.description}
                            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                            placeholder="Task details"
                          />
                        </div>
                        <div className="d-grid gap-2">
                          <button type="submit" className="btn btn-primary fw-medium" disabled={submitting}>
                            {submitting ? "Assigning..." : "Confirm deployment"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-light text-muted"
                            onClick={() => setShowModal(false)}
                            disabled={submitting}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="mx-auto" style={{ maxWidth: "800px" }}>
          <h5 className="fw-semibold text-secondary mb-3">My assigned tasks</h5>
          {tasks.length === 0 ? (
            <div className="text-center py-5 border rounded bg-white">
              <p className="text-muted mb-0">No pending tasks</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {tasks.map((task) => (
                <div key={task.id} className="card rounded-4 bg-white">
                  <div className="card-header bg-white border-bottom-0 pt-3 pb-0 d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <h6 className="fw-semibold text-dark mb-0">{task.title}</h6>
                    <span
                      className={`badge rounded-pill ${
                        task.status === "Completed"
                          ? "bg-success"
                          : task.status === "In Progress"
                          ? "bg-warning text-dark"
                          : "bg-secondary"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                  <div className="card-body">
                    <p className="small text-muted mb-2">Assigned by {task.assignedBy}</p>

                    <div className="d-inline-flex align-items-center gap-2 alert alert-danger py-1 px-2 small fw-medium mb-3">
                      <Clock size={14} strokeWidth={1.75} />
                      <span>Due {formatDeadline(task.dueDate)}</span>
                    </div>

                    <div className="bg-light p-3 rounded-3 mb-3 border">
                      <div className="small fw-semibold text-muted mb-1">Description</div>
                      <p className="mb-0 text-dark small">{task.description}</p>
                    </div>

                    {task.employeeNotes && (
                      <div className="mb-3 ps-3 border-start border-3 border-info">
                        <small className="text-muted d-block">Your note</small>
                        <span className="text-dark small">{task.employeeNotes}</span>
                      </div>
                    )}

                    <div className="d-flex flex-wrap gap-2 border-top pt-3">
                      <button
                        type="button"
                        onClick={() => handleUpdate(task.id, "In Progress", task.employeeNotes)}
                        disabled={task.status === "Completed"}
                        className="btn btn-sm btn-outline-warning flex-fill fw-medium text-dark"
                      >
                        In progress
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdate(task.id, "Completed", task.employeeNotes)}
                        disabled={task.status === "Completed"}
                        className="btn btn-sm btn-success flex-fill fw-medium text-white"
                      >
                        Mark completed
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Tasks;
