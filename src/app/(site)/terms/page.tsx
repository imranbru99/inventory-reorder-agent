import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Terms</p>
      <h1 className="mt-2 font-display text-5xl">How the bench may be used.</h1>
      <div className="prose-bench mt-6">
        <p>
          Restock Bench is a stock ledger and suggestion desk. You may use it to record codes, post stock moves, run a reorder scan, and confirm receipts. You may not treat a suggestion as an invoice, a payment request, or a completed purchase.
        </p>
        <p>
          The public pricing page describes software plans. It is not an offer to sell physical goods and it does not provide checkout. A plan change is arranged with the mill office.
        </p>
        <p>
          Seeded sign-in copies are for a local demonstration. Replace them before you put the desk on a shared network. You are responsible for the counts you post. The bench will refuse an unconfirmed receipt, and it will refuse staff attempts to delete users or edit roles.
        </p>
        <p>
          The software is provided as a local application maintained by Imran Ahmed (me@imrandev.bd, github.com/imranbru99). Ledger figures are only as good as the moves people enter.
        </p>
      </div>
    </article>
  );
}
