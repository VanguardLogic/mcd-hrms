import { useState, useEffect } from "react";
import { Info, Plus, Trash2 } from "lucide-react";
import { createJobPosting, getJobPostings, deleteJobPosting } from "../../backend";

export default function JobPostings() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    department: "",
    location: "Delhi",
    type: "Full-time",
    description: "",
  });

  useEffect(() => {
    loadJobs();
  }, []);

  async function loadJobs() {
    setLoading(true);
    const data = await getJobPostings(true);
    setJobs(data);
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.title || !formData.department) return;

    const result = await createJobPosting(formData);
    if (result.success) {
      setShowForm(false);
      setFormData({ title: "", department: "", location: "Delhi", type: "Full-time", description: "" });
      loadJobs();
    } else {
      alert("Error posting job");
    }
  }

  async function handleDelete(id) {
    if (confirm("Delete this job posting?")) {
      await deleteJobPosting(id);
      loadJobs();
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h4 className="mb-0 fw-semibold">Job postings</h4>
        <button
          type="button"
          className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={15} strokeWidth={1.75} />
          <span>{showForm ? "Cancel" : "Post new job"}</span>
        </button>
      </div>
      <div className="alert alert-light border d-flex align-items-center gap-2 py-2 small mb-4">
        <Info size={16} strokeWidth={1.75} className="text-primary flex-shrink-0" />
        <span className="text-secondary">
          Designed for contractual and temporary workforce hiring across departments.
        </span>
      </div>

      {showForm && (
        <div className="card rounded-4 mb-4 bg-white">
          <div className="card-body p-4">
            <h5 className="mb-3 fw-semibold">Create job posting</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Job title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Department</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Location</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Employment type</label>
                  <select
                    className="form-select"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-medium">Description</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="col-12 text-end">
                  <button type="submit" className="btn btn-primary px-4">
                    Post job
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center text-muted py-5">
          <h5>No active job postings</h5>
          <p className="small">Click &ldquo;Post new job&rdquo; to start recruiting.</p>
        </div>
      ) : (
        <div className="row g-3">
          {jobs.map((job) => (
            <div key={job.id} className="col-md-6 col-lg-4">
              <div className="card h-100 rounded-4 bg-white">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h6 className="card-title fw-semibold mb-0">{job.title}</h6>
                    <span className={`badge ${job.status === "open" ? "bg-success" : "bg-secondary"}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="small text-muted mb-2">
                    {job.department} · {job.location}
                  </div>
                  <p className="card-text text-secondary small mb-3 flex-grow-1">
                    {job.description?.substring(0, 100)}
                  </p>
                  <div className="d-flex justify-content-between align-items-center mt-auto">
                    <small className="text-muted">{job.type}</small>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                      onClick={() => handleDelete(job.id)}
                    >
                      <Trash2 size={13} strokeWidth={1.75} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
