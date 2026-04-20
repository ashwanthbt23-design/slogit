import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { getAnalytics } from "../../services/adminService";

import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function AdminAnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  async function load() {
    try {
      setLoading(true);
      const res = await getAnalytics();
      setData(res);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const gapChart = useMemo(() => {
    const buckets = data?.gapBuckets || [];
    const labels = buckets.map((b) => (typeof b._id === "number" ? `${b._id}%+` : String(b._id)));
    const counts = buckets.map((b) => b.count);
    return {
      labels,
      datasets: [{ label: "Students", data: counts, backgroundColor: "rgba(13,110,253,0.6)" }],
    };
  }, [data]);

  const mentorChart = useMemo(() => {
    const eff = data?.mentorEffectiveness || [];
    const map = new Map(eff.map((x) => [x._id, x.count]));
    const accepted = map.get("accepted") || 0;
    const rejected = map.get("rejected") || 0;
    return {
      labels: ["Accepted", "Rejected"],
      datasets: [{ data: [accepted, rejected], backgroundColor: ["rgba(25,135,84,0.7)", "rgba(220,53,69,0.7)"] }],
    };
  }, [data]);

  return (
    <div className="p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Analytics Dashboard</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>
          Refresh
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : !data ? (
        <div className="alert alert-warning mb-0">No analytics data available.</div>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="text-muted">Skills</div>
                  <div className="display-6 mb-0">{data.totals?.skillCount ?? 0}</div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="text-muted">Progress Records</div>
                  <div className="display-6 mb-0">{data.totals?.progressCount ?? 0}</div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="text-muted">Mentor Requests</div>
                  <div className="display-6 mb-0">{data.totals?.requestCount ?? 0}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-7">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="mb-3">Gap Distribution</h5>
                  <Bar data={gapChart} />

                  <div className="mt-4">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <div className="fw-semibold">Bucket breakdown</div>
                      <div className="text-muted small">{(data?.gapBuckets || []).length} buckets</div>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Gap bucket</th>
                            <th className="text-end">Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(data?.gapBuckets || []).map((b, idx) => (
                            <tr key={idx}>
                              <td>{typeof b._id === "number" ? `${b._id}%` : String(b._id)}</td>
                              <td className="text-end">{b.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="mb-3">Mentor Effectiveness</h5>
                  <Doughnut data={mentorChart} />
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="mb-3">Skill Performance (Top)</h5>
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Skill</th>
                          <th>Avg Score</th>
                          <th>Avg Gap</th>
                          <th>Records</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data.skillPerformance || []).map((s) => (
                          <tr key={String(s.skillId)}>
                            <td>{s.skillName}</td>
                            <td>{s.avgScore}%</td>
                            <td>{s.avgGap}%</td>
                            <td>{s.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

