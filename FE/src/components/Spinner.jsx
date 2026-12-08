export default function Spinner({ text = "Loading..." }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 font-mono text-sm text-muted">
      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true"></span>
      {text}
    </div>
  );
}
