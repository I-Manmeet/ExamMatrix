/* =========================================================
   SITE HEADER — the dark navbar shared by all three layouts
   <SiteHeader homeTo="/admin" links={[{ to, label, end }]} actions={<button/>} />
   On phones the links fold into a menu behind the ☰ button.
========================================================= */

import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo";

function linkStyle(active) {
  return "rounded-md px-3 py-2 text-sm font-medium transition " +
    (active ? "bg-white/10 text-white" : "text-[#b5c2bd] hover:text-white");
}

function HeaderLink({ link }) {
  // links like "/#lookup" point into the home page, so they're never "active"
  if (link.to.includes("#")) {
    return <Link to={link.to} className={linkStyle(false)}>{link.label}</Link>;
  }
  return (
    <NavLink to={link.to} end={link.end} className={function ({ isActive }) { return linkStyle(isActive); }}>
      {link.label}
    </NavLink>
  );
}

export default function SiteHeader({ homeTo, links, actions }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // close the phone menu after following a link
  useEffect(function () { setMenuOpen(false); }, [location.pathname, location.hash]);

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-white/10 bg-ink text-white">
      <div className="mx-auto flex h-17 max-w-6xl items-center justify-between gap-6 px-6">
        <Link to={homeTo} aria-label="ExamMatrix home"><Logo /></Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map(function (link) { return <HeaderLink key={link.to} link={link} />; })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">{actions}</div>

        <button
          type="button"
          className="grid size-10 cursor-pointer place-items-center rounded-md text-xl hover:bg-white/10 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={function () { setMenuOpen(!menuOpen); }}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="animate-rise border-t border-white/10 bg-ink px-6 pb-6 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Main">
            {links.map(function (link) { return <HeaderLink key={link.to} link={link} />; })}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-3">{actions}</div>
        </div>
      )}
    </header>
  );
}
