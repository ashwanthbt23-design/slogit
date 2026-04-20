import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import { requestMentor } from "../../services/studentService";

export default function StudentSuggestionsPage() {
  const navigate = useNavigate();
  const progress = useLocation().state?.progress;
  const [saving, setSaving] = useState(false);
  const platforms = ["YouTube", "Coursera", "NPTEL", "GeeksforGeeks", "Udemy", "Khan Academy"];

  if (!progress) {
    return (
      <div className="p-3">
        <div className="alert alert-warning mb-0">No suggestions to show. Please run an assessment first.</div>
      </div>
    );
  }

  return (
    <div className="p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Personalized Suggestions</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="mb-2">
            <span className="badge text-bg-info">Recommendation: {progress.recommendation}</span>
          </div>

          <div className="row g-2">
            {(progress.suggestions || []).map((s, idx) => (
              <div key={idx} className="col-12 col-md-6">
                <div className="border rounded p-3 h-100" style={{ background: "rgba(13,110,253,0.03)" }}>
                  <div className="text-muted small mb-1">Course {idx + 1}</div>
                  <div className="fw-semibold mb-1">{s}</div>
                  <div className="small text-muted mb-2">
                    Platform: <span className="badge text-bg-light">{platforms[idx % platforms.length]}</span>
                  </div>
                  <button className="btn btn-sm btn-outline-primary">
                    <i className="bi bi-box-arrow-up-right me-1" />
                    View Resource
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-muted small">
            After following the plan, go to <b>My Progress</b> to re-evaluate and track improvement.
          </div>

          <div className="mt-3 d-grid d-md-flex gap-2">
            {progress.recommendation === "mentor" ? (
              <button
                className="btn btn-danger"
                disabled={saving}
                onClick={async () => {
                  try {
                    setSaving(true);
                    await requestMentor({ skillId: progress.skillId });
                    toast.success("Mentor request created");
                    navigate("/student/mentor-requests");
                  } catch (err) {
                    toast.error(err?.response?.data?.message || "Failed to request mentor");
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                {saving ? "Requesting..." : "Request Faculty Mentor"}
              </button>
            ) : (
              <button className="btn btn-success" onClick={() => navigate("/student/progress")}>
                Go to Self-Learning Progress
              </button>
            )}

            <button className="btn btn-outline-secondary" onClick={() => navigate("/student/assess")}>
              New Assessment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

