/* =========================================================
   LOGIN — port of login.html + login.js + login-role.js
   /login?role=invigilator opens the Invigilator tab.
   /login?expired=1&next=/admin/upload comes back after login.
========================================================= */

import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { useAuth, homeFor } from "../../context/AuthContext";
import AuthCard, { CardFooter } from "../../components/AuthCard";
import Field from "../../components/Field";
import PasswordInput from "../../components/PasswordInput";
import Message from "../../components/Message";
import { inputClass, primaryButton, linkClass } from "../../utils/ui";

const ROLES = {
  admin: {
    tab: "University admin",
    badge: "UNIVERSITY ADMIN",
    hero: "Log in to manage examinations & seating grids",
    label: "Admin email",
    placeholder: "admin@university.edu",
    autocomplete: "email"
  },
  invigilator: {
    tab: "Invigilator",
    badge: "INVIGILATOR",
    hero: "Log in to see your duties and mark attendance",
    label: "Invigilator ID",
    placeholder: "e.g. INV-0001-0007",
    autocomplete: "username"
  }
};

const EXPIRED_TEXT = "Your session ended (logins last 8 hours). Log in again with the same password.";

// only a page inside this app, e.g. "/invigilator/duty/EXM-0001-0001", never another website
function safeNext(next) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "";
  if (next.startsWith("/login")) return "";
  return next;
}

export default function Login() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading, login } = useAuth();
  const passwordRef = useRef(null);

  const role = ROLES[params.get("role")] ? params.get("role") : "admin";
  const r = ROLES[role];

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(params.get("expired") ? { ok: false, text: EXPIRED_TEXT } : null);

  // an email isn't an INV ID, so every tab switch starts clean
  useEffect(function () {
    setIdentifier("");
    setPassword("");
  }, [role]);

  function goTo(profile) {
    navigate(safeNext(params.get("next")) || homeFor(profile), { replace: true });
  }

  function switchRole(next) {
    if (next === role) return;   // clicking the open tab again keeps what you typed
    setMessage(null);
    let copy = new URLSearchParams(params);
    copy.set("role", next);
    copy.delete("expired");
    setParams(copy, { replace: true });
  }

  function handleTabKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    switchRole(role === "admin" ? "invigilator" : "admin");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;   // ignore double clicks

    let id = identifier.trim();
    if (role === "invigilator") { id = id.toUpperCase(); }   // inv-0001-0001 → INV-0001-0001

    if (!id || !password) {
      setMessage({ ok: false, text: role === "admin"
        ? "Please enter your email and password."
        : "Please enter your Invigilator ID and password." });
      return;
    }
    if (role === "admin" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(id)) {
      setMessage({ ok: false, text: "Enter a valid email." });
      return;
    }
    if (role === "invigilator" && !/^INV-\d{4}-\d{4}$/i.test(id)) {
      setMessage({ ok: false, text: "Invigilator IDs look like INV-0001-0007." });
      return;
    }

    setBusy(true);
    api("POST", "/auth/login", { role: role, identifier: id, password: password })
      .then(function (data) {
        setMessage({ ok: true, text: "✓ Logged in. Opening your dashboard..." });
        setTimeout(function () {
          login(data.token, data.user);
          goTo(data.user);
        }, 600);
      })
      .catch(function (err) {
        setMessage({ ok: false, text: err.message });
        setBusy(false);
        passwordRef.current?.select();
      });
  }

  // already logged in? skip the form
  if (!loading && user && !busy) {
    return <Navigate to={safeNext(params.get("next")) || homeFor(user)} replace />;
  }

  return (
    <AuthCard title="Welcome back" subtitle={r.hero} badge={r.badge}>
      {message && <Message id="message" type={message.ok ? "ok" : "error"}>{message.text}</Message>}

      <div className="mb-5 grid grid-cols-2 gap-1 rounded-[10px] border border-line bg-cream p-1" role="tablist" aria-label="Who is logging in">
        {Object.keys(ROLES).map(function (key) {
          let active = role === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              className={
                "cursor-pointer rounded-md px-2.5 py-2 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-brand " +
                (active ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink")
              }
              onClick={function () { switchRole(key); }}
              onKeyDown={handleTabKey}
            >
              {ROLES[key].tab}
            </button>
          );
        })}
      </div>

      <form noValidate onSubmit={handleSubmit}>
        <Field id="username" label={r.label}>
          <input
            type="text"
            id="username"
            className={inputClass}
            placeholder={r.placeholder}
            autoComplete={r.autocomplete}
            spellCheck="false"
            maxLength={254}
            value={identifier}
            onChange={function (e) { setIdentifier(e.target.value); }}
          />
        </Field>

        <Field id="password" label="Password">
          <PasswordInput
            key={role}
            ref={passwordRef}
            id="password"
            placeholder="Enter password"
            autoComplete="current-password"
            maxLength={128}
            value={password}
            onChange={function (e) { setPassword(e.target.value); }}
          />
        </Field>

        <div className="-mt-2 mb-4 text-right text-[12.5px]">
          {role === "admin"
            ? <Link to="/forgot-password" className={linkClass}>Forgot password?</Link>
            : <span className="font-medium text-muted">Forgot your password? Ask your exam admin.</span>}
        </div>

        <button type="submit" className={primaryButton + (busy ? " cursor-wait" : "")} disabled={busy}>
          {busy && <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true"></span>}
          {busy ? "Verifying..." : "Log in"}
        </button>
      </form>

      <CardFooter>
        {role === "admin" && (
          <span>New university? <Link to="/register" className={linkClass}>Register</Link><span className="mx-2 text-line">·</span></span>
        )}
        <Link to="/#lookup" className={linkClass}>🎓 Student Seat Finder</Link>
      </CardFooter>
    </AuthCard>
  );
}
