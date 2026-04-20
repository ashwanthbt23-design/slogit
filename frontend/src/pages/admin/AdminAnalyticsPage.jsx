import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAnalytics } from "../../services/adminService";

function StatCard({ label, value, icon, grad, color }) {
  return (
    <div className="metric-card" style={{ "--grad": grad }}>
      <div className="metric-icon" style={{ background: grad }}>
        <i className={`bi ${icon} text-white`} />
      </div>
      <div className="metric-value" style={{ color }}>{value}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

function BarChart({ data, label, valueKey, nameKey, colorFn }) {
  if (!data || data.length === 0) return <div className="empty-state"><div className="empty-icon">📊</div><p>No data yet</p></div>;
  const max = Math.max(...data.map((d) => d[valueKey] || 0), 1);
  return (
    <div className="d-flex flex-column gap-2">
      {data.map((item, i) => {
        const val = item[valueKey] || 0;
        const pct = Math.round((val / max) * 100);
        const color = colorFn ? colorFn(item, i) : "var(--c-purple)";
        return (
          <div key={i}>
            <div className="d-flex justify-content-between mb-1">
              <span style={{ fontSize: "0.8rem", color: "var(--text-2)", fontWeight: 500 }}>{item[nameKey]}</span>
              <span style={{ fontSize: "0.8rem", color, fontWeight: 700 }}>{val}{label}</span>
            </div>
            <div className="gap-bar-wrap">
              <div className="gap-bar" style={{ width: `${pct}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function GapBucketChart({ buckets }) {
  if (!buckets || buckets.length === 0) return <div className="empty-state"><div className="empty-icon">📊</div><p>No data yet</p></div>;
  const total = buckets.reduce((s, b) => s + (b.count || 0), 0) || 1;
  const bucketLabels = { 0: "0–10%", 10: "10–20%", 20: "20–30%", 30: "30–40%", 40: "40–50%", 50: "50–60%", 60: "60–70%", 70: "70–80%", 80: "80–90%", 90: "90–100%" };
  const bucketColor = (id) => {
    if (id <= 10) return "var(--grad-emerald)";
    if (id <= 30) return "var(--grad-amber)";
    return "var(--grad-rose)";
  };

  return (
    <div className="d-flex flex-column gap-2">
      {buckets.filter((b) => b._id !== "other").map((b) => {
        const pct = Math.round(((b.count || 0) / total) * 100);
        return (
          <div key={b._id}>
            <div className="d-flex justify-content-between mb-1">
              <span style={{ fontSize: "0.78rem", color: "var(--text-2)", fontWeight: 500 }}>{bucketLabels[b._id] || `${b._id}%+`}</span>
              <span style={{ fontSize: "0.78rem", color: "var(--text-2)", fontWeight: 700 }}>{b.count} <span style={{ color: "var(--text-3)", fontWeight: 400 }}>({pct}%)</span></span>
            </div>
            <div className="gap-bar-wrap">
              <div className="gap-bar" style={{ width: `${pct}%`, background: bucketColor(b._id) }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="slg-spinner" style={{ marginTop: "4rem" }}><div className="spinner-border" /><span>Loading analytics…</span></div>;

  const totals = data?.totals || {};
  const mentorStatus = {};
  (data?.rawMentorStatus || []).forEach((m) => { mentorStatus[m._id] = m.count; });
  const totalRequests = totals.requestCount || 1;

  const progressOverTime = (data?.progressOverTime || []).slice(-14);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-bar-chart-line-fill text-white" /></div>
            Analytics
          </h1>
          <div className="page-subtitle">Platform-wide statistics and learning outcome insights</div>
        </div>
        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" onClick={() => window.location.reload()}>
          <i className="bi bi-arrow-clockwise" /> Refresh
        </button>
      </div>

      {/* Top stats */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Skills", value: totals.skillCount ?? 0, icon: "bi-diagram-3-fill", grad: "var(--grad-purple)", color: "var(--c-purple)" },
          { label: "Gap Analyses", value: totals.progressCount ?? 0, icon: "bi-activity", grad: "var(--grad-cyan)", color: "var(--c-cyan)" },
          { label: "Mentor Requests", value: totals.requestCount ?? 0, icon: "bi-envelope-fill", grad: "var(--grad-amber)", color: "var(--c-amber)" },
          { label: "Total Users", value: totals.userCount ?? 0, icon: "bi-people-fill", grad: "var(--grad-emerald)", color: "var(--c-emerald)" },
        ].map((m) => (
          <div key={m.label} className="col-6 col-lg-3">
            <StatCard {...m} />
          </div>
        ))}
      </div>

      {/* Row 2: Gap distribution + Mentor status */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-7">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-bar-chart-steps me-2" style={{ color: "var(--c-purple)" }} />
              Gap Distribution (All Students)
            </div>
            <div className="card-body">
              <GapBucketChart buckets={data?.gapBuckets || []} />
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-pie-chart-fill me-2" style={{ color: "var(--c-cyan)" }} />
              Mentor Request Status
            </div>
            <div className="card-body">
              {[
                { key: "accepted", label: "Accepted", color: "var(--c-emerald)" },
                { key: "pending",  label: "Pending",  color: "var(--c-amber)" },
                { key: "rejected", label: "Rejected", color: "var(--c-rose)" },
              ].map((s) => {
                const val = mentorStatus[s.key] || 0;
                const pct = Math.round((val / totalRequests) * 100);
                return (
                  <div key={s.key} className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span style={{ fontSize: "0.82rem", color: s.color, fontWeight: 600 }}>{s.label}</span>
                      <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-1)" }}>{val} <span style={{ color: "var(--text-3)" }}>({pct}%)</span></span>
                    </div>
                    <div className="gap-bar-wrap">
                      <div className="gap-bar" style={{ width: `${pct}%`, background: s.color }} />
                    </div>
                  </div>
                );
              })}

              <hr />
              <div className="d-flex justify-content-between" style={{ fontSize: "0.8rem" }}>
                <span style={{ color: "var(--text-3)" }}>Acceptance Rate</span>
                <span style={{ fontWeight: 700, color: "var(--c-emerald)" }}>
                  {totalRequests > 0 ? Math.round(((mentorStatus["accepted"] || 0) / totalRequests) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Skill performance table + Recent activity */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-7">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-table me-2" style={{ color: "var(--c-amber)" }} />
              Skill Performance (Top 10)
            </div>
            <div className="card-body p-0">
              <table className="table table-hover mb-0">
                <thead>
                  <tr><th>Skill</th><th>Students</th><th>Avg Score</th><th>Avg Gap</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {(data?.skillPerformance || []).slice(0, 10).map((s) => (
                    <tr key={s.skillId}>
                      <td style={{ fontWeight: 600 }}>{s.skillName}</td>
                      <td><span className="badge text-bg-secondary">{s.count}</span></td>
                      <td style={{ color: s.avgScore >= 70 ? "var(--c-emerald)" : "var(--c-amber)", fontWeight: 600 }}>{s.avgScore}%</td>
                      <td style={{ color: s.avgGap > 30 ? "var(--c-rose)" : s.avgGap > 15 ? "var(--c-amber)" : "var(--c-emerald)", fontWeight: 600 }}>{s.avgGap}%</td>
                      <td>
                        <span className={`status-dot status-${s.avgGap > 30 ? "rejected" : s.avgGap > 15 ? "pending" : "accepted"}`}>
                          {s.avgGap > 30 ? "High Gap" : s.avgGap > 15 ? "Medium" : "Good"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!(data?.skillPerformance?.length) && (
                    <tr><td colSpan={5} className="text-center" style={{ color: "var(--text-3)", padding: "2rem" }}>No data yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-graph-up-arrow me-2" style={{ color: "var(--c-emerald)" }} />
              Analyses (Last 14 Days)
            </div>
            <div className="card-body">
              {progressOverTime.length === 0 ? (
                <div className="empty-state"><div className="empty-icon">📈</div><p>No activity in last 14 days</p></div>
              ) : (
                <BarChart
                  data={progressOverTime}
                  label=""
                  valueKey="count"
                  nameKey="_id"
                  colorFn={(_, i) => {
                    const colors = ["var(--c-purple)", "var(--c-indigo)", "var(--c-cyan)", "var(--c-emerald)"];
                    return colors[i % colors.length];
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Faculty Mentor Effectiveness */}
      {(data?.mentorEffectiveness || []).length > 0 && (
        <div className="card mb-4">
          <div className="card-header">
            <i className="bi bi-person-workspace me-2" style={{ color: "var(--c-purple)" }} />
            Faculty Mentor Effectiveness
          </div>
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead><tr><th>Faculty</th><th>Email</th><th>Total</th><th>Accepted</th><th>Rejected</th><th>Pending</th><th>Rate</th></tr></thead>
              <tbody>
                {data.mentorEffectiveness.map((f) => {
                  const rate = f.total > 0 ? Math.round((f.accepted / f.total) * 100) : 0;
                  return (
                    <tr key={f._id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, color: "#fff" }}>
                            {f.name?.charAt(0).toUpperCase()}
                          </div>
                          <strong>{f.name}</strong>
                        </div>
                      </td>
                      <td style={{ fontSize: "0.8rem", color: "var(--text-3)" }}>{f.email}</td>
                      <td><span className="badge text-bg-secondary">{f.total}</span></td>
                      <td style={{ color: "var(--c-emerald)", fontWeight: 600 }}>{f.accepted}</td>
                      <td style={{ color: "var(--c-rose)", fontWeight: 600 }}>{f.rejected}</td>
                      <td style={{ color: "var(--c-amber)", fontWeight: 600 }}>{f.pending}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <div className="gap-bar-wrap" style={{ width: 60 }}>
                            <div className="gap-bar gap-low" style={{ width: `${rate}%` }} />
                          </div>
                          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: rate >= 70 ? "var(--c-emerald)" : rate >= 40 ? "var(--c-amber)" : "var(--c-rose)" }}>{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
