/* =========================================================
   <ProtectedRoute role="admin"> ... </ProtectedRoute>
   Not logged in  → /login?next=<this page>
   Wrong role     → that user's own home
========================================================= */

import { Navigate, useLocation } from "react-router-dom";
import { useAuth, homeFor } from "../context/AuthContext";
import Spinner from "./Spinner";
import Message from "./Message";

export default function ProtectedRoute({ role, children }) {
  const { user, loading, serverDown } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (serverDown) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <Message type="error">Can't reach the server. Make sure the backend is running, then refresh.</Message>
      </main>
    );
  }

  if (!user) {
    let next = location.pathname + location.search;
    let roleParam = role === "invigilator" ? "role=invigilator&" : "";
    return <Navigate to={"/login?" + roleParam + "next=" + encodeURIComponent(next)} replace />;
  }

  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;

  return children;
}
