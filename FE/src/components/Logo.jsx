/* the "EM ExamMatrix" mark; markOnly shows just the green square */

export default function Logo({ markOnly }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-md bg-brand font-serif text-sm font-bold text-white">EM</span>
      {!markOnly && <span className="font-serif text-lg font-semibold tracking-tight text-white">ExamMatrix</span>}
    </span>
  );
}
