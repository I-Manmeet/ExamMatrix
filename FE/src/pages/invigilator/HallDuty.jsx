import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../api/client";
import Spinner from "../../components/Spinner";
import Message from "../../components/Message";

// Set to true ONLY if demonstrating attendance on a date other than exam.date
const ALWAYS_EDITABLE = false;

const INCIDENT_TYPES = [
  "Unfair means suspected",
  "Unauthorised material found",
  "Student unwell",
  "Seat dispute",
  "Late arrival",
  "Other",
];

const SUBJECT_BADGES = [
  "border-brand/40 bg-brand/10 text-ink",
  "border-sky-400/40 bg-sky-50 text-ink",
  "border-amber-400/40 bg-gold-soft text-ink",
  "border-purple-400/40 bg-purple-50 text-ink",
  "border-rose-400/40 bg-danger-soft text-ink",
];

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function formatLongDate(value) {
  const d = new Date(`${String(value || "").slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(value || "");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export default function HallDuty() {
  // Route param is :examId in App.jsx, carrying the dutyId from MyDuties
  const { examId: dutyId } = useParams();

  const [duty, setDuty] = useState(null);
  const [marks, setMarks] = useState({});
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [savingRolls, setSavingRolls] = useState({});
  const [bulkSaving, setBulkSaving] = useState(false);
  const [attMsg, setAttMsg] = useState({ type: "", text: "" });
  const [searchRoll, setSearchRoll] = useState("");

  // Incident form state
  const [incidentType, setIncidentType] = useState(INCIDENT_TYPES[0]);
  const [incidentRoll, setIncidentRoll] = useState("");
  const [incidentDesc, setIncidentDesc] = useState("");
  const [incidentSaving, setIncidentSaving] = useState(false);
  const [incidentMsg, setIncidentMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setLoadError("");
        const data = await api(
          "GET",
          `/invigilators/me/duties/${encodeURIComponent(dutyId)}`
        );
        if (!active) return;
        setDuty({
          ...data,
          grid: Array.isArray(data.grid) ? data.grid : [],
          exam: {
            ...data.exam,
            subjects: Array.isArray(data.exam?.subjects) ? data.exam.subjects : [],
          },
        });
        setMarks(data.marks || {});
        setIncidents(Array.isArray(data.incidents) ? data.incidents : []);
      } catch (err) {
        if (active) setLoadError(err.message || "Could not load this hall.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [dutyId]);

  const allRolls = useMemo(() => {
    if (!duty) return [];
    const list = [];
    for (const row of duty.grid) {
      if (!Array.isArray(row)) continue;
      for (const cell of row) {
        const r = cell?.roll ? String(cell.roll).trim().toUpperCase() : "";
        if (r) list.push(r);
      }
    }
    return list;
  }, [duty]);

  const gridCols = useMemo(() => {
    if (!duty) return 1;
    return duty.grid.reduce(
      (max, row) => Math.max(max, Array.isArray(row) ? row.length : 0),
      1
    );
  }, [duty]);

  const lockInfo = useMemo(() => {
    if (!duty) return { canEdit: false, note: "" };
    const day = String(duty.exam?.date || "").slice(0, 10);
    const today = todayString();
    if (ALWAYS_EDITABLE || day === today) {
      return { canEdit: true, note: "" };
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && day > today) {
      return {
        canEdit: false,
        note: `Attendance opens on ${formatLongDate(day)}.`,
      };
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && day < today) {
      return {
        canEdit: false,
        note: `This exam was on ${formatLongDate(day)}. Attendance is closed.`,
      };
    }
    return {
      canEdit: false,
      note: "Attendance and incidents can only be recorded on the exam day.",
    };
  }, [duty]);

  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    for (const r of allRolls) {
      if (marks[r] === "present") present++;
      else if (marks[r] === "absent") absent++;
    }
    return {
      total: allRolls.length,
      present,
      absent,
      unmarked: allRolls.length - present - absent,
    };
  }, [allRolls, marks]);

  const subjectColorMap = useMemo(() => {
    const map = {};
    (duty?.exam?.subjects || []).forEach((code, idx) => {
      map[code] = SUBJECT_BADGES[idx % SUBJECT_BADGES.length];
    });
    return map;
  }, [duty]);

  async function handleSeatToggle(roll) {
    if (!lockInfo.canEdit || bulkSaving || savingRolls[roll]) return;
    const before = marks[roll];
    const next = before === "present" ? "absent" : "present";

    setMarks((prev) => ({ ...prev, [roll]: next }));
    setSavingRolls((prev) => ({ ...prev, [roll]: true }));
    setAttMsg({ type: "", text: "" });

    try {
      await api(
        "PUT",
        `/exams/${encodeURIComponent(duty.exam.examId)}/hall/attendance`,
        { hall: duty.hall, marks: [{ roll, status: next }] }
      );
    } catch (err) {
      setMarks((prev) => {
        const copy = { ...prev };
        if (before) copy[roll] = before;
        else delete copy[roll];
        return copy;
      });
      setAttMsg({
        type: "error",
        text: `Could not save ${roll}: ${err.message}`,
      });
    } finally {
      setSavingRolls((prev) => {
        const copy = { ...prev };
        delete copy[roll];
        return copy;
      });
    }
  }

  async function handleMarkRestPresent() {
    if (!lockInfo.canEdit || bulkSaving) return;
    if (Object.keys(savingRolls).length > 0) {
      setAttMsg({ type: "error", text: "Wait a moment, a mark is still saving." });
      return;
    }
    const rest = allRolls.filter((r) => !marks[r]);
    if (rest.length === 0) {
      setAttMsg({ type: "success", text: "Everyone is already marked." });
      return;
    }
    if (!window.confirm(`Mark ${rest.length} unmarked student(s) present?`)) return;

    setBulkSaving(true);
    setAttMsg({ type: "", text: "" });
    setMarks((prev) => {
      const next = { ...prev };
      rest.forEach((r) => {
        next[r] = "present";
      });
      return next;
    });

    try {
      await api(
        "PUT",
        `/exams/${encodeURIComponent(duty.exam.examId)}/hall/attendance`,
        {
          hall: duty.hall,
          marks: rest.map((r) => ({ roll: r, status: "present" })),
        }
      );
      setAttMsg({
        type: "success",
        text: `${rest.length} student(s) marked present.`,
      });
    } catch (err) {
      setMarks((prev) => {
        const copy = { ...prev };
        rest.forEach((r) => delete copy[r]);
        return copy;
      });
      setAttMsg({ type: "error", text: `Could not save: ${err.message}` });
    } finally {
      setBulkSaving(false);
    }
  }

  async function handleIncidentSubmit(e) {
    e.preventDefault();
    if (!lockInfo.canEdit || incidentSaving) return;
    const description = incidentDesc.trim();
    if (!description) {
      setIncidentMsg({ type: "error", text: "Add a short description first." });
      return;
    }
    if (description.length > 1000) {
      setIncidentMsg({
        type: "error",
        text: "Keep the description under 1000 characters.",
      });
      return;
    }

    setIncidentSaving(true);
    setIncidentMsg({ type: "", text: "" });
    try {
      const saved = await api(
        "POST",
        `/exams/${encodeURIComponent(duty.exam.examId)}/hall/incidents`,
        {
          hall: duty.hall,
          roll: incidentRoll,
          type: incidentType,
          description,
        }
      );
      setIncidents((prev) => [saved, ...prev]);
      setIncidentRoll("");
      setIncidentDesc("");
      setIncidentMsg({ type: "success", text: "Report sent to the exam cell." });
    } catch (err) {
      setIncidentMsg({
        type: "error",
        text: `Could not send report: ${err.message}`,
      });
    } finally {
      setIncidentSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Spinner text="Loading hall seating and duty details..." />
      </main>
    );
  }

  if (loadError || !duty) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Message type="error">{loadError || "Not your hall or duty not found."}</Message>
        <Link
          to="/invigilator"
          className="mt-4 inline-block rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white"
        >
          ← Back to My Duties
        </Link>
      </main>
    );
  }

  const query = searchRoll.trim().toUpperCase();
  const sortedIncidents = [...incidents].sort((a, b) =>
    String(b.time || "").localeCompare(String(a.time || ""))
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Top Back Link + Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/invigilator"
            className="text-xs font-semibold text-brand hover:underline"
          >
            ← My Duties
          </Link>
          <h1 className="mt-1 font-serif text-[28px] font-semibold text-ink">
            {duty.hall} · {duty.exam.examName}
          </h1>
          <p className="text-sm text-muted">
            {formatLongDate(duty.exam.date)} · {duty.exam.slot} ·{" "}
            {duty.exam.subjects.join(", ")} · Position #{duty.position}
          </p>
        </div>
        <span className="self-start rounded-full border border-line bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-ink sm:self-auto">
          {duty.exam.examId}
        </span>
      </div>

      {/* Date Lock Banner */}
      {!lockInfo.canEdit && lockInfo.note && (
        <div className="mb-6 rounded-xl border border-line bg-gold-soft px-4 py-3 text-sm font-medium text-ink">
          {lockInfo.note}
        </div>
      )}

      {/* Attendance Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Seated</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-ink">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Present</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-brand">{stats.present}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Absent</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-danger">{stats.absent}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Unmarked</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-muted">{stats.unmarked}</p>
        </div>
      </div>

      {/* Controls: Search + Mark Rest Present */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-muted">Subjects:</span>
          {duty.exam.subjects.map((code) => (
            <span
              key={code}
              className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                subjectColorMap[code] || "border-line bg-cream text-ink"
              }`}
            >
              {code}
            </span>
          ))}
          <span className="ml-2 text-xs text-muted">Tap seat to toggle Present / Absent</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Find roll number..."
            value={searchRoll}
            onChange={(e) => setSearchRoll(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          />
          <button
            type="button"
            disabled={!lockInfo.canEdit || bulkSaving}
            onClick={handleMarkRestPresent}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bulkSaving ? "Saving..." : "Mark rest present"}
          </button>
        </div>
      </div>

      {attMsg.text && (
        <div className="mb-4">
          <Message type={attMsg.type === "error" ? "error" : "success"}>
            {attMsg.text}
          </Message>
        </div>
      )}

      {/* Seat Grid */}
      <section className="mb-8 rounded-xl border border-line bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold">{duty.hall} Seat Map</h2>
          <span className="text-xs text-muted">
            {duty.grid.length}×{gridCols} · {stats.total} students
          </span>
        </div>

        <div className="mb-4 rounded-md bg-cream py-1.5 text-center text-[11px] font-bold uppercase tracking-widest text-muted">
          ↑ FRONT OF HALL ↑
        </div>

        {allRolls.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            Nobody is seated in this hall yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${gridCols}, minmax(88px, 1fr))`,
              }}
            >
              {duty.grid.map((row, rIdx) =>
                Array.from({ length: gridCols }).map((_, cIdx) => {
                  const cell = Array.isArray(row) ? row[cIdx] : null;
                  const roll = cell?.roll
                    ? String(cell.roll).trim().toUpperCase()
                    : "";

                  if (!roll) {
                    return (
                      <div
                        key={`empty-${rIdx}-${cIdx}`}
                        className="rounded-lg border border-dashed border-line bg-cream/50 p-2.5 text-center text-[11px] text-muted"
                      >
                        Empty
                      </div>
                    );
                  }

                  const status = marks[roll]; // "present" | "absent" | undefined
                  const isMatch = query && roll.includes(query);
                  const isDimmed = query && !isMatch;
                  const isSaving = Boolean(savingRolls[roll]);

                  let statusStyle =
                    subjectColorMap[cell.code] || "border-line bg-white text-ink";
                  if (status === "present") {
                    statusStyle = "border-brand bg-brand text-white";
                  } else if (status === "absent") {
                    statusStyle = "border-danger bg-danger-soft text-danger";
                  }

                  return (
                    <button
                      key={roll}
                      type="button"
                      disabled={!lockInfo.canEdit || isSaving}
                      onClick={() => handleSeatToggle(roll)}
                      title={`${roll} · ${cell.code || ""} · Seat ${
                        rIdx * gridCols + cIdx + 1
                      }`}
                      className={`rounded-lg border p-2.5 text-left transition ${statusStyle} ${
                        lockInfo.canEdit
                          ? "cursor-pointer hover:opacity-90"
                          : "cursor-default"
                      } ${isMatch ? "ring-2 ring-ink ring-offset-2" : ""} ${
                        isDimmed ? "opacity-30" : ""
                      } ${isSaving ? "opacity-60" : ""}`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span>{cell.code || ""}</span>
                        <span>
                          {status === "present"
                            ? "✓"
                            : status === "absent"
                            ? "✕"
                            : "•"}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-xs font-semibold">
                        {roll}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>

      {/* Incidents Section */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Report Incident Form */}
        <section className="rounded-xl border border-line bg-white p-5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
            Hall Log
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold">Report an Incident</h2>

          {incidentMsg.text && (
            <div className="mt-3">
              <Message type={incidentMsg.type === "error" ? "error" : "success"}>
                {incidentMsg.text}
              </Message>
            </div>
          )}

          <form onSubmit={handleIncidentSubmit} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted">
                Incident Type
              </label>
              <select
                value={incidentType}
                disabled={!lockInfo.canEdit || incidentSaving}
                onChange={(e) => setIncidentType(e.target.value)}
                className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand disabled:bg-cream"
              >
                {INCIDENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted">
                Student Roll Number (optional)
              </label>
              <select
                value={incidentRoll}
                disabled={!lockInfo.canEdit || incidentSaving}
                onChange={(e) => setIncidentRoll(e.target.value)}
                className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand disabled:bg-cream"
              >
                <option value="">— Not about one student —</option>
                {[...allRolls].sort().map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted">
                Description
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                disabled={!lockInfo.canEdit || incidentSaving}
                value={incidentDesc}
                onChange={(e) => setIncidentDesc(e.target.value)}
                placeholder="Describe what happened..."
                className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand disabled:bg-cream"
              />
            </div>

            <button
              type="submit"
              disabled={!lockInfo.canEdit || incidentSaving}
              className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {incidentSaving ? "Sending..." : "Send Report to Exam Cell"}
            </button>
          </form>
        </section>

        {/* Reported Incidents List */}
        <section className="rounded-xl border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                Submitted Reports
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold">Hall Incidents</h2>
            </div>
            <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-semibold text-ink">
              {sortedIncidents.length} reported
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {sortedIncidents.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
                Nothing reported yet.
              </p>
            ) : (
              sortedIncidents.map((inc, idx) => (
                <div
                  key={inc._id || `${inc.type}-${idx}`}
                  className="rounded-lg border border-line bg-cream/50 p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-ink">
                      {inc.type}
                      {inc.roll ? ` · ${inc.roll}` : ""}
                    </strong>
                    <span className="text-xs text-muted">{formatTime(inc.time)}</span>
                  </div>
                  <p className="mt-1 text-muted">{inc.description}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}