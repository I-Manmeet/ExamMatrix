/* public navbar + footer (port of header.html + footer.html) */

import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import Footer from "../components/Footer";
import { navGhostButton, navPrimaryButton } from "../utils/ui";

const LINKS = [
  { to: "/#hero", label: "Home" },
  { to: "/#lookup", label: "Find my seat" },
  { to: "/#features", label: "Features" },
  { to: "/#workflow", label: "How it works" },
  { to: "/#developers", label: "Team" }
];

export default function PublicLayout() {
  const location = useLocation();

  // links like /#lookup: scroll to that section once the page has rendered
  useEffect(function () {
    if (!location.hash) { window.scrollTo(0, 0); return; }
    let target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }, [location.pathname, location.hash]);

  return (
    <>
      <SiteHeader
        homeTo="/#top"
        links={LINKS}
        actions={
          <>
            <Link to="/login" className={navGhostButton}>Log in</Link>
            <Link to="/register" className={navPrimaryButton}>Get started</Link>
          </>
        }
      />

      <Outlet />

      <Footer />
    </>
  );
}
