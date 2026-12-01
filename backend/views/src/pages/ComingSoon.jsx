/* placeholder for pages that haven't been converted yet;
   replace it in App.jsx with the real page when you build it */

export default function ComingSoon({ name, owner }) {
  return (
    <main className="container py-16">
      <h1 className="text-2xl md:text-3xl">{name}</h1>
      <p className="mt-2 font-mono text-sm opacity-70">Coming soon · {owner} is converting this page.</p>
    </main>
  );
}
