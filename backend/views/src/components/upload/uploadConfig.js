/* Shared settings for the Upload page and its components */

export const DATASETS = ["halls", "subjects", "students", "invigilators"];

export const LABELS = { halls: "Halls", subjects: "Subjects", students: "Students", invigilators: "Invigilators" };

export const COLUMNS = {
  halls: "hallNo, rows, cols",
  subjects: "code, name, dept",
  students: "roll, name, subjects (CS301;MA201)",
  invigilators: "name, email, department, subjects, unavailable (YYYY-MM-DD)"
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_FILES = [".csv", ".xlsx", ".xls", ".json"];

// checked before anything is sent, same rules as the old page
export function fileProblem(file) {
  let dot = file.name.lastIndexOf(".");
  let ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  if (!ALLOWED_FILES.includes(ext)) return "choose a CSV, Excel or JSON file.";
  if (file.size === 0) return "that file is empty.";
  if (file.size > MAX_FILE_SIZE) return "the maximum file size is 5 MB.";
  return "";
}

// Tailwind class lists used by more than one upload component
export const card = "mb-5 animate-rise rounded-xl border border-line bg-white p-5 shadow-sm";
export const cardLabel = "mb-4 text-[11px] font-bold uppercase tracking-[0.08em] text-muted";
export const smallPrimary =
  "rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark " +
  "disabled:cursor-not-allowed disabled:opacity-60";
export const smallGhost =
  "rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand " +
  "disabled:cursor-not-allowed disabled:opacity-60";