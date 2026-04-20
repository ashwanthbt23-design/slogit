import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAllMyRequests, acceptRequest, rejectRequest } from "../../services/facultyService";

export default function FacultyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Reject modal
  const [rejectModal, setRejectModal] = useState(null); // { requestId }
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const load = async (status) => {
    setLoading(true);
    try {
      const data = await getAllMyRequests(status === "all" ? undefined : status);
      setRequests(data.requests || []);
    } catch {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(filter); }, [filter]);

  const pending = requests.filter((r) => r.status === "pending");

  // Load pending requests also at startup for the tabs
  const counts = {
    all: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    accepted: requests.filter((r) => r.status === "accepted").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
  };

  const filtered = requests.filter((r) => {
    const q = search.toLowerCase();
    return !q || r.studentId?.name?.toLowerCase().includes(q) || r.studentId?.email?.toLowerCase().includes(q);
  });

  async function handleAccept(id) {
    try {
      setActionLoading(id);
      await acceptRequest(id);
      toast.success("Request accepted!");
      load(filter);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to accept");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    if (!rejectReason.trim()) return toast.error("Please provide a rejection reason");
    try {
      setActionLoading(rejectModal);
      await rejectRequest(rejectModal, rejectReason.trim());
      toast.success("Request rejected");
      setRejectModal(null);
      setRejectReason("");
      load(filter);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to reject");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-inboxes-fill text-white" /></div>
            Student Requests
          </h1>
          <div className="page-subtitle">Review, accept, or reject student mentor requests</div>
        </div>
        {pending.length > 0 && (
          <span className="badge text-bg-warning" style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
            <i className="bi bi-bell-fill me-1" />{pending.length} Pending
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
        <div className="filter-tabs">
          {["all", "pending", "accepted", "rejected"].map((f) => (
            <button
              key={f}
              className={`filter-tab${filter === f ? " active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}&nbsp;({counts[f]})
            </button>
          ))}
        </div>

        <div className="search-wrap ms-auto" style={{ minWidth: 220 }}>
          <i className="bi bi-search" />
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search by student name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="slg-spinner"><div className="spinner-border" /><span>Loading…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📬</div>
          <h6 style={{ color: "var(--text-2)" }}>No requests found</h6>
          <p>{search ? "Try a different name." : "No requests match this filter."}</p>
        </div>
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Skill</th>
                  <th>Status</th>
                  <th>Date</th>
                  {filter !== "accepted" && filter !== "rejected" && <th>Actions</th>}
                  {filter === "rejected" && <th>Reason</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                          {req.studentId?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{req.studentId?.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>{req.studentId?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge text-bg-secondary">{req.skillId?.name}</span></td>
                    <td><span className={`status-dot status-${req.status}`}>{req.status}</span></td>
                    <td style={{ color: "var(--text-3)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    {req.status === "pending" && (
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-success btn-sm d-flex align-items-center gap-1"
                            onClick={() => handleAccept(req._id)}
                            disabled={!!actionLoading}
                          >
                            {actionLoading === req._id ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}
                            Accept
                          </button>
                          <button
                            className="btn btn-danger btn-sm d-flex align-items-center gap-1"
                            onClick={() => { setRejectModal(req._id); setRejectReason(""); }}
                          >
                            <i className="bi bi-x-lg" /> Reject
                          </button>
                        </div>
                      </td>
                    )}
                    {(req.status === "accepted" || req.status === "rejected") && filter === "all" && (
                      <td />
                    )}
                    {req.status === "rejected" && filter === "rejected" && (
                      <td style={{ fontSize: "0.8rem", color: "var(--c-rose)", maxWidth: 200 }}>
                        {req.feedback || <em style={{ color: "var(--text-3)" }}>No reason given</em>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && setRejectModal(null)}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-x-circle-fill me-2 text-rose" style={{ color: "var(--c-rose)" }} />
                  Reject Request
                </h5>
                <button className="btn-close" onClick={() => setRejectModal(null)} />
              </div>
              <div className="modal-body">
                <label className="form-label">Reason for Rejection <span style={{ color: "var(--c-rose)" }}>*</span></label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="e.g., I'm currently unavailable for this topic. Please try another mentor or revisit after 2 weeks."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  maxLength={1000}
                />
                <div className="form-text text-end">{rejectReason.length}/1000</div>
                <div className="alert alert-warning mt-2 mb-0">
                  <i className="bi bi-info-circle me-1" />
                  The student will see this reason. Be clear and professional.
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setRejectModal(null)}>Cancel</button>
                <button
                  className="btn btn-danger d-flex align-items-center gap-2"
                  onClick={handleReject}
                  disabled={!!actionLoading}
                >
                  {actionLoading ? <><span className="spinner-border spinner-border-sm" /> Rejecting…</> : <><i className="bi bi-x-circle-fill" /> Confirm Reject</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
