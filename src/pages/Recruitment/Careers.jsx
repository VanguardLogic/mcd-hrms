import { useState, useEffect } from "react";
import { ArrowLeft, Landmark } from "lucide-react";
import { getJobPostings, submitApplication } from "../../backend";

export default function Careers({ onBack }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [application, setApplication] = useState({
    name: "",
    email: "",
    phone: "",
    resumeLink: "",
  });

  useEffect(() => {
    async function loadJobs() {
      setLoading(true);
      const data = await getJobPostings(false);
      setJobs(data);
      setLoading(false);
    }
    loadJobs();
  }, []);

  async function handleApply(e) {
    e.preventDefault();
    if (!selectedJob) return;

    const result = await submitApplication({
      ...application,
      jobId: selectedJob.id,
      jobTitle: selectedJob.title,
    });

    if (result.success) {
      alert("Application submitted successfully.");
      setSelectedJob(null);
      setApplication({ name: "", email: "", phone: "", resumeLink: "" });
    } else {
      alert("Error submitting application. Please try again.");
    }
  }

  return (
    <div className="min-vh-100" style={{ backgroundColor: "#f6f7f9" }}>
      <div className="bg-white border-bottom py-3 mb-4 mb-md-5">
        <div className="container d-flex justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-3">
            <div className="mcd-crest">
              <Landmark size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h6 className="mb-0 fw-semibold">MCD Careers</h6>
              <small className="text-muted">Municipal Corporation of Delhi</small>
            </div>
          </div>
          {onBack && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
              onClick={onBack}
            >
              <ArrowLeft size={14} strokeWidth={1.75} />
              <span>Back to sign in</span>
            </button>
          )}
        </div>
      </div>

      <div className="container pb-5">
        {selectedJob ? (
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <button
                type="button"
                className="btn btn-link text-decoration-none mb-3 ps-0 d-inline-flex align-items-center gap-2"
                onClick={() => setSelectedJob(null)}
              >
                <ArrowLeft size={15} strokeWidth={1.75} />
                <span>Back to openings</span>
              </button>
              <div className="card rounded-4 bg-white">
                <div className="card-body p-4 p-md-5">
                  <h4 className="fw-semibold mb-1">Apply for {selectedJob.title}</h4>
                  <p className="text-muted small mb-4">
                    {selectedJob.department} · {selectedJob.location}
                  </p>

                  <form onSubmit={handleApply}>
                    <div className="mb-3">
                      <label className="form-label small fw-medium">Full name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={application.name}
                        onChange={(e) => setApplication({ ...application, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-medium">Email address</label>
                        <input
                          type="email"
                          className="form-control"
                          value={application.email}
                          onChange={(e) => setApplication({ ...application, email: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-medium">Phone number</label>
                        <input
                          type="tel"
                          className="form-control"
                          value={application.phone}
                          onChange={(e) => setApplication({ ...application, phone: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="form-label small fw-medium">Resume link</label>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://..."
                        value={application.resumeLink}
                        onChange={(e) => setApplication({ ...application, resumeLink: e.target.value })}
                        required
                      />
                      <div className="form-text">Ensure the link is publicly readable.</div>
                    </div>
                    <button type="submit" className="btn btn-primary w-100 fw-medium">
                      Submit application
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="text-center mb-4">
              <h2 className="fw-semibold">Current openings</h2>
              <p className="text-muted small">Contractual and departmental positions across Delhi.</p>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" />
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <h5>No current openings</h5>
                <p className="small">Check back later.</p>
              </div>
            ) : (
              <div className="row g-3">
                {jobs.map((job) => (
                  <div key={job.id} className="col-md-6 col-lg-4">
                    <div className="card h-100 rounded-4 bg-white">
                      <div className="card-body p-4 d-flex flex-column">
                        <div className="mb-3">
                          <span className="badge bg-light text-primary border mb-2">{job.department}</span>
                          <h5 className="card-title fw-semibold mb-1">{job.title}</h5>
                          <small className="text-muted">
                            {job.location} · {job.type}
                          </small>
                        </div>
                        <p className="card-text text-secondary small mb-4 flex-grow-1">
                          {job.description?.substring(0, 120)}
                        </p>
                        <button
                          type="button"
                          className="btn btn-outline-primary w-100 fw-medium"
                          onClick={() => setSelectedJob(job)}
                        >
                          View &amp; apply
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
