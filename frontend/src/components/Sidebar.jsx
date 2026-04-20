import { NavLink } from "react-router-dom";

function Item({ to, label, icon }) {
  return (
    <li className="nav-item">
      <NavLink className={({ isActive }) => `nav-link d-flex align-items-center gap-2 ${isActive ? "active fw-semibold" : ""}`} to={to} end>
        <i className={`bi ${icon}`} />
        <span>{label}</span>
      </NavLink>
    </li>
  );
}

export default function Sidebar({ role }) {
  const common = [{ to: "/", label: "Dashboard", icon: "bi-grid-1x2-fill" }];

  const student = [
    { to: "/student/assess", label: "Skills", icon: "bi-journal-code" },
    { to: "/student/progress", label: "Requests", icon: "bi-clipboard2-data" },
    { to: "/student/mentor-requests", label: "Mentor", icon: "bi-people-fill" },
  ];

  const faculty = [
    { to: "/faculty/expertise", label: "Skills", icon: "bi-journal-check" },
    { to: "/faculty/requests", label: "Requests", icon: "bi-inboxes-fill" },
  ];

  const admin = [
    { to: "/admin/skills", label: "Skills", icon: "bi-diagram-3-fill" },
    { to: "/admin/analytics", label: "Analytics", icon: "bi-bar-chart-fill" },
  ];

  const items = [
    ...common,
    ...(role === "student" ? student : []),
    ...(role === "faculty" ? faculty : []),
    ...(role === "admin" ? admin : []),
  ];

  return (
    <div className="bg-white border-end slg-sidebar">
      <div className="p-3 border-bottom">
        <div className="fw-semibold">Navigation</div>
        <div className="text-muted small text-capitalize">{role || "guest"}</div>
      </div>
      <ul className="nav nav-pills flex-column p-2 gap-1">{items.map((i) => <Item key={i.to} {...i} />)}</ul>
    </div>
  );
}

