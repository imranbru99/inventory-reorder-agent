import type { Metadata } from "next";

export const metadata: Metadata = { title: "Handbook" };

export default function HandbookPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Handbook</p>
      <h1 className="mt-2 font-display text-5xl">How a clerk runs a week.</h1>
      <div className="prose-bench mt-6">
        <p>
          Start with the yards. A supplier has a code, a name, and a lead time in days. Lead time is a note for the buyer. The scan does not wait for it and it does not send a purchase order.
        </p>
        <p>
          Add a stock code with a unit, a reorder point, and a reorder quantity, and point it at a yard. A new code has on-hand zero until you post an opening count. Use the ledger form for that opening line. Do not type the balance into the code itself. There is nowhere to type it.
        </p>
        <p>
          When the shelf changes for a reason other than a suggestion, post another move. Damage is a negative line. A recount can be negative or positive so the new sum matches what you counted. A return to the shelf is positive.
        </p>
        <p>
          Queue a reorder scan when you want slips. Process the job. Codes at or below the point, with no suggested or ordered slip already open, get a new slip for the reorder quantity and the code&apos;s supplier. The seeded finish nails already have an ordered slip, so a scan will skip them until that slip is received or dismissed.
        </p>
        <p>
          When the goods arrive, open Receive, tick the confirmation, and post. The ledger gains one receipt line for the suggestion quantity and the slip becomes received. If you submit the form without the tick, the bench refuses and the count stays where it was.
        </p>
        <p>
          Readers can see the desk. They cannot post, scan, or receive. Staff can. Staff still cannot delete a user or change which permissions a role holds.
        </p>
      </div>
    </article>
  );
}
