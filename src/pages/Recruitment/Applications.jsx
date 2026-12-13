import { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { getApplications, getJobPostings } from "../../backend";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterJobId, setFilterJobId] = useState("");

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      const [jobData, appData] = await Promise.all([
        getJobPostings(true),
        getApplications(filterJobId || null),
      ]);

      if (!active) return;
      setJobs(jobData);

      const enhancedApps = appData.map((app) => {
        const job = jobData.find((j) => j.id === app.jobId);
        return { ...app, jobTitle: job ? job.title : app.jobTitle || "Unknown Job" };
      });

      setApplications(enhancedApps);
      setLoading(false);
    }
    loadData();
    return () => {
      active = false;
    };
  }, [filterJobId]);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h4 className="mb-0 fw-semibold">Applications</h4>
        <div style={{ minWidth: "220px", maxWidth: "100%" }}>
          <select
            className="form-select form-select-sm"
            value={filterJobId}
            onChange={(e) => setFilterJobId(e.target.value)}
            aria-label="Filter by job"
          >
            <option value="">All jobs</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center text-muted py-5">
          <h5>No applications found</h5>
          <p className="small">No candidate submissions match the current filter.</p>
        </div>
      ) : (
        <div className="card rounded-4 overflow-hidden bg-white">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Candidate</th>
                  <th>Applied for</th>
                  <th>Contact</th>
                  <th>Date</th>
                  <th className="text-end pe-4">Resume</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td className="ps-4">
                      <div className="fw-semibold">{app.name}</div>
                      <div className="text-muted small">{app.email}</div>
                    </td>
                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary">{app.jobTitle}</span>
                    </td>
                    <td className="font-mono-meta small">{app.phone}</td>
                    <td className="small text-muted">
                      {app.submittedAt?.seconds
                        ? new Date(app.submittedAt.seconds * 1000).toLocaleDateString()
                        : "Just now"}
                    </td>
                    <td className="text-end pe-4">
                      {app.resumeLink ? (
                        <a
                          href={app.resumeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                        >
                          <span>View</span>
                          <ExternalLink size={13} strokeWidth={1.75} />
                        </a>
                      ) : (
                        <span className="text-muted small">Not provided</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
