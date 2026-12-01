/* <Message type="error">...</Message> or <Message type="ok">...</Message>
   uses .msg-error / .msg-ok from theme.css; renders nothing when empty */

export default function Message({ type = "error", id, children }) {
  if (!children) return null;
  return (
    <div id={id} role="alert" className={type === "ok" ? "msg-ok" : "msg-error"} style={{ display: "block" }}>
      {children}
    </div>
  );
}
