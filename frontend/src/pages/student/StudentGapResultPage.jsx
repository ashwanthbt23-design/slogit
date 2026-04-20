import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { requestMentor } from "../../services/studentService";

export default function StudentGapResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const progress = location.state?.progress;

  if (!progress) {
    return (
      <div className="p-3">
        <div className="alert alert-warning mb-0">No result to show. Please run a skill assessment first.</div>
      </div>
    );
  }

  const gap = progress.gap;
  const rec = progress.recommendation;
  const gapLevel = gap > 30 ? "high" : gap > 15 ? "medium" : "low";
  const gapBarClass = gapLevel === "high" ? "bg-danger" : gapLevel === "medium" ? "bg-warning" : "bg-success";
  const gapBadgeClass = gapLevel === "high" ? "text-bg-danger" : gapLevel === "medium" ? "text-bg-warning" : "text-bg-success";

  async function handleRequestMentor() {
    try {
      const data = await requestMentor({ skillId: progress.skillId });
      toast.success(data?.match ? "Mentor request sent (matched)" : "Mentor request sent (pending assignment)");
      navigate("/student/mentor-requests");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to request mentor");
    }
  }

  return (
    <div className="p-3">
      <h4 className="mb-3">Gap Result</h4>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted">Gap</div>
                  <div className="display-6 mb-0">{gap}%</div>
                </div>
                <span className={`badge ${gapBadgeClass}`}>
                  {gapLevel === "high" ? "High Gap" : gapLevel === "medium" ? "Medium Gap" : "Low Gap"}
                </span>
              </div>

              <div className="mt-3">
                <div className="text-muted small mb-2">Gap intensity</div>
                <div className="progress" role="progressbar" aria-valuenow={gap} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className={`progress-bar ${gapBarClass}`}
                    style={{ width: `${Math.max(0, Math.min(100, gap))}%` }}
                  />
                </div>
              </div>

              <hr />

              <div className="d-grid gap-2">
                <button className="btn btn-primary" onClick={() => navigate("/student/suggestions", { state: { progress } })}>
                  View Suggestions
                </button>
                {rec === "mentor" ? (
                  <button className="btn btn-outline-danger" onClick={handleRequestMentor}>
                    Request Faculty Mentor
                  </button>
                ) : (
                  <button className="btn btn-outline-success" onClick={() => toast.info("Recommended: self-learning plan")}>
                    Continue Self-Learning
                  </button>
                )}
                <button className="btn btn-outline-secondary" onClick={() => navigate("/student/assess")}>
                  New Assessment
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="mb-2">Recommendation</h5>
              {gapLevel === "high" ? (
                <div className="alert alert-danger mb-0">
                  Your gap is above <b>30%</b>. We recommend requesting faculty help for faster improvement.
                </div>
              ) : gapLevel === "medium" ? (
                <div className="alert alert-warning mb-0">
                  Your gap is moderate. Follow suggestions consistently, and consider mentor support if progress is slow.
                </div>
              ) : (
                <div className="alert alert-success mb-0">
                  Your gap is within a manageable range. Follow suggestions and re-evaluate after learning.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

