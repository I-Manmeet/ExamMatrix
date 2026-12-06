/* One row per dataset: choose or drop a file, get the template, download what's saved */

import { useState } from "react";
import { download, http } from "../../api/client";
import { LABELS, COLUMNS } from "./uploadConfig";

export default function FilePicker({ type, number, file, disabled, onChoose, onError }) {
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);

  function handlePick(event) {
    if (event.target.files[0]) onChoose(type, event.target.files[0]);
    event.target.value = "";   // lets the same file be picked again
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    if (event.dataTransfer.files.length !== 1) { onError("Drop one file at a time onto its row."); return; }
    onChoose(type, event.dataTransfer.files[0]);
  }

  // export needs the login token, so it goes through the shared download helper
  function handleExport() {
    setExporting(true);
    download("/uploads/" + type + "/export", type + "-saved.csv")
      .catch(function (err) { onError(err.message); })
      .finally(function () { setExporting(false); });
  }

  // templates are public, so a plain link downloads them directly
  const templateUrl = http.defaults.baseURL + "/uploads/" + type + "/template";

  return (
    <div
      onDragOver={function (e) { e.preventDefault(); setDragging(true); }}
      onDragLeave={function () { setDragging(false); }}
      onDrop={handleDrop}
      className={"flex flex-col gap-3 px-2 py-3.5 sm:flex-row sm:items-center " + (dragging ? "rounded-lg bg-brand-tint" : "")}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
        {number}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{LABELS[type]}</p>
        <p className="font-mono text-xs text-muted">{COLUMNS[type]}</p>
      </div>

      <span className={"truncate text-[13px] sm:w-48 " + (file ? "font-semibold text-brand" : "text-muted")}>
        {file ? file.name : "No file chosen"}
      </span>

      <div className="flex flex-wrap items-center gap-3 text-[13px]">
        <label className={"cursor-pointer rounded-lg border border-line px-3 py-1.5 font-semibold hover:border-brand " +
          (disabled ? "pointer-events-none opacity-60" : "")}>
          Choose
          <input type="file" accept=".csv,.xlsx,.xls,.json" hidden disabled={disabled} onChange={handlePick} />
        </label>
        <a href={templateUrl} className="font-semibold text-brand hover:underline">Template</a>
        <button type="button" className="font-semibold text-brand hover:underline disabled:opacity-60"
          disabled={exporting} onClick={handleExport}>
          {exporting ? "Downloading..." : "Download saved"}
        </button>
        {file && (
          <button type="button" className="font-semibold text-danger hover:underline" disabled={disabled}
            onClick={function () { onChoose(type, null); }}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}