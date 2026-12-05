import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">About the bench</p>
      <h1 className="mt-2 font-display text-5xl">A mill desk for people who already know their codes.</h1>
      <div className="prose-bench mt-6 text-base">
        <p>
          Restock Bench is the stock desk for the north shed: kraft mailers, oak slats, finish nails, stamp ink, jars, and the other codes a small mill keeps on a shelf. It is not a shop. Nothing on this site takes a card, builds a cart, or checks a buyer out.
        </p>
        <p>
          Clerks post stock moves. The on-hand figure is always the sum of those moves. When a code sits at or below its reorder point, a scan can draft a purchase suggestion that names the code, the reorder quantity, and the supplier yard. The suggestion is a slip on the bench, not a delivery.
        </p>
        <p>
          Goods raise the count only after a person ticks the confirmation and receives the slip. Marking a slip ordered, or dismissing it, leaves every balance where it was.
        </p>
        <p>
          Admin, staff, and reader accounts are separate. Staff run the desk, the scan, and the receipts. They cannot rewrite role permissions or delete a user. That split is stored as permissions, not as a hidden switch in the page.
        </p>
        <p>
          The project is maintained by Imran Ahmed. Write to me@imrandev.bd or see the source notes at github.com/imranbru99.
        </p>
      </div>
    </article>
  );
}
