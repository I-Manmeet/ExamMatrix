/* =========================================================
   EXAM TIME — the same rules as the server (India time)
   examPhase(exam) → "upcoming" | "live" | "over"
   slotStarted(date, slot) → true if that slot today has begun
========================================================= */

// today in India as YYYY-MM-DD
export function todayInIndia() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

// minutes since midnight in India, e.g. 20:05 → 1205
export function nowMinutesInIndia() {
  let [h, m] = new Date()
    .toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit" })
    .split(":")
    .map(Number);
  return (h % 24) * 60 + m;
}

// "09:00-11:00" → [540, 660], or null
export function slotMinutes(slot) {
  let m = /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/.exec(String(slot || "").trim());
  if (!m) return null;
  return [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])];
}

export function slotStarted(date, slot) {
  let mins = slotMinutes(slot);
  return date === todayInIndia() && Boolean(mins) && nowMinutesInIndia() >= mins[0];
}

export function examPhase(exam) {
  let day = String((exam && exam.date) || "").slice(0, 10);
  let today = todayInIndia();
  if (!day || day > today) return "upcoming";
  if (day < today) return "over";
  let mins = slotMinutes(exam.slot);
  if (!mins) return "upcoming";
  let now = nowMinutesInIndia();
  if (now < mins[0]) return "upcoming";
  if (now < mins[1]) return "live";
  return "over";
}

// text + Tailwind classes for a small status badge
export const PHASE_BADGE = {
  upcoming: { text: "Upcoming", className: "bg-brand-soft text-brand" },
  live: { text: "In progress", className: "bg-gold-soft text-gold" },
  over: { text: "Completed", className: "bg-cream text-muted" }
};
