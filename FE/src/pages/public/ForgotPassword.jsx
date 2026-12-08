/* =========================================================
   FORGOT PASSWORD — port of forgot-password.html + .js
========================================================= */

import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { EMAIL_PATTERN } from "../../utils/passwordRules";
import { inputClass, primaryButton, linkClass } from "../../utils/ui";
import AuthCard, { CardFooter } from "../../components/AuthCard";
import Field from "../../components/Field";
import Message from "../../components/Message";
import useCooldown from "../../hooks/useCooldown";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [coolingDown, startCooldown] = useCooldown(60000);

  function handleSubmit(event) {
    event.preventDefault();
    if (busy || coolingDown) return;
    if (!EMAIL_PATTERN.test(email.trim())) { setMessage({ ok: false, text: "Enter a valid email." }); return; }

    setBusy(true);
    api("POST", "/universities/forgot-password", { email: email.trim() })
      .then(function (data) {
        setMessage({ ok: true, text: data.message + " The link works for 30 minutes." });
        startCooldown();   // the server sends one per minute
      })
      .catch(function (err) { setMessage({ ok: false, text: err.message }); })
      .finally(function () { setBusy(false); });
  }

  return (
    <AuthCard title="Forgot password" subtitle="We'll email you a link to choose a new one">
      {message && <Message id="message" type={message.ok ? "ok" : "error"}>{message.text}</Message>}

      <form noValidate onSubmit={handleSubmit}>
        <Field id="email" label="Admin email">
          <input type="email" id="email" className={inputClass} placeholder="admin@university.edu" autoComplete="email" maxLength={254}
            value={email} onChange={function (e) { setEmail(e.target.value); }} />
        </Field>
        <button type="submit" className={primaryButton} disabled={busy || coolingDown}>
          {busy ? "Sending..." : coolingDown ? "Link sent" : "Send reset link"}
        </button>
      </form>

      <CardFooter>Remembered it? <Link to="/login" className={linkClass}>Log in</Link></CardFooter>
    </AuthCard>
  );
}
