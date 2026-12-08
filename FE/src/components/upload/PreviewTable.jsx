/* Row-by-row preview of one checked file. Rows with problems are highlighted and listed below. */

const MAX_ROWS_SHOWN = 100;
const MAX_ERRORS_SHOWN = 50;

const BADGE = {
  new: "bg-brand-soft text-brand",
  update: "bg-gold-soft text-gold",
  error: "bg-danger-soft text-danger"
};

function cellText(value) {
  if (Array.isArray(value)) return value.join("; ");
  return value == null ? "" : String(value);
}

// result from the server: { rows: [{ rowNo, status, data, errors }], counts: { new, update, error } }
export default function PreviewTable({ label, result }) {
  const { rows, counts } = result;
  const shown = rows.slice(0, MAX_ROWS_SHOWN);
  const fields = [...new Set(shown.flatMap(function (r) { return Object.keys(r.data || {}); }))];
  const errorRows = rows.filter(function (r) { return r.status === "error"; });

  return (
    <>
      <p className="mb-3 text-sm text-muted">
        {label}: {counts.new} new, {counts.update} to update, {counts.error} with problems.
        {rows.length > MAX_ROWS_SHOWN && " Showing the first " + MAX_ROWS_SHOWN + " rows."}
      </p>

      {/* wide tables scroll sideways on phones instead of breaking the layout */}
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-cream text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {["Row", "Status"].concat(fields).map(function (name) {
                return <th key={name} className="whitespace-nowrap px-3 py-2 font-bold">{name}</th>;
              })}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr><td className="px-3 py-4 text-muted" colSpan={2 + fields.length}>No rows to show.</td></tr>
            )}
            {shown.map(function (r) {
              return (
                <tr key={r.rowNo} className={"border-t border-line " + (r.status === "error" ? "bg-danger-soft" : "")}>
                  <td className="px-3 py-2 font-mono">{r.rowNo}</td>
                  <td className="px-3 py-2">
                    <span className={"rounded-full px-2 py-0.5 text-[11px] font-bold uppercase " + BADGE[r.status]}>{r.status}</span>
                  </td>
                  {fields.map(function (f) {
                    return <td key={f} className="whitespace-nowrap px-3 py-2">{cellText((r.data || {})[f])}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {errorRows.length > 0 && (
        <div className="mt-3 rounded-lg border-l-3 border-danger bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger">
          <strong>Rows with problems</strong>
          <ul className="mt-1 list-disc pl-5">
            {errorRows.slice(0, MAX_ERRORS_SHOWN).map(function (r) {
              return <li key={r.rowNo}>Row {r.rowNo}: {(r.errors || []).join("; ")}</li>;
            })}
            {errorRows.length > MAX_ERRORS_SHOWN && <li>and {errorRows.length - MAX_ERRORS_SHOWN} more</li>}
          </ul>
        </div>
      )}
    </>
  );
}