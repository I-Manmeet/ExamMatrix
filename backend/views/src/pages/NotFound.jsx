import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="container py-16 text-center">
      <h1 className="text-2xl md:text-3xl">Page not found</h1>
      <p className="mt-2">That link doesn't go anywhere. <Link to="/" className="underline">Back to ExamMatrix</Link></p>
    </main>
  );
}
