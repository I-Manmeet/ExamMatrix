/* Helpers shared by Dashboard, Timetable and Report */

// the API sometimes sends a list straight, sometimes inside { data: [...] }
export function asList(reply) {
  if (Array.isArray(reply)) return reply;
  if (reply && Array.isArray(reply.data)) return reply.data;
  return [];
}

// today as YYYY-MM-DD in the user's own time zone
export function todayString() {
  let now = new Date();
  return now.getFullYear() + "-" +
    String(now.getMonth() + 1).padStart(2, "0") + "-" +
    String(now.getDate()).padStart(2, "0");
}

export function examDate(exam) {
  return String(exam.date || "").slice(0, 10);
}

export function formatDate(value) {
  let d = new Date(String(value || "").slice(0, 10) + "T00:00:00");
  if (isNaN(d)) return value || "Date not set";
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function formatTime(value) {
  let d = new Date(value);
  return isNaN(d) ? "" : d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

// "today", "upcoming" or "previous"
export function examStatus(exam) {
  let date = examDate(exam);
  let today = todayString();
  if (date === today) return "today";
  return date < today ? "previous" : "upcoming";
}

// date, then start time, then name
export function sortExams(exams) {
  return exams.slice().sort(function (a, b) {
    return examDate(a).localeCompare(examDate(b)) ||
      String(a.slot || "").localeCompare(String(b.slot || "")) ||
      String(a.examName || "").localeCompare(String(b.examName || ""));
  });
}

// [[key, items], ...] in the order keys first appear (so a sorted list stays sorted)
export function groupBy(list, keyOf) {
  let groups = new Map();
  list.forEach(function (item) {
    let key = keyOf(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return [...groups.entries()];
}

export function percent(part, whole) {
  return whole ? Math.round((part / whole) * 100) : 0;
}

// Tailwind class lists used on all three pages
export const card = "animate-rise rounded-xl border border-line bg-white p-5 shadow-sm";
export const cardLabel = "mb-4 text-[11px] font-bold uppercase tracking-[0.08em] text-muted";
export const buttonPrimary =
  "inline-flex items-center justify-center rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white " +
  "transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60";
export const buttonGhost =
  "inline-flex items-center justify-center rounded-lg border border-line px-3.5 py-2 text-[13px] font-semibold text-ink " +
  "transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-60";

export const STATUS_BADGE = {
  today: "bg-gold-soft text-gold",
  upcoming: "bg-brand-soft text-brand",
  previous: "bg-cream text-muted"
};