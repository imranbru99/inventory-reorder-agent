import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Missing page</p>
      <h1 className="mt-2 font-display text-5xl">That slip is not on the bench.</h1>
      <p className="mt-3 text-muted">The address does not match a public page, a stock desk screen, or a mill office screen.</p>
      <Link className="mt-6 inline-flex rounded-full bg-[#14532d] px-4 py-2 text-sm font-semibold text-white" href="/">
        Back to the front
      </Link>
    </main>
  );
}
