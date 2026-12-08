/* the demo seating card in the hero; hover a seat to see who sits there */

import { useState } from "react";

const SUBJECTS = {
  cs: { code: "AI302", colour: "bg-subject-a" },
  ma: { code: "CS301", colour: "bg-subject-b" },
  ph: { code: "EC301", colour: "bg-subject-c" }
};

const PREVIEW_SEATS = [
  { roll: "24AI1001", sub: "cs", name: "Aarav Sharma" }, { roll: "24CS2001", sub: "ma", name: "Vihaan Das" },
  { roll: "24AI1002", sub: "cs", name: "Diya Patel" }, { roll: "24CS2002", sub: "ma", name: "Aadhya Bose" },
  { roll: "24AI1003", sub: "cs", name: "Vivaan Gupta" }, { roll: "24CS2003", sub: "ma", name: "Kabir Shah" },
  { roll: "24AI1005", sub: "cs", name: "Aditya Rao" }, { roll: "24CS2004", sub: "ma", name: "Anika Pillai" },
  { roll: "24AI1004", sub: "cs", name: "Ananya Iyer" }, { roll: "24CS2005", sub: "ma", name: "Navya Pandey" },
  { roll: "24AI1006", sub: "cs", name: "Ishita Menon" }, { roll: "24CS2006", sub: "ma", name: "Sai Krishnan" },
  { roll: "24EC3001", sub: "ph", name: "Anaya Mishra" }, { roll: "24CS2007", sub: "ma", name: "Zara Sheikh" },
  { roll: "24AI1007", sub: "cs", name: "Kabir Nair" }, { roll: "24EC3002", sub: "ph", name: "Dhruv Saxena" },
  { roll: "24AI1008", sub: "cs", name: "Rhea Verma" }, { roll: "24CS2008", sub: "ma", name: "Advik Malhotra" },
  { roll: "24AI1009", sub: "cs", name: "Arjun Reddy" }, { roll: "24CS2009", sub: "ma", name: "Kiara Chopra" }
];

export default function HeroSeatPreview() {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="animate-rise rounded-2xl bg-white p-5 text-ink shadow-2xl shadow-black/40 sm:p-6">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-baseline gap-2">
          <span className="font-serif text-lg font-semibold">Block A - Room 101</span>
          <span className="font-mono text-[13px] text-muted">6×5 · 30 seats</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
          <span className="size-1.5 rounded-full bg-brand"></span>0 conflicts
        </span>
      </div>

      <div className="mb-3.5 flex flex-wrap gap-3">
        {Object.keys(SUBJECTS).map(function (key) {
          return (
            <span key={key} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <span className={"size-2.5 rounded-sm " + SUBJECTS[key].colour}></span>{SUBJECTS[key].code}
            </span>
          );
        })}
      </div>

      <div className="mb-2.5 rounded border-b border-dashed border-line bg-cream py-1.5 text-center font-mono text-[11px] tracking-[0.12em] text-muted/70">
        ↑ F R O N T (BLACKBOARD) ↑
      </div>

      <div className="mb-4 grid grid-cols-5 gap-2">
        {PREVIEW_SEATS.map(function (seat, i) {
          return (
            <div
              key={seat.roll}
              className={
                "flex aspect-[1.25/1] cursor-pointer animate-pop flex-col items-center justify-center rounded-md font-mono text-white " +
                "shadow-sm transition hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg " + SUBJECTS[seat.sub].colour
              }
              style={{ animationDelay: (300 + i * 45) + "ms" }}   // seats pop in one by one
              onMouseEnter={function () { setHovered(seat); }}
              onMouseLeave={function () { setHovered(null); }}
            >
              <span className="text-xs font-bold leading-tight">{seat.roll.slice(-3)}</span>
              <span className="text-[10px] opacity-90">{seat.sub.toUpperCase()}</span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
        <div className="flex min-h-6 items-center text-muted">
          {hovered
            ? <span><span className="font-mono font-semibold text-brand">{hovered.roll}</span> · {hovered.name}</span>
            : <span>💡 Hover any seat to inspect student details</span>}
        </div>
        <span className="rounded-full border border-brand-soft bg-brand-tint px-2.5 py-1 font-mono font-semibold whitespace-nowrap text-brand">
          ✓ 0 clashes verified
        </span>
      </div>
    </div>
  );
}
