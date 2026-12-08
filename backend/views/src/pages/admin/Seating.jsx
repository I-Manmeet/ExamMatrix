import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../api/client";
import Spinner from "../../components/Spinner";

const GOLDEN_ANGLE = 137.508;

function fmtDate(d) {
  if (!d) return "";
  const date = new Date(`${d}T00:00:00`);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function csvCell(value) {
  let text = String(value == null ? "" : value);
  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }
  return '"' + text.replace(/"/g, '""') + '"';
}

export default function Seating() {
  const { examId } = useParams();

  const [exam, setExam] = useState(null);
  const [emptyState, setEmptyState] = useState(null); // { title, text }
  const [loading, setLoading] = useState(true);
  const [searchRoll, setSearchRoll] = useState("");

  const colorMapRef = useRef({});
  const seatRefs = useRef({});

  function colorForCourse(code) {
    if (!(code in colorMapRef.current)) {
      const hue = (Object.keys(colorMapRef.current).length * GOLDEN_ANGLE) % 360;
      colorMapRef.current[code] = `hsl(${hue.toFixed(1)}, 68%, 40%)`;
    }
    return colorMapRef.current[code];
  }

  // Load exam by examId param, or newest exam if none given
  useEffect(() => {
    let active = true;

    async function loadExam() {
      try {
        setLoading(true);
        setEmptyState(null);

        const cleanId = String(examId || "").trim().toUpperCase();
        if (/^EXM-\d{4}-\d{4}$/.test(cleanId)) {
          const res = await api("GET", `/exams/${encodeURIComponent(cleanId)}`);
          const data = res?.data || res;
          if (active) setExam(data);
          return;
        }

        // Fallback: load newest exam from GET /api/exams
        const listRes = await api("GET", "/exams");
        const list = Array.isArray(listRes?.data)
          ? listRes.data
          : Array.isArray(listRes)
            ? listRes
            : [];

        if (!list.length) {
          if (active) {
            setExam(null);
            setEmptyState({
              title: "No exams scheduled yet",
              text: "Create an exam to generate its seating plan and view hall allocation here.",
            });
          }
          return;
        }

        const newest = list
          .slice()
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];

        const detailRes = await api(
          "GET",
          `/exams/${encodeURIComponent(newest.examId)}`
        );
        const detail = detailRes?.data || detailRes;
        if (active) setExam(detail);
      } catch (err) {
        if (!active) return;
        setExam(null);
        if (err.status === 404) {
          setEmptyState({
            title: "Exam not found",
            text: "It may have been deleted. Pick another exam from the dashboard.",
          });
        } else {
          setEmptyState({
            title: "Couldn't load the seating",
            text: err.message || "Unable to load seating data.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadExam();
    return () => {
      active = false;
    };
  }, [examId]);

  // Scroll matching roll number seat into view when searchRoll matches
  useEffect(() => {
    const q = searchRoll.trim().toLowerCase();
    if (!q) return;
    const matchedEl = seatRefs.current[q];
    if (matchedEl) {
      matchedEl.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [searchRoll]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1040px] px-6 py-10">
        <Spinner text="Loading seating…" />
      </div>
    );
  }

  // Empty / Error state card matching showEmpty() in seating.js
  if (!exam || emptyState) {
    const title = emptyState?.title || "No exams scheduled yet";
    const text =
      emptyState?.text ||
      "Create an exam to generate its seating plan and view hall allocation here.";

    return (
      <main className="mx-auto w-full max-w-[1040px] px-6 pb-16 pt-10">
        <section className="mb-7">
          <h1 className="m-0 font-serif text-[34px] font-bold tracking-tight text-emerald-700">
            Seating result
          </h1>
          <p className="mt-2 text-sm text-muted">
            Legend · metrics · hall grids (color-coded) · controls + find-my-seat
          </p>
        </section>

        <section className="mb-6">
          <h2 className="m-0 font-serif text-[23px] font-bold text-ink">
            {title}
          </h2>
        </section>

        <section className="mb-7 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "CONFLICTS", value: "0" },
            { label: "HALLS USED", value: "0" },
            { label: "AVG UTILIZATION", value: "0%" },
            { label: "BACKTRACKS", value: "0" },
          ].map((m) => (
            <div
              key={m.label}
              className="flex flex-col justify-center gap-1.5 rounded-xl border border-line bg-white p-[18px]"
            >
              <span className="text-[26px] font-extrabold leading-none text-emerald-700">
                {m.value}
              </span>
              <span className="text-[9.5px] font-extrabold uppercase tracking-[0.07em] text-muted">
                {m.label}
              </span>
            </div>
          ))}
        </section>

        <div className="rounded-[14px] border border-dashed border-line bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-700/10 text-emerald-700">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="16" y1="2" x2="16" y2="6" />
            </svg>
          </div>
          <h2 className="mb-2 font-serif text-[23px] font-bold text-ink">
            {title}
          </h2>
          <p className="mx-auto mb-6 max-w-[380px] text-[13.5px] text-muted">
            {text}
          </p>
          <Link
            to="/admin/exams/create"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-[22px] py-[11px] text-[13.5px] font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            + Create Exam
          </Link>
        </div>
      </main>
    );
  }

  const seatMap = exam.seatMap || {};
  const stats = exam.stats || {};

  // Halls in the order they were filled
  const order = (exam.halls || []).filter((h) => seatMap[h]);
  Object.keys(seatMap).forEach((h) => {
    if (!order.includes(h)) order.push(h);
  });
  const hallResults = order.map((hallNo) => ({
    hallNo,
    grid: seatMap[hallNo] || [],
  }));

  // Export CSV matching setupExport() in seating.js
  function handleExportCsv() {
    const rows = [["Hall", "Row", "Col", "Roll", "ExamCode"]];
    hallResults.forEach((h) => {
      h.grid.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (cell) {
            rows.push([h.hallNo, r + 1, c + 1, cell.roll, cell.code]);
          }
        });
      });
    });

    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download =
      `${exam.examId || examId} ${exam.examName || "Seating"}`.replace(
        /[^\w\- ]+/g,
        ""
      ) + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const queryRoll = searchRoll.trim().toLowerCase();

  return (
    <main className="mx-auto w-full max-w-[1040px] px-6 pb-16 pt-10 print:max-w-full print:p-0">
      {/* PAGE HEADER */}
      <section className="mb-7">
        <h1 className="m-0 font-serif text-[34px] font-bold tracking-tight text-emerald-700">
          Seating result
        </h1>
        <p className="mt-2 text-sm text-muted print:hidden">
          Legend · metrics · hall grids (color-coded) · controls + find-my-seat
        </p>
      </section>

      {/* EXAM INFORMATION & LEGEND */}
      <section className="mb-6">
        <h2 className="m-0 font-serif text-[23px] font-bold text-ink">
          {exam.examName}
        </h2>
        <p className="mb-[18px] mt-[5px] text-[13.5px] text-muted">
          {fmtDate(exam.date)} · {exam.slot} · {(exam.subjects || []).join(", ")}
        </p>

        {/* LEGEND */}
        <div
          className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-white px-[18px] py-[13px] print:break-inside-avoid"
          aria-label="Seating legend"
        >
          <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted">
            LEGEND
          </span>
          <div className="flex flex-wrap gap-4" role="list">
            {(exam.subjects || []).map((code) => (
              <span
                key={code}
                role="listitem"
                className="flex items-center gap-[7px] text-xs font-bold text-ink"
              >
                <span
                  className="h-[11px] w-[11px] shrink-0 rounded-[3px]"
                  style={{
                    backgroundColor: colorForCourse(code),
                    WebkitPrintColorAdjust: "exact",
                    printColorAdjust: "exact",
                  }}
                />
                {code}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section
        className="mb-7 grid grid-cols-2 gap-4 md:grid-cols-4"
        aria-label="Seating metrics"
      >
        {[
          { label: "CONFLICTS", value: stats.conflicts ?? 0 },
          {
            label: "HALLS USED",
            value: stats.hallsUsed ?? Object.keys(seatMap).length,
          },
          { label: "AVG UTILIZATION", value: `${stats.utilization ?? 0}%` },
          { label: "BACKTRACKS", value: 0 },
        ].map((metric) => (
          <div
            key={metric.label}
            className="flex flex-col justify-center gap-1.5 rounded-xl border border-line bg-white p-[18px] transition hover:-translate-y-0.5 hover:border-emerald-700 hover:shadow-md print:break-inside-avoid"
          >
            <span className="text-[26px] font-extrabold leading-none text-emerald-700">
              {metric.value}
            </span>
            <span className="text-[9.5px] font-extrabold uppercase tracking-[0.07em] text-muted">
              {metric.label}
            </span>
          </div>
        ))}
      </section>

      {/* HALL GRIDS */}
      <section
        className="mb-6 flex flex-col gap-[22px]"
        aria-label="Examination hall seating arrangements"
      >
        {hallResults.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-line bg-white px-6 py-14 text-center">
            <h2 className="mb-2 font-serif text-[23px] font-bold text-ink">
              No seats in this exam
            </h2>
            <p className="text-[13.5px] text-muted">
              This exam has no seated students.
            </p>
          </div>
        ) : (
          hallResults.map((h) => {
            const rows = h.grid.length;
            const cols = rows ? h.grid[0].length : 0;
            let filled = 0;

            h.grid.forEach((row) => {
              row.forEach((cell) => {
                if (cell) filled++;
              });
            });

            const totalSeats = rows * cols;
            const util = totalSeats ? Math.round((filled / totalSeats) * 100) : 0;

            return (
              <div
                key={h.hallNo}
                className="w-full rounded-[14px] border border-line bg-white p-[22px] print:break-inside-avoid"
              >
                {/* Hall Header */}
                <div className="flex flex-wrap items-baseline gap-2.5 border-b border-line pb-3">
                  <h3 className="m-0 font-serif text-[17px] font-bold text-ink">
                    {h.hallNo}
                  </h3>
                  <span className="text-[11.5px] font-semibold text-muted">
                    {rows}x{cols} · {totalSeats} seats
                  </span>
                  <span className="ml-auto whitespace-nowrap rounded-full border border-emerald-700/20 bg-emerald-50 px-[11px] py-[3px] text-[11px] font-extrabold text-emerald-700">
                    {util}% used
                  </span>
                </div>

                {/* Utilization Bar */}
                <div className="mb-0.5 mt-3 h-[6px] overflow-hidden rounded-full bg-emerald-700/15">
                  <span
                    className="block h-full rounded-full bg-emerald-700 transition-all duration-300"
                    style={{ width: `${util}%` }}
                  />
                </div>

                {/* Direction Banner */}
                <div className="mb-[18px] mt-4 rounded-[10px] bg-gradient-to-b from-gray-900 to-gray-800 p-[9px] text-center text-[9px] font-extrabold tracking-[0.2em] text-white">
                  ↑ FRONT ↑
                </div>

                {/* Seat Boxes Grid */}
                <div
                  className="grid gap-[9px] overflow-x-auto pb-1"
                  style={{
                    gridTemplateColumns: `repeat(${cols}, minmax(65px, 1fr))`,
                  }}
                >
                  {h.grid.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      if (!cell) {
                        return (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className="min-h-[58px] rounded-lg border border-dashed border-gray-300 bg-gray-100"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(45deg, #e5e7eb, #e5e7eb 5px, #f3f4f6 5px, #f3f4f6 10px)",
                            }}
                          />
                        );
                      }

                      const rollLower = String(cell.roll || "").toLowerCase();
                      const isMatch = queryRoll && rollLower === queryRoll;
                      const isDimmed = queryRoll && !isMatch;

                      return (
                        <div
                          key={`${rIdx}-${cIdx}-${cell.roll}`}
                          ref={(el) => {
                            if (el) seatRefs.current[rollLower] = el;
                          }}
                          style={{
                            backgroundColor: colorForCourse(cell.code),
                            opacity: isDimmed ? 0.25 : 1,
                            outline: isMatch ? "3px solid #111827" : undefined,
                            outlineOffset: isMatch ? "2px" : undefined,
                            WebkitPrintColorAdjust: "exact",
                            printColorAdjust: "exact",
                          }}
                          className={`relative flex min-h-[58px] flex-col items-center justify-center overflow-hidden rounded-lg px-1 py-[9px] text-center text-white transition duration-150 hover:-translate-y-0.5 hover:shadow-md ${
                            isMatch ? "z-10 scale-[1.04] shadow-lg" : ""
                          }`}
                        >
                          <strong
                            className="text-[14px] font-bold leading-[1.15]"
                            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}
                          >
                            {cell.roll}
                          </strong>
                          <span
                            className="text-[14px] opacity-90"
                            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}
                          >
                            {cell.code}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* CONTROLS & SEARCH */}
      <section
        className="flex flex-col items-stretch justify-between gap-4 rounded-[14px] border border-line bg-white px-5 py-4 sm:flex-row sm:items-center print:hidden"
        aria-label="Seating controls"
      >
        <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2.5 text-[12.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <span>🖨</span> Print
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2.5 text-[12.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <span>↓</span> Export CSV
          </button>
        </div>

        <div className="w-full sm:w-[240px]">
          <label htmlFor="seatSearchInput" className="sr-only">
            Find seat by roll number
          </label>
          <input
            type="search"
            id="seatSearchInput"
            name="seatSearch"
            value={searchRoll}
            onChange={(e) => setSearchRoll(e.target.value)}
            placeholder="Find seat by roll #"
            autoComplete="off"
            className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[13px] text-ink outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
          />
        </div>
      </section>
    </main>
  );
}
