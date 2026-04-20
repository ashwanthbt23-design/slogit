import { Navigate, Outlet } from "react-router-dom";

export default function RoleRoute({ user, allowed }) {
  if (!user) return <Navigate to="/login" replace />;
  if (!allowed.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

