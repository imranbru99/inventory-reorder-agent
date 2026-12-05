export function ErrorState({ reset, title }: { reset?: () => void; title?: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Bench error</p>
      <h1 className="mt-2 font-display text-4xl">{title ?? "The page stopped before the ledger finished loading."}</h1>
      <p className="mt-3 text-muted">Stock records stay in the local database. Try the page again.</p>
      {reset ? (
        <button type="button" className="mt-4 rounded-full bg-[#14532d] px-4 py-2 text-sm font-semibold text-white" onClick={() => reset()}>
          Try again
        </button>
      ) : null}
    </div>
  );
}
