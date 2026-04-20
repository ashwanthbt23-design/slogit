import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { listSkills } from "../../services/skillService";
import { listMyMentorRequests, requestMentor } from "../../services/studentService";

export default function StudentMentorRequestsPage() {
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [skillId, setSkillId] = useState("");
  const [saving, setSaving] = useState(false);

  const sortedRequests = useMemo(
    () => requests.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [requests]
  );

  async function load() {
    try {
      setLoading(true);
      const [skillsRes, reqRes] = await Promise.all([listSkills(), listMyMentorRequests()]);
      setSkills(skillsRes.skills || []);
      setRequests(reqRes.requests || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load mentor requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitRequest() {
    if (!skillId) return toast.error("Select a skill to request a mentor");
    try {
      setSaving(true);
      const data = await requestMentor({ skillId });
      toast.success(data?.match ? "Request sent (matched)" : "Request sent (pending assignment)");
      setSkillId("");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to request mentor");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Mentor Requests</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>
          Refresh
        </button>
      </div>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-8">
              <label className="form-label">Request a mentor for skill</label>
              <select className="form-select" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
                <option value="">Select skill</option>
                {skills.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-4 d-grid">
              <button disabled={saving} className="btn btn-primary" onClick={submitRequest}>
                {saving ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>
          <div className="form-text mt-2">
            Matching is based on faculty expertise. If no match exists, the request stays pending until someone accepts.
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : requests.length === 0 ? (
        <div className="alert alert-info mb-0">
          No mentor requests yet. Run an assessment first, then request faculty help if your gap is high.
        </div>
      ) : (
        <div className="row g-3">
          {sortedRequests.map((r) => (
            <div className="col-12 col-lg-6" key={r._id}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h5 className="mb-1">{r.skillId?.name || "Skill"}</h5>
                      <div className="text-muted small">Requested on: {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}</div>
                      <div className="text-muted small">
                        Faculty: <b>{r.facultyId?.name || "Not assigned yet"}</b>
                      </div>
                    </div>
                    <span
                      className={`badge ${
                        r.status === "accepted" ? "text-bg-success" : r.status === "rejected" ? "text-bg-danger" : "text-bg-warning"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  {(r.feedback || r.progressNote) && (
                    <div className="mt-3">
                      {r.progressNote && (
                        <>
                          <div className="fw-semibold">Progress Note</div>
                          <div className="text-muted">{r.progressNote}</div>
                        </>
                      )}
                      {r.feedback && (
                        <>
                          <div className="fw-semibold mt-2">Feedback</div>
                          <div className="text-muted">{r.feedback}</div>
                        </>
                      )}
                    </div>
                  )}

                  {r.status === "accepted" && !r.feedback && !r.progressNote && (
                    <div className="mt-3 alert alert-success mb-0">
                      Faculty accepted your request. After studying, go to <b>My Progress</b> to re-evaluate.
                    </div>
                  )}
                  {r.status === "rejected" && (
                    <div className="mt-3 alert alert-danger mb-0">
                      Your request was rejected. Review suggestions and try again later.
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

