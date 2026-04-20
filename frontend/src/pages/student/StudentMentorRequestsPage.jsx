import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { myMentorRequests } from "../../services/studentService";

export default function StudentMentorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    myMentorRequests()
      .then((d) => setRequests(d.requests || []))
      .catch(() => toast.error("Failed to load requests"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = requests.filter((r) => filter === "all" || r.status === filter);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-envelope-check-fill text-white" /></div>
            My Mentor Requests
          </h1>
          <div className="page-subtitle">Track the status of your mentor requests</div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs mb-4">
        {["all", "pending", "accepted", "rejected"].map((f) => (
          <button
            key={f}
            className={`filter-tab${filter === f ? " active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <span className="ms-1" style={{ fontSize: "0.68rem", opacity: 0.7 }}>
              ({f === "all" ? requests.length : requests.filter((r) => r.status === f).length})
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="slg-spinner"><div className="spinner-border" /><span>Loading…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📬</div>
          <h6 style={{ color: "var(--text-2)" }}>No {filter === "all" ? "" : filter} requests</h6>
          <p>
            {filter === "all"
              ? "Go to Find Mentors to request a mentor."
              : `No ${filter} requests found.`}
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {filtered.map((req) => (
            <div key={req._id} className="col-12 col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex align-items-start justify-content-between mb-3">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-1)" }}>
                        {req.skillId?.name || "Unknown Skill"}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-3)", marginTop: "0.2rem" }}>
                        <i className="bi bi-calendar3 me-1" />
                        {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                    </div>
                    <span className={`status-dot status-${req.status}`}>{req.status}</span>
                  </div>

                  {/* Mentor info */}
                  {req.facultyId ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.65rem 0.9rem", background: "rgba(255,255,255,0.03)", borderRadius: "0.6rem", border: "1px solid var(--border)", marginBottom: "0.75rem" }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                        {req.facultyId.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text-1)" }}>{req.facultyId.name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>{req.facultyId.email}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="alert alert-warning py-2 mb-2" style={{ fontSize: "0.8rem" }}>
                      <i className="bi bi-hourglass-split me-1" />Waiting for mentor assignment…
                    </div>
                  )}

                  {/* Rejection reason */}
                  {req.status === "rejected" && req.feedback && (
                    <div className="alert alert-danger py-2" style={{ fontSize: "0.8rem" }}>
                      <strong>Reason:</strong> {req.feedback}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
