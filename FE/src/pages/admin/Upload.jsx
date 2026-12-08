/* =========================================================
   UPLOAD — port of upload.html + upload.js
   Choose files (one per dataset) → check → save.
   One "step" state drives the page:
   pick → checking → preview → saving → done
========================================================= */

import { useEffect, useState } from "react";
import { api, upload } from "../../api/client";
import Message from "../../components/Message";
import Spinner from "../../components/Spinner";
import FilePicker from "../../components/upload/FilePicker";
import PreviewTable from "../../components/upload/PreviewTable";
import UploadResult from "../../components/upload/UploadResult";
import ResetInvigilatorPassword from "../../components/upload/ResetInvigilatorPassword";
import { DATASETS, LABELS, fileProblem, card, cardLabel, smallPrimary, smallGhost } from "../../components/upload/uploadConfig";

export default function Upload() {
  const [counts, setCounts] = useState(null);         // saved so far, per dataset
  const [statusError, setStatusError] = useState("");
  const [refresh, setRefresh] = useState(0);          // bump to reload the counts

  const [files, setFiles] = useState({});             // dataset → File
  const [step, setStep] = useState("pick");
  const [results, setResults] = useState(null);       // preview reply, per dataset
  const [activeTab, setActiveTab] = useState(null);
  const [saved, setSaved] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const [message, setMessage] = useState(null);       // { ok, text }

  // saved counts: on load, and again after every save
  useEffect(function () {
    api("GET", "/uploads/status")
      .then(function (data) { setCounts(data); setStatusError(""); })
      .catch(function (err) { setStatusError(err.message); });
  }, [refresh]);

  // warn before leaving while files are chosen or passwords are on screen
  const hasUnsaved = Object.keys(files).length > 0 || Boolean(credentials);
  useEffect(function () {
    if (!hasUnsaved) return;
    function warn(event) { event.preventDefault(); }
    window.addEventListener("beforeunload", warn);
    return function () { window.removeEventListener("beforeunload", warn); };
  }, [hasUnsaved]);

  const chosenCount = Object.keys(files).length;
  const busy = step === "checking" || step === "saving";
  const checkedTypes = results ? DATASETS.filter(function (t) { return results[t]; }) : [];
  const errorCount = checkedTypes.reduce(function (n, t) { return n + results[t].counts.error; }, 0);

  // any change to the chosen files means the last check no longer counts
  function chooseFile(type, file) {
    let problem = file ? fileProblem(file) : "";
    if (problem) { setMessage({ ok: false, text: LABELS[type] + ": " + problem }); return; }

    setFiles(function (prev) {
      let next = { ...prev };
      if (file) next[type] = file;
      else delete next[type];
      return next;
    });
    setResults(null);
    setSaved(null);
    setMessage(null);
    setStep("pick");
  }

  function filesForm() {
    let body = new FormData();
    DATASETS.forEach(function (type) { if (files[type]) body.append(type, files[type]); });
    return body;
  }

  function handleCheck() {
    if (busy || chosenCount === 0) return;
    setMessage(null);
    setStep("checking");
    upload("/uploads/all/preview", filesForm())
      .then(function (data) {
        let types = DATASETS.filter(function (t) { return data.files[t]; });
        let problems = types.reduce(function (n, t) { return n + data.files[t].counts.error; }, 0);
        setResults(data.files);
        setActiveTab(types.find(function (t) { return data.files[t].counts.error; }) || types[0]);
        setStep("preview");
        setMessage(problems
          ? { ok: false, text: problems + " row(s) have problems. Fix them in the file, then check again." }
          : { ok: true, text: "Everything looks good. Check the rows and save." });
      })
      .catch(function (err) {
        setStep("pick");
        setMessage({ ok: false, text: err.message });
      });
  }

  function handleCancel() {
    setResults(null);
    setMessage(null);
    setStep("pick");
  }

  function handleSave() {
    if (step !== "preview" || errorCount > 0) return;
    if (!window.confirm("Save all checked files?")) return;

    setStep("saving");
    upload("/uploads/all/confirm", filesForm())
      .then(function (data) {
        let inv = data.saved.invigilators;
        if (inv && inv.credentials && inv.credentials.length) setCredentials(inv.credentials);
        setSaved(data.saved);
        setFiles({});
        setResults(null);
        setMessage(null);
        setStep("done");
      })
      .catch(function (err) {
        // files are saved one after another, so earlier ones may already be in
        setStep("preview");
        setMessage({ ok: false, text: err.message + " Anything saved before this stays saved; you can safely save again." });
      })
      .finally(function () { setRefresh(function (n) { return n + 1; }); });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-[28px] font-semibold">Upload data</h1>
      <p className="mb-6 text-sm text-muted">
        Choose one file per row (or only the ones you want to change), check them, then save.
        Nothing is saved until you click Save all.
      </p>

      {/* what's already saved */}
      {statusError && <Message type="error">{statusError}</Message>}
      {!counts && !statusError && <Spinner text="Loading saved data..." />}
      {counts && (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {DATASETS.map(function (type) {
            return (
              <div key={type} className="animate-rise rounded-xl border border-line bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{LABELS[type]}</p>
                <p className="mt-1 font-serif text-[26px] font-semibold">{counts[type] || 0}</p>
                <p className="text-xs text-muted">{counts[type] ? "saved" : "nothing saved yet"}</p>
              </div>
            );
          })}
        </div>
      )}

      {message && <Message type={message.ok ? "ok" : "error"}>{message.text}</Message>}
      <UploadResult saved={step === "done" ? saved : null} credentials={credentials}
        onCredentialsDone={function () { setCredentials(null); }} />

      {/* step 1: choose files */}
      <section className={card}>
        <p className={cardLabel}>1 · Choose your files</p>
        <div className="divide-y divide-line">
          {DATASETS.map(function (type, i) {
            return (
              <FilePicker key={type} type={type} number={i + 1} file={files[type]} disabled={busy}
                onChoose={chooseFile} onError={function (text) { setMessage({ ok: false, text: text }); }} />
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">
          CSV, Excel or JSON · max 5 MB each · the first line must be the column names.
          <strong> Template</strong> = empty file with the columns. <strong>Download saved</strong> = what's already saved, to edit and upload again.
        </p>
        <div className="mt-4 flex justify-end">
          <button type="button" className={smallPrimary} disabled={chosenCount === 0 || busy || step === "preview"} onClick={handleCheck}>
            {step === "checking" ? "Checking..." : "Check files →"}
          </button>
        </div>
      </section>

      {/* step 2: check the rows */}
      {results && (step === "preview" || step === "saving") && (
        <section className={card}>
          <p className={cardLabel}>2 · Check the rows</p>

          <div className="mb-3 flex flex-wrap gap-2" role="tablist">
            {checkedTypes.map(function (type) {
              let c = results[type].counts;
              let active = type === activeTab;
              return (
                <button key={type} type="button" role="tab" aria-selected={active}
                  onClick={function () { setActiveTab(type); }}
                  className={"rounded-full border px-3 py-1 text-[13px] font-semibold transition " +
                    (active ? "border-brand bg-brand text-white" : c.error ? "border-danger text-danger" : "border-line text-ink hover:border-brand")}>
                  {LABELS[type]} · {c.new + c.update} ok{c.error ? " · " + c.error + " with problems" : ""}
                </button>
              );
            })}
          </div>

          <PreviewTable label={LABELS[activeTab]} result={results[activeTab]} />

          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={smallGhost} disabled={busy} onClick={handleCancel}>Cancel</button>
            <button type="button" className={smallPrimary} disabled={busy || errorCount > 0} onClick={handleSave}>
              {step === "saving" ? "Saving..." : "Save all →"}
            </button>
          </div>
        </section>
      )}

      <ResetInvigilatorPassword />
    </div>
  );
}