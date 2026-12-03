/* placeholder for pages that haven't been converted yet;
   replace it in App.jsx with the real page when you build it */

export default function ComingSoon({ name, owner }) {
  return (
    <main className="mx-auto min-h-[50vh] max-w-6xl px-6 py-16">
      <h1 className="font-serif text-2xl font-semibold md:text-3xl">{name}</h1>
      <p className="mt-2 font-mono text-sm text-muted">Coming soon · {owner} is converting this page.</p>
    </main>
  );
}
