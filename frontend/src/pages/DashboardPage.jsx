import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listMyProgress } from "../services/studentService";

export default function DashboardPage({ user }) {
  const [latestProgress, setLatestProgress] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadStudentSnapshot() {
      if (!user || user.role !== "student") return;
      try {
        const data = await listMyProgress();
        if (!mounted) return;
        const first = (data.progress || [])[0] || null;
        setLatestProgress(first);
      } catch {
        // UI enhancement only: silently skip snapshot on errors.
      }
    }
    loadStudentSnapshot();
    return () => {
      mounted = false;
    };
  }, [user]);

  const gapClass = useMemo(() => {
    if (!latestProgress) return "bg-secondary";
    if (latestProgress.gap > 30) return "bg-danger";
    if (latestProgress.gap > 15) return "bg-warning";
    return "bg-success";
  }, [latestProgress]);

  if (!user) {
    return (
      <div className="container py-4">
        <div className="alert alert-info">
          Please <Link to="/login">login</Link> to continue.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      <div className="row g-3">
        <div className="col-12">
          <div className="card shadow-sm slg-card">
            <div className="card-body">
              <h4 className="mb-1 d-flex align-items-center gap-2">
                <i className="bi bi-stars text-primary" />
                Welcome, {user.name}
              </h4>
              <div className="text-muted d-flex align-items-center gap-2">
                <i className="bi bi-person-badge" />
                Role: <span className="text-capitalize badge text-bg-light">{user.role}</span>
              </div>
            </div>
          </div>
        </div>

        {user.role === "student" && (
          <>
            <div className="col-12">
              <div className="card shadow-sm slg-card">
                <div className="card-body">
                  <div className="row g-3">
                    <div className="col-md-4">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small">Selected Skill</div>
                        <div className="fw-semibold">{latestProgress?.skillId?.name || "No assessment yet"}</div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small">Current Score</div>
                        <div className="fw-semibold">{latestProgress ? `${latestProgress.score}%` : "-"}</div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small">Gap %</div>
                        <div className="fw-semibold">{latestProgress ? `${latestProgress.gap}%` : "-"}</div>
                        {latestProgress && (
                          <div className="progress mt-2">
                            <div className={`progress-bar ${gapClass}`} style={{ width: `${Math.min(100, latestProgress.gap)}%` }} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm slg-card">
                <div className="card-body">
                  <h5 className="card-title d-flex align-items-center gap-2">
                    <i className="bi bi-journal-code text-primary" />
                    Skill Assessment
                  </h5>
                  <p className="text-muted">Select a skill, enter your score, and identify the gap.</p>
                  <Link className="btn btn-primary" to="/student/assess">
                    Start
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm slg-card">
                <div className="card-body">
                  <h5 className="card-title d-flex align-items-center gap-2">
                    <i className="bi bi-people text-success" />
                    Mentor Support
                  </h5>
                  <p className="text-muted">Request a faculty mentor if your gap is high.</p>
                  <Link className="btn btn-outline-primary" to="/student/mentor-requests">
                    Requests
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}

        {user.role === "faculty" && (
          <>
            <div className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm slg-card">
                <div className="card-body">
                  <h5 className="card-title d-flex align-items-center gap-2">
                    <i className="bi bi-journal-check text-primary" />
                    My Expertise
                  </h5>
                  <p className="text-muted">Set the skills you can mentor.</p>
                  <Link className="btn btn-primary" to="/faculty/expertise">
                    Update
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm slg-card">
                <div className="card-body">
                  <h5 className="card-title d-flex align-items-center gap-2">
                    <i className="bi bi-inboxes text-warning" />
                    Student Requests
                  </h5>
                  <p className="text-muted">Accept/reject requests and provide progress updates.</p>
                  <Link className="btn btn-outline-primary" to="/faculty/requests">
                    View
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}

        {user.role === "admin" && (
          <>
            <div className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm slg-card">
                <div className="card-body">
                  <h5 className="card-title d-flex align-items-center gap-2">
                    <i className="bi bi-diagram-3 text-primary" />
                    Skills
                  </h5>
                  <p className="text-muted">Manage skills and target percentages.</p>
                  <Link className="btn btn-primary" to="/admin/skills">
                    Manage
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm slg-card">
                <div className="card-body">
                  <h5 className="card-title d-flex align-items-center gap-2">
                    <i className="bi bi-bar-chart text-success" />
                    Analytics
                  </h5>
                  <p className="text-muted">Gap distribution and mentor effectiveness.</p>
                  <Link className="btn btn-outline-primary" to="/admin/analytics">
                    Open
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

