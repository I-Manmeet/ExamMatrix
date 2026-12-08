/* Reusable table: give it columns and rows.
   columns: [{ key, label, render?(row) }]   render is optional, otherwise row[key] is shown */

export default function DataTable({ columns, rows, rowKey, empty = "Nothing to show yet." }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{empty}</p>
    );
  }

  return (
    // wide tables scroll sideways on phones instead of breaking the layout
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-cream text-[11px] uppercase tracking-wide text-muted">
          <tr>
            {columns.map(function (col) {
              return <th key={col.key} className="whitespace-nowrap px-3 py-2 font-bold">{col.label}</th>;
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(function (row, i) {
            return (
              <tr key={rowKey ? rowKey(row, i) : i} className="border-t border-line">
                {columns.map(function (col) {
                  return (
                    <td key={col.key} className="px-3 py-2 align-top">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}