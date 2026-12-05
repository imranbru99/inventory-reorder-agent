import type { Metadata } from "next";
import { panelClass } from "@/components/styles";

export const metadata: Metadata = { title: "Features" };

const features = [
  ["On-hand ledger", "Opening counts, recounts, damage, returns, and confirmed receipts are stock moves. The bench never stores a second on-hand number that can drift."],
  ["Reorder point and quantity", "Each code carries the point that pulls it into a scan and the quantity that should be suggested."],
  ["REORDER_SCAN", "The job lists active codes at or below the point. If a suggested or ordered slip is already open, that code is left alone."],
  ["reorderEnabled", "The settings flag turns the scan on or off. Off means the job completes, writes an audit line, and drafts nothing."],
  ["Purchase slip", "A suggestion records the code, the quantity, and the supplier. Status moves through suggested, ordered, received, or dismissed."],
  ["Confirmed receipt", "The receive form posts a positive stock move only when the confirmation box is ticked. Without that tick, on-hand stays put."],
  ["Roles", "Admin, staff, and reader start with different permissions. Staff are blocked from role edits and user deletion."],
  ["CSV", "Desk accounts with export permission can download the register, including on-hand, the point, and any open slip."],
  ["Office charts", "The mill office charts codes by position and suggestions by status, from the same ledger the desk uses."],
  ["Journal and notices", "The public journal explains the method. In-app notices tell admin and staff when a scan drafts new slips."],
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">What the bench does</p>
      <h1 className="mt-2 font-display text-5xl">Ten jobs, one ledger.</h1>
      <p className="mt-3 max-w-2xl text-muted">Every feature below stays inside the stock desk. None of them sell a unit to the public.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {features.map(([title, body]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
