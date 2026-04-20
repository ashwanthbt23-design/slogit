import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { acceptRequest, listRequests, rejectRequest, updateRequest } from "../../services/facultyService";

export default function FacultyRequestsPage() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [editing, setEditing] = useState({ id: null, mode: "note", progressNote: "", feedback: "" });
  const [busy, setBusy] = useState({ id: null, action: null });

  async function load() {
    try {
      setLoading(true);
      const data = await listRequests();
      setRequests(data.requests || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function doAccept(id) {
    try {
      setBusy({ id, action: "accept" });
      await acceptRequest(id);
      toast.success("Request accepted");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to accept");
    } finally {
      setBusy({ id: null, action: null });
    }
  }

  async function doReject(id) {
    setEditing({ id, mode: "reject", progressNote: "", feedback: "" });
  }

  async function saveUpdate() {
    try {
      setBusy({ id: editing.id, action: editing.mode === "reject" ? "reject" : "update" });
      if (editing.mode === "reject") {
        await rejectRequest(editing.id, { feedback: editing.feedback });
        toast.success("Request rejected");
      } else {
        await updateRequest(editing.id, { progressNote: editing.progressNote, feedback: editing.feedback });
        toast.success("Updated");
      }
      setEditing({ id: null, progressNote: "", feedback: "" });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update");
    } finally {
      setBusy({ id: null, action: null });
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Student Requests</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>
          Refresh
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : requests.length === 0 ? (
        <div className="alert alert-info mb-0">No pending requests right now.</div>
      ) : (
        <div className="row g-3">
          {requests.map((r) => (
            <div key={r._id} className="col-12 col-lg-6">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h5 className="mb-1">{r.skillId?.name || "Skill"}</h5>
                      <div className="text-muted small">
                        Student: <b>{r.studentId?.name}</b> ({r.studentId?.email})
                      </div>
                    </div>
                    <span className="badge text-bg-warning">pending</span>
                  </div>

                  <div className="mt-3 d-grid gap-2 d-md-flex">
                    <button
                      className="btn btn-success"
                      onClick={() => doAccept(r._id)}
                      disabled={busy.id === r._id && busy.action === "accept"}
                    >
                      {busy.id === r._id && busy.action === "accept" ? "Accepting..." : "Accept"}
                    </button>
                    <button
                      className="btn btn-outline-danger"
                      onClick={() => doReject(r._id)}
                      disabled={busy.id === r._id && busy.action === "reject"}
                    >
                      Reject
                    </button>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() =>
                        setEditing({ id: r._id, mode: "note", progressNote: r.progressNote || "", feedback: r.feedback || "" })
                      }
                    >
                      Add Note/Feedback
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing.id && (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing.mode === "reject" ? "Reject Request" : "Update Request"}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditing({ id: null, mode: "note", progressNote: "", feedback: "" })}
                />
              </div>
              <div className="modal-body">
                {editing.mode !== "reject" && (
                  <>
                    <label className="form-label">Progress note</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={editing.progressNote}
                      onChange={(e) => setEditing((p) => ({ ...p, progressNote: e.target.value }))}
                    />
                  </>
                )}

                <label className="form-label mt-3">Feedback (student visibility)</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={editing.feedback}
                  onChange={(e) => setEditing((p) => ({ ...p, feedback: e.target.value }))}
                />
                <div className="form-text">
                  Feedback is optional, but it helps students understand the decision.
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setEditing({ id: null, mode: "note", progressNote: "", feedback: "" })}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={saveUpdate}
                  disabled={busy.id === editing.id && (busy.action === "reject" || busy.action === "update")}
                >
                  {editing.mode === "reject" ? "Reject" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {editing.id && <div className="modal-backdrop show" />}
    </div>
  );
}

