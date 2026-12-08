/* =========================================================
   VERIFY EMAIL — port of verify-email.html + verify-email.js
   Reads ?token= from the link. The server then creates the
   university and returns its UNI- ID. The check needs this
   page's script to run, so an email app's link scanner
   can't verify by accident.
========================================================= */

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { cleanToken, EMAIL_PATTERN } from "../../utils/passwordRules";
import { inputClass, primaryButton, linkClass, helpText } from "../../utils/ui";
import AuthCard, { CardFooter, SuccessIcon } from "../../components/AuthCard";
import Field from "../../components/Field";
import Message from "../../components/Message";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  // "checking" → "done" (show the ID) or "failed" (show the resend form)
  const [status, setStatus] = useState("checking");
  const [universityId, setUniversityId] = useState("");
  const [message, setMessage] = useState(null);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [copyLabel, setCopyLabel] = useState("Copy");
  const sent = useRef(false);
  const idRef = useRef(null);

  function fail(text) {
    setStatus("failed");
    setMessage({ ok: false, text: text });
  }

  useEffect(function () {
    // a link can only be used once; React runs effects twice in dev, so send it once
    if (sent.current) return;
    sent.current = true;

    let token = cleanToken(params.get("token"));
    if (!token) { fail("This verification link is missing or broken."); return; }

    api("POST", "/universities/verify-email", { token: token })
      .then(function (data) {
        setUniversityId(data.universityId);
        setStatus("done");
        // remove the code from the address bar so a refresh doesn't reuse it
        navigate("/verify-email", { replace: true });
      })
      .catch(function (err) {
        fail(err.message + ". If you've already verified, check your email for your ID and log in.");
      });
  }, [params, navigate]);

  // copy the ID; if the browser blocks it, select the text so it can be copied by hand
  function copyId() {
    function selectId() {
      let range = document.createRange();
      range.selectNodeContents(idRef.current);
      let selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCopyLabel("Press Cmd+C");
    }

    if (!navigator.clipboard) { selectId(); return; }
    navigator.clipboard.writeText(universityId)
      .then(function () {
        setCopyLabel("Copied");
        setTimeout(function () { setCopyLabel("Copy"); }, 1500);
      })
      .catch(selectId);
  }

  function handleResend(event) {
    event.preventDefault();
    if (sending) return;
    if (!EMAIL_PATTERN.test(email.trim())) { setMessage({ ok: false, text: "Enter a valid email." }); return; }

    setSending(true);
    api("POST", "/universities/resend-verification", { email: email.trim() })
      .then(function (data) { setMessage({ ok: true, text: data.message }); })
      .catch(function (err) { setMessage({ ok: false, text: err.message }); })
      .finally(function () { setSending(false); });
  }

  return (
    <AuthCard title="Verify your email" subtitle="Confirm your ExamMatrix admin email">
      {message && <Message id="message" type={message.ok ? "ok" : "error"}>{message.text}</Message>}

      {status === "checking" && (
        <p className="flex items-center justify-center gap-2.5 py-2 text-sm text-ink/75">
          <span className="size-4 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-hidden="true"></span>
          Checking your link...
        </p>
      )}

      {status === "done" && (
        <div className="animate-rise">
          <SuccessIcon>✓</SuccessIcon>
          <h3 className="mb-4 text-center font-serif text-[21px] font-semibold">University registered</h3>
          <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Your University ID</p>
          <div className="mb-3.5 flex items-center justify-between gap-2.5 rounded-[10px] border border-dashed border-brand bg-brand-tint px-3.5 py-3">
            <span ref={idRef} className="font-mono text-xl font-bold tracking-wide text-brand">{universityId}</span>
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink/80 transition hover:border-brand hover:text-brand"
              onClick={copyId}
            >
              {copyLabel}
            </button>
          </div>
          <p className={helpText + " text-center"}>Save this ID. Students use it in Find My Seat. We've also emailed it to you.</p>
          <Link to="/login" className={primaryButton}>Go to login</Link>
        </div>
      )}

      {status === "failed" && (
        <form noValidate onSubmit={handleResend}>
          <p className={helpText}>Enter your admin email and we'll send a new link.</p>
          <Field id="email" label="Admin email">
            <input type="email" id="email" className={inputClass} placeholder="admin@university.edu" autoComplete="email" maxLength={254}
              value={email} onChange={function (e) { setEmail(e.target.value); }} />
          </Field>
          <button type="submit" className={primaryButton} disabled={sending}>
            {sending ? "Sending..." : "Send new link"}
          </button>
        </form>
      )}

      {status !== "done" && (
        <CardFooter>Already verified? <Link to="/login" className={linkClass}>Log in</Link></CardFooter>
      )}
    </AuthCard>
  );
}
