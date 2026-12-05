import type { Metadata } from "next";

export const metadata: Metadata = { title: "Questions" };

const items = [
  ["Does a suggestion increase on-hand?", "No. A suggested or ordered slip is a draft. On-hand changes only when someone confirms receipt, which posts one positive stock move."],
  ["What if I forget the confirmation box?", "The bench refuses the receipt and writes no move. The slip stays open."],
  ["Does the scan buy from the supplier?", "No. It drafts a slip with the code, the reorder quantity, and the yard. Nobody is charged and no checkout runs."],
  ["Which codes are included?", "Active codes whose on-hand is less than or equal to the reorder point, and that do not already have a suggested or ordered slip."],
  ["What does reorderEnabled do?", "When the flag is off, REORDER_SCAN completes without drafting slips and without touching the ledger."],
  ["Can staff delete users or edit roles?", "No. Those permissions stay with admin. A staff account that tries anyway is turned away."],
  ["Can a reader confirm a receipt?", "No. Readers can look at codes, yards, and slips. Posting, scanning, and receiving need desk permissions."],
  ["Where is on-hand stored?", "It is not stored. Each screen adds the stock moves for that code."],
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Questions</p>
      <h1 className="mt-2 font-display text-5xl">Short answers from the desk.</h1>
      <div className="mt-8 grid gap-4">
        {items.map(([question, answer]) => (
          <article key={question} className="ticket">
            <h2 className="font-display text-2xl">{question}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
