import type { Metadata } from "next";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Method</p>
      <h1 className="mt-2 font-display text-5xl">On-hand is the sum of the moves.</h1>
      <div className="prose-bench mt-6">
        <p>
          Restock Bench does not keep a quantity column that clerks type over. Each stock code has a ledger of stock moves. A move has a quantity change and a reason: opening count, adjustment, recount, damage, return to the shelf, or a confirmed receipt.
        </p>
        <p>
          Add the changes and you have on-hand. A nail box that opened at 8 and was counted down by 8 sits at zero. A twine spool that opened at 90 and later took a confirmed receipt of 20 sits at 110. The code page shows the running balance so the last line matches the sum.
        </p>
        <p>
          The reorder point is a whole number on the code. The scan includes the code when on-hand is less than or equal to that point. The reorder quantity is what the slip suggests. Neither number is stock.
        </p>
        <p>
          A purchase suggestion names the code, the quantity, and the supplier. Suggested and ordered are open. Received and dismissed are closed. Only a received slip, and only after the person ticks the confirmation, writes a positive receipt move. Order and dismiss write no move at all.
        </p>
        <p>
          If reorderEnabled is false, the scan job still finishes. It records that the flag was off and drafts nothing. Turning the flag back on does not rewrite history. The next scan looks at the ledger as it stands.
        </p>
      </div>
    </article>
  );
}
