import Link from "next/link";
import { listSkuRows } from "@/lib/queries";
import { requirePermission } from "@/server/session";
import { formatNumber } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { panelClass } from "@/components/styles";

export default async function LowPage() {
  await requirePermission("skus.read");
  const rows = await listSkuRows({ level: "watch" });
  return (
    <div>
      <PageHeader
        eyebrow="Watch list"
        title="At or below the point"
        lede="These active and retired codes currently sum to a balance at or under the reorder point. A scan drafts a slip only for active codes that do not already have an open suggestion."
      />
      <div className="grid gap-3">
        {rows.map((row) => (
          <article key={row.id} className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <Link className="font-display text-2xl" href={`/bench/skus/${row.id}`}>
                {row.code}
              </Link>
              <p className="text-sm text-muted">{row.name}</p>
            </div>
            <p className="text-sm">
              {formatNumber(row.onHand)} on hand · point {formatNumber(row.reorderPoint)} · suggest {formatNumber(row.reorderQty)} {row.unit}
            </p>
          </article>
        ))}
        {rows.length === 0 ? <p>Nothing is at or below its point.</p> : null}
      </div>
    </div>
  );
}
