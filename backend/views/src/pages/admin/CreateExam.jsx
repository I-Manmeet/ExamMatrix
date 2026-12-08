import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { slotStarted } from "../../utils/examTime";

const SLOTS = ["09:00-11:00", "11:30-13:30", "14:00-16:00", "16:30-18:30"];

const COURSE_PALETTE = [
  "#0f7a5c",
  "#2b6cb0",
  "#b7791f",
  "#c026d3",
  "#0891b2",
  "#65a30d",
  "#c0392b",
  "#7c3aed",
  "#0e7490",
  "#a16207",
  "#be123c",
  "#4338ca",
];

/* today's date in India as YYYY-MM-DD (same rule as the server) */
function todayInIndia() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/* "CS301|MA201": the same key the server uses (codes in A-Z order) */
function pairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export default function CreateExam() {
  const navigate = useNavigate();

  const [examName, setExamName] = useState("Mid-Semester Exam");
  const [examDate, setExamDate] = useState(() => todayInIndia());
  const [examSlot, setExamSlot] = useState(
    () => SLOTS.find((s) => !slotStarted(todayInIndia(), s)) || SLOTS[0]
  );

  // if the picked slot has already started today, jump to the next one that hasn't
  const slotsLeftToday = SLOTS.filter((s) => !slotStarted(examDate, s));
  useEffect(() => {
    if (slotStarted(examDate, examSlot) && slotsLeftToday.length) setExamSlot(slotsLeftToday[0]);
  }, [examDate]);

  const [examOptions, setExamOptions] = useState(null);
  const [pickedCourses, setPickedCourses] = useState([]);
  const [pickedHalls, setPickedHalls] = useState([]);

  const [loadInfo, setLoadInfo] = useState("Loading data…");
  const [clashInfo, setClashInfo] = useState(null); // { sentence, rolls } | null
  const [status, setStatus] = useState({
    kind: "neutral",
    text: "Pick subjects and halls to begin.",
    canGenerate: false,
  });
  const [saving, setSaving] = useState(false);

  const optionsRequestRef = useRef(0);
  const checkRequestRef = useRef(0);
  const colorMapRef = useRef({});

  function colorFor(code) {
    if (!(code in colorMapRef.current)) {
      const idx = Object.keys(colorMapRef.current).length % COURSE_PALETTE.length;
      colorMapRef.current[code] = COURSE_PALETTE[idx];
    }
    return colorMapRef.current[code];
  }



  /* -----------------------------------------------------------
     LOAD what's free for the picked date + slot
  ----------------------------------------------------------- */
  const loadOptions = useCallback(async () => {
    if (!examDate) {
      setLoadInfo("Pick a date to see subjects and halls.");
      return;
    }

    const thisRequest = ++optionsRequestRef.current;
    setLoadInfo("Loading data…");

    try {
      const res = await api(
        "GET",
        `/exams/options?date=${encodeURIComponent(examDate)}&slot=${encodeURIComponent(examSlot)}`
      );
      if (thisRequest !== optionsRequestRef.current) return;

      const data = res?.data || res;
      setExamOptions(data);
      setLoadInfo(
        `✓ ${data.subjects.length} subjects · ${data.halls.length} halls · ${data.students.length} students loaded`
      );

      // Untick subjects that became fixed-locked & halls that became full
      setPickedCourses((prev) =>
        prev.filter((code) => {
          const subj = data.subjects.find((s) => s.code === code);
          return subj && !subj.scheduledIn && subj.busyNow.length === 0;
        })
      );
      setPickedHalls((prev) =>
        prev.filter((hallNo) => {
          const hall = data.halls.find((h) => h.hallNo === hallNo);
          return hall && hall.free > 0;
        })
      );
    } catch (err) {
      if (thisRequest !== optionsRequestRef.current) return;
      setLoadInfo(`⚠ ${err.message}`);
    }
  }, [examDate, examSlot]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  /* -----------------------------------------------------------
     LOCKS (Fixed locks + Clash locks)
  ----------------------------------------------------------- */
  const subjectRows = (examOptions?.subjects || []).map((subj) => {
    const isPicked = pickedCourses.includes(subj.code);

    // Fixed locks (don't depend on what's ticked)
    if (subj.scheduledIn) {
      return {
        ...subj,
        checked: false,
        locked: true,
        title: `Already in ${subj.scheduledIn.examName} (${subj.scheduledIn.examId})`,
        ariaLabel: `${subj.code} is already in ${subj.scheduledIn.examName} and cannot be conducted again.`,
        rightText: "✓ already conducted",
        clashRolls: null,
        clashSentence: "",
      };
    }

    if (subj.busyNow.length > 0) {
      const rolls = subj.busyNow;
      return {
        ...subj,
        checked: false,
        locked: true,
        title: "",
        ariaLabel: `${subj.code} is locked — ${rolls.length} of its students already have an exam at this time.`,
        rightText: `🔒 ${rolls.length} busy now`,
        clashRolls: rolls,
        clashSentence: `${subj.code} has ${rolls.length} students who already have an exam at this time, so it is locked.`,
      };
    }

    // Clash locks: shares students with any ticked subject
    const shared = [];
    if (!isPicked && examOptions?.shared) {
      pickedCourses.forEach((picked) => {
        (examOptions.shared[pairKey(subj.code, picked)] || []).forEach((roll) => {
          if (!shared.includes(roll)) shared.push(roll);
        });
      });
    }

    if (shared.length > 0) {
      return {
        ...subj,
        checked: false,
        locked: true,
        title: "",
        ariaLabel: `${subj.code} locked — shares ${shared.length} students with a picked subject, so it cannot be scheduled in the same slot.`,
        rightText: `🔒 locked · ${shared.length} shared`,
        clashRolls: shared,
        clashSentence: `${subj.code} shares ${shared.length} students with your picked subjects, so it is locked.`,
      };
    }

    return {
      ...subj,
      checked: isPicked,
      locked: false,
      title: "",
      ariaLabel: "",
      rightText: `${subj.students} students`,
      clashRolls: null,
      clashSentence: "",
    };
  });

  /* -----------------------------------------------------------
     MATCHED STUDENTS (one row each, like the server seats them)
  ----------------------------------------------------------- */
  const matchedStudents = [];
  if (examOptions && pickedCourses.length > 0) {
    examOptions.students.forEach((student) => {
      for (let c = 0; c < pickedCourses.length; c++) {
        if (student.subjects.includes(pickedCourses[c])) {
          matchedStudents.push({
            roll: student.roll,
            name: student.name,
            examCode: pickedCourses[c],
          });
          break; // one exam per student in the table
        }
      }
    });
  }

  function handleSubjectToggle(code, locked) {
    if (locked) return;
    setPickedCourses((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  function handleHallToggle(hallNo, isFull) {
    if (isFull) return;
    setPickedHalls((prev) =>
      prev.includes(hallNo) ? prev.filter((h) => h !== hallNo) : [...prev, hallNo]
    );
  }

  function clearAllPicks() {
    setPickedCourses([]);
    setPickedHalls([]);
    setClashInfo(null);
  }

  function showClash(subj) {
    if (subj.clashRolls) {
      setClashInfo({ code: subj.code, sentence: subj.clashSentence, rolls: subj.clashRolls });
    }
  }

  /* -----------------------------------------------------------
     STATUS BAR + DEBOUNCED SERVER CHECK (POST /api/exams/check)
  ----------------------------------------------------------- */
  useEffect(() => {
    const thisCheck = ++checkRequestRef.current;

    if (!examOptions) {
      setStatus({ kind: "neutral", text: "Loading data…", canGenerate: false });
      return;
    }

    const studentCount = matchedStudents.length;

    if (pickedCourses.length === 0 && pickedHalls.length === 0) {
      setStatus({
        kind: "neutral",
        text: "Pick subjects and halls to begin.",
        canGenerate: false,
      });
      return;
    }

    if (pickedCourses.length === 0) {
      setStatus({
        kind: "neutral",
        text: "Pick at least one subject.",
        canGenerate: false,
      });
      return;
    }

    if (pickedHalls.length === 0) {
      setStatus({
        kind: "neutral",
        text: `${studentCount} students selected · Pick at least one hall.`,
        canGenerate: false,
      });
      return;
    }

    const totalSeats = examOptions.halls
      .filter((h) => pickedHalls.includes(h.hallNo))
      .reduce((sum, h) => sum + h.free, 0);

    if (totalSeats < studentCount) {
      const shortage = studentCount - totalSeats;
      setStatus({
        kind: "bad",
        text: `${totalSeats} seats available · ${studentCount} students selected · ${shortage} more seat${shortage === 1 ? "" : "s"
          } required.`,
        canGenerate: false,
      });
      return;
    }

    setStatus({
      kind: "neutral",
      text: `${totalSeats} seats available · ${studentCount} students selected · Checking…`,
      canGenerate: false,
    });

    const timer = setTimeout(() => {
      api("POST", "/exams/check", {
        examName,
        date: examDate,
        slot: examSlot,
        subjects: pickedCourses,
        halls: pickedHalls,
      })
        .then((res) => {
          if (thisCheck !== checkRequestRef.current) return;
          const data = res?.data || res;
          setStatus({
            kind: "good",
            text: `${data.freeSeats} seats available · ${data.students} students selected · ${data.halls.length} hall(s) needed · Ready to generate.`,
            canGenerate: true,
          });
        })
        .catch((err) => {
          if (thisCheck !== checkRequestRef.current) return;
          setStatus({ kind: "bad", text: err.message, canGenerate: false });
        });
    }, 400);

    return () => clearTimeout(timer);
  }, [examOptions, pickedCourses, pickedHalls, examName, examDate, examSlot, matchedStudents.length]);

  /* -----------------------------------------------------------
     GENERATE + SAVE (POST /api/exams)
  ----------------------------------------------------------- */
  async function generateAndSave() {
    if (saving || !status.canGenerate) return;

    setSaving(true);
    try {
      const res = await api("POST", "/exams", {
        examName,
        date: examDate,
        slot: examSlot,
        subjects: pickedCourses,
        halls: pickedHalls,
      });
      const exam = res?.data || res;
      navigate(`/admin/exams/${encodeURIComponent(exam.examId)}/seating`);
    } catch (err) {
      setSaving(false);
      setStatus({ kind: "bad", text: err.message, canGenerate: false });
      if (err.status === 409 || err.status === 422) {
        loadOptions();
      }
    }
  }

  const today = todayInIndia();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Page Head */}
      <div className="mb-6">
        <h1 className="font-serif text-[28px] font-semibold">
          Create exam session
        </h1>
        {slotsLeftToday.length === 0 && <p className="mt-1 text-sm font-semibold text-danger">All of today's slots have started. Pick another date.</p>}
      </div>

      {/* STEP 1: exam details */}
      <div className="mb-5 rounded-xl border border-line bg-white p-5">
        <div className="mb-4 text-xs font-bold uppercase tracking-wide text-muted">
          1 · Exam details
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label
              htmlFor="examName"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Exam name
            </label>
            <input
              type="text"
              id="examName"
              value={examName}
              maxLength={100}
              onChange={(e) => setExamName(e.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand"
            />
          </div>

          <div>
            <label
              htmlFor="examDate"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Date
            </label>
            <input
              type="date"
              id="examDate"
              value={examDate}
              min={today}
              onChange={(e) => {
                const val = e.target.value;
                setExamDate(!val || val < today ? today : val);
              }}
              className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand"
            />
          </div>

          <div>
            <label
              htmlFor="examSlot"
              className="mb-1.5 block text-xs font-semibold text-muted"
            >
              Slot
            </label>
            <select
              id="examSlot"
              value={examSlot}
              onChange={(e) => setExamSlot(e.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s} disabled={slotStarted(examDate, s)}>
                  {s.replace("-", "–")}{slotStarted(examDate, s) ? " (started)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* STEP 2 + 3: pickers side by side */}
      <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 2 · Subjects */}
        <div className="rounded-xl border border-line bg-white p-5">
          <div className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">
            2 · Subjects
          </div>

          <div className="max-h-[280px] overflow-y-auto rounded-lg border border-line">
            {!examOptions ? (
              <p className="p-4 text-sm text-muted">Loading subjects…</p>
            ) : !examOptions.subjects.length ? (
              <p className="p-5 text-center text-sm text-muted">
                No subjects yet. Add subjects first.
              </p>
            ) : (
              subjectRows.map((subj) => (
                <label
                  key={subj.code}
                  title={subj.title || undefined}
                  aria-disabled={subj.locked ? "true" : undefined}
                  aria-label={subj.ariaLabel || undefined}
                  tabIndex={subj.locked ? 0 : undefined}
                  onMouseEnter={() => showClash(subj)}
                  onFocus={() => showClash(subj)}
                  onClick={() => showClash(subj)}
                  onMouseLeave={() => setClashInfo(null)}
                  onBlur={() => setClashInfo(null)}
                  className={`flex items-center gap-3 border-b border-line p-3 last:border-0 transition ${subj.locked
                    ? "cursor-not-allowed bg-cream opacity-65"
                    : subj.checked
                      ? "cursor-pointer bg-brand-soft"
                      : "cursor-pointer 	hover:bg-brand-tint"
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={subj.checked}
                    disabled={subj.locked}
                    onChange={() => handleSubjectToggle(subj.code, subj.locked)}
                    className="h-4 w-4 accent-brand disabled:cursor-not-allowed"
                  />
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ background: colorFor(subj.code) }}
                  />
                  <span className="text-sm">
                    <span className="font-semibold text-ink">{subj.code}</span>{" "}
                    <span className="text-muted">{subj.name}</span>
                  </span>
                  <span
                    className={`ml-auto text-xs ${subj.locked ? "font-semibold text-danger" : "text-muted"
                      }`}
                  >
                    {subj.rightText}
                  </span>
                </label>
              ))
            )}
          </div>

          {/* Clash info bar */}
          <div
            className={`mt-3 rounded-lg border px-3 py-2 text-xs ${clashInfo
              ? "border-gold bg-gold-soft text-ink"
              : "border-line bg-cream text-muted"
              }`}
          >
            {clashInfo ? (
              <>
                <span>
                  <b>{clashInfo.code}</b>{" "}
                  {clashInfo.sentence.replace(`${clashInfo.code} `, "")}{" "}
                </span>
                <span className="font-mono">
                  {clashInfo.rolls.slice(0, 3).join(", ")}
                </span>
                {clashInfo.rolls.length > 3 && (
                  <span className="ml-1 font-semibold">
                    +{clashInfo.rolls.length - 3} more
                  </span>
                )}
              </>
            ) : (
              <span>Hover, tap or tab to a locked subject to see which students clash.</span>
            )}
          </div>
        </div>

        {/* 3 · Halls */}
        <div className="rounded-xl border border-line bg-white p-5">
          <div className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">
            3 · Halls
          </div>

          <div className="max-h-[324px] overflow-y-auto rounded-lg border border-line">
            {!examOptions ? (
              <p className="p-4 text-sm text-muted">Loading halls…</p>
            ) : !examOptions.halls.length ? (
              <p className="p-5 text-center text-sm text-muted">
                No halls yet. Add halls first.
              </p>
            ) : (
              examOptions.halls.map((hall) => {
                const isFull = hall.free <= 0;
                const checked = !isFull && pickedHalls.includes(hall.hallNo);

                let rightText;
                if (hall.booked === 0) {
                  rightText = `${hall.seats} seats`;
                } else if (isFull) {
                  rightText = `🔒 full · ${hall.booked}/${hall.seats} booked`;
                } else {
                  rightText = `${hall.booked}/${hall.seats} booked · ${hall.free} free`;
                }

                return (
                  <label
                    key={hall.hallNo}
                    className={`flex items-center gap-3 border-b border-line p-3 last:border-0 transition ${isFull
                      ? "cursor-not-allowed bg-cream opacity-65"
                      : checked
                        ? "cursor-pointer bg-brand-soft"
                        : "cursor-pointer 	hover:bg-brand-tint"
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isFull}
                      onChange={() => handleHallToggle(hall.hallNo, isFull)}
                      className="h-4 w-4 accent-brand disabled:cursor-not-allowed"
                    />
                    <span className="text-sm">
                      <span className="font-semibold text-ink">
                        {hall.hallNo}
                      </span>{" "}
                      <span className="text-muted">
                        {hall.rows}×{hall.cols}
                      </span>
                    </span>
                    <span
                      className={`ml-auto text-xs ${isFull ? "font-semibold text-danger" : "text-muted"
                        }`}
                    >
                      {rightText}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* STEP 4: matched students */}
      <div className="mb-5 rounded-xl border border-line bg-white p-5">
        <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-muted">
          <span>4 · Matched students</span>
          <span>
            {pickedCourses.length ? `${matchedStudents.length} students` : ""}
          </span>
        </div>

        <div className="max-h-[320px] overflow-auto rounded-lg border border-line">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-cream">
              <tr className="text-[11px] uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Roll</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Subject</th>
              </tr>
            </thead>
            <tbody>
              {matchedStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan="3"
                    className="px-4 py-8 text-center text-sm text-muted"
                  >
                    Tick one or more subjects to load students.
                  </td>
                </tr>
              ) : (
                matchedStudents.map((s) => (
                  <tr
                    key={s.roll}
                    className="border-t border-line 	hover:bg-brand-tint"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-medium">
                      {s.roll}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {s.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {s.examCode}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* status bar */}
      <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span
            className={`h-2.5 w-2.5 rounded-full ${status.kind === "bad"
              ? "bg-danger"
              : status.kind === "good"
                ? "	bg-brand"
                : "bg-muted"
              }`}
          />
          <span
            className={
              status.kind === "bad"
                ? "	text-danger"
                : status.kind === "good"
                  ? "	text-brand"
                  : "text-muted"
            }
          >
            {status.text}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={clearAllPicks}
            className="rounded-lg border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition 	hover:bg-brand-tint"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={generateAndSave}
            disabled={!status.canGenerate || saving}
            className="rounded-lg bg-brand px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Generating…" : "Generate seating & save →"}
          </button>
        </div>
      </div>
    </main >
  );
}
