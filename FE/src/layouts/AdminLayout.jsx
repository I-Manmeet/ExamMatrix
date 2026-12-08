/* logged-in admin navbar + footer (port of app-header.html + app-shell.js)
   ProtectedRoute has already checked the login, so user is always set here.
   Seating, Assign and Report need an exam, so they're opened from the
   dashboard's exam rows instead of the navbar. */

import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SiteHeader from "../components/SiteHeader";
import Footer from "../components/Footer";
import { navGhostButton } from "../utils/ui";

const LINKS = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/upload", label: "Upload" },
  { to: "/admin/exams/new", label: "Create" },
  { to: "/admin/timetable", label: "Timetable" }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <SiteHeader
        homeTo="/admin"
        links={LINKS}
        actions={
          <>
            <span className="font-mono text-sm text-[#b5c2bd]">{user.name} · {user.university}</span>
            <button type="button" className={navGhostButton + " cursor-pointer"} onClick={handleLogout}>Log out</button>
          </>
        }
      />

      <Outlet />

      <Footer />
    </>
  );
}
