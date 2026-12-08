/* =========================================================
   EXAM REPORT — port of reports.html + reports.js
   Attendance per hall, absent students, incidents.
   Opened as /admin/exams/EXM-0001-0001/report
========================================================= */

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import Message from "../../components/Message";
import Spinner from "../../components/Spinner";
import DataTable from "../../components/admin/DataTable";
import { inputClass } from "../../utils/ui";
import { asList, formatDate, formatTime, percent, card, cardLabel } from "../../components/admin/examHelpers";

// reportedBy can be { invId, name } or just the invId
function reporterName(value) {
  if (value && typeof value === "object") return value.name || value.invId || "";
  return value || "";
}

function AttendanceBar({ hall }) {
  return (
    <div className="min-w-40">
      <div className="flex h-2 overflow-hidden rounded-full bg-cream">
        <span className="bg-brand" style={{ width: percent(hall.present, hall.students) + "%" }} />
        <span className="bg-danger" style={{ width: percent(hall.absent, hall.students) + "%" }} />
      </div>
    </div>
  );
}

const HALL_COLUMNS = [
  { key: "hall", label: "Hall", render: function (h) { return <strong>{h.hall}</strong>; } },
  { key: "students", label: "Students" },
  { key: "present", label: "Present" },
  { key: "absent", label: "Absent", render: function (h) { return <span className={h.absent ? "font-semibold text-danger" : ""}>{h.absent}</span>; } },
  { key: "unmarked", label: "Unmarked", render: function (h) { return Math.max(0, h.students - h.present - h.absent); } },
  { key: "bar", label: "Attendance", render: function (h) { return <AttendanceBar hall={h} />; } },
  {
    key: "invigilators", label: "Invigilators", render: function (h) {
      return (h.invigilators || []).length
        ? h.invigilators.map(function (i) { return i.name; }).join(", ")
        : <span className="text-muted">None assigned</span>;
    }
  }
];

const ABSENT_COLUMNS = [
  { key: "roll", label: "Roll", render: function (a) { return <span className="font-mono">{a.roll}</span>; } },
  { key: "hall", label: "Hall" },
  { key: "code", label: "Subject" }
];

const INCIDENT_COLUMNS = [
  { key: "time", label: "Time", render: function (i) { return formatTime(i.createdAt); } },
  { key: "type", label: "Type", render: function (i) { return <span className="rounded-full bg-danger-soft px-2 py-0.5 text-[11px] font-bold uppercase text-danger">{i.type}</span>; } },
  { key: "hall", label: "Hall" },
  { key: "roll", label: "Roll", render: function (i) { return i.roll ? <span className="font-mono">{i.roll}</span> : "—"; } },
  { key: "description", label: "What happened", render: function (i) { return <span className="whitespace-pre-wrap">{i.description}</span>; } },
  { key: "by", label: "Reported by", render: function (i) { return reporterName(i.reportedBy); } }
];

export default function Report() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);          // for the exam picker
  const [report, setReport] = useState(null);
  const [loadedId, setLoadedId] = useState(null);  // which exam `report` belongs to
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [incidentType, setIncidentType] = useState("all");

  // exam list for the picker (once)
  useEffect(function () {
    api("GET", "/exams").then(function (r) { setExams(asList(r)); }).catch(function () {});
  }, []);

  // the report, again every time the exam in the URL changes
  useEffect(function () {
    let active = true;
    api("GET", "/reports/" + encodeURIComponent(examId))
      .then(function (r) {
        if (!active) return;
        setReport(r);
        setError("");
        setLoadedId(examId);
        setSearch("");
        setIncidentType("all");
      })
      .catch(function (err) {
        if (!active) return;
        setReport(null);
        setError(err.status === 404 ? "Exam " + examId + " was not found." : err.message);
        setLoadedId(examId);
      });
    return function () { active = false; };
  }, [examId]);

  const loading = loadedId !== examId;

  const picker = exams.length > 0 && (
    <select className={inputClass + " sm:max-w-xs"} value={examId}
      onChange={function (e) { navigate("/admin/exams/" + encodeURIComponent(e.target.value) + "/report"); }}>
      {!exams.some(function (e) { return e.examId === examId; }) && <option value={examId}>{examId}</option>}
      {exams.map(function (e) {
        return <option key={e.examId} value={e.examId}>{e.examId} · {e.examName}</option>;
      })}
    </select>
  );

  let body = null;
  if (loading) {
    body = <Spinner text="Loading report..." />;
  } else if (error) {
    body = (
      <>
        <Message type="error">{error}</Message>
        <Link to="/admin" className="text-sm font-semibold text-brand hover:underline">← Back to dashboard</Link>
      </>
    );
  } else if (report) {
    const halls = report.halls || [];
    const absent = report.absent || [];
    const incidents = report.incidents || [];

    const totals = halls.reduce(function (sum, h) {
      return { students: sum.students + h.students, present: sum.present + h.present, absent: sum.absent + h.absent };
    }, { students: 0, present: 0, absent: 0 });
    const marked = totals.present + totals.absent;

    const query = search.trim().toUpperCase();
    const absentShown = absent.filter(function (a) { return !query || String(a.roll).toUpperCase().includes(query); });
    const types = [...new Set(incidents.map(function (i) { return i.type; }))];
    const incidentsShown = incidents.filter(function (i) { return incidentType === "all" || i.type === incidentType; });

    const stats = [
      ["Attendance", marked ? percent(totals.present, marked) + "%" : "—", ""],
      ["Present", totals.present, ""],
      ["Absent", totals.absent, totals.absent ? "text-danger" : ""],
      ["Incidents", incidents.length, incidents.length ? "text-danger" : ""]
    ];

    body = (
      <>
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(function ([label, value, colour]) {
            return (
              <div key={label} className="animate-rise rounded-xl border border-line bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
                <p className={"mt-1 font-serif text-[26px] font-semibold " + colour}>{value}</p>
              </div>
            );
          })}
        </div>
        <p className="-mt-3 mb-6 text-xs text-muted">
          Attendance is out of the {marked} student(s) marked so far, of {totals.students} seated.
        </p>

        <section className={card + " mb-5"}>
          <p className={cardLabel}>Attendance per hall</p>
          <DataTable columns={HALL_COLUMNS} rows={halls} rowKey={function (h) { return h.hall; }}
            empty="No seated halls. Generate seating for this exam first." />
        </section>

        <section className={card + " mb-5"}>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className={cardLabel + " mb-0"}>Absent students · {absent.length}</p>
            {absent.length > 0 && (
              <input className={inputClass + " sm:max-w-56"} placeholder="Search roll number" value={search}
                onChange={function (e) { setSearch(e.target.value); }} />
            )}
          </div>
          <DataTable columns={ABSENT_COLUMNS} rows={absentShown} rowKey={function (a) { return a.roll; }}
            empty={absent.length ? "No absent student with that roll number." : "Nobody marked absent yet."} />
        </section>

        <section className={card + " mb-5"}>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className={cardLabel + " mb-0"}>Incidents · {incidents.length}</p>
            {types.length > 1 && (
              <select className={inputClass + " sm:max-w-56"} value={incidentType}
                onChange={function (e) { setIncidentType(e.target.value); }}>
                <option value="all">All types</option>
                {types.map(function (t) { return <option key={t} value={t}>{t}</option>; })}
              </select>
            )}
          </div>
          <DataTable columns={INCIDENT_COLUMNS} rows={incidentsShown} rowKey={function (i, n) { return i.id || n; }}
            empty="No incidents reported. Invigilators report these from the Hall Duty page." />
        </section>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/admin" className="text-[13px] font-semibold text-brand hover:underline">← Dashboard</Link>
      <div className="mb-6 mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[28px] font-semibold">Exam report</h1>
          <p className="text-sm text-muted">
            {report && !loading
              ? report.exam.examName + " · " + formatDate(report.exam.date) + " · " + report.exam.slot
              : examId}
          </p>
        </div>
        {picker}
      </div>
      {body}
    </div>
  );
}