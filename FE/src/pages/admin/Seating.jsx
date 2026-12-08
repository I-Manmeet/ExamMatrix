/* =========================================================
   SEATING — one exam's seating plan, one hall at a time.
   Opened as /admin/exams/EXM-0001-0001/seating
========================================================= */

import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api/client";
import Spinner from "../../components/Spinner";
import SeatGrid from "../../components/SeatGrid";
import { inputClass } from "../../utils/ui";
import { formatDate, card, cardLabel, buttonGhost, buttonPrimary } from "../../components/admin/examHelpers";

const GOLDEN_ANGLE = 137.508;

// one colour per subject, in the exam's subject order, so legend and seats always match
function subjectColours(subjects) {
  const colours = {};
  subjects.forEach(function (code, i) {
    colours[code] = "hsl(" + ((i * GOLDEN_ANGLE) % 360).toFixed(1) + ", 68%, 40%)";
  });
  return colours;
}

// halls in the order they were filled
function hallOrder(exam) {
  const seatMap = exam.seatMap || {};
  const order = (exam.halls || []).filter(function (h) { return seatMap[h]; });
  Object.keys(seatMap).forEach(function (h) { if (!order.includes(h)) order.push(h); });
  return order;
}

function hallUse(grid) {
  let seats = 0;
  let filled = 0;
  grid.forEach(function (row) { row.forEach(function (seat) { seats++; if (seat) filled++; }); });
  return { seats: seats, filled: filled, percent: seats ? Math.round((filled / seats) * 100) : 0 };
}

// which hall has this roll number (exact match, any case)
function findHall(seatMap, halls, query) {
  if (!query) return null;
  return halls.find(function (h) {
    return seatMap[h].some(function (row) {
      return row.some(function (seat) { return seat && String(seat.roll).toLowerCase() === query; });
    });
  }) || null;
}

// Excel runs cells starting with = + - @ as formulas, so those get a ' in front
function csvCell(value) {
  let text = String(value == null ? "" : value);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export default function Seating() {
  const { examId } = useParams();

  const [exam, setExam] = useState(null);
  const [error, setError] = useState(null);         // { title, text }
  const [loadedId, setLoadedId] = useState(null);   // which exam `exam` belongs to
  const [activeHall, setActiveHall] = useState("");
  const [search, setSearch] = useState("");

  // load the exam in the URL (the server says 404 for a wrong or badly formed id)
  useEffect(function () {
    let active = true;
    api("GET", "/exams/" + encodeURIComponent(examId))
      .then(function (reply) {
        if (!active) return;
        const data = (reply && reply.data) || reply;
        setExam(data);
        setError(null);
        setActiveHall(hallOrder(data)[0] || "");
        setSearch("");
        setLoadedId(examId);
      })
      .catch(function (err) {
        if (!active) return;
        setExam(null);
        setError(err.status === 404
          ? { title: "Exam not found", text: "There is no exam " + examId + " in your university. It may have been deleted." }
          : { title: "Couldn't load the seating", text: err.message });
        setLoadedId(examId);
      });
    return function () { active = false; };
  }, [examId]);

  const colours = useMemo(function () {
    return subjectColours(exam ? exam.subjects || [] : []);
  }, [exam]);

  if (loadedId !== examId) {
    return <div className="mx-auto max-w-5xl px-4 py-8"><Spinner text="Loading seating..." /></div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link to="/admin" className="text-[13px] font-semibold text-brand hover:underline">← Dashboard</Link>
        <div className={card + " mt-4 text-center"}>
          <h1 className="font-serif text-[23px] font-semibold">{error.title}</h1>
          <p className="mx-auto mb-5 mt-2 max-w-sm text-sm text-muted">{error.text}</p>
          <div className="flex justify-center gap-2">
            <Link to="/admin" className={buttonGhost}>Back to dashboard</Link>
            <Link to="/admin/exams/new" className={buttonPrimary}>+ Create exam</Link>
          </div>
        </div>
      </div>
    );
  }

  const seatMap = exam.seatMap || {};
  const stats = exam.stats || {};
  const halls = hallOrder(exam);
  const currentHall = halls.includes(activeHall) ? activeHall : halls[0];
  const query = search.trim().toLowerCase();
  const foundHall = findHall(seatMap, halls, query);

  function colorFor(code) { return colours[code] || "#6b7280"; }

  // typing a roll number jumps to that student's hall
  function handleSearch(value) {
    setSearch(value);
    const hall = findHall(seatMap, halls, value.trim().toLowerCase());
    if (hall) setActiveHall(hall);
  }

  function handleExportCsv() {
    const rows = [["Hall", "Row", "Col", "Roll", "ExamCode"]];
    halls.forEach(function (hall) {
      seatMap[hall].forEach(function (row, r) {
        row.forEach(function (seat, c) {
          if (seat) rows.push([hall, r + 1, c + 1, seat.roll, seat.code]);
        });
      });
    });
    const csv = rows.map(function (row) { return row.map(csvCell).join(","); }).join("\n");
    const url = URL.createObjectURL(new Blob([csv + "\n"], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = (exam.examId + " " + (exam.examName || "Seating")).replace(/[^\w\- ]+/g, "") + ".csv";
    link.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  const metrics = [
    ["Students", exam.studentCount ?? 0],
    ["Halls used", stats.hallsUsed ?? halls.length],
    ["Avg utilisation", (stats.utilization ?? 0) + "%"],
    ["Conflicts", stats.conflicts ?? 0]
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 print:max-w-full print:p-0">
      <Link to="/admin" className="text-[13px] font-semibold text-brand hover:underline print:hidden">← Dashboard</Link>

      {/* header */}
      <div className="mb-6 mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Seating · {exam.examId}</p>
          <h1 className="font-serif text-[28px] font-semibold">{exam.examName}</h1>
          <p className="text-sm text-muted">{formatDate(exam.date)} · {exam.slot}</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" className={buttonGhost} onClick={function () { window.print(); }}>Print</button>
          <button type="button" className={buttonGhost} onClick={handleExportCsv}>↓ Export CSV</button>
          <Link to={"/admin/exams/" + encodeURIComponent(exam.examId) + "/assign"} className={buttonPrimary}>
            Assign invigilators →
          </Link>
        </div>
      </div>

      {/* metrics */}
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {metrics.map(function ([label, value]) {
          return (
            <div key={label} className="animate-rise rounded-xl border border-line bg-white p-4 print:break-inside-avoid">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
              <p className="mt-1 font-serif text-[26px] font-semibold">{value}</p>
            </div>
          );
        })}
      </div>

      {/* legend */}
      <div className={card + " mb-5 flex flex-wrap items-center gap-4"} aria-label="Seating legend">
        <span className={cardLabel + " mb-0"}>Legend</span>
        {(exam.subjects || []).map(function (code) {
          return (
            <span key={code} className="flex items-center gap-2 text-xs font-bold">
              <span className="size-3 rounded-sm"
                style={{ backgroundColor: colorFor(code), WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }} />
              {code}
            </span>
          );
        })}
      </div>

      {halls.length === 0 ? (
        <div className={card + " text-center text-sm text-muted"}>This exam has no seated students.</div>
      ) : (
        <section className={card}>
          {/* hall switcher + roll search */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Halls">
              {halls.map(function (hall) {
                const active = hall === currentHall;
                return (
                  <button key={hall} type="button" role="tab" aria-selected={active}
                    onClick={function () { setActiveHall(hall); }}
                    className={"rounded-full border px-3 py-1 text-[13px] font-semibold transition " +
                      (active ? "border-brand bg-brand text-white" : "border-line text-ink hover:border-brand")}>
                    {hall} · {hallUse(seatMap[hall]).percent}%
                  </button>
                );
              })}
            </div>
            <input type="search" className={inputClass + " sm:max-w-56"} placeholder="Find seat by roll number"
              aria-label="Find seat by roll number" autoComplete="off"
              value={search} onChange={function (e) { handleSearch(e.target.value); }} />
          </div>

          {query && !foundHall && (
            <p className="mb-3 text-[13px] font-semibold text-danger print:hidden">
              No student with roll number “{search.trim()}” in this exam.
            </p>
          )}

          {/* one hall on screen; every hall when printing */}
          {halls.map(function (hall) {
            const grid = seatMap[hall];
            const use = hallUse(grid);
            const cols = grid.length ? grid[0].length : 0;
            return (
              <div key={hall} className={(hall === currentHall ? "" : "hidden print:block ") + "print:mb-8 print:break-inside-avoid"}>
                <div className="mb-3 flex flex-wrap items-baseline gap-2">
                  <h2 className="font-serif text-lg font-semibold">{hall}</h2>
                  <span className="text-xs text-muted">{grid.length}×{cols} · {use.filled} of {use.seats} seats used</span>
                  <span className="ml-auto rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">{use.percent}% used</span>
                </div>
                <SeatGrid grid={grid} colorFor={colorFor} highlightRoll={hall === foundHall ? search : ""} />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}