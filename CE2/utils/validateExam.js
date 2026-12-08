/* =========================================================
   ExamMatrix — EXAM INPUT CHECKS + EXAM TIME RULES
   validateExam(body, today?, nowMinutes?) → { errors: [...], value: { examName, date, slot, subjects, halls } }
   slotsOverlap("09:00-12:00", "11:00-13:00") → true
   examPhase(exam)          → "upcoming" | "live" | "over"   (India time)
   dutiesLockedReason(exam) → "" while invigilators may still be changed
   hallDutyClosedReason(exam) → "" while attendance/incidents may be saved
========================================================= */

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const SLOT_FORMAT = /^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/;
const MAX_SUBJECTS = 20;
const MAX_HALLS = 50;

// hall duty opens a little before the exam and stays open a little after it
const HALL_DUTY_OPENS_BEFORE = 30;   // minutes before the start
const HALL_DUTY_CLOSES_AFTER = 60;   // minutes after the end

// today's date in India as YYYY-MM-DD (Render's server clock is UTC)
function todayInIndia() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

// minutes since midnight in India right now, e.g. 19:20 → 1160
function nowMinutesInIndia() {
  const [h, m] = new Date()
    .toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit" })
    .split(":")
    .map(Number);
  return (h % 24) * 60 + m;
}

// "2026-02-30" looks right but isn't a real day
function isRealDate(s) {
  if (!DATE_FORMAT.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// "09:00–11:00" or "9:00 - 11:00" → "09:00-11:00"; "" if it isn't a real slot
function normalizeSlot(value) {
  if (typeof value !== "string") return "";
  const m = /^\s*(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})\s*$/.exec(value);
  if (!m) return "";
  const [sh, sm, eh, em] = m.slice(1).map(Number);
  if (sh > 23 || eh > 23 || sm > 59 || em > 59) return "";
  if (eh * 60 + em <= sh * 60 + sm) return "";   // must end after it starts
  const pad = function (n) { return String(n).padStart(2, "0"); };
  return pad(sh) + ":" + pad(sm) + "-" + pad(eh) + ":" + pad(em);
}

function slotMinutes(slot) {
  const m = SLOT_FORMAT.exec(slot);
  return [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])];
}

// 09:00-12:00 and 11:00-13:00 overlap · 09:00-11:00 and 11:00-13:00 don't
function slotsOverlap(a, b) {
  const [aStart, aEnd] = slotMinutes(a);
  const [bStart, bEnd] = slotMinutes(b);
  return aStart < bEnd && bStart < aEnd;
}

// a list of plain text items, trimmed and without repeats; null if it isn't one
function cleanList(value, upperCase) {
  if (!Array.isArray(value)) return null;
  const out = [];
  for (const item of value) {
    if (typeof item !== "string") return null;   // blocks { "$gt": "" } and other tricks
    let v = item.trim();
    if (upperCase) v = v.toUpperCase();
    if (v && v.length <= 40 && !out.includes(v)) out.push(v);
  }
  return out;
}

// nowMinutes is only worked out when `today` really is today,
// so tests that pass a made-up date aren't affected by the clock
function validateExam(body, today = todayInIndia(), nowMinutes) {
  if (nowMinutes === undefined) nowMinutes = today === todayInIndia() ? nowMinutesInIndia() : null;

  const b = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const errors = [];

  const examName = typeof b.examName === "string" ? b.examName.trim().replace(/\s+/g, " ") : "";
  if (examName.length < 3 || examName.length > 100) errors.push("Exam name must be 3 to 100 characters");

  const date = typeof b.date === "string" ? b.date.trim() : "";
  const latest = (Number(today.slice(0, 4)) + 2) + today.slice(4);
  if (!isRealDate(date)) errors.push("Pick a valid exam date");
  else if (date < today) errors.push("The exam date can't be in the past");
  else if (date > latest) errors.push("The exam date can be at most 2 years ahead");

  const slot = normalizeSlot(b.slot);
  if (!slot) errors.push("Pick a valid slot, like 09:00-12:00");
  // an exam today must start later than right now
  else if (date === today && nowMinutes !== null && slotMinutes(slot)[0] <= nowMinutes) {
    errors.push("The " + slot + " slot has already started today. Pick a later slot or another day");
  }

  const subjects = cleanList(b.subjects, true);
  if (!subjects || subjects.length === 0) errors.push("Pick at least one subject");
  else if (subjects.length > MAX_SUBJECTS) errors.push("Pick at most " + MAX_SUBJECTS + " subjects");

  const halls = cleanList(b.halls, false);
  if (!halls || halls.length === 0) errors.push("Pick at least one hall");
  else if (halls.length > MAX_HALLS) errors.push("Pick at most " + MAX_HALLS + " halls");

  return { errors: errors, value: { examName, date, slot, subjects: subjects || [], halls: halls || [] } };
}

/* ---------- where an exam is in time ---------- */

// the exam's date as YYYY-MM-DD, whether it is saved as text or as a Date
function examDay(exam) {
  const d = exam && exam.date;
  if (d instanceof Date) return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return String(d || "").slice(0, 10);
}

// [start, end] in minutes, or null if the slot can't be read
function examMinutes(exam) {
  const slot = normalizeSlot(exam && exam.slot);
  return slot ? slotMinutes(slot) : null;
}

// "upcoming" before the start, "live" during the slot, "over" after the end
function examPhase(exam, today = todayInIndia(), nowMinutes = nowMinutesInIndia()) {
  const day = examDay(exam);
  if (!day) return "upcoming";
  if (day > today) return "upcoming";
  if (day < today) return "over";
  const mins = examMinutes(exam);
  if (!mins) return "upcoming";
  if (nowMinutes < mins[0]) return "upcoming";
  if (nowMinutes < mins[1]) return "live";
  return "over";
}

// invigilators can only be changed before the exam starts
function dutiesLockedReason(exam, today, nowMinutes) {
  const phase = examPhase(exam, today, nowMinutes);
  if (phase === "live") return "This exam has started, so its invigilators can't be changed";
  if (phase === "over") return "This exam is over, so its invigilators can't be changed";
  return "";
}

// attendance and incidents: from 30 min before the start to 60 min after the end of the slot
function hallDutyClosedReason(exam, today = todayInIndia(), nowMinutes = nowMinutesInIndia()) {
  const day = examDay(exam);
  if (!day) return "";
  if (day > today) return "Hall duty opens on the exam day (" + day + ")";
  if (day < today) return "This exam is over, so attendance and incidents can't be changed";
  const mins = examMinutes(exam);
  if (!mins) return "";
  if (nowMinutes < mins[0] - HALL_DUTY_OPENS_BEFORE) {
    return "Hall duty opens " + HALL_DUTY_OPENS_BEFORE + " minutes before the exam starts";
  }
  if (nowMinutes > mins[1] + HALL_DUTY_CLOSES_AFTER) {
    return "This exam is over, so attendance and incidents can't be changed";
  }
  return "";
}

module.exports = {
  validateExam, normalizeSlot, slotsOverlap, isRealDate, todayInIndia, nowMinutesInIndia,
  examPhase, dutiesLockedReason, hallDutyClosedReason
};
