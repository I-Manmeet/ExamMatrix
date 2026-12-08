/* =========================================================
   SEAT GRID — shared by Seating (admin) and Hall Duty (invigilator)
   grid           rows of seats; each seat is { roll, code } or null (empty)
   colorFor       (code) => colour for that subject
   highlightRoll  roll number to highlight (other seats fade)
   onSeatClick    optional (seat, row, col); when given, seats become buttons
   markOf         optional (seat) => "present" | "absent" | undefined
========================================================= */

import { useEffect, useRef } from "react";

const MARK = {
  present: { text: "✓", className: "bg-white text-brand" },
  absent: { text: "A", className: "bg-danger text-white" }
};

export default function SeatGrid({ grid, colorFor, highlightRoll = "", onSeatClick, markOf }) {
  const matchRef = useRef(null);
  const query = highlightRoll.trim().toLowerCase();
  const cols = grid.length ? grid[0].length : 0;

  // bring the highlighted seat into view
  useEffect(function () {
    if (query && matchRef.current) matchRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [query]);

  if (!cols) return <p className="text-sm text-muted">This hall has no seats.</p>;

  return (
    // big halls scroll sideways on phones instead of squeezing
    <div className="overflow-x-auto pb-1">
      <div style={{ minWidth: cols * 72 }}>
        <div className="mb-4 rounded-lg bg-ink py-2 text-center text-[9px] font-extrabold tracking-[0.2em] text-white">
          ↑ FRONT ↑
        </div>

        <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(" + cols + ", minmax(64px, 1fr))" }}>
          {grid.map(function (row, r) {
            return row.map(function (seat, c) {
              const place = "Row " + (r + 1) + ", seat " + (c + 1);

              if (!seat) {
                return (
                  <div key={r + "-" + c} title={place + " · empty"}
                    className="min-h-14 rounded-lg border border-dashed border-line bg-cream" />
                );
              }

              const roll = String(seat.roll || "");
              const isMatch = query !== "" && roll.toLowerCase() === query;
              const dimmed = query !== "" && !isMatch;
              const mark = markOf ? MARK[markOf(seat)] : null;
              const Tag = onSeatClick ? "button" : "div";

              return (
                <Tag
                  key={r + "-" + c}
                  ref={isMatch ? matchRef : undefined}
                  type={onSeatClick ? "button" : undefined}
                  onClick={onSeatClick ? function () { onSeatClick(seat, r, c); } : undefined}
                  title={roll + " · " + seat.code + " · " + place}
                  aria-label={roll + ", " + seat.code + ", " + place}
                  style={{
                    backgroundColor: colorFor(seat.code),
                    opacity: dimmed ? 0.25 : 1,
                    WebkitPrintColorAdjust: "exact",
                    printColorAdjust: "exact"
                  }}
                  className={
                    "relative flex min-h-14 flex-col items-center justify-center rounded-lg px-1 py-2 text-center text-white transition " +
                    (onSeatClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md " : "") +
                    (isMatch ? "z-10 scale-105 shadow-lg ring-3 ring-ink ring-offset-2" : "")
                  }
                >
                  <strong className="text-[13px] leading-tight">{roll}</strong>
                  <span className="text-[11px] opacity-90">{seat.code}</span>
                  {mark && (
                    <span className={"absolute right-1 top-1 flex size-4 items-center justify-center rounded-full text-[10px] font-bold " + mark.className}>
                      {mark.text}
                    </span>
                  )}
                </Tag>
              );
            });
          })}
        </div>
      </div>
    </div>
  );
}