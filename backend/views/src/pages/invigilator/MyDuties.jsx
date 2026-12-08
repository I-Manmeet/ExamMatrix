import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";
import Message from "../../components/Message";

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function dutyStatus(duty) {
  const today = todayString();
  if (duty.date < today) return "completed";
  if (duty.date === today) return "today";
  return "upcoming";
}

function formatLongDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function MyDuties() {
  const { user } = useAuth();
  const [duties, setDuties] = useState([]);
  const [activeTab, setActiveTab] = useState("upcoming");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await api("GET", "/invigilators/me/duties");
        if (active) setDuties(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Could not load your duties.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const upcoming = duties.filter((d) => dutyStatus(d) !== "completed");
    const days = new Set(duties.map((d) => d.date));
    const students = upcoming.reduce((sum, d) => sum + (d.students || 0), 0);
    return {
      total: duties.length,
      upcomingCount: upcoming.length,
      pastCount: duties.length - upcoming.length,
      days: days.size,
      students,
    };
  }, [duties]);

  const groupedDuties = useMemo(() => {
    const filtered = duties.filter((d) => {
      const done = dutyStatus(d) === "completed";
      return activeTab === "past" ? done : !done;
    });

    filtered.sort((a, b) => {
      const order =
        String(a.date).localeCompare(String(b.date)) ||
        String(a.slot).localeCompare(String(b.slot));
      return activeTab === "past" ? -order : order;
    });

    const groups = [];
    for (const duty of filtered) {
      const last = groups[groups.length - 1];
      if (last && last.date === duty.date) {
        last.items.push(duty);
      } else {
        groups.push({ date: duty.date, items: [duty] });
      }
    }
    return groups;
  }, [duties, activeTab]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Spinner text="Loading your invigilation duties..." />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
            Invigilator Portal
          </p>
          <h1 className="font-serif text-[28px] font-semibold">
            Hello, {user?.name || "Invigilator"}
          </h1>
          <p className="text-sm text-muted">
            Your assigned exam halls, schedules, and co-invigilators.
          </p>
        </div>
        {user?.invId && (
          <span className="self-start rounded-full border border-line bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-ink sm:self-auto">
            {user.invId}
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6">
          <Message type="error">{error}</Message>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Total Duties</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-ink">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Upcoming</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-brand">{stats.upcomingCount}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Duty Days</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-ink">{stats.days}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Upcoming Students</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-ink">{stats.students}</p>
        </div>
      </div>

      <div className="mb-6 flex gap-2 border-b border-line pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("upcoming")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === "upcoming"
              ? "bg-brand text-white"
              : "border border-line bg-white text-muted hover:text-ink"
          }`}
        >
          Upcoming ({stats.upcomingCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("past")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === "past"
              ? "bg-brand text-white"
              : "border border-line bg-white text-muted hover:text-ink"
          }`}
        >
          Completed ({stats.pastCount})
        </button>
      </div>

      {groupedDuties.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-10 text-center">
          <p className="font-serif text-lg font-semibold text-ink">
            {activeTab === "past" ? "No completed duties yet" : "No upcoming duties"}
          </p>
          <p className="mt-1 text-sm text-muted">
            Duties appear here as soon as the exam cell assigns you.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedDuties.map((group) => (
            <section key={group.date}>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
                {formatLongDate(group.date)}
              </h2>
              <div className="space-y-3">
                {group.items.map((duty) => {
                  const status = dutyStatus(duty);
                  const d = new Date(`${duty.date}T00:00:00`);
                  const dayNum = Number.isNaN(d.getTime()) ? "--" : d.getDate();
                  const monthShort = Number.isNaN(d.getTime())
                    ? ""
                    : d.toLocaleDateString("en", { month: "short" });
                  const subjects = duty.exam?.subjects || [];
                  const coInv = duty.coInvigilators || [];

                  return (
                    <div
                      key={duty.id}
                      className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-line bg-cream text-center">
                          <span className="font-serif text-lg font-bold leading-none text-ink">
                            {dayNum}
                          </span>
                          <span className="mt-1 text-[10px] font-bold uppercase text-muted">
                            {monthShort}
                          </span>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-ink">
                              {duty.hall} · {duty.exam?.examName || "Exam"}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                status === "today"
                                  ? "bg-gold-soft text-ink"
                                  : status === "upcoming"
                                  ? "bg-brand/10 text-brand"
                                  : "border border-line bg-cream text-muted"
                              }`}
                            >
                              {status === "today"
                                ? "Today"
                                : status === "upcoming"
                                ? "Upcoming"
                                : "Completed"}
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                            <span>Slot: {duty.slot}</span>
                            <span>{duty.students || 0} students</span>
                            <span className="font-mono">{duty.exam?.examId}</span>
                            {subjects.map((code) => (
                              <span
                                key={code}
                                className="rounded border border-line bg-cream px-1.5 py-0.5 font-mono text-[11px] text-ink"
                              >
                                {code}
                              </span>
                            ))}
                          </div>

                          <p className="mt-1.5 text-xs text-muted">
                            {coInv.length > 0
                              ? `With ${coInv.join(", ")}`
                              : "Sole invigilator in this hall"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end">
                        <Link
                          to={`/invigilator/duty/${encodeURIComponent(duty.id)}`}
                          className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                        >
                          {status === "completed" ? "View hall →" : "Open hall →"}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
