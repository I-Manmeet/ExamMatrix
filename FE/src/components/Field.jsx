/* a labelled form field; the label turns green while you type in it
   <Field id="email" label="Admin email"><input id="email" ... /></Field> */

export default function Field({ id, label, children }) {
  return (
    <div className="group mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink transition group-focus-within:text-brand">
        {label}
      </label>
      {children}
    </div>
  );
}
