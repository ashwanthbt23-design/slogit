import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listMyProgress } from "../services/studentService";
import { getFacultyStats } from "../services/facultyService";
import { getAnalytics } from "../services/adminService";

/* ─── Student Dashboard ─────────────────────────────────────────────────── */
function StudentDashboard() {
  const [progressList, setProgressList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listMyProgress()
      .then((d) => setProgressList(d.progress || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: progressList.length,
    highGap: progressList.filter((p) => p.gap > 30).length,
    completed: progressList.filter((p) => p.status === "completed").length,
    avgGap: progressList.length
      ? Math.round(progressList.reduce((s, p) => s + p.gap, 0) / progressList.length)
      : 0,
  };

  return (
    <div className="fade-in">
      {/* Quick Actions */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <Link to="/student/skills" className="btn btn-primary d-flex align-items-center gap-2">
          <i className="bi bi-lightning-charge-fill" /> Analyze a Skill
        </Link>
        <Link to="/student/mentors" className="btn btn-outline-primary d-flex align-items-center gap-2">
          <i className="bi bi-people-fill" /> Find a Mentor
        </Link>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Analyses", value: stats.total, icon: "bi-activity", grad: "var(--grad-purple)", color: "var(--c-purple)" },
          { label: "Avg Gap", value: `${stats.avgGap}%`, icon: "bi-bar-chart-fill", grad: "var(--grad-cyan)", color: "var(--c-cyan)" },
          { label: "High Priority", value: stats.highGap, icon: "bi-exclamation-triangle-fill", grad: "var(--grad-rose)", color: "var(--c-rose)" },
          { label: "Completed", value: stats.completed, icon: "bi-check-circle-fill", grad: "var(--grad-emerald)", color: "var(--c-emerald)" },
        ].map((m) => (
          <div key={m.label} className="col-6 col-lg-3">
            <div className="metric-card" style={{ "--grad": m.grad }}>
              <div className="metric-icon" style={{ background: m.grad }}>
                <i className={`bi ${m.icon} text-white`} />
              </div>
              <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
              <div className="metric-label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Past Gap Analyses */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h5 className="mb-0" style={{ fontWeight: 700 }}>
          <i className="bi bi-clock-history me-2 text-purple" />Past Gap Analyses
        </h5>
      </div>

      {loading ? (
        <div className="slg-spinner"><div className="spinner-border" /><span>Loading analyses…</span></div>
      ) : progressList.length === 0 ? (
        <div className="card">
          <div className="card-body empty-state">
            <div className="empty-icon">📊</div>
            <h6 style={{ color: "var(--text-2)" }}>No analyses yet</h6>
            <p>Select a skill and analyze your learning gap to get started.</p>
            <Link to="/student/skills" className="btn btn-primary mt-2">Start Analysis</Link>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {progressList.map((p) => {
            const gapClass = p.gap > 30 ? "gap-high" : p.gap > 15 ? "gap-medium" : "gap-low";
            const gapColor = p.gap > 30 ? "var(--c-rose)" : p.gap > 15 ? "var(--c-amber)" : "var(--c-emerald)";
            return (
              <div key={p._id} className="col-12 col-md-6 col-lg-4">
                <div className="card h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-start justify-content-between mb-3">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>
                          {p.skillId?.name || "Unknown Skill"}
                        </div>
                        {p.levelName && (
                          <span className={`level-badge ${p.levelName.toLowerCase()} selected mt-1`}>
                            {p.levelName}
                          </span>
                        )}
                      </div>
                      <span className={`status-dot status-${p.status === "completed" ? "accepted" : "pending"}`}>
                        {p.status}
                      </span>
                    </div>

                    {/* Gap bar */}
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>Gap</span>
                        <span style={{ fontSize: "0.85rem", fontWeight: 700, color: gapColor }}>{p.gap}%</span>
                      </div>
                      <div className="gap-bar-wrap">
                        <div className={`gap-bar ${gapClass}`} style={{ width: `${p.gap}%` }} />
                      </div>
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <div style={{ fontSize: "0.72rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Score</div>
                        <div style={{ fontWeight: 700, color: "var(--text-1)" }}>{p.score}%</div>
                      </div>
                      <div className="col-6">
                        <div style={{ fontSize: "0.72rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Recommendation</div>
                        <div style={{ fontWeight: 600, fontSize: "0.8rem", color: p.recommendation === "mentor" ? "var(--c-rose)" : "var(--c-emerald)" }}>
                          {p.recommendation === "mentor" ? "🎓 Mentor" : "📚 Self-study"}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>
                      <i className="bi bi-calendar3 me-1" />
                      {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Faculty Dashboard ─────────────────────────────────────────────────── */
function FacultyDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFacultyStats()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="slg-spinner"><div className="spinner-border" /><span>Loading…</span></div>;

  const { stats = {}, recentRequests = [] } = data || {};

  const statCards = [
    { label: "Total Requests", value: stats.total ?? 0, icon: "bi-envelope-fill", grad: "var(--grad-purple)", color: "var(--c-purple)" },
    { label: "Accepted", value: stats.accepted ?? 0, icon: "bi-check-circle-fill", grad: "var(--grad-emerald)", color: "var(--c-emerald)" },
    { label: "Rejected", value: stats.rejected ?? 0, icon: "bi-x-circle-fill", grad: "var(--grad-rose)", color: "var(--c-rose)" },
    { label: "Pending", value: stats.pending ?? 0, icon: "bi-hourglass-split", grad: "var(--grad-amber)", color: "var(--c-amber)" },
  ];

  return (
    <div className="fade-in">
      <div className="d-flex gap-2 mb-4">
        <Link to="/faculty/requests" className="btn btn-primary d-flex align-items-center gap-2">
          <i className="bi bi-inboxes-fill" /> Manage Requests
        </Link>
      </div>

      <div className="row g-3 mb-4">
        {statCards.map((m) => (
          <div key={m.label} className="col-6 col-lg-3">
            <div className="metric-card" style={{ "--grad": m.grad }}>
              <div className="metric-icon" style={{ background: m.grad }}>
                <i className={`bi ${m.icon} text-white`} />
              </div>
              <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
              <div className="metric-label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Acceptance rate bar */}
      {stats.total > 0 && (
        <div className="card mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Request Overview</span>
              <span style={{ fontSize: "0.8rem", color: "var(--text-3)" }}>{stats.total} total</span>
            </div>
            {[
              { label: "Accepted", pct: Math.round(((stats.accepted || 0) / stats.total) * 100), cls: "gap-low" },
              { label: "Rejected", pct: Math.round(((stats.rejected || 0) / stats.total) * 100), cls: "gap-high" },
              { label: "Pending", pct: Math.round(((stats.pending || 0) / stats.total) * 100), cls: "gap-medium" },
            ].map((r) => (
              <div key={r.label} className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ fontSize: "0.78rem", color: "var(--text-3)" }}>{r.label}</span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-2)" }}>{r.pct}%</span>
                </div>
                <div className="gap-bar-wrap">
                  <div className={`gap-bar ${r.cls}`} style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent requests */}
      <h5 style={{ fontWeight: 700, marginBottom: "0.75rem" }}>
        <i className="bi bi-clock-history me-2 text-purple" />Recent Requests
      </h5>
      {recentRequests.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📬</div><p>No requests yet.</p></div>
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <table className="table mb-0">
              <thead><tr><th>Student</th><th>Skill</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {recentRequests.map((r) => (
                  <tr key={r._id}>
                    <td><strong>{r.studentId?.name}</strong><br /><small style={{ color: "var(--text-3)" }}>{r.studentId?.email}</small></td>
                    <td><span className="badge text-bg-secondary">{r.skillId?.name}</span></td>
                    <td><span className={`status-dot status-${r.status}`}>{r.status}</span></td>
                    <td style={{ color: "var(--text-3)", fontSize: "0.8rem" }}>{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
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

/* ─── Admin Dashboard ───────────────────────────────────────────────────── */
function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="slg-spinner"><div className="spinner-border" /><span>Loading analytics…</span></div>;

  const totals = data?.totals || {};
  const mentorStatus = {};
  (data?.rawMentorStatus || []).forEach((m) => { mentorStatus[m._id] = m.count; });

  return (
    <div className="fade-in">
      <div className="d-flex gap-2 mb-4">
        <Link to="/admin/faculty" className="btn btn-primary d-flex align-items-center gap-2">
          <i className="bi bi-person-plus-fill" /> Manage Faculty
        </Link>
        <Link to="/admin/courses" className="btn btn-outline-primary d-flex align-items-center gap-2">
          <i className="bi bi-journal-plus" /> Manage Courses
        </Link>
      </div>

      <div className="row g-3 mb-4">
        {[
          { label: "Total Skills", value: totals.skillCount ?? 0, icon: "bi-diagram-3-fill", grad: "var(--grad-purple)", color: "var(--c-purple)" },
          { label: "Analyses Done", value: totals.progressCount ?? 0, icon: "bi-activity", grad: "var(--grad-cyan)", color: "var(--c-cyan)" },
          { label: "Mentor Requests", value: totals.requestCount ?? 0, icon: "bi-envelope-fill", grad: "var(--grad-amber)", color: "var(--c-amber)" },
          { label: "Users", value: totals.userCount ?? 0, icon: "bi-people-fill", grad: "var(--grad-emerald)", color: "var(--c-emerald)" },
        ].map((m) => (
          <div key={m.label} className="col-6 col-lg-3">
            <div className="metric-card" style={{ "--grad": m.grad }}>
              <div className="metric-icon" style={{ background: m.grad }}>
                <i className={`bi ${m.icon} text-white`} />
              </div>
              <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
              <div className="metric-label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Mentor effectiveness + Skill performance side by side */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-5">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-person-check me-2 text-purple" />Mentor Request Status
            </div>
            <div className="card-body">
              {[
                { key: "accepted", label: "Accepted", cls: "gap-low", color: "var(--c-emerald)" },
                { key: "rejected", label: "Rejected", cls: "gap-high", color: "var(--c-rose)" },
                { key: "pending",  label: "Pending",  cls: "gap-medium", color: "var(--c-amber)" },
              ].map((s) => {
                const val = mentorStatus[s.key] || 0;
                const total = (totals.requestCount || 1);
                const pct = Math.round((val / total) * 100);
                return (
                  <div key={s.key} className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span style={{ fontSize: "0.8rem", color: s.color, fontWeight: 600 }}>{s.label}</span>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-2)", fontWeight: 700 }}>{val}</span>
                    </div>
                    <div className="gap-bar-wrap"><div className={`gap-bar ${s.cls}`} style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-12 col-md-7">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-bar-chart-fill me-2 text-cyan" />Top Skills by Usage
            </div>
            <div className="card-body p-0">
              <table className="table table-hover mb-0">
                <thead><tr><th>Skill</th><th>Avg Score</th><th>Avg Gap</th><th>Count</th></tr></thead>
                <tbody>
                  {(data?.skillPerformance || []).slice(0, 5).map((s) => (
                    <tr key={s.skillId}>
                      <td style={{ fontWeight: 600 }}>{s.skillName}</td>
                      <td>{s.avgScore}%</td>
                      <td>
                        <span style={{ color: s.avgGap > 30 ? "var(--c-rose)" : s.avgGap > 15 ? "var(--c-amber)" : "var(--c-emerald)", fontWeight: 600 }}>
                          {s.avgGap}%
                        </span>
                      </td>
                      <td><span className="badge text-bg-secondary">{s.count}</span></td>
                    </tr>
                  ))}
                  {!(data?.skillPerformance?.length) && (
                    <tr><td colSpan={4} className="text-center" style={{ color: "var(--text-3)", padding: "1.5rem" }}>No data yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Faculty Mentor Effectiveness */}
      {(data?.mentorEffectiveness || []).length > 0 && (
        <div className="card">
          <div className="card-header">
            <i className="bi bi-people-fill me-2 text-amber" />Faculty Mentor Effectiveness
          </div>
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead><tr><th>Faculty</th><th>Total</th><th>Accepted</th><th>Rejected</th><th>Pending</th></tr></thead>
              <tbody>
                {data.mentorEffectiveness.map((f) => (
                  <tr key={f._id}>
                    <td><strong>{f.name}</strong></td>
                    <td>{f.total}</td>
                    <td style={{ color: "var(--c-emerald)", fontWeight: 600 }}>{f.accepted}</td>
                    <td style={{ color: "var(--c-rose)", fontWeight: 600 }}>{f.rejected}</td>
                    <td style={{ color: "var(--c-amber)", fontWeight: 600 }}>{f.pending}</td>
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

/* ─── Main Dashboard ────────────────────────────────────────────────────── */
export default function DashboardPage({ user }) {
  if (!user) {
    return (
      <div className="auth-page">
        <div className="text-center" style={{ padding: "3rem 1rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎓</div>
          <h2 style={{ fontWeight: 800, marginBottom: "0.5rem" }}>Welcome to SLOGIT</h2>
          <p style={{ color: "var(--text-3)" }}>Smart Learning Outcome Gap Identification Tool</p>
          <Link to="/login" className="btn btn-primary mt-2">Login to Continue</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span>👋</span>
            Welcome back, {user.name?.split(" ")[0]}
          </h1>
          <div className="page-subtitle">
            {user.role === "student" && "Track your skill gaps and find mentors"}
            {user.role === "faculty" && "Manage your student mentor requests"}
            {user.role === "admin" && "Platform overview and management"}
          </div>
        </div>
        <span className="badge text-bg-primary" style={{ fontSize: "0.8rem", padding: "0.5rem 1rem" }}>
          <i className="bi bi-person-circle me-1" />{user.role}
        </span>
      </div>

      {user.role === "student" && <StudentDashboard />}
      {user.role === "faculty" && <FacultyDashboard />}
      {user.role === "admin" && <AdminDashboard />}
    </div>
  );
}
