import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { listMentors, requestMentor } from "../../services/studentService";
import { listSkills } from "../../services/skillService";

function MentorAvatar({ name }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <div className="mentor-avatar">
      {initials}
    </div>
  );
}

export default function StudentMentorsPage() {
  const [mentors, setMentors] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterSkill, setFilterSkill] = useState("");

  // Modal state
  const [requestModal, setRequestModal] = useState(null); // {mentor}
  const [requestSkillId, setRequestSkillId] = useState("");
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    Promise.all([listMentors(), listSkills()])
      .then(([mData, sData]) => {
        setMentors(mData.mentors || []);
        setSkills(sData.skills || []);
      })
      .catch(() => toast.error("Failed to load mentors"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = mentors.filter((m) => {
    const nameMatch = m.name.toLowerCase().includes(search.toLowerCase());
    const skillMatch = !filterSkill || (m.expertise || []).some((e) => e._id === filterSkill);
    return nameMatch && skillMatch;
  });

  async function handleRequest() {
    if (!requestSkillId) return toast.error("Select a skill to request mentorship for");
    try {
      setRequesting(true);
      await requestMentor({ skillId: requestSkillId, facultyId: requestModal.mentor._id });
      toast.success("Mentor request sent!");
      setRequestModal(null);
      setRequestSkillId("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Request failed");
    } finally {
      setRequesting(false);
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-people-fill text-white" /></div>
            Find a Mentor
          </h1>
          <div className="page-subtitle">Browse faculty mentors by expertise and send a request</div>
        </div>
      </div>

      {/* Filters */}
      <div className="row g-2 mb-4">
        <div className="col-12 col-md-6">
          <div className="search-wrap">
            <i className="bi bi-search" />
            <input
              type="text"
              className="form-control"
              placeholder="Search by mentor name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="col-12 col-md-4">
          <select
            className="form-select"
            value={filterSkill}
            onChange={(e) => setFilterSkill(e.target.value)}
          >
            <option value="">All Skills / Domains</option>
            {skills.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>
        </div>
        {(search || filterSkill) && (
          <div className="col-auto">
            <button className="btn btn-outline-secondary" onClick={() => { setSearch(""); setFilterSkill(""); }}>
              <i className="bi bi-x-circle me-1" />Clear
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="slg-spinner"><div className="spinner-border" /><span>Loading mentors…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👩‍🏫</div>
          <h6 style={{ color: "var(--text-2)" }}>No mentors found</h6>
          <p>{search || filterSkill ? "Try adjusting your filters." : "No faculty mentors are available yet."}</p>
        </div>
      ) : (
        <div className="row g-3">
          {filtered.map((mentor) => (
            <div key={mentor._id} className="col-12 col-sm-6 col-lg-4">
              <div className="mentor-card">
                <MentorAvatar name={mentor.name} />

                <h6 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.25rem", color: "var(--text-1)" }}>
                  {mentor.name}
                </h6>
                <div style={{ fontSize: "0.78rem", color: "var(--text-3)", marginBottom: "1rem" }}>
                  <i className="bi bi-envelope me-1" />{mentor.email}
                </div>

                {/* Expertise badges */}
                {(mentor.expertise || []).length > 0 ? (
                  <div className="d-flex flex-wrap gap-1 justify-content-center mb-3">
                    {mentor.expertise.map((skill) => (
                      <span key={skill._id} className="badge text-bg-primary">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mb-3" style={{ fontSize: "0.78rem", color: "var(--text-3)" }}>
                    No expertise listed
                  </div>
                )}

                <button
                  className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
                  onClick={() => {
                    setRequestModal({ mentor });
                    setRequestSkillId(mentor.expertise?.[0]?._id || "");
                  }}
                >
                  <i className="bi bi-send-fill" /> Request Mentor
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Modal */}
      {requestModal && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && setRequestModal(null)}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-send-fill me-2 text-purple" />
                  Request {requestModal.mentor.name}
                </h5>
                <button className="btn-close" onClick={() => setRequestModal(null)} />
              </div>
              <div className="modal-body">
                <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
                  <MentorAvatar name={requestModal.mentor.name} />
                  <div style={{ fontWeight: 700 }}>{requestModal.mentor.name}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-3)" }}>
                    Expertise: {(requestModal.mentor.expertise || []).map((e) => e.name).join(", ") || "General"}
                  </div>
                </div>
                <div>
                  <label className="form-label">Select Skill to Request Mentorship For</label>
                  <select
                    className="form-select"
                    value={requestSkillId}
                    onChange={(e) => setRequestSkillId(e.target.value)}
                  >
                    <option value="">Choose a skill…</option>
                    {/* Prefer mentor's expertise skills */}
                    {(requestModal.mentor.expertise || []).length > 0 ? (
                      requestModal.mentor.expertise.map((s) => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))
                    ) : (
                      skills.map((s) => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))
                    )}
                  </select>
                </div>
                <div className="alert alert-info mt-3 mb-0">
                  <i className="bi bi-info-circle me-1" />
                  The mentor will be notified and can accept or decline your request.
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setRequestModal(null)}>Cancel</button>
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleRequest} disabled={requesting}>
                  {requesting ? <><span className="spinner-border spinner-border-sm" /> Sending…</> : <><i className="bi bi-send-fill" /> Send Request</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
