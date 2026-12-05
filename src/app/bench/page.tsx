import Link from "next/link";
import { benchSnapshot } from "@/lib/queries";
import { reorderEnabled } from "@/lib/settings";
import { formatNumber, formatWhen, signedNumber } from "@/lib/format";
import { labelOf } from "@/lib/constants";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { StatGrid } from "@/components/stock-views";
import { btnGhost, btnPrimary, panelClass } from "@/components/styles";

export default async function BenchHome({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("skus.read");
  const [snap, flag] = await Promise.all([benchSnapshot(), reorderEnabled()]);
  const open = (snap.counts.suggested ?? 0) + (snap.counts.ordered ?? 0);
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Stock desk"
        title={`Hello, ${user.name.split(" ")[0]}.`}
        lede="On-hand is the sum of stock moves. Slips at or below the point are drafts until a receipt is confirmed."
        action={
          can(user, "export.skus") ? (
            <a className={btnGhost} href="/api/skus/export">
              Download CSV
            </a>
          ) : null
        }
      />
      <StatGrid
        items={[
          { label: "Codes", value: String(snap.skus.length), hint: `${snap.suppliers} active yards` },
          { label: "At or below", value: String(snap.watch.length), hint: flag ? "Scan is on" : "Scan is off" },
          { label: "Open slips", value: String(open), hint: "Suggested or ordered" },
          { label: "Received", value: String(snap.counts.received ?? 0), hint: "Confirmed into the ledger" },
        ]}
      />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className={panelClass}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-2xl">Needs a look</h2>
            <Link className="text-sm font-semibold text-forest" href="/bench/low">
              Full list
            </Link>
          </div>
          <ul className="grid gap-2 text-sm">
            {snap.watch.slice(0, 6).map((sku) => (
              <li key={sku.id} className="flex justify-between gap-3 border-t border-line pt-2">
                <Link className="font-semibold" href={`/bench/skus/${sku.id}`}>
                  {sku.code}
                </Link>
                <span>
                  {formatNumber(sku.onHand)} / {formatNumber(sku.reorderPoint)} {sku.unit}
                </span>
              </li>
            ))}
            {snap.watch.length === 0 ? <li>Every active code sits above its point.</li> : null}
          </ul>
        </section>
        <section className={panelClass}>
          <h2 className="font-display text-2xl">Latest ledger lines</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {snap.moves.map((move) => (
              <li key={move.id} className="border-t border-line pt-2">
                <span className="font-semibold">{move.sku.code}</span> {signedNumber(move.qtyDelta)} {move.sku.unit} · {labelOf(move.reason)}
                <span className="block text-muted">{formatWhen(move.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {can(user, "moves.write") ? (
        <p className="mt-4">
          <Link className={btnPrimary} href="/bench/moves/new">
            Post a ledger line
          </Link>
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted">Your seat can read the desk. Posting and receiving stay with staff and admin.</p>
      )}
    </div>
  );
}
