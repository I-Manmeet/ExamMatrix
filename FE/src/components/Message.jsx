/* <Message type="error">...</Message> or <Message type="ok">...</Message>
   renders nothing when empty */

const TYPES = {
  error: "border-danger bg-danger-soft text-danger",
  ok: "border-brand bg-brand-soft text-brand"
};

export default function Message({ type = "error", id, children }) {
  if (!children) return null;
  return (
    <div
      id={id}
      role="alert"
      className={"mb-4 animate-rise rounded-lg border-l-3 px-3.5 py-2.5 text-[13px] font-semibold " + (TYPES[type] || TYPES.error)}
    >
      {children}
    </div>
  );
}
