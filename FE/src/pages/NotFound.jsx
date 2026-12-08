import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto min-h-[50vh] max-w-6xl px-6 py-16 text-center">
      <h1 className="font-serif text-2xl font-semibold md:text-3xl">Page not found</h1>
      <p className="mt-2 text-muted">
        That link doesn't go anywhere. <Link to="/" className="font-semibold text-brand hover:underline">Back to ExamMatrix</Link>
      </p>
    </main>
  );
}
