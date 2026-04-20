import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { listMyProgress, reEvaluateProgress } from "../../services/studentService";

function HistoryMini({ history }) {
  const items = (history || []).slice().reverse().slice(0, 5);
  return (
    <ul className="list-group list-group-flush">
      {items.map((h, idx) => (
        <li key={idx} className="list-group-item d-flex justify-content-between">
          <span className="text-muted small">{new Date(h.createdAt).toLocaleString()}</span>
          <span className="small">
            score <b>{h.score}</b> / gap <b>{h.gap}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function StudentProgressPage() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState([]);
  const [reEval, setReEval] = useState({ open: false, id: null, score: "" });

  const selected = useMemo(() => progress.find((p) => p._id === reEval.id) || null, [progress, reEval.id]);
  const reEvalScoreNum = Number(reEval.score);
  const canSubmitReEval = reEval.score !== "" && !Number.isNaN(reEvalScoreNum) && reEvalScoreNum >= 0 && reEvalScoreNum <= 100;

  async function load() {
    try {
      setLoading(true);
      const data = await listMyProgress();
      setProgress(data.progress || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load progress");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitReEval() {
    const scoreNum = Number(reEval.score);
    if (Number.isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) return toast.error("Score must be 0-100");

    try {
      const data = await reEvaluateProgress(reEval.id, { score: scoreNum });
      toast.success("Re-evaluated");
      setProgress((prev) => prev.map((p) => (p._id === reEval.id ? data.progress : p)));
      setReEval({ open: false, id: null, score: "" });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Re-evaluation failed");
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">My Progress</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>
          Refresh
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : progress.length === 0 ? (
        <div className="alert alert-info mb-0">No progress records yet. Do a skill assessment first.</div>
      ) : (
        <div className="row g-3">
          {progress.map((p) => (
            <div key={p._id} className="col-12 col-lg-6">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h5 className="mb-1">{p.skillId?.name || "Skill"}</h5>
                      <div className="text-muted small">
                        Status: <span className="badge text-bg-light">{p.status}</span>
                      </div>
                    </div>
                    <span className={`badge ${p.recommendation === "mentor" ? "text-bg-danger" : "text-bg-success"}`}>
                      {p.recommendation}
                    </span>
                  </div>

                  <div className="row mt-3 g-2">
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-muted small">Score</div>
                        <div className="fw-semibold">{p.score}%</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-muted small">Gap</div>
                        <div className="fw-semibold">{p.gap}%</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-muted small mb-2">Gap intensity</div>
                    <div className="progress" role="progressbar" aria-valuenow={p.gap} aria-valuemin={0} aria-valuemax={100}>
                      <div
                        className={`progress-bar ${p.recommendation === "mentor" ? "bg-danger" : "bg-success"}`}
                        style={{ width: `${Math.max(0, Math.min(100, p.gap))}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="fw-semibold mb-1">Recent history</div>
                    <HistoryMini history={p.history} />
                  </div>

                  <div className="mt-3 d-grid">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => setReEval({ open: true, id: p._id, score: "" })}
                    >
                      Re-evaluate
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {reEval.open && (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Re-evaluate</h5>
                <button type="button" className="btn-close" onClick={() => setReEval({ open: false, id: null, score: "" })} />
              </div>
              <div className="modal-body">
                <div className="mb-2 text-muted">
                  Skill: <b>{selected?.skillId?.name || "Skill"}</b>
                </div>
                <div className="alert alert-light py-2 mb-3">
                  Current score: <b>{selected?.score ?? 0}%</b> · Current gap: <b>{selected?.gap ?? 0}%</b>
                </div>

                <label className="form-label">New score (%)</label>
                <input
                  className="form-control"
                  value={reEval.score}
                  onChange={(e) => setReEval((p) => ({ ...p, score: e.target.value }))}
                  placeholder="e.g., 75"
                  inputMode="numeric"
                />
                {!reEval.score ? (
                  <div className="form-text">Enter a number between 0 and 100.</div>
                ) : !canSubmitReEval ? (
                  <div className="form-text text-danger">Score must be within 0-100.</div>
                ) : null}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setReEval({ open: false, id: null, score: "" })}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={submitReEval} disabled={!canSubmitReEval}>
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {reEval.open && <div className="modal-backdrop show" />}
    </div>
  );
}

