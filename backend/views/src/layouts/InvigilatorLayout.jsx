/* invigilator navbar + footer (port of inv-header.html + inv-shell.js) */

import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SiteHeader from "../components/SiteHeader";
import Footer from "../components/Footer";
import { navGhostButton } from "../utils/ui";

const LINKS = [
  { to: "/invigilator", label: "My Duties", end: true }
];

export default function InvigilatorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login?role=invigilator");
  }

  return (
    <>
      <SiteHeader
        homeTo="/invigilator"
        links={LINKS}
        actions={
          <>
            <span className="font-mono text-sm text-[#b5c2bd]">{user.name} · {user.invId}</span>
            <button type="button" className={navGhostButton + " cursor-pointer"} onClick={handleLogout}>Log out</button>
          </>
        }
      />

      <Outlet />

      <Footer />
    </>
  );
}
