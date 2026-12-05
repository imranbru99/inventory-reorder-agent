import Link from "next/link";
import { benchSnapshot } from "@/lib/queries";
import { prisma } from "@/lib/db";
import { reorderEnabled } from "@/lib/settings";
import { formatWhen } from "@/lib/format";
import { requireOffice } from "@/server/session";
import { PageHeader } from "@/components/ui";
import { StatGrid } from "@/components/stock-views";
import { Meter } from "@/components/ui";
import { panelClass } from "@/components/styles";

export default async function AdminHome() {
  await requireOffice();
  const [snap, flag, audits] = await Promise.all([
    benchSnapshot(),
    reorderEnabled(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: { select: { name: true } } } }),
  ]);
  const max = Math.max(snap.skus.length, 1);
  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Mill office"
        title="The shed at a glance"
        lede={`Reorder scan is ${flag ? "on" : "off"}. Charts use the same ledger the desk uses. Nothing here is a checkout.`}
      />
      <StatGrid
        items={[
          { label: "Codes", value: String(snap.skus.length) },
          { label: "At or below", value: String(snap.watch.length) },
          { label: "Suggested", value: String(snap.counts.suggested ?? 0) },
          { label: "Ordered", value: String(snap.counts.ordered ?? 0) },
        ]}
      />
      <section className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Position</h2>
        <Meter label="At or below the point" value={snap.watch.length} max={max} tone="bad" />
        <Meter label="Above the point" value={snap.skus.length - snap.watch.length} max={max} />
        <p className="text-sm">
          <Link className="font-semibold text-forest" href="/admin/charts">
            Open the full charts
          </Link>
        </p>
      </section>
      <section className={panelClass}>
        <h2 className="font-display text-2xl">Latest audit</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {audits.map((row) => (
            <li key={row.id} className="border-t border-line pt-2">
              <span className="font-semibold">{row.action}</span> · {row.actor?.name ?? "System"} · {formatWhen(row.createdAt)}
              <span className="block text-muted">{row.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
