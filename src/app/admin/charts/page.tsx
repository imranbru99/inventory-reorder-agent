import { listSkuRows } from "@/lib/queries";
import { prisma } from "@/lib/db";
import { requireOffice } from "@/server/session";
import { formatNumber } from "@/lib/format";
import { PageHeader, Meter } from "@/components/ui";
import { panelClass } from "@/components/styles";

export default async function ChartsPage() {
  await requireOffice();
  const [skus, groups, reasons] = await Promise.all([
    listSkuRows(),
    prisma.reorderSuggestion.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.stockMove.groupBy({ by: ["reason"], _count: { _all: true } }),
  ]);
  const watch = skus.filter((sku) => sku.onHand <= sku.reorderPoint);
  const above = skus.length - watch.length;
  const suggestionMax = Math.max(1, ...groups.map((row) => row._count._all));
  const reasonMax = Math.max(1, ...reasons.map((row) => row._count._all));
  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Charts"
        title="Ledger picture"
        lede="Bars count codes, slips, and move reasons. They are not a sales chart and they do not price a checkout."
      />
      <section className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Codes against the point</h2>
        <Meter label="Above the point" value={above} max={Math.max(skus.length, 1)} />
        <Meter label="At or below the point" value={watch.length} max={Math.max(skus.length, 1)} tone="bad" />
      </section>
      <section className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Suggestions by status</h2>
        {groups.map((row) => (
          <Meter key={row.status} label={row.status} value={row._count._all} max={suggestionMax} tone={row.status === "received" ? "forest" : "kraft"} />
        ))}
        {groups.length === 0 ? <p className="text-sm text-muted">No slips yet.</p> : null}
      </section>
      <section className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Moves by reason</h2>
        {reasons.map((row) => (
          <Meter key={row.reason} label={row.reason} value={row._count._all} max={reasonMax} />
        ))}
      </section>
      <section className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Lowest balances</h2>
        {watch.slice(0, 8).map((sku) => (
          <Meter
            key={sku.id}
            label={`${sku.code} · point ${formatNumber(sku.reorderPoint)}`}
            value={Math.max(sku.onHand, 0)}
            max={Math.max(sku.reorderPoint, sku.onHand, 1)}
            detail={`${formatNumber(sku.onHand)} ${sku.unit}`}
            tone="bad"
          />
        ))}
      </section>
    </div>
  );
}
