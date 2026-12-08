/* After saving: what was added/updated, and new invigilator passwords (shown once) */

import Message from "../Message";
import { DATASETS, LABELS, card, cardLabel, smallPrimary, smallGhost } from "./uploadConfig";

// Excel runs cells starting with = + - @ as formulas, so those get a ' in front
function csvCell(value) {
  let text = String(value == null ? "" : value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export default function UploadResult({ saved, credentials, onCredentialsDone }) {
  const lines = saved
    ? DATASETS.filter(function (t) { return saved[t]; }).map(function (t) {
        let s = saved[t];
        return LABELS[t] + ": " + s.added + " added, " + s.updated + " updated" + (s.skipped ? ", " + s.skipped + " skipped" : "");
      })
    : [];

  function handleDownload() {
    let rows = ["INV ID,Name,Email,Temporary password"].concat(
      credentials.map(function (c) { return [c.invId, c.name, c.email, c.password].map(csvCell).join(","); })
    );
    let url = URL.createObjectURL(new Blob([rows.join("\n") + "\n"], { type: "text/csv" }));
    let link = document.createElement("a");
    link.href = url;
    link.download = "invigilator-logins.csv";
    link.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function handleDone() {
    if (window.confirm("Have you saved the passwords? They can't be shown again.")) onCredentialsDone();
  }

  return (
    <>
      {lines.length > 0 && <Message type="ok">Saved. {lines.join(" · ")}</Message>}

      {credentials && (
        <section className={card}>
          <p className={cardLabel}>3 · New invigilator logins</p>
          <div className="mb-4 rounded-lg border-l-3 border-gold bg-gold-soft px-3.5 py-2.5 text-[13px]">
            <strong>These passwords are shown only once.</strong> Download them now and give each invigilator
            their own login privately. Only a scrambled version is saved, so nobody can see them again.
          </div>

          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-cream text-[11px] uppercase tracking-wide text-muted">
                <tr>
                  {["INV ID", "Name", "Email", "Temporary password"].map(function (h) {
                    return <th key={h} className="whitespace-nowrap px-3 py-2 font-bold">{h}</th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {credentials.map(function (c) {
                  return (
                    <tr key={c.invId} className="border-t border-line">
                      <td className="px-3 py-2 font-mono">{c.invId}</td>
                      <td className="px-3 py-2">{c.name}</td>
                      <td className="px-3 py-2">{c.email}</td>
                      <td className="px-3 py-2 font-mono font-semibold">{c.password}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={smallGhost} onClick={handleDone}>I've saved them</button>
            <button type="button" className={smallPrimary} onClick={handleDownload}>↓ Download CSV</button>
          </div>
        </section>
      )}
    </>
  );
}