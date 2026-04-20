import { NavLink } from "react-router-dom";

const navConfig = {
  student: [
    { to: "/", label: "Dashboard", icon: "bi-grid-1x2-fill" },
    { to: "/student/skills", label: "Skill Analysis", icon: "bi-lightning-charge-fill" },
    { to: "/student/mentors", label: "Find Mentors", icon: "bi-people-fill" },
    { to: "/student/mentor-requests", label: "My Requests", icon: "bi-envelope-check-fill" },
  ],
  faculty: [
    { to: "/", label: "Dashboard", icon: "bi-grid-1x2-fill" },
    { to: "/faculty/requests", label: "Student Requests", icon: "bi-inboxes-fill" },
  ],
  admin: [
    { to: "/", label: "Dashboard", icon: "bi-grid-1x2-fill" },
    { to: "/admin/faculty", label: "Faculty & Users", icon: "bi-person-badge-fill" },
    { to: "/admin/courses", label: "Courses & Skills", icon: "bi-journal-bookmark-fill" },
    { to: "/admin/analytics", label: "Analytics", icon: "bi-bar-chart-line-fill" },
  ],
};

function NavItem({ to, label, icon }) {
  return (
    <li className="slg-nav-item">
      <NavLink
        to={to}
        end={to === "/"}
        className={({ isActive }) => `slg-nav-link${isActive ? " active" : ""}`}
      >
        <i className={`bi ${icon} nav-icon`} />
        <span>{label}</span>
      </NavLink>
    </li>
  );
}

export default function Sidebar({ role }) {
  const items = navConfig[role] || [{ to: "/", label: "Dashboard", icon: "bi-grid-1x2-fill" }];

  return (
    <div className="slg-sidebar">
      <div className="slg-sidebar-brand">
        <div className="brand-label">SLOGIT</div>
        <div className="role-badge">{role || "guest"}</div>
      </div>
      <ul className="slg-nav list-unstyled mb-0">
        {items.map((i) => (
          <NavItem key={i.to} {...i} />
        ))}
      </ul>
    </div>
  );
}
