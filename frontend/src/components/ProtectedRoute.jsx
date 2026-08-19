import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Guards a route two ways:
//   1. No `roles` prop  -> just requires being logged in.
//   2. `roles={["ADMIN"]}` -> requires being logged in AND having
//      one of the listed roles, otherwise redirects to /unauthorized.
//
// This is what stops a STUDENT account from ever reaching
// /admin/dashboard, and vice versa, even by typing the URL directly.
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <p className="font-mono text-sm text-charcoal-60">Loading…</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
