/* Give one invigilator a new temporary password (the old page had this too) */

import { useState } from "react";
import { api } from "../../api/client";
import { inputClass } from "../../utils/ui";
import Message from "../Message";
import { card, cardLabel, smallPrimary } from "./uploadConfig";

const INV_FORMAT = /^INV-\d{4}-\d{4}$/;

export default function ResetInvigilatorPassword() {
  const [invId, setInvId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    let id = invId.trim().toUpperCase();
    setError("");
    setResult(null);
    if (!INV_FORMAT.test(id)) { setError("Invigilator IDs look like INV-0001-0007."); return; }
    if (!window.confirm("Give " + id + " a new password? Their old one stops working straight away.")) return;

    setBusy(true);
    api("POST", "/invigilators/" + encodeURIComponent(id) + "/reset-password")
      .then(function (r) { setResult(r); setInvId(""); })
      .catch(function (err) { setError(err.message); })
      .finally(function () { setBusy(false); });
  }

  return (
    <section className={card}>
      <p className={cardLabel}>Reset an invigilator's password</p>
      <p className="mb-3 text-sm text-muted">For someone who lost theirs. Their old password stops working straight away.</p>

      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={handleSubmit}>
        <input className={inputClass + " sm:max-w-xs"} placeholder="INV-0001-0007" autoComplete="off" maxLength={13}
          value={invId} onChange={function (e) { setInvId(e.target.value); }} />
        <button type="submit" className={smallPrimary} disabled={busy}>{busy ? "Resetting..." : "Reset password"}</button>
      </form>

      <div className="mt-3">
        {error && <Message type="error">{error}</Message>}
        {result && (
          <Message type="ok">
            {result.name} ({result.invId}) · new password: <span className="font-mono">{result.password}</span>.
            Shown only once. Give it to them privately.
          </Message>
        )}
      </div>
    </section>
  );
}